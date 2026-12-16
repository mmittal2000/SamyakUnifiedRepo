/* ============================================================================
 * SAMYAK ONE PORTAL v12.1.57 — ✅ Tasks → ✅ Approvals (3 tiers + AI Auto-Approved audit) · 11 AM digest preview ·
 * Admin Dashboard Branch Benchmarks (Gate 176).
 * Every list uses the v12.1.56 Universal 2-Level Row: one compact row (basics + trailing Actions) and a click grows
 * THE SAME BOX downward (window.SamyakRowsV12156 router). Zero modals, zero window.prompt / confirm, zero drawers.
 *   🟢 Tier 1 — Safe, 6-working-hour human-first SLA: live "Auto-approves in Xh Ym if untouched" badge; Approve /
 *      Reject / ✋ Hold (stops the AI clock) inline.
 *   🟡 Tier 2 — Good to approve: per-row checkbox + 1-click "Approve All" (≤ ₹2,000 each), inline reject / details.
 *   🔴 Tier 3 — High-impact / policy violation: never auto-approved; ₹ impact, the exact policy, submitter and the
 *      recommended action inline; approve needs CMD / Sub-Admin + acknowledgement + reason.
 *   🤖 AI Auto-Approved — trailing "↩ Reject / Reconsider": inline preview of downstream checks + exact Before → After,
 *      then atomic rollback or the compensating cure.
 * Server rules live in samyak_v12157_approvals_parity_engine.js; this file only renders.
 * ============================================================================ */
(function () {
  'use strict';
  if (window.SamyakApprovalsV12157) return;
  var VER = 'v12.1.57';
  var S = { tab: 'T1', data: null, fetchedAt: 0, sel: {}, el: null, timer: null, focus: '', digestAs: '', bench: null, benchAt: 0 };

  function esc(v) { return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function inr(n) { return n == null ? '—' : '₹' + Math.round(Number(n || 0)).toLocaleString('en-IN'); }
  function lakh(n) { return '₹' + (Math.round(Number(n || 0) / 1000) / 100).toFixed(2) + 'L'; }
  function viewer() { var b = window.STATE && window.STATE.bootstrap; return (b && b.viewer) || {}; }
  function toast(m, k) { if (typeof window.toastV700 === 'function') window.toastV700(m, k); }
  function api(method, url, body) {
    var h = { 'Content-Type': 'application/json' };
    if (window.__smykViewAsEmail) h['X-Samyak-User'] = window.__smykViewAsEmail;
    return fetch(url, { method: method, credentials: 'include', cache: 'no-store', headers: h, body: body ? JSON.stringify(body) : undefined })
      .then(function (r) { return r.json().catch(function () { return null; }).then(function (d) { return Object.assign({ httpStatus: r.status }, d || { ok: false, error: 'HTTP ' + r.status }); }); })
      .catch(function () { return { ok: false, httpStatus: 0, error: 'Network error' }; });
  }
  function R() { return window.SamyakRowsV12156; }

  // ------------------------------------------------------------------ styles ----
  (function css() {
    if (document.getElementById('smyk157Css')) return;
    var st = document.createElement('style'); st.id = 'smyk157Css';
    st.textContent = [
      '.smyk157-bar{display:flex;gap:6px;flex-wrap:nowrap;overflow-x:auto;min-height:38px;align-items:center;margin:0 0 10px;padding:2px 0}',
      '.smyk157-pill{flex:0 0 auto;border:1px solid #cbd5e1;background:#fff;border-radius:999px;padding:6px 12px;font-size:12.5px;font-weight:800;cursor:pointer;color:#0f172a;white-space:nowrap;line-height:1.2}',
      '.smyk157-pill.on{background:#0f172a;border-color:#0f172a;color:#fff}',
      '.smyk157-pill b{margin-left:4px}',
      '.smyk157-sum{display:flex;gap:14px;flex-wrap:wrap;font-size:12.5px;align-items:center}',
      '.smyk157-cd{display:inline-block;border-radius:999px;padding:1px 8px;font-size:11px;font-weight:800;background:#ecfdf5;color:#047857}',
      '.smyk157-cd.now{background:#fef3c7;color:#92400e}.smyk157-cd.hold{background:#e0e7ff;color:#3730a3}',
      '.smyk157-pol{color:#b91c1c;font-weight:700}',
      '.smyk157-chk{margin-right:6px;vertical-align:middle}',
      '.smyk157-tbar{display:flex;gap:8px;align-items:center;flex-wrap:wrap;padding:8px 10px;background:#fffbeb;border-bottom:1px solid #fde68a;font-size:12.5px}',
      '.smyk157-ba{width:100%;border-collapse:collapse;font-size:12px;margin-top:4px}.smyk157-ba td,.smyk157-ba th{border-bottom:1px solid #e2e8f0;padding:4px 6px;text-align:left;vertical-align:top}',
      '.smyk157-bench{margin:0 0 14px}.smyk157-kpis{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:10px}',
      '.smyk157-kpi{background:#fff;border:1px solid #e2e8f0;border-radius:12px;padding:10px 12px}',
      '.smyk157-kpi .h{font-size:11.5px;font-weight:900;color:#475569;text-transform:uppercase}.smyk157-kpi .v{font-size:20px;font-weight:900;margin:2px 0}',
      '.smyk157-meter{height:8px;background:#e2e8f0;border-radius:99px;overflow:hidden;margin:6px 0 4px}.smyk157-meter>i{display:block;height:100%;background:#16a34a}',
      '.smyk157-blr{grid-template-columns:minmax(170px,2fr) minmax(80px,1fr) minmax(80px,1fr) minmax(64px,.7fr) minmax(80px,1fr) minmax(64px,.7fr) auto !important}',
      '@media (max-width:760px){.smyk157-blr{grid-template-columns:1fr auto auto !important}}'
    ].join('\n');
    (document.head || document.documentElement).appendChild(st);
  })();

  // -------------------------------------------------- working-hour countdown ----
  var IST = 19800000; var DAY = 86400000;
  function workingMsBetween(a, b, hol) {
    if (!(b > a)) return 0;
    var tot = 0; var d0 = Math.floor((a + IST) / DAY) * DAY; var ea = a + IST; var eb = b + IST;
    for (var g = 0; d0 < eb && g < 60; g++, d0 += DAY) {
      var dt = new Date(d0); if (dt.getUTCDay() === 0 || (hol && hol.indexOf(dt.toISOString().slice(0, 10)) >= 0)) continue;
      var ws = d0 + 10 * 3600000; var we = d0 + 19 * 3600000; var x = Math.max(ws, ea); var y = Math.min(we, eb);
      if (y > x) tot += y - x;
    }
    return tot;
  }
  function fmtDur(ms) { var m = Math.max(0, Math.ceil(ms / 60000)); var h = Math.floor(m / 60); return h ? h + 'h ' + (m % 60) + 'm' : m + 'm'; }
  function countdownHtml(it) {
    if (it.tier !== 1) return '';
    if (it.hold) return '<span class="smyk157-cd hold" data-s157-cd="hold">✋ On hold — no auto-approval</span>';
    var hol = (S.data && S.data.policy && S.data.policy.holidays) || [];
    var left = Math.max(0, Number((it.sla && it.sla.workingMsRemaining) || 0) - workingMsBetween(S.fetchedAt, Date.now(), hol));
    if (left <= 0) return '<span class="smyk157-cd now" data-s157-cd="0">⏱ Eligible for AI auto-approval' + (S.data && S.data.runnerMode !== 'LIVE' ? ' (dry-run)' : '') + '</span>';
    return '<span class="smyk157-cd" data-s157-cd="' + left + '">⏱ Auto-approves in ' + fmtDur(left) + ' if untouched</span>';
  }
  function tickCountdowns() {
    if (!S.el || !S.el.isConnected) { clearInterval(S.timer); S.timer = null; return; }
    S.el.querySelectorAll('[data-smyk156-kind="appr157"]').forEach(function (row) {
      var it = itemById(row.getAttribute('data-smyk156-id')); var slot = row.querySelector('[data-s157-cds]');
      if (it && slot) slot.innerHTML = countdownHtml(it);
    });
  }

  // ------------------------------------------------------------- data helpers ----
  function allPending() { var t = (S.data && S.data.tiers) || {}; return [].concat(t.tier1 || [], t.tier2 || [], t.tier3 || []); }
  function itemById(id) { return allPending().find(function (i) { return i.id === id; }) || ((S.data && S.data.autoApproved) || []).find(function (a) { return a.id === id; }) || null; }
  function dropItem(id) {
    var t = (S.data && S.data.tiers) || {};
    ['tier1', 'tier2', 'tier3'].forEach(function (k) { t[k] = (t[k] || []).filter(function (i) { return i.id !== id; }); });
    delete S.sel[id];
  }
  function tierTag(n) { return '<span class="smyk156-tag ' + (n === 3 ? 'bad' : n === 2 ? 'warn' : 'ok') + '">' + (n === 3 ? '🔴 Tier 3' : n === 2 ? '🟡 Tier 2' : '🟢 Tier 1') + '</span>'; }

  // ---------------------------------------------------- Level 2 renderers ----
  function decisionBar(it) {
    var can3 = S.data && S.data.can && S.data.can.decideTier3;
    return '<div class="smyk156-sec" data-s157-decide="1" style="margin-top:10px;"><h4>Decide</h4>' +
      '<div class="smyk156-row2"><textarea class="smyk156-in" data-s157-reason maxlength="600" placeholder="' + (it.tier === 3 ? 'Reason (required — 10+ characters for Tier 3 approval)' : 'Remark (required to reject)') + '"></textarea></div>' +
      (it.tier === 3 ? '<label class="smyk156-row2 smyk156-muted"><input type="checkbox" data-s157-ack> I checked the proof and accept the policy exception: ' + esc(it.policyViolated) + '</label>' : '') +
      '<div class="smyk156-row2">' +
        (it.tier === 3 && !can3 ? '<span class="smyk156-muted">Tier 3 approval needs CMD or a Sub-Admin — you can reject or hold.</span>' : '<button type="button" class="smyk156-btn go" data-s157-do="APPROVE">✅ Approve</button>') +
        '<button type="button" class="smyk156-btn" data-s157-do="REJECT">✖ Reject</button>' +
        (it.hold ? '<button type="button" class="smyk156-btn" data-s157-do="RELEASE">▶ Release hold</button>' : (it.tier === 1 ? '<button type="button" class="smyk156-btn" data-s157-do="HOLD">✋ Hold (stop AI clock)</button>' : '')) +
      '</div><div class="smyk156-muted" data-s157-out></div></div>';
  }
  var RENDER_APPR = {
    html: function (id, _d, it0) {
      var it = itemById(id) || it0 || {};
      var H = R().hdr;
      var kv = function (pairs) { return '<div class="smyk156-kv">' + pairs.filter(function (p) { return p[1] != null && p[1] !== ''; }).map(function (p) { return '<span>' + esc(p[0]) + '</span><span>' + (p[2] ? p[1] : esc(p[1])) + '</span>'; }).join('') + '</div>'; };
      return '<div data-smyk156-box="approval157">' + H('🛎 ' + esc(it.title || it.constraintCode || id), esc(id) + ' · ' + esc(it.queue || ''), tierTag(it.tier)) +
        '<div class="smyk156-grid">' +
          '<div class="smyk156-sec" data-smyk156-sec="details"><h4>Request</h4>' + kv([['Branch', it.branch], ['Student', [it.studentName, it.enrolmentId].filter(Boolean).join(' · ')], ['Form', [it.formType, it.formId].filter(Boolean).join(' · ')], ['Amount', it.compensationRedacted ? '— (salary data hidden)' : inr(it.amountRs)], ['Submitted by', it.submitterName || it.submitter], ['Raised', it.createdAtIst], ['Detail', it.detail], ['Proof', it.proofUrl ? '<a href="' + esc(it.proofUrl) + '" target="_blank" rel="noopener">Open proof ↗</a>' : (it.hasProofAttached === false ? 'Not attached' : ''), true]]) + '</div>' +
          '<div class="smyk156-sec" data-smyk156-sec="policy"><h4>' + (it.tier === 3 ? 'Why it is blocked' : 'AI assessment') + '</h4>' + kv([
            ['Rule', it.ruleLabel], ['Policy', it.tier === 3 ? '<span class="smyk157-pol">' + esc(it.policyViolated) + '</span>' : 'No violation', true],
            ['₹ impact', it.tier === 3 && !it.compensationRedacted ? inr(it.impactRs) : ''], ['Recommended', it.recommendation],
            ['Canonical due', it.dueVerified ? inr(it.dueRs) : ''], ['SLA', it.tier === 1 ? countdownHtml(it) : (it.sla ? it.sla.workingHoursWaited + ' working h waiting' : ''), true],
            ['Auto at', it.tier === 1 && !it.hold && it.sla ? it.sla.autoApproveAtIst : '']]) + '</div>' +
        '</div>' + decisionBar(it) + '</div>';
    },
    bind: function (body, id, _d, _it, o) {
      var out = body.querySelector('[data-s157-out]');
      body.querySelectorAll('[data-s157-do]').forEach(function (b) {
        b.addEventListener('click', function (ev) {
          ev.stopPropagation();
          var d = b.getAttribute('data-s157-do');
          var reason = ((body.querySelector('[data-s157-reason]') || {}).value || '').trim();
          var ack = Boolean((body.querySelector('[data-s157-ack]') || {}).checked);
          b.disabled = true;
          api('POST', '/api/v12157/approvals/' + encodeURIComponent(id) + '/decide', { decision: d, reason: reason, acknowledgeTier3: ack }).then(function (r) {
            b.disabled = false;
            if (!r.ok) { out.innerHTML = '<span class="smyk156-err">' + esc(r.error || ('HTTP ' + r.httpStatus)) + '</span>'; return; }
            var row = body.__smyk156Row;
            if (d === 'HOLD' || d === 'RELEASE') {
              var it = itemById(id); if (it) it.hold = d === 'HOLD';
              out.textContent = d === 'HOLD' ? '✋ On hold — the AI clock is stopped for this item.' : '▶ Hold released.';
              if (row) { var cd = row.querySelector('[data-s157-cds]'); if (cd && it) cd.innerHTML = countdownHtml(it); }
              return;
            }
            out.textContent = d === 'APPROVE' ? '✅ Approved' : '✖ Rejected';
            toast((d === 'APPROVE' ? '✅ Approved ' : 'Rejected ') + id, d === 'APPROVE' ? 'success' : '');
            if (row) { row.style.opacity = '.55'; var st = row.querySelector('[data-s157-st]'); if (st) st.textContent = d === 'APPROVE' ? 'Approved' : 'Rejected'; }
            dropItem(id); setTimeout(function () { drawPills(); }, 50);
            if (o && typeof o.onChange === 'function') o.onChange(r);
          });
        });
      });
      if (o && o.focus) { var t = body.querySelector('[data-s157-reason]'); if (t) try { t.focus({ preventScroll: true }); } catch (_e) { /* ignore */ } }
    }
  };
  var RENDER_AUTO = {
    html: function (id, _d, a0) {
      var a = itemById(id) || a0 || {};
      return '<div data-smyk156-box="auto157">' + R().hdr('🤖 ' + esc(a.title || id), esc(id) + ' · AI auto-approved ' + esc(a.approvedAtIst || ''), tierTag(a.tier || 1)) +
        '<div class="smyk156-grid"><div class="smyk156-sec"><h4>Auto-approval</h4><div class="smyk156-kv"><span>Queue</span><span>' + esc(a.queue) + '</span><span>Branch</span><span>' + esc(a.branch || '—') + '</span><span>Amount</span><span>' + inr(a.amountRs) + '</span><span>Waited</span><span>' + esc(a.workingHoursWaited) + ' working h untouched</span><span>Now</span><span>' + esc(a.currentStatus || '—') + '</span><span>Why</span><span>' + esc(a.reason) + '</span></div></div></div>' +
        '<div class="smyk156-sec" style="margin-top:10px;" data-s157-recon><h4>↩ Reject / Reconsider</h4>' +
          (a.stillApproved ? '<div class="smyk156-row2"><button type="button" class="smyk156-btn pri" data-s157-prev="1">🔍 Inspect downstream &amp; preview Before → After</button></div><div data-s157-pv></div>' : '<div class="smyk156-muted">Already reconsidered — now ' + esc(a.currentStatus) + '.</div>') +
        '</div></div>';
    },
    bind: function (body, id) {
      var pb = body.querySelector('[data-s157-prev]'); var pv = body.querySelector('[data-s157-pv]');
      if (!pb) return;
      var doPreview = function () {
        pb.disabled = true; pv.innerHTML = '<div class="smyk156-muted">Checking certificates, settled bank / HISAB batches…</div>';
        api('POST', '/api/v12157/approvals/' + encodeURIComponent(id) + '/reconsider', { step: 'preview' }).then(function (r) {
          pb.disabled = false;
          if (!r.ok) { pv.innerHTML = '<span class="smyk156-err">' + esc(r.error || ('HTTP ' + r.httpStatus)) + '</span>'; return; }
          var p = r.preview || {}; var keys = Array.from(new Set(Object.keys(p.before || {}).concat(Object.keys(p.after || {}))));
          pv.innerHTML = '<table class="smyk157-ba" data-s157-ds><tr><th>Downstream check</th><th>Result</th></tr>' + (p.downstream || []).map(function (c) { return '<tr><td>' + esc(c.check) + '</td><td>' + esc(c.result) + '</td></tr>'; }).join('') + '</table>' +
            '<table class="smyk157-ba" data-s157-ba><tr><th>Field</th><th>Before</th><th>After</th></tr>' + keys.map(function (k) { return '<tr><td>' + esc(k) + '</td><td>' + esc(JSON.stringify((p.before || {})[k] == null ? '' : p.before[k])) + '</td><td><b>' + esc(JSON.stringify((p.after || {})[k] == null ? '' : p.after[k])) + '</b></td></tr>'; }).join('') + '</table>' +
            '<div class="smyk156-row2"><span class="smyk156-tag ' + (p.mode === 'ATOMIC_ROLLBACK' ? 'ok' : 'warn') + '" data-s157-mode="' + esc(p.mode) + '">' + (p.mode === 'ATOMIC_ROLLBACK' ? 'Cleanly reversible — atomic rollback' : 'Cannot be auto-undone') + '</span>' + (p.why ? '<span class="smyk156-err">' + esc(p.why) + '</span>' : '') + '</div>' +
            (p.mode !== 'ATOMIC_ROLLBACK' && p.after && p.after.cureTask ? '<div class="smyk156-muted">Compensating cure: <b>' + esc(p.after.cureTask) + '</b></div>' : '') +
            '<div class="smyk156-row2"><textarea class="smyk156-in" data-s157-rr maxlength="600" placeholder="Reason (required)"></textarea></div><div class="smyk156-row2">' +
            (p.mode === 'ATOMIC_ROLLBACK' ? '<button type="button" class="smyk156-btn" data-s157-conf="BACK_TO_PENDING">↩ Roll back to human queue (hold)</button><button type="button" class="smyk156-btn" style="color:#b91c1c" data-s157-conf="REJECT">✖ Roll back &amp; reject</button>' : '<button type="button" class="smyk156-btn pri" data-s157-conf="CURE">🩹 Raise the cure task</button>') +
            '</div><div class="smyk156-muted" data-s157-co></div>';
          pv.querySelectorAll('[data-s157-conf]').forEach(function (b) {
            b.addEventListener('click', function (ev) {
              ev.stopPropagation();
              var reason = ((pv.querySelector('[data-s157-rr]') || {}).value || '').trim(); var co = pv.querySelector('[data-s157-co]');
              if (reason.length < 5) { co.innerHTML = '<span class="smyk156-err">Write a reason (5+ characters).</span>'; return; }
              b.disabled = true;
              api('POST', '/api/v12157/approvals/' + encodeURIComponent(id) + '/reconsider', { step: 'confirm', outcome: b.getAttribute('data-s157-conf') === 'REJECT' ? 'REJECT' : 'BACK', reason: reason }).then(function (c) {
                b.disabled = false;
                if (!c.ok) { co.innerHTML = '<span class="smyk156-err">' + esc(c.error || 'Failed') + '</span>'; return; }
                co.textContent = c.preview && c.preview.mode === 'ATOMIC_ROLLBACK' ? '✅ Rolled back atomically.' : '🩹 Cure task raised' + (c.preview && c.preview.cureTaskId ? ' (' + c.preview.cureTaskId + ')' : '') + '.';
                var a = itemById(id); if (a) { a.stillApproved = false; a.currentStatus = c.preview && c.preview.after ? c.preview.after.status : a.currentStatus; }
              });
            });
          });
        });
      };
      pb.addEventListener('click', function (ev) { ev.stopPropagation(); doPreview(); });
    }
  };
  var RENDER_BENCH = {
    html: function (id) {
      var b = ((S.bench && S.bench.branches) || []).find(function (x) { return x.branch === id; }) || {};
      return '<div data-smyk156-box="bench157">' + R().hdr('🏢 ' + esc(id), esc(b.model || ''), '') +
        '<div class="smyk156-kv"><span>Dec-26 actual (MTD)</span><span>' + inr(b.actualRs) + '</span><span>Admissions / due receipts</span><span>' + esc(b.admCount) + ' / ' + esc(b.dueCount) + '</span>' +
        '<span>Sheet benchmark</span><span>' + inr(b.sheetBenchmarkRs) + '</span><span>Capped target (allocated)</span><span>' + inr(b.cappedTargetRs) + ' · ' + (b.pctCapped == null ? '—' : b.pctCapped + '%') + ' · gap ' + inr(b.gapCappedRs) + '</span>' +
        '<span>Full target (allocated)</span><span>' + inr(b.fullTargetRs) + ' · ' + (b.pctFull == null ? '—' : b.pctFull + '%') + ' · gap ' + inr(b.gapFullRs) + '</span></div>' +
        '<div class="smyk156-muted" style="margin-top:6px;">' + esc((S.bench && S.bench.allocation) || '') + '</div></div>';
    }
  };
  function registerKinds() {
    var r = R(); if (!r || typeof r.register !== 'function') return false;
    r.register('appr157', RENDER_APPR, [['approve', '✅', 'Approve / Reject inline'], ['hold', '✋', 'Hold / details']]);
    r.register('auto157', RENDER_AUTO, [['reconsider', '↩ Reject / Reconsider', 'Reject / Reconsider (inline)']]);
    r.register('bench157', RENDER_BENCH, []);
    return true;
  }

  // ------------------------------------------------------------- list views ----
  function rowHtml(it) {
    var chk = it.tier === 2 ? '<input type="checkbox" class="smyk157-chk" data-s157-chk="' + esc(it.id) + '"' + (S.sel[it.id] !== false && !overCap(it) ? ' checked' : '') + (overCap(it) ? ' disabled title="Above the batch cap — approve one by one"' : '') + '>' : '';
    var badge = it.tier === 1 ? countdownHtml(it) : (it.tier === 3 ? '<span class="smyk157-pol" title="' + esc(it.policyViolated) + '">' + esc(String(it.policyViolated || '').split(';')[0]) + '</span>' : '<span class="smyk156-muted">' + esc(it.ruleLabel || '') + '</span>');
    return '<div class="smyk156-lr" data-smyk156-row="1" data-smyk156-kind="appr157" data-smyk156-id="' + esc(it.id) + '" data-s157-tier="' + it.tier + '">' +
      '<span>' + chk + tierTag(it.tier) + '</span>' +
      '<span><strong>' + esc(it.title || it.constraintCode || 'Approval') + '</strong> · ' + esc(it.id) + '</span>' +
      '<span class="w">' + esc(it.branch || '') + '</span><span class="w">' + esc(it.queue || '') + '</span>' +
      '<span>' + (it.compensationRedacted ? '—' : inr(it.tier === 3 ? it.impactRs : it.amountRs)) + '</span>' +
      '<span class="w" data-s157-cds>' + badge + '</span>' +
      '<span>' + R().actionsHtml('appr157', it.id) + '</span></div>';
  }
  function overCap(it) { var cap = Number((S.data && S.data.policy && S.data.policy.tier2BatchMaxRs) || 2000); return Number(it.amountRs || 0) > cap; }
  function autoRowHtml(a) {
    return '<div class="smyk156-lr" data-smyk156-row="1" data-smyk156-kind="auto157" data-smyk156-id="' + esc(a.id) + '">' +
      '<span><span class="smyk156-tag ok">🤖 AI</span></span><span><strong>' + esc(a.title || a.constraintCode || 'Auto-approved') + '</strong> · ' + esc(a.id) + '</span>' +
      '<span class="w">' + esc(a.branch || '') + '</span><span class="w">' + esc(a.queue || '') + '</span><span>' + inr(a.amountRs) + '</span>' +
      '<span class="w">' + (a.stillApproved ? esc(a.approvedAtIst) : '<span class="smyk156-tag warn">' + esc(a.currentStatus) + '</span>') + '</span>' +
      '<span>' + R().actionsHtml('auto157', a.id) + '</span></div>';
  }
  var HDR_ROW = '<div class="smyk156-lr hdr"><span>Tier</span><span>Request · ID</span><span class="w">Branch</span><span class="w">Queue</span><span>₹</span><span class="w">SLA / Policy</span><span style="text-align:right">Actions</span></div>';
  function listHtml() {
    var t = (S.data && S.data.tiers) || {};
    if (S.tab === 'DIGEST') return '<div data-s157-digest><div class="smyk156-muted">Loading digest preview…</div></div>';
    if (S.tab === 'AUTO') {
      var a = (S.data && S.data.autoApproved) || [];
      return '<div class="smyk156-list" data-smyk156-list="approvals" data-s157-list="AUTO">' + HDR_ROW.replace('SLA / Policy', 'Approved at') + (a.length ? a.map(autoRowHtml).join('') : '<div style="padding:14px;color:#64748b;font-size:12.5px;">No AI auto-approvals in the last 7 days' + (S.data && S.data.runnerMode !== 'LIVE' ? ' — the auto-approver is in DRY-RUN (CMD switches it to LIVE in Settings → Rules).' : '.') + '</div>') + '</div>';
    }
    var key = S.tab === 'T1' ? 'tier1' : S.tab === 'T2' ? 'tier2' : 'tier3';
    var items = t[key] || [];
    var top = '';
    if (S.tab === 'T2' && items.length) {
      var n = items.filter(function (i) { return S.sel[i.id] !== false && !overCap(i); }).length;
      top = '<div class="smyk157-tbar" data-s157-t2bar><button type="button" class="smyk156-btn go" data-s157-all="1">✅ Approve All (' + n + ' selected)</button><button type="button" class="smyk156-btn" data-s157-selall="1">Select all</button><button type="button" class="smyk156-btn" data-s157-selnone="1">Clear</button><span class="smyk156-muted">Items above ' + inr((S.data.policy || {}).tier2BatchMaxRs) + ' are approved one by one.</span><span data-s157-allout class="smyk156-muted"></span></div>';
    }
    var empty = S.tab === 'T1' ? 'No Tier 1 items waiting ✨' : S.tab === 'T2' ? 'Nothing in the Tier 2 batch ✨' : 'No high-risk items ✨';
    return '<div class="smyk156-list" data-smyk156-list="approvals" data-s157-list="' + S.tab + '">' + top + HDR_ROW + (items.length ? items.map(rowHtml).join('') : '<div style="padding:14px;color:#64748b;font-size:12.5px;">' + empty + '</div>') + '</div>';
  }
  function drawPills() {
    if (!S.el) return;
    var t = (S.data && S.data.tiers) || {};
    var pills = [['T1', '🟢 Safe — 6h SLA', (t.tier1 || []).length], ['T2', '🟡 Good to Approve', (t.tier2 || []).length], ['T3', '🔴 High-Impact', (t.tier3 || []).length], ['AUTO', '🤖 AI Auto-Approved', ((S.data && S.data.autoApproved) || []).length], ['DIGEST', '📬 11 AM Digest', null]];
    var bar = S.el.querySelector('[data-s157-bar]');
    if (bar) bar.innerHTML = pills.map(function (p) { return '<button type="button" class="smyk157-pill' + (S.tab === p[0] ? ' on' : '') + '" data-s157-tab="' + p[0] + '">' + p[1] + (p[2] == null ? '' : '<b>' + p[2] + '</b>') + '</button>'; }).join('');
    var tb = S.el.querySelector('[data-s157-t2bar] [data-s157-all]');
    if (tb) tb.textContent = '✅ Approve All (' + ((t.tier2 || []).filter(function (i) { return S.sel[i.id] !== false && !overCap(i); }).length) + ' selected)';
  }
  function drawList() {
    var host = S.el && S.el.querySelector('[data-s157-host]'); if (!host) return;
    host.innerHTML = listHtml();
    bindList(host);
    if (S.tab === 'DIGEST') loadDigest(host);
    if (S.focus) {
      var row = host.querySelector('[data-smyk156-id="' + (window.CSS && CSS.escape ? CSS.escape(S.focus) : S.focus) + '"]');
      S.focus = '';
      if (row) { row.scrollIntoView({ block: 'center' }); R().toggle(row, row.getAttribute('data-smyk156-kind'), row.getAttribute('data-smyk156-id'), { item: itemById(row.getAttribute('data-smyk156-id')) }); }
    }
  }
  function bindList(host) {
    host.querySelectorAll('[data-s157-chk]').forEach(function (c) { c.addEventListener('change', function () { S.sel[c.getAttribute('data-s157-chk')] = c.checked; drawPills(); }); });
    var all = host.querySelector('[data-s157-all]');
    if (all) all.addEventListener('click', function () {
      var ids = ((S.data.tiers || {}).tier2 || []).filter(function (i) { return S.sel[i.id] !== false && !overCap(i); }).map(function (i) { return i.id; });
      var out = host.querySelector('[data-s157-allout]');
      if (!ids.length) { out.textContent = 'Select at least one item.'; return; }
      all.disabled = true; out.textContent = 'Approving ' + ids.length + '…';
      api('POST', '/api/v12157/approvals/batch-approve', { ids: ids }).then(function (r) {
        all.disabled = false;
        if (!r.ok) { out.innerHTML = '<span class="smyk156-err">' + esc(r.error || 'Failed') + '</span>'; return; }
        (r.approved || []).forEach(dropItem);
        out.textContent = '✅ ' + (r.approved || []).length + ' approved' + ((r.refused || []).length ? ' · ' + r.refused.length + ' left for one-by-one review' : '');
        toast('✅ ' + (r.approved || []).length + ' Tier 2 items approved', 'success');
        drawPills(); setTimeout(drawList, 900);
      });
    });
    var sa = host.querySelector('[data-s157-selall]'); if (sa) sa.addEventListener('click', function () { ((S.data.tiers || {}).tier2 || []).forEach(function (i) { S.sel[i.id] = true; }); drawList(); drawPills(); });
    var sn = host.querySelector('[data-s157-selnone]'); if (sn) sn.addEventListener('click', function () { ((S.data.tiers || {}).tier2 || []).forEach(function (i) { S.sel[i.id] = false; }); drawList(); drawPills(); });
    host.querySelectorAll('[data-smyk156-row]').forEach(function (row) { var it = itemById(row.getAttribute('data-smyk156-id')); if (it) R().setItem(row.getAttribute('data-smyk156-kind'), it.id, it); });
  }
  function loadDigest(host) {
    var box = host.querySelector('[data-s157-digest]');
    var v = viewer();
    var isCmd = Boolean(v.isEffectiveCmd);
    var as = isCmd ? (S.digestAs || 'CMD') : '';
    api('GET', '/api/v12157/approvals/digest-preview' + (as ? '?as=' + encodeURIComponent(as) : '')).then(function (r) {
      if (!box.isConnected) return;
      if (!r.ok) { box.innerHTML = '<div class="smyk156-muted">' + esc(r.error || 'No digest for your login.') + '</div>'; return; }
      var d = r.digest || {};
      var chips = isCmd ? '<div class="smyk157-bar" data-s157-as>' + ['CMD', 'MEGHNA', 'MONIKA', 'SHANKAR', 'RAKESH', 'PRIYANKA'].map(function (k) { return '<button type="button" class="smyk157-pill' + (k === (S.digestAs || 'CMD') ? ' on' : '') + '" data-s157-asb="' + k + '">' + k + '</button>'; }).join('') + '</div>' : '';
      var sec = function (title, arr, f) { return '<div class="smyk156-sec" style="margin-bottom:8px;"><h4>' + title + ' (' + arr.length + ')</h4>' + (arr.length ? arr.slice(0, 20).map(function (x) { return '<div class="smyk156-li">' + f(x) + ' <a href="' + esc(x.link) + '">open ↗</a></div>'; }).join('') : '<div class="smyk156-muted">None</div>') + '</div>'; };
      box.innerHTML = chips + '<div class="smyk156-muted" style="margin-bottom:8px;">Dry-run preview · ' + esc(d.scope) + ' · generated ' + esc(d.generatedAtIst) + ' · sent daily at 11:00 AM IST (in-app; e-mail when enabled by CMD)</div>' +
        sec('🤖 AI auto-approved (24h) — Reject / Reconsider', d.autoApproved24h || [], function (x) { return '<b>' + esc(x.id) + '</b> ' + esc(x.title || '') + ' · ' + inr(x.amountRs); }) +
        sec('🟢 Tier 1 pending (6h SLA)', d.tier1Pending || [], function (x) { return '<b>' + esc(x.id) + '</b> ' + esc(x.title || '') + ' · ' + esc(x.countdown || ''); }) +
        '<div class="smyk156-sec" style="margin-bottom:8px;"><h4>🟡 Tier 2 batch</h4>' + esc(((d.tier2Batch || {}).count) || 0) + ' items · ' + inr((d.tier2Batch || {}).totalRs) + '</div>' +
        sec('🔴 Tier 3 high-risk', d.tier3Flags || [], function (x) { return '<b>' + esc(x.id) + '</b> ' + inr(x.impactRs) + ' · <span class="smyk157-pol">' + esc(x.policy) + '</span>'; }) +
        (d.slaBacklog ? '<div class="smyk156-sec"><h4>SLA backlog by approver</h4>' + d.slaBacklog.map(function (q) { return '<div class="smyk156-li"><b>' + esc(q.queue) + '</b> · ' + q.pending + ' pending (T1 ' + q.tier1 + ' / T2 ' + q.tier2 + ' / T3 ' + q.tier3 + ') · oldest ' + q.oldestWorkingHours + ' working h</div>'; }).join('') + '</div>' : '');
      box.querySelectorAll('[data-s157-asb]').forEach(function (b) { b.addEventListener('click', function () { S.digestAs = b.getAttribute('data-s157-asb'); loadDigest(host); }); });
    });
  }

  // v12.1.60 (Gate 179): 1-click Auto-Approval LIVE / Dry-Run pill. CMD only can flip it (server: PUT
  // /api/v12160/auto-approval/mode → 403 for everyone else); persisted in PostgreSQL + audit row, instant on every
  // instance, no redeploy. Everyone else sees the same pill read-only. Inline Saving… / Saved feedback — zero popups.
  function aaPillHtmlV12160(mode) {
    var live = String(mode || '').toUpperCase() === 'LIVE';
    var cmd = Boolean(viewer().isEffectiveCmd);
    return '<span class="smyk160-aa' + (live ? ' live' : '') + '" data-s160-aa="1" data-mode="' + (live ? 'LIVE' : 'DRY_RUN') + '">' +
      '<span class="lbl">Auto-Approval:</span>' +
      (cmd
        ? '<button type="button" class="opt' + (live ? ' on' : '') + '" data-s160-aaset="LIVE" aria-pressed="' + live + '">● LIVE</button><button type="button" class="opt' + (!live ? ' on' : '') + '" data-s160-aaset="DRY_RUN" aria-pressed="' + !live + '">○ Dry-Run</button>'
        : '<b class="ro">' + (live ? '● LIVE' : '○ Dry-Run') + '</b>') +
      '<span class="msg" data-s160-aamsg="1" role="status"></span></span>';
  }
  function bindAaPillV12160(el) {
    var box = el.querySelector('[data-s160-aa]'); if (!box) return;
    box.querySelectorAll('[data-s160-aaset]').forEach(function (b) {
      b.addEventListener('click', function () {
        var want = b.getAttribute('data-s160-aaset');
        if (box.getAttribute('data-mode') === want) return;
        var msg = box.querySelector('[data-s160-aamsg]');
        box.querySelectorAll('[data-s160-aaset]').forEach(function (x) { x.disabled = true; });
        msg.className = 'msg'; msg.textContent = '⏳ Saving…';
        api('PUT', '/api/v12160/auto-approval/mode', { mode: want, reason: 'Tasks → Approvals & Flags pill' }).then(function (r) {
          box.querySelectorAll('[data-s160-aaset]').forEach(function (x) { x.disabled = false; });
          if (!r.ok) { msg.className = 'msg err'; msg.textContent = r.error || ('HTTP ' + r.httpStatus); return; }
          var live = r.mode === 'LIVE';
          box.setAttribute('data-mode', r.mode); box.classList.toggle('live', live);
          box.querySelectorAll('[data-s160-aaset]').forEach(function (x) { var on = x.getAttribute('data-s160-aaset') === r.mode; x.classList.toggle('on', on); x.setAttribute('aria-pressed', String(on)); });
          if (S.data) S.data.runnerMode = r.mode;
          msg.className = 'msg ok'; msg.textContent = '✓ Saved — ' + (live ? 'LIVE' : 'Dry-Run') + ' (audit-logged)';
          tickCountdowns();
        });
      });
    });
  }

  /** Render the 3-tier Approvals view into el. Resolves false when the v12.1.57 queue is unavailable (caller falls back). */
  function render(el, opts) {
    if (!registerKinds()) return Promise.resolve(false);
    S.el = el; S.onChange = opts && opts.onChange;
    if (opts && opts.focus) { S.focus = opts.focus; if (opts.tab) S.tab = opts.tab; }
    opts = opts || {};
    return api('GET', '/api/v12157/approvals/queue').then(function (r) {
      if (!r.ok || !r.tiers) return false;
      S.data = r; S.fetchedAt = Date.now();
      if (opts && typeof opts.beforeMount === 'function') opts.beforeMount();
      if (S.focus && !opts.tab) { var it = itemById(S.focus); if (it) S.tab = it.tier ? 'T' + it.tier : 'AUTO'; }
      var t = r.tiers;
      el.innerHTML = '<div class="card700" style="padding:10px 14px;margin-bottom:10px;"><div class="smyk157-sum" data-s157-sum>' +
          '<span><b>✅ Approvals</b> · ' + esc(r.scope || '') + '</span><span>🟢 ' + (t.tier1 || []).length + '</span><span>🟡 ' + (t.tier2 || []).length + '</span><span>🔴 ' + (t.tier3 || []).length + '</span>' +
          '<span class="smyk156-muted">Human first: Tier 1 auto-approves only after 6 working hours untouched (Mon–Sat 10–7 IST) · Tier 2 human batch · Tier 3 never auto</span>' +
          aaPillHtmlV12160(r.runnerMode) + '</div></div>' +
        '<div class="smyk157-bar" data-s157-bar></div><div data-s157-host></div>';
      el.querySelector('[data-s157-bar]').addEventListener('click', function (ev) {
        var b = ev.target.closest('[data-s157-tab]'); if (!b) return;
        S.tab = b.getAttribute('data-s157-tab'); drawPills(); drawList();
      });
      drawPills(); drawList();
      bindAaPillV12160(el);
      if (!S.timer) S.timer = setInterval(tickCountdowns, 30000);
      return true;
    });
  }

  // ------------------------------------------------ Admin dashboard benchmarks ----
  // v12.1.62: "2026-12-16" → "16 Dec 2026" (Branch Benchmarks subtitle reads "Live · 16 Dec 2026").
  function prettyYmd62(ymd) {
    var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(ymd || ''));
    var mon = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return m ? (Number(m[3]) + ' ' + (mon[Number(m[2]) - 1] || '') + ' ' + m[1]) : String(ymd || '');
  }
  function benchHtml(b) {
    var kpi = function (k) {
      var p = Math.max(0, Math.min(100, Number(k.pctAchieved || 0)));
      var tone = /full/i.test(String(k.key || k.label)) ? 'emerald' : /cap/i.test(String(k.key || k.label)) ? 'royal' : (p >= 90 ? 'emerald' : p >= 60 ? 'marigold' : 'crimson');
      return '<div class="smyk157-kpi s62-kpi s62-kpi--' + tone + '" data-s157-kpi="' + esc(k.key) + '"><div class="h">' + esc(k.label) + ' · <span data-s157-target>' + esc(k.targetLabel) + '</span></div>' +
        '<div class="v">' + lakh(k.actualRs) + ' <span class="smyk156-muted" style="font-size:12px;font-weight:700;">of ' + esc(k.targetLabel) + '</span></div>' +
        '<div class="smyk157-meter"><i style="width:' + p + '%"></i></div><div class="smyk156-muted"><b>' + (k.pctAchieved == null ? '—' : k.pctAchieved + '%') + '</b> achieved · gap <b>' + lakh(k.gapRs) + '</b></div></div>';
    };
    return '<div class="card700 smyk157-bench" id="smyk157Bench" data-s157-bench="1" style="padding:12px 14px;">' +
      '<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-bottom:8px;"><strong style="font-size:14px;">🏁 Branch Benchmarks · Dec-26 Brand-Owned (' + esc(b.hubs) + ' hubs)</strong><span class="smyk156-muted s62-live"><i class="s62-dot"></i>Live · ' + esc(prettyYmd62(b.upToYmd)) + '</span><span style="flex:1"></span>' +
      '<button type="button" class="smyk156-btn" data-s157-bw="1" aria-expanded="false">Branch-wise ▾</button></div>' +
      '<div class="smyk157-kpis">' + (b.strip || []).map(kpi).join('') + '</div><div data-s157-bwhost hidden style="margin-top:10px;"></div></div>';
  }
  function benchListHtml(b) {
    return '<div class="smyk156-list" data-s157-blist><div class="smyk156-lr smyk157-blr hdr"><span>Branch</span><span>Actual</span><span class="w">Capped tgt</span><span>% capped</span><span class="w">Full tgt</span><span class="w">% full</span><span style="text-align:right">▾</span></div>' +
      (b.branches || []).map(function (x) {
        return '<div class="smyk156-lr smyk157-blr" data-smyk156-row="1" data-smyk156-kind="bench157" data-smyk156-id="' + esc(x.branch) + '"><span><strong>' + esc(x.branch) + '</strong></span><span>' + inr(x.actualRs) + '</span><span class="w">' + inr(x.cappedTargetRs) + '</span><span>' + (x.pctCapped == null ? '—' : x.pctCapped + '%') + '</span><span class="w">' + inr(x.fullTargetRs) + '</span><span class="w">' + (x.pctFull == null ? '—' : x.pctFull + '%') + '</span><span>' + R().actionsHtml('bench157', x.branch) + '</span></div>';
      }).join('') + '</div>';
  }
  function renderBenchmarks(host) {
    if (!registerKinds()) return Promise.resolve(false);
    var use = function (b) {
      if (!host.isConnected) return false;
      host.innerHTML = benchHtml(b);
      var btn = host.querySelector('[data-s157-bw]'); var bw = host.querySelector('[data-s157-bwhost]');
      btn.addEventListener('click', function () {
        var open = bw.hidden; bw.hidden = !open; btn.setAttribute('aria-expanded', open ? 'true' : 'false'); btn.textContent = open ? 'Branch-wise ▴' : 'Branch-wise ▾';
        if (open && !bw.firstChild) bw.innerHTML = benchListHtml(b);
      });
      return true;
    };
    if (S.bench && Date.now() - S.benchAt < 60000) return Promise.resolve(use(S.bench));
    host.innerHTML = '<div class="card700 smyk157-bench" style="padding:12px 14px;min-height:118px;" data-s157-bench="loading"><strong>🏁 Branch Benchmarks</strong> <span class="smyk156-muted">loading…</span></div>';
    return api('GET', '/api/v12157/admin/branch-benchmarks').then(function (b) {
      if (!b.ok || !b.strip) { host.innerHTML = ''; return false; }
      S.bench = b; S.benchAt = Date.now();
      return use(b);
    });
  }
  function mountBenchOnHome() {
    var v = viewer(); var st = window.STATE || {};
    if (!(v.isEffectiveCmd || v.isSubAdmin) || String(st.activeTab || '').toUpperCase() !== 'HOME') return;
    var anchor = document.getElementById('smyk770HomeControlPlaneHost');
    if (!anchor || document.getElementById('smyk157BenchHost')) return;
    var host = document.createElement('div'); host.id = 'smyk157BenchHost';
    anchor.parentNode.insertBefore(host, anchor);
    renderBenchmarks(host);
  }
  var benchTimer = null;
  function scheduleBench() { clearTimeout(benchTimer); benchTimer = setTimeout(mountBenchOnHome, 120); }

  // ---------------------------------------------------------------- deep links ----
  function onHash() {
    var h = String(location.hash || '');
    var m = /^#\/tasks\/approvals(?:\?(.*))?$/i.exec(h);
    if (!m) return;
    var q = {}; String(m[1] || '').split('&').forEach(function (kv) { var p = kv.split('='); if (p[0]) q[decodeURIComponent(p[0])] = decodeURIComponent(p[1] || ''); });
    S.focus = q.focus || '';
    var tab = String(q.tier || '').toUpperCase(); if (/^(T1|T2|T3|AUTO)$/.test(tab)) S.tab = tab;
    if (typeof window.navV700 === 'function') Promise.resolve(window.navV700('TASKS')).then(function () {
      var tries = 0; var iv = setInterval(function () { var b = document.querySelector('#smyk700AppleOsStage [data-tab="APPROVALS"]'); if (b || ++tries > 40) { clearInterval(iv); if (b) b.click(); } }, 100);
    });
  }
  window.addEventListener('hashchange', onHash);

  function boot() {
    registerKinds();
    var obs = new MutationObserver(scheduleBench);
    obs.observe(document.body, { childList: true, subtree: true });
    scheduleBench();
    setTimeout(onHash, 900);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();

  window.SamyakApprovalsV12157 = { version: VER, render: render, renderBenchmarks: renderBenchmarks, mountBenchOnHome: mountBenchOnHome, _state: S };
})();
