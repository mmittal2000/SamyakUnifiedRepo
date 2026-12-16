/* Canonical Zero-Redirect-Mismatch Placement Portal Staff Google SSO Relay + <Student Name> Simulator Launcher (v10.5.1) */
(function () {
  if (window.__SAMYAK_PLACEMENTS_CANONICAL_SSO_RELAY__) return;
  window.__SAMYAK_PLACEMENTS_CANONICAL_SSO_RELAY__ = true;
  window.smykOpenPlacementStudentSimulator = function (optCourseId) {
    var url = 'https://placements.samyakinfotech.com/#gate=STAFF' + (optCourseId ? ('&sample_course=' + encodeURIComponent(optCourseId)) : '');
    window.open(url, '_blank', 'noopener');
  };
  try {
    var h = String(window.location.hash || '');
    if (h.indexOf('SAMYAK_PLACEMENTS_SSO') !== -1 && h.indexOf('id_token=') !== -1) {
      var params = new URLSearchParams(h.replace(/^#/, ''));
      var stRaw = params.get('state') || '';
      var idTok = params.get('id_token') || '';
      if (stRaw.indexOf('SAMYAK_PLACEMENTS_SSO') === 0 && idTok.length > 40) {
        try { history.replaceState(null, '', window.location.pathname + window.location.search); } catch (_eH) {}
        var targetOrigin = 'https://placements.samyakinfotech.com';
        var parts = stRaw.split('|');
        if (parts[1]) {
          try {
            var dec = atob(parts[1].replace(/-/g, '+').replace(/_/g, '/'));
            if (/^https:\/\/(placements|jobs|portal)\.samyakinfotech\.com$/i.test(dec)) targetOrigin = dec;
          } catch (_eB) {}
        }
        var ov = document.createElement('div');
        ov.style.cssText = 'position:fixed;inset:0;z-index:2147483647;background:#070b19;color:#f8fafc;display:flex;flex-direction:column;align-items:center;justify-content:center;font-family:Inter,-apple-system,sans-serif;text-align:center;padding:24px;';
        ov.innerHTML = '<div style="font-size:14px;font-weight:800;color:#38bdf8;letter-spacing:0.08em;text-transform:uppercase;margin-bottom:10px;">Samyak Placement Security Shield</div><div id="smykPlRelayMsg" style="font-size:20px;font-weight:900;max-width:520px;">Verifying Authorized Samyak Staff Access &amp; Loading &lt;Student Name&gt; Course Simulator...</div>';
        (document.body || document.documentElement).appendChild(ov);
        fetch('/api/v1050/placement-sso/verify-google-idtoken', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ idToken: idTok })
        }).then(function (r) { return r.json(); }).then(function (res) {
          if (res && res.ok && res.placementStaffToken) {
            window.location.replace(targetOrigin + '/#placement_staff_token=' + encodeURIComponent(res.placementStaffToken));
          } else {
            var msgEl = document.getElementById('smykPlRelayMsg');
            if (msgEl) msgEl.innerHTML = '<span style="color:#f87171;">' + ((res && res.error) || 'Unauthorized Google account — access to Samyak Placement Portal denied.') + '</span><br><br><a href="https://jobs.samyakinfotech.com" style="color:#93c5fd;font-size:14px;">Visit Public Jobs Hub &rarr;</a>';
          }
        }).catch(function () {
          window.location.replace(targetOrigin + '/#sso_error=NETWORK_VERIFY_ERROR');
        });
      }
    }
  } catch (_eRelay) {}
})();
/* __END_SAMYAK_PLACEMENTS_CANONICAL_SSO_RELAY__ */

/* ============================================================================
 * SAMYAK UNIFIED MASTER v8.6.0 — CLIENT ENGINE
 * 1. Discrepancy Link Direct Redirect & Auto-Open (Preserved Across SSO/OTP)
 * 2. Post-Action Queue Move ("Pending on Me" -> "Pending on Others & History")
 *    + What Happened Trail + Who It Is Pending On + 1-Click Remind
 * 3. No-Cost EMI Loan 19-Field Auto-Fetch & Live KYC/IFSC Validation
 * 4. Universal Menu, Accounts, Payroll & Overflow Sub-Tab Click Guarantee
 * 5. Expense Forms Sanitizer (Zero "MM" in Given To Cash & Zero "Payment By")
 * ============================================================================ */
(function () {
  'use strict';
  if (window.__SMYK_V860_BOOTED__) return;
  window.__SMYK_V860_BOOTED__ = true;

  const DEEPLINK_SS_KEY = 'smyk860_pending_deeplink';

  function esc860(v) {
    return String(v == null ? '' : v)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function inr860(n) {
    return '₹' + Math.round(Number(n || 0)).toLocaleString('en-IN');
  }

  function getAuth860() {
    const S = window.STATE || {};
    const v = (S.bootstrap && S.bootstrap.viewer) || S.viewer || {};
    const effectiveEm = S.previewEmail || S.realEmail || S.email || v.email || 'mmittal2000@gmail.com';
    const realEm = S.realEmail || S.email || v.realEmail || effectiveEm;
    return {
      email: effectiveEm,
      realEmail: realEm,
      viewAsRole: S.viewAsRole || '',
      sessionToken: S.sessionToken || '',
      viewer: v
    };
  }

  async function apiGet860(urlPath) {
    const a = getAuth860();
    const sep = urlPath.includes('?') ? '&' : '?';
    const full = `${urlPath}${sep}email=${encodeURIComponent(a.email)}&realEmail=${encodeURIComponent(a.realEmail)}&viewAsRole=${encodeURIComponent(a.viewAsRole)}`;
    const r = await fetch(full, {
      credentials: 'same-origin',
      headers: {
        'x-samyak-user': a.email,
        'x-samyak-real-user': a.realEmail,
        'x-samyak-session-token': a.sessionToken
      }
    });
    return r.json();
  }

  async function apiPost860(urlPath, payload) {
    const a = getAuth860();
    const r = await fetch(urlPath, {
      method: 'POST',
      credentials: 'same-origin',
      headers: {
        'Content-Type': 'application/json',
        'x-samyak-user': a.email,
        'x-samyak-real-user': a.realEmail,
        'x-samyak-session-token': a.sessionToken
      },
      body: JSON.stringify(Object.assign({ email: a.email, realEmail: a.realEmail, viewAsRole: a.viewAsRole }, payload || {}))
    });
    return r.json();
  }

  function notify860(msg, tone) {
    if (typeof window.toast === 'function') return window.toast(msg, tone);
    let el = document.getElementById('smyk860Toast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'smyk860Toast';
      el.style.cssText = 'position:fixed;bottom:18px;right:132px;max-width:calc(100vw - 148px);z-index:100050;padding:11px 18px;border-radius:999px;font-size:13px;font-weight:800;color:#fff;box-shadow:0 10px 26px rgba(15,23,42,0.28);';
      document.body.appendChild(el);
    }
    el.style.background = tone === 'warn' ? '#b45309' : (tone === 'err' ? '#be123c' : '#0f172a');
    el.textContent = msg;
    el.style.display = 'block';
    clearTimeout(el._tm);
    el._tm = setTimeout(() => { el.style.display = 'none'; }, 3800);
  }

  window.STATE_V860 = {
    queueBucketBySurface: {
      CORRECTIONS: 'PENDING_ON_ME',
      ACCOUNTS: 'PENDING_ON_ME'
    },
    otherSubFilter: 'ALL', // ALL | PENDING_OTHERS | CLOSED
    queueStateCache: null,
    highlightedItemId: '',
    deepLinkConsumed: false
  };

  // =========================================================================
  // 1. CAPTURE DISCREPANCY DEEP-LINK PARAMS BEFORE SSO/OTP REDIRECT!
  // =========================================================================
  function captureInitialDiscrepancyDeepLinkV860() {
    try {
      const sp = new URLSearchParams(window.location.search || '');
      let rawHash = String(window.location.hash || '').replace(/^#/, '');
      if (rawHash.startsWith('?')) rawHash = rawHash.slice(1);
      const hp = new URLSearchParams(rawHash.includes('=') ? rawHash : '');

      const pick = (k) => (sp.get(k) || hp.get(k) || '').trim();
      const discId = pick('discrepancy') || pick('flagId') || pick('issueId') || pick('caseKey') || pick('corrId') || pick('requestId') || pick('uid') || pick('entry');
      const tab = pick('tab').toUpperCase();
      const sub = pick('sub').toUpperCase();

      if (discId) {
        const dl = { id: discId, tab, sub, ts: Date.now() };
        sessionStorage.setItem(DEEPLINK_SS_KEY, JSON.stringify(dl));
        return dl;
      }
      if (tab) {
        const dlTab = { id: '', tab, sub, ts: Date.now() };
        sessionStorage.setItem(DEEPLINK_SS_KEY, JSON.stringify(dlTab));
        return dlTab;
      }
      const saved = sessionStorage.getItem(DEEPLINK_SS_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && (Date.now() - Number(parsed.ts || 0)) < 30 * 60 * 1000) {
          return parsed;
        }
        sessionStorage.removeItem(DEEPLINK_SS_KEY);
      }
    } catch (_e) {}
    return null;
  }

  const INITIAL_DEEPLINK_V860 = captureInitialDiscrepancyDeepLinkV860();

  window.buildDirectDiscrepancyLinkV860 = function (itemId, optTab, optSub) {
    const origin = (window.location && window.location.origin && window.location.origin !== 'null')
      ? window.location.origin
      : 'https://portal.samyakinfotech.com';
    let u = `${origin}/?discrepancy=${encodeURIComponent(String(itemId || '').trim())}`;
    if (optTab) u += `&tab=${encodeURIComponent(optTab)}`;
    if (optSub) u += `&sub=${encodeURIComponent(optSub)}`;
    return u;
  };

  window.copyDiscrepancyLinkV860 = function (itemId, optTab, optSub, ev) {
    if (ev && ev.stopPropagation) ev.stopPropagation();
    const url = window.buildDirectDiscrepancyLinkV860(itemId, optTab, optSub);
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(url)
        .then(() => notify860(`🔗 Copied direct discrepancy link for ${itemId}!`))
        .catch(() => window.prompt('Copy direct portal discrepancy link:', url));
    } else {
      window.prompt('Copy direct portal discrepancy link:', url);
    }
  };

  // =========================================================================
  // 2. DIRECT DISCREPANCY ENTRY MODAL + 1-CLICK ACTION & REMIND
  // =========================================================================
  window.remindPendingDiscrepancyV860 = async function (itemId, sourceQueue, pendingOnLabel, ev) {
    if (ev && ev.stopPropagation) ev.stopPropagation();
    const r = await apiPost860('/api/v86/discrepancy/remind', {
      itemId,
      sourceQueue: sourceQueue || 'CORRECTIONS',
      pendingOnLabel: pendingOnLabel || 'Pending Owner'
    });
    if (!r || !r.ok) return notify860((r && r.error) || 'Could not send reminder', 'warn');
    notify860(`🔔 ${r.message || 'Reminder sent!'}`);
    await window.refreshFlagsQueueStateV860(true);
    if (document.getElementById('smyk860DiscrepancyModal')) {
      window.openDiscrepancyEntryModalV860(itemId, false);
    }
    if (typeof window.renderActiveStage === 'function') window.renderActiveStage();
  };

  window.openDiscrepancyEntryModalV860 = async function (itemId, alsoNavigateBehind) {
    const cleanId = String(itemId || '').trim();
    if (!cleanId) return;

    let modal = document.getElementById('smyk860DiscrepancyModal');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'smyk860DiscrepancyModal';
      modal.style.cssText = 'position:fixed;inset:0;z-index:100010;background:rgba(15,23,42,0.58);backdrop-filter:blur(4px);display:flex;align-items:center;justify-content:center;padding:16px;';
      modal.onclick = function (e) { if (e.target === modal) modal.remove(); };
      document.body.appendChild(modal);
    }
    modal.innerHTML = `<div class="card700" style="width:min(740px,96vw);padding:20px;background:#fff;border-top:5px solid #2563eb;">
      <div style="display:flex;justify-content:space-between;align-items:center;">
        <strong>🔍 Opening Discrepancy Entry <code>${esc860(cleanId)}</code>...</strong>
        <button type="button" class="btn700 btn700-soft" onclick="document.getElementById('smyk860DiscrepancyModal').remove()">✕</button>
      </div>
    </div>`;

    const res = await apiGet860(`/api/v86/discrepancy/resolve?id=${encodeURIComponent(cleanId)}`).catch(() => null);
    if (!res || !res.ok) {
      modal.innerHTML = `<div class="card700" style="width:min(620px,95vw);padding:20px;background:#fff;border-top:5px solid #dc2626;">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
          <strong style="color:#b91c1c;">⚠️ Discrepancy Entry Not Found (${esc860(cleanId)})</strong>
          <button type="button" class="btn700 btn700-soft" onclick="document.getElementById('smyk860DiscrepancyModal').remove()">✕ Close</button>
        </div>
        <div style="font-size:12.5px;color:#475569;margin-bottom:12px;">${esc860((res && res.error) || 'Could not locate that discrepancy ID in your authorized branch scope.')}</div>
        <div style="display:flex;gap:8px;">
          <button type="button" class="btn700 btn700-blue" onclick="document.getElementById('smyk860DiscrepancyModal').remove();window.navV700('STUDENTS','CORRECTIONS')">Open Corrections Queue →</button>
          <button type="button" class="btn700 btn700-soft" onclick="document.getElementById('smyk860DiscrepancyModal').remove();window.navV700('ACCOUNTS','PAYMENT_TAMPER_AUDIT')">Open Accounts Audit →</button>
        </div>
      </div>`;
      return;
    }

    const e = res.entry || {};
    const m = res.meta || {};
    const sq = m.sourceQueue || 'CORRECTIONS';
    const viewer = getAuth860().viewer || {};
    window.STATE_V860.highlightedItemId = res.resolvedId || cleanId;

    if (alsoNavigateBehind) {
      const surf = res.targetTab === 'STUDENTS' ? 'CORRECTIONS' : 'ACCOUNTS';
      window.STATE_V860.queueBucketBySurface[surf] = m.viewerBucket === 'OTHER_TAB' ? 'OTHER_TAB' : 'PENDING_ON_ME';
      if (window.STATE && res.targetTab === 'STUDENTS' && res.targetSubTab === 'CORRECTIONS') {
        window.STATE.v760 = window.STATE.v760 || {};
        window.STATE.v760.corrFilter = Object.assign({ status: 'ALL', type: 'ALL', branch: 'ALL', q: '' }, window.STATE.v760.corrFilter, { status: 'ALL', q: '' });
      }
      await window.navV700(res.targetTab, res.targetSubTab);
      setTimeout(() => highlightRowInDomV860(window.STATE_V860.highlightedItemId), 140);
    }

    const stuName = e.studentName || e.Student_Or_Expense || e.Student_Name || e.title || res.resolvedId;
    const eid = e.enrolmentId || e.Enrolment_Or_Ref || e.Enrolment_ID || '';
    const br = e.branch || e.Branch || 'HQ';
    const amt = Number(e.amountRs || e.Claimed_Amount_Rs || e.Disbursed_ByLoan_Rs || 0);
    const directLink = window.buildDirectDiscrepancyLinkV860(res.resolvedId, res.targetTab, res.targetSubTab);
    const hist = Array.isArray(m.actionHistory) ? m.actionHistory : [];

    // Action buttons depending on queue & viewer permissions
    let actionBtnsHtml = '';
    if (!m.isClosed) {
      if (sq === 'CORRECTIONS') {
        const canData = !e.isMoneyMutation && (viewer.isEffectiveCmd || viewer.isSubAdmin || viewer.isAudit);
        const canAcc = e.isMoneyMutation && (viewer.isAccounts || viewer.isEffectiveCmd) && e.status !== 'PENDING_CMD_APPROVAL';
        const canCmd = e.isMoneyMutation && viewer.isEffectiveCmd;
        if (canData || canCmd) {
          actionBtnsHtml += `<button type="button" class="btn700 btn700-emerald" onclick="document.getElementById('smyk860DiscrepancyModal').remove();window.actOnCorrectionV760('${esc860(res.resolvedId)}','APPROVE_APPLY')">✅ Approve &amp; Apply</button>`;
        }
        if (canAcc) {
          actionBtnsHtml += `<button type="button" class="btn700 btn700-blue" onclick="document.getElementById('smyk860DiscrepancyModal').remove();window.actOnCorrectionV760('${esc860(res.resolvedId)}','ACCOUNTS_VERIFY')">🏦 Verify for CMD</button>`;
        }
        if (canData || canAcc || canCmd) {
          actionBtnsHtml += `<button type="button" class="btn700 btn700-rose" onclick="document.getElementById('smyk860DiscrepancyModal').remove();window.actOnCorrectionV760('${esc860(res.resolvedId)}','REJECT')">✕ Reject</button>`;
        }
      } else if (sq === 'DEPT_ISSUES_INBOX' && (viewer.isEffectiveCmd || viewer.isSubAdmin || viewer.isAccounts || viewer.isAudit)) {
        actionBtnsHtml += `
          <button type="button" class="btn700 btn700-emerald" onclick="document.getElementById('smyk860DiscrepancyModal').remove();window.actOnDeptIssueV770('${esc860(res.resolvedId)}','APPROVE','smyk770AccountsControlHost','ACCOUNTS')">✓ Approve</button>
          <button type="button" class="btn700 btn700-amber" onclick="document.getElementById('smyk860DiscrepancyModal').remove();window.actOnDeptIssueV770('${esc860(res.resolvedId)}','SENDBACK_MISSING_SS','smyk770AccountsControlHost','ACCOUNTS')">↩ Ask Branch SS</button>
          <button type="button" class="btn700 btn700-rose" onclick="document.getElementById('smyk860DiscrepancyModal').remove();window.actOnDeptIssueV770('${esc860(res.resolvedId)}','REJECT','smyk770AccountsControlHost','ACCOUNTS')">✕ Reject</button>
        `;
      } else if (sq === 'PAYMENT_TAMPER_AUDIT' && (viewer.isEffectiveCmd || viewer.isSubAdmin || viewer.isAccounts || viewer.isAudit)) {
        const ck = e.caseKey || res.resolvedId;
        actionBtnsHtml += `
          <button type="button" class="btn700 btn700-emerald" onclick="document.getElementById('smyk860DiscrepancyModal').remove();window.saveAuditVerdictV710('${esc860(ck)}','PAYMENT_TAMPER_AUDIT','VERIFIED_GENUINE')">✓ Mark Genuine</button>
          <button type="button" class="btn700 btn700-rose" onclick="document.getElementById('smyk860DiscrepancyModal').remove();window.saveAuditVerdictV710('${esc860(ck)}','PAYMENT_TAMPER_AUDIT','HOLD_CONFIRMED_TAMPER')">🚩 Hold &amp; Send Back</button>
        `;
        if (typeof window.openInlineAccountsFixModalV790 === 'function') {
          window.__smyk860ActiveModalEntry = Object.assign({ uid: e.uid || res.resolvedId, sourceQueue: sq }, e);
          actionBtnsHtml += `<button type="button" class="btn700 btn700-blue" onclick="document.getElementById('smyk860DiscrepancyModal').remove();window.openInlineAccountsFixModalV790(window.__smyk860ActiveModalEntry)">🛠️ Edit &amp; Resolve Inline</button>`;
        }
      } else if (sq === 'NBFC_BYLOAN_RECON' && (viewer.isEffectiveCmd || viewer.isSubAdmin || viewer.isAccounts)) {
        const ck = e.caseKey || res.resolvedId;
        actionBtnsHtml += `<button type="button" class="btn700 btn700-emerald" onclick="document.getElementById('smyk860DiscrepancyModal').remove();window.saveAuditVerdictV710('${esc860(ck)}','NBFC_BYLOAN_RECON','APPROVED_SUBVENTION_SPLIT')">✓ Approve Subvention Split</button>`;
      } else if (sq === 'CMD_MODIFICATION_APPROVALS' && viewer.isEffectiveCmd) {
        actionBtnsHtml += `
          <button type="button" class="btn700 btn700-emerald" onclick="document.getElementById('smyk860DiscrepancyModal').remove();window.approveModV700('${esc860(res.resolvedId)}','APPROVED_APPLIED_TO_MAIN')">✓ Approve Modification</button>
          <button type="button" class="btn700 btn700-rose" onclick="document.getElementById('smyk860DiscrepancyModal').remove();window.approveModV700('${esc860(res.resolvedId)}','REJECTED')">✕ Reject</button>
        `;
      }
    }

    modal.innerHTML = `
      <div class="card700" style="width:min(760px,96vw);max-height:90vh;overflow-y:auto;padding:20px;background:#ffffff;border-top:5px solid #2563eb;box-shadow:0 26px 64px rgba(15,23,42,0.32);">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px;flex-wrap:wrap;margin-bottom:12px;">
          <div>
            <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
              <span class="sev710-pill sev710-info">${esc860(sq.replace(/_/g, ' '))}</span>
              <span class="sev710-pill ${m.isClosed ? 'sev710-ok' : 'sev710-warn'}">${esc860(m.pendingOnLabel || e.status)}</span>
              ${m.viewerBucket === 'OTHER_TAB' ? `<span class="sev710-pill sev710-ok">📤 Moved from Your Pending Queue</span>` : `<span class="sev710-pill sev710-crit">🙋 Pending Your Action</span>`}
            </div>
            <h3 style="margin:7px 0 2px;font-size:19px;font-weight:900;color:#0f172a;">${esc860(stuName)} ${eid ? `<span style="font-size:14px;color:#1d4ed8;">(<code>${esc860(eid)}</code>)</span>` : ''}</h3>
            <div style="font-size:12px;color:#475569;">Discrepancy ID: <code>${esc860(res.resolvedId)}</code> · Branch: <strong>${esc860(br)}</strong>${amt > 0 ? ` · Amount: <strong style="color:#dc2626;">${inr860(amt)}</strong>` : ''}</div>
          </div>
          <div style="display:flex;gap:6px;align-items:center;">
            <button type="button" class="btn700 btn700-soft" style="padding:5px 10px;font-size:11.5px;" onclick="window.copyDiscrepancyLinkV860('${esc860(res.resolvedId)}','${esc860(res.targetTab)}','${esc860(res.targetSubTab)}',event)">🔗 Copy Direct Link</button>
            <button type="button" class="btn700 btn700-soft" style="padding:5px 10px;" onclick="document.getElementById('smyk860DiscrepancyModal').remove()">✕</button>
          </div>
        </div>

        <div style="background:#f8fafc;border:1.5px solid #cbd5e1;border-radius:12px;padding:12px 14px;margin-bottom:12px;font-size:12.5px;line-height:1.5;">
          ${e.fieldLabel ? `
            <div><strong>Field / Category:</strong> ${esc860(e.fieldLabel)} ${e.category ? `(${esc860(e.category)})` : ''}</div>
            <div style="margin-top:4px;"><strong>Requested Change:</strong> <span style="color:#dc2626;text-decoration:line-through;">${esc860(e.oldValue || '—')}</span> → <strong style="color:#059669;">${esc860(e.newValue || '—')}</strong></div>
            <div style="margin-top:4px;"><strong>Reason / Notes:</strong> ${esc860(e.reason || e.detail || '—')}</div>
          ` : `
            <div><strong style="color:#dc2626;">🔴 Discrepancy Flagged:</strong> ${esc860(e.whatFlagged || e.detail || e.plainIssue || e.title || 'Flagged for verification')}</div>
            ${e.whyFlagged ? `<div style="margin-top:3px;"><strong style="color:#b45309;">🟡 Why Flagged:</strong> ${esc860(e.whyFlagged)}</div>` : ''}
            ${e.howToResolve ? `<div style="margin-top:3px;"><strong style="color:#059669;">🟢 How to Resolve:</strong> ${esc860(e.howToResolve)}</div>` : ''}
          `}
          <div style="margin-top:6px;padding-top:6px;border-top:1px dashed #cbd5e1;font-size:11.5px;color:#334155;">
            <strong>Direct Portal Link:</strong> <a href="${esc860(directLink)}" style="color:#1d4ed8;word-break:break-all;">${esc860(directLink)}</a>
          </div>
        </div>

        <div style="background:${m.isClosed ? '#ecfdf5;border:1px solid #86efac;' : '#fffbeb;border:1px solid #fcd34d;'}border-radius:12px;padding:11px 14px;margin-bottom:12px;">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
            <div>
              <div style="font-size:12.5px;font-weight:900;color:#0f172a;">📌 Current Status &amp; What Happened:</div>
              <div style="font-size:12px;color:#334155;margin-top:2px;">${esc860(m.whatHappened || 'Awaiting review action')}</div>
              ${m.reminderCount > 0 ? `<div style="font-size:11px;color:#b45309;font-weight:800;margin-top:3px;">🔔 Reminded ${m.reminderCount}× (Last: ${esc860(m.lastRemindedAtIst)} by ${esc860(m.lastRemindedBy)})</div>` : ''}
            </div>
            ${m.canRemind ? `
              <button type="button" class="smyk860-remind-btn" onclick="window.remindPendingDiscrepancyV860('${esc860(res.resolvedId)}','${esc860(sq)}','${esc860(m.pendingOnLabel)}',event)">
                🔔 Remind Pending Owner${m.reminderCount > 0 ? ` (${m.reminderCount})` : ''}
              </button>
            ` : ''}
          </div>
          ${hist.length ? `
            <div style="margin-top:8px;padding-top:8px;border-top:1px solid rgba(15,23,42,0.1);font-size:11.3px;color:#334155;">
              <strong>Action History:</strong>
              ${hist.map(h => `<div style="margin-top:2px;">• <strong>${esc860(h.atIst)}</strong> — <strong>${esc860(h.actorName)}</strong>: ${esc860(h.action)} → <em>${esc860(h.pendingOnLabel)}</em>${h.note ? ' (' + esc860(h.note) + ')' : ''}</div>`).join('')}
            </div>
          ` : ''}
        </div>

        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;padding-top:10px;border-top:1px solid #e2e8f0;">
          <div style="display:flex;gap:6px;flex-wrap:wrap;">
            ${e.proofUrl ? `<button type="button" class="btn700 btn700-soft" onclick="window.openProofLightboxV760('${esc860(e.proofUrl)}','${esc860(res.resolvedId)}')">🔍 View Proof</button>` : ''}
            ${eid ? `<button type="button" class="btn700 btn700-soft" onclick="document.getElementById('smyk860DiscrepancyModal').remove();if(window.openStudent360DrawerFromAnywhereV830)window.openStudent360DrawerFromAnywhereV830('${esc860(eid)}');else window.jumpAndResolveV760('STUDENTS','DIRECTORY','${esc860(eid)}')">🎓 Open Student 360°</button>` : ''}
          </div>
          <div style="display:flex;gap:7px;flex-wrap:wrap;">
            ${actionBtnsHtml}
            <button type="button" class="btn700 btn700-soft" onclick="document.getElementById('smyk860DiscrepancyModal').remove()">Close</button>
          </div>
        </div>
      </div>
    `;
  };

  function highlightRowInDomV860(targetId) {
    if (!targetId) return;
    const low = String(targetId).toLowerCase();
    const rows = document.querySelectorAll('#smyk700AppleOsStage tbody tr');
    for (const tr of rows) {
      const attr = (tr.getAttribute('data-smyk860-item-id') || '').toLowerCase();
      const txt = (tr.textContent || '').toLowerCase();
      if ((attr && attr === low) || txt.includes(low)) {
        tr.classList.add('smyk860-deeplink-hit');
        try { tr.scrollIntoView({ behavior: 'smooth', block: 'center' }); } catch (_e) {}
        break;
      }
    }
  }

  window.processPendingDiscrepancyDeepLinkV860 = async function () {
    let dl = null;
    try {
      const raw = sessionStorage.getItem(DEEPLINK_SS_KEY);
      if (raw) dl = JSON.parse(raw);
    } catch (_e) {}
    if (!dl && INITIAL_DEEPLINK_V860 && !window.STATE_V860.deepLinkConsumed) {
      dl = INITIAL_DEEPLINK_V860;
    }
    if (!dl) return false;
    // Wait until auth gate modal is not blocking (if user needs to sign in first, keep in sessionStorage until they finish sign-in!)
    if (document.getElementById('smyk710AuthModal') && !(window.STATE && window.STATE.hasSavedSession)) {
      return false;
    }
    window.STATE_V860.deepLinkConsumed = true;
    try { sessionStorage.removeItem(DEEPLINK_SS_KEY); } catch (_e) {}

    if (dl.id) {
      await window.openDiscrepancyEntryModalV860(dl.id, true);
      return true;
    }
    if (dl.tab && typeof window.navV700 === 'function') {
      await window.navV700(dl.tab, dl.sub || undefined);
      return true;
    }
    return false;
  };

  // =========================================================================
  // 3. QUEUE SPLIT ("PENDING ON ME" vs "PENDING ON OTHERS & HISTORY") + REMIND
  // =========================================================================
  window.refreshFlagsQueueStateV860 = async function (force) {
    if (!force && window.STATE_V860.queueStateCache && (Date.now() - (window.STATE_V860.queueStateCache._ts || 0) < 4000)) {
      return window.STATE_V860.queueStateCache;
    }
    const d = await apiGet860('/api/v86/flags-corrections/queue-state').catch(() => null);
    if (d && d.ok) {
      d._ts = Date.now();
      window.STATE_V860.queueStateCache = d;
    }
    return window.STATE_V860.queueStateCache;
  };

  window.setQueueBucketTabV860 = function (surface, bucket, optSubFilter) {
    window.STATE_V860.queueBucketBySurface[surface] = bucket;
    if (optSubFilter) window.STATE_V860.otherSubFilter = optSubFilter;
    if (surface === 'CORRECTIONS' && window.STATE && window.STATE.v760 && window.STATE.v760.corrFilter) {
      // Ensure backend returns both pending & acted items so client 2-tab split shows complete history!
      window.STATE.v760.corrFilter.status = bucket === 'OTHER_TAB' ? 'ALL' : 'PENDING';
    }
    if (typeof window.renderActiveStage === 'function') window.renderActiveStage();
  };

  function buildOtherTabHistoryTableHtmlV860(items, surface) {
    const subF = window.STATE_V860.otherSubFilter || 'ALL';
    const filtered = items.filter(it => {
      if (subF === 'PENDING_OTHERS') return !it.isClosed;
      if (subF === 'CLOSED') return it.isClosed;
      return true;
    });
    const pendingOthersCnt = items.filter(x => !x.isClosed).length;
    const closedCnt = items.filter(x => x.isClosed).length;

    return `
      <div class="card700" style="border-top:4px solid #0f766e;margin-bottom:14px;">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px;">
          <div>
            <h3 style="margin:0;font-size:16.5px;font-weight:900;color:#0f172a;">📤 Action Taken / Pending on Others &amp; Full Outcome Trail (${filtered.length})</h3>
            <div style="font-size:12px;color:#475569;">Items you or your team already acted on move here automatically — see exact status, who it is pending on, and send a 1-click reminder.</div>
          </div>
          <div style="display:flex;gap:6px;flex-wrap:wrap;">
            <button type="button" class="btn700 ${subF === 'ALL' ? 'btn700-blue' : 'btn700-soft'}" style="padding:4px 10px;font-size:11.5px;" onclick="window.setQueueBucketTabV860('${surface}','OTHER_TAB','ALL')">All (${items.length})</button>
            <button type="button" class="btn700 ${subF === 'PENDING_OTHERS' ? 'btn700-amber' : 'btn700-soft'}" style="padding:4px 10px;font-size:11.5px;" onclick="window.setQueueBucketTabV860('${surface}','OTHER_TAB','PENDING_OTHERS')">⏳ Pending on Someone (${pendingOthersCnt})</button>
            <button type="button" class="btn700 ${subF === 'CLOSED' ? 'btn700-emerald' : 'btn700-soft'}" style="padding:4px 10px;font-size:11.5px;" onclick="window.setQueueBucketTabV860('${surface}','OTHER_TAB','CLOSED')">✅ Resolved / Closed (${closedCnt})</button>
          </div>
        </div>
        <div class="tbl700-wrap" style="max-height:480px;overflow:auto;">
          <table class="tbl700">
            <thead>
              <tr>
                <th>Discrepancy / Ref Link</th>
                <th>Student &amp; Branch</th>
                <th>What Happened (Action &amp; Outcome Trail)</th>
                <th>Currently Pending On</th>
                <th>Remind / Inspect</th>
              </tr>
            </thead>
            <tbody>
              ${filtered.map(it => `
                <tr data-smyk860-item-id="${esc860(it.itemId)}">
                  <td>
                    <button type="button" class="smyk860-disc-link" onclick="window.openDiscrepancyEntryModalV860('${esc860(it.itemId)}',false)">🔗 ${esc860(it.itemId)}</button>
                    <div style="font-size:10.5px;color:#64748b;margin-top:2px;">${esc860(it.sourceQueue.replace(/_/g, ' '))}</div>
                  </td>
                  <td>
                    <strong>${esc860(it.studentName || it.itemId)}</strong>
                    ${it.enrolmentId ? `<div style="font-size:11px;color:#1d4ed8;"><code>${esc860(it.enrolmentId)}</code></div>` : ''}
                    <div style="font-size:11px;color:#64748b;">${esc860(it.branch || 'HQ')}</div>
                  </td>
                  <td style="max-width:340px;font-size:11.8px;color:#0f172a;line-height:1.4;">
                    <div>${esc860(it.whatHappened || it.titleOrField || it.status)}</div>
                    ${it.reminderCount > 0 ? `<div style="font-size:10.8px;color:#b45309;font-weight:800;margin-top:3px;">🔔 Reminded ${it.reminderCount}× · Last ${esc860(it.lastRemindedAtIst)} by ${esc860(it.lastRemindedBy)}</div>` : ''}
                  </td>
                  <td>
                    <span class="sev710-pill ${it.isClosed ? 'sev710-ok' : 'sev710-warn'}">${esc860(it.pendingOnLabel)}</span>
                  </td>
                  <td>
                    <div style="display:flex;gap:5px;flex-wrap:wrap;align-items:center;">
                      ${it.canRemind ? `<button type="button" class="smyk860-remind-btn" onclick="window.remindPendingDiscrepancyV860('${esc860(it.itemId)}','${esc860(it.sourceQueue)}','${esc860(it.pendingOnLabel)}',event)">🔔 Remind${it.reminderCount ? ` (${it.reminderCount})` : ''}</button>` : ''}
                      <button type="button" class="btn700 btn700-soft" style="padding:4px 8px;font-size:11px;" onclick="window.openDiscrepancyEntryModalV860('${esc860(it.itemId)}',false)">🔍 Open</button>
                      <button type="button" class="btn700 btn700-soft" style="padding:4px 8px;font-size:11px;" title="Copy Direct Portal Discrepancy Link" onclick="window.copyDiscrepancyLinkV860('${esc860(it.itemId)}','','',event)">🔗</button>
                    </div>
                  </td>
                </tr>
              `).join('') || '<tr><td colspan="5" style="padding:18px;text-align:center;color:#64748b;">No items in this bucket yet.</td></tr>'}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  window.decorateQueueDomWithV860 = async function () {
    const S = window.STATE || {};
    const tab = S.activeTab || 'HOME';
    const stuSub = (S.subTab && S.subTab.STUDENTS) || '';
    const accSub = (S.subTab && S.subTab.ACCOUNTS) || '';
    const isCorr = (tab === 'STUDENTS' && stuSub === 'CORRECTIONS');
    const isAccQueue = (tab === 'ACCOUNTS' && ['PAYMENT_TAMPER_AUDIT', 'NBFC_BYLOAN_RECON', 'DEPT_ISSUES_INBOX', 'CMD_MODIFICATION_APPROVALS', 'DUE_HQ_STAGING', 'FACULTY_DOCS_STAGING'].includes(accSub));
    if (!isCorr && !isAccQueue) return;

    const surface = isCorr ? 'CORRECTIONS' : 'ACCOUNTS';
    const activeBucket = window.STATE_V860.queueBucketBySurface[surface] || 'PENDING_ON_ME';
    const qs = await window.refreshFlagsQueueStateV860(false);
    if (!qs || !qs.ok) return;

    const byId = qs.byItemId || {};
    const scopedOther = (qs.otherTabItems || []).filter(it =>
      isCorr ? it.sourceQueue === 'CORRECTIONS' : (it.sourceQueue === accSub || accSub === 'DEPT_ISSUES_INBOX')
    );

    const hostRoot = isCorr
      ? (document.getElementById('smyk700StudentBody') || document.getElementById('smyk700AppleOsStage'))
      : document.getElementById('smyk700AppleOsStage');
    if (!hostRoot) return;

    // Tag & filter visible table rows so items moved out of "Pending on Me" immediately disappear from Pending on Me!
    let myVisibleRows = 0;
    const tables = hostRoot.querySelectorAll('table.tbl700');
    tables.forEach(tbl => {
      if (tbl.closest('#smyk860OtherBucketContainer')) return;
      const rows = tbl.querySelectorAll('tbody tr');
      rows.forEach(tr => {
        const codeEl = tr.querySelector('code');
        let rowId = codeEl ? (codeEl.textContent || '').trim() : '';
        // Also check onclick saveAuditVerdictV710 / actOnCorrectionV760 / actOnDeptIssueV770 / approveModV700
        const html = tr.innerHTML || '';
        const mAct = html.match(/(?:actOnCorrectionV760|actOnDeptIssueV770|saveAuditVerdictV710|approveModV700)\('([^']+)'/);
        if (mAct && mAct[1]) rowId = mAct[1];
        if (!rowId) return;

        tr.setAttribute('data-smyk860-item-id', rowId);
        const info = byId[rowId];

        // Make first code/ref clickable direct discrepancy link + copy icon (idempotent)
        if (codeEl && !tr.querySelector('.smyk860-injected-link')) {
          const wrap = document.createElement('span');
          wrap.className = 'smyk860-injected-link';
          wrap.style.cssText = 'display:inline-flex;align-items:center;gap:4px;margin-left:5px;';
          wrap.innerHTML = `<button type="button" class="smyk860-disc-link" title="Open Discrepancy Entry Directly" onclick="window.openDiscrepancyEntryModalV860('${esc860(rowId)}',false)">↗ Open</button><button type="button" class="smyk860-disc-link" title="Copy Direct Portal Discrepancy Link" onclick="window.copyDiscrepancyLinkV860('${esc860(rowId)}','${tab}','${isCorr ? 'CORRECTIONS' : accSub}',event)">🔗</button>`;
          codeEl.insertAdjacentElement('afterend', wrap);
        }

        if (false && info && info.viewerBucket === 'OTHER_TAB' && activeBucket === 'PENDING_ON_ME') {
          tr.style.display = 'none';
        } else {
          tr.style.display = '';
          myVisibleRows += 1;
          if (info && !info.isClosed && info.viewerBucket === 'OTHER_TAB' && !tr.querySelector('.smyk860-remind-btn')) {
            const lastTd = tr.lastElementChild;
            if (lastTd) {
              const rb = document.createElement('button');
              rb.type = 'button';
              rb.className = 'smyk860-remind-btn';
              rb.style.marginTop = '4px';
              rb.textContent = `🔔 Remind (${info.pendingOnLabel.replace(/^[^\s]+\s+Pending on\s+/i, '')})`;
              rb.onclick = (ev) => window.remindPendingDiscrepancyV860(rowId, info.sourceQueue, info.pendingOnLabel, ev);
              lastTd.appendChild(rb);
            }
          }
        }
      });
    });

    // Mount 2-Tab Queue Bar ("Pending on Me" vs "Action Taken / Pending on Others & History")
    let bar = document.getElementById('smyk860QueueSplitBar');
    if (!bar) {
      bar = document.createElement('div');
      bar.id = 'smyk860QueueSplitBar';
      const firstTblWrap = hostRoot.querySelector('.tbl700-wrap');
      const anchor = isCorr ? (firstTblWrap || hostRoot.lastElementChild) : (document.getElementById('smyk790AccountsWhyWhatHowDeck') || firstTblWrap);
      if (anchor && anchor.parentNode) anchor.parentNode.insertBefore(bar, anchor);
      else hostRoot.prepend(bar);
    }

    const myCntDisp = activeBucket === 'PENDING_ON_ME' ? myVisibleRows : (isCorr ? Object.values(byId).filter(x => x.sourceQueue === 'CORRECTIONS' && x.viewerBucket === 'PENDING_ON_ME').length : qs.counts.pendingOnMe);

    bar.innerHTML = `
      <div class="smyk860-queue-tabs">
        <div class="smyk860-qtab-group">
          <button type="button" data-qbucket="PENDING_ON_ME" class="smyk860-qtab-btn ${activeBucket === 'PENDING_ON_ME' ? 'active' : ''}" onclick="window.setQueueBucketTabV860('${surface}','PENDING_ON_ME')">
            <span>🙋 Pending on Me (Action Needed)</span>
            <span class="smyk860-qtab-cnt">${myCntDisp}</span>
          </button>
          <button type="button" data-qbucket="OTHER_TAB" class="smyk860-qtab-btn other-tab ${activeBucket === 'OTHER_TAB' ? 'active' : ''}" onclick="window.setQueueBucketTabV860('${surface}','OTHER_TAB')">
            <span>📤 Pending on Others &amp; Action History (What Happened &amp; Remind)</span>
            <span class="smyk860-qtab-cnt">${scopedOther.length}</span>
          </button>
        </div>
        <div style="font-size:11.5px;font-weight:700;color:#334155;">
          Once you take action on any flag/correction, it moves automatically to <strong>Pending on Others &amp; Action History</strong>.
        </div>
      </div>
      <div id="smyk860OtherBucketContainer">${activeBucket === 'OTHER_TAB' ? buildOtherTabHistoryTableHtmlV860(scopedOther, surface) : ''}</div>
    `;

    // Hide main pending table when viewing OTHER_TAB so the user sees a crystal-clear separated tab!
    tables.forEach(tbl => {
      if (tbl.closest('#smyk860OtherBucketContainer') || tbl.closest('#smyk790AccountsWhyWhatHowDeck')) return;
      const wrap = tbl.closest('.tbl700-wrap') || tbl;
      wrap.style.display = activeBucket === 'OTHER_TAB' ? 'none' : '';
    });

    if (window.STATE_V860.highlightedItemId) {
      highlightRowInDomV860(window.STATE_V860.highlightedItemId);
    }
  };

  // Intercept action handlers so every action immediately records to /api/v86/flags-corrections/record-action & moves item to Other tab!
  function wrapActionHandlersV860() {
    if (typeof window.actOnCorrectionV760 === 'function' && !window.actOnCorrectionV760.__v860Wrapped) {
      const orig = window.actOnCorrectionV760;
      const wrapped = async function (requestId, action) {
        const res = await orig.apply(this, arguments);
        await apiPost860('/api/v86/flags-corrections/record-action', {
          itemId: requestId,
          sourceQueue: 'CORRECTIONS',
          action,
          statusAfter: action === 'ACCOUNTS_VERIFY' ? 'PENDING_CMD_APPROVAL' : (action === 'REJECT' ? 'REJECTED' : 'APPROVED')
        }).catch(() => {});
        await window.refreshFlagsQueueStateV860(true);
        window.decorateQueueDomWithV860();
        return res;
      };
      wrapped.__v860Wrapped = true;
      window.actOnCorrectionV760 = wrapped;
    }

    if (typeof window.actOnDeptIssueV770 === 'function' && !window.actOnDeptIssueV770.__v860Wrapped) {
      const orig = window.actOnDeptIssueV770;
      const wrapped = async function (issueId, action) {
        const res = await orig.apply(this, arguments);
        await apiPost860('/api/v86/flags-corrections/record-action', {
          itemId: issueId,
          sourceQueue: 'DEPT_ISSUES_INBOX',
          action,
          statusAfter: action === 'SENDBACK_MISSING_SS' ? 'SENT_BACK_FOR_SS' : (action === 'REJECT' ? 'REJECTED' : 'APPROVED')
        }).catch(() => {});
        await window.refreshFlagsQueueStateV860(true);
        setTimeout(window.decorateQueueDomWithV860, 80);
        return res;
      };
      wrapped.__v860Wrapped = true;
      window.actOnDeptIssueV770 = wrapped;
    }

    if (typeof window.saveAuditVerdictV710 === 'function' && !window.saveAuditVerdictV710.__v860Wrapped) {
      const orig = window.saveAuditVerdictV710;
      const wrapped = async function (caseKey, queueType, verdict) {
        const res = await orig.apply(this, arguments);
        await apiPost860('/api/v86/flags-corrections/record-action', {
          itemId: caseKey,
          sourceQueue: queueType || 'PAYMENT_TAMPER_AUDIT',
          action: verdict,
          statusAfter: verdict
        }).catch(() => {});
        await window.refreshFlagsQueueStateV860(true);
        setTimeout(window.decorateQueueDomWithV860, 80);
        return res;
      };
      wrapped.__v860Wrapped = true;
      window.saveAuditVerdictV710 = wrapped;
    }

    if (typeof window.approveModV700 === 'function' && !window.approveModV700.__v860Wrapped) {
      const orig = window.approveModV700;
      const wrapped = async function (modId, decision) {
        const res = await orig.apply(this, arguments);
        await apiPost860('/api/v86/flags-corrections/record-action', {
          itemId: modId,
          sourceQueue: 'CMD_MODIFICATION_APPROVALS',
          action: decision,
          statusAfter: decision
        }).catch(() => {});
        await window.refreshFlagsQueueStateV860(true);
        setTimeout(window.decorateQueueDomWithV860, 80);
        return res;
      };
      wrapped.__v860Wrapped = true;
      window.approveModV700 = wrapped;
    }
  }

  // =========================================================================
  // 4. NO-COST EMI LOAN FORM (`STUDENT_LOAN_NBFC`) AUTO-FETCH & VALIDATION
  // =========================================================================
  window.autoFetchNoCostEmiLoanV860 = async function (optQuery) {
    const eidIn = document.getElementById('smyk751Field_enrolmentId');
    const q = String(optQuery || (eidIn && eidIn.value) || '').trim();
    if (!q) return notify860('Enter Student Enrolment ID or 10-digit Mobile to auto-fetch.', 'warn');

    const d = await apiGet860(`/api/v86/emi-loan/prefill?q=${encodeURIComponent(q)}`).catch(() => null);
    if (!d || !d.ok) {
      return notify860((d && d.error) || `No student matched "${q}"`, 'warn');
    }

    const setF = (key, val, lockReadOnly) => {
      const el = document.getElementById('smyk751Field_' + key);
      if (!el) return;
      if (val !== undefined && val !== null) el.value = String(val);
      if (lockReadOnly && el.tagName === 'INPUT') {
        el.readOnly = true;
        el.style.background = '#f1f5f9';
        el.style.fontWeight = '800';
      } else if (el.tagName === 'INPUT') {
        el.readOnly = false;
        el.style.background = '#ffffff';
      }
    };

    setF('enrolmentId', d.enrolmentId, false);
    setF('branch', d.branch, false);
    setF('studentName', d.studentName, true);
    setF('mobile', d.mobile || d.mobileMasked, Boolean(d.mobile && d.mobile.length === 10));
    setF('alternateMobile', d.alternateMobile || '', false);
    setF('course', d.course, true);
    setF('totalFeesRs', d.totalFeesRs, true);
    setF('paidAlreadyRs', d.paidAlreadyRs, true);
    // LOAN AMOUNT = Auto fetch, BUT EDITABLE!
    setF('appliedLoanRs', d.defaultLoanAmountRs, false);
    const loanAmtEl = document.getElementById('smyk751Field_appliedLoanRs');
    if (loanAmtEl) {
      loanAmtEl.style.background = '#eff6ff';
      loanAmtEl.style.borderColor = '#3b82f6';
      loanAmtEl.style.fontWeight = '900';
    }
    const tenEl = document.getElementById('smyk751Field_loanTenure');
    if (tenEl && d.recommendedTenure) {
      tenEl.value = d.recommendedTenure;
    }
    notify860(`⚡ Auto-fetched ${d.studentName} (${d.enrolmentId}) — Loan Amount ₹${Number(d.defaultLoanAmountRs || 0).toLocaleString('en-IN')} (editable)`);
  };

  // =========================================================================
  // 5. EXPENSE FORMS DOM GUARD (ZERO "MM" IN GIVEN TO CASH & ZERO "PAYMENT BY")
  // =========================================================================
  function sanitizeExpenseFormsDomV860() {
    // Strip MM / Manish Sir from any Given To (Cash) / Custodian dropdowns
    ['smyk751Field_cashGivenTo', 'smyk790CustOrBankSel', 'smyk751Field_custodianOrBank', 'exGivenTo'].forEach(id => {
      const sel = document.getElementById(id);
      if (sel && sel.options) {
        Array.from(sel.options).forEach(opt => {
          if (/^(mm|manish\s*sir|manish\s*mittal|jp\s*-\s*manish)/i.test(String(opt.value || opt.text || '').trim())) {
            opt.remove();
          }
        });
      }
    });
    // Hide legacy #exPaidBy / #smyk790PaidByInput if ever rendered
    ['smyk790PaidByInput', 'exPaidBy'].forEach(id => {
      const el = document.getElementById(id);
      if (el && el.type !== 'hidden') {
        const wrap = el.closest('label') || el.parentElement;
        if (wrap) wrap.style.display = 'none';
      }
    });
  }

  // Hook into renderActiveStage and lookupStudentForFormV751
  function installV860Hooks() {
    wrapActionHandlersV860();

    if (typeof window.lookupStudentForFormV751 === 'function' && !window.lookupStudentForFormV751.__v860Wrapped) {
      const origLookup = window.lookupStudentForFormV751;
      const wrappedLookup = async function (optEid) {
        const res = await origLookup.apply(this, arguments);
        if (window.STATE && window.STATE.v751 && window.STATE.v751.activeFormId === 'STUDENT_LOAN_NBFC') {
          await window.autoFetchNoCostEmiLoanV860(optEid);
        }
        return res;
      };
      wrappedLookup.__v860Wrapped = true;
      window.lookupStudentForFormV751 = wrappedLookup;
    }

    if (typeof window.renderActiveStage === 'function' && !window.renderActiveStage.__v860Wrapped) {
      const prevRender = window.renderActiveStage;
      const wrappedStage = async function () {
        const res = await prevRender.apply(this, arguments);
        wrapActionHandlersV860();
        sanitizeExpenseFormsDomV860();
        setTimeout(() => {
          sanitizeExpenseFormsDomV860();
          window.decorateQueueDomWithV860();
        }, 45);
        return res;
      };
      wrappedStage.__v860Wrapped = true;
      wrappedStage.__v840Wrapped = prevRender.__v840Wrapped;
      window.renderActiveStage = wrappedStage;
    }
  }

  // [v10.6.4 Lean Boot + On-Demand Secondary Module Lazy-Loader]
  // Core 7 interactive bundles boot immediately; 12 secondary modules (MM, Hiring, 3D Studio, Partner Inventory, Statutory, etc.) load strictly on click!
  var CORE_BOOT_BUNDLES_V1064 = [
    'samyak-v900-world-class-bundle',
    'samyak-v910-master-bundle',
    'samyak-v970-unified-bundle',
    'samyak-v982-polish-bundle',
    'samyak-v1047-locked-hisab-rbac-ux-bundle',
    'samyak-v1048-unified-master-bundle',
    'samyak-v1049-automation-help-bundle'
  ];
  var TAB_LAZY_BUNDLES_V1064 = {
    MM: ['samyak-v970-mm-command-bundle', 'samyak-v999-master-bundle'],
    HIRING: ['samyak-v999-master-bundle'],
    '3D_STUDIO': ['/portal-cdn/v260/samyak-v690-3d-energy-studio.js?v=9700&b=9998'],
    ENERGY_STUDIO: ['/portal-cdn/v260/samyak-v690-3d-energy-studio.js?v=9700&b=9998'],
    PARTNER_INVENTORY: ['samyak-v880-unified-bundle', 'samyak-v999-master-bundle'],
    INFRA: ['samyak-v880-unified-bundle', 'samyak-v999-master-bundle'],
    STATUTORY: ['samyak-v950-master-bundle', 'samyak-v1013-zero-drift-bundle'],
    ACCOUNTS: ['samyak-v871-counselor-qr', 'samyak-v950-master-bundle', 'samyak-v1013-zero-drift-bundle'],
    HISAB: ['samyak-v871-counselor-qr', 'samyak-v950-master-bundle', 'samyak-v1013-zero-drift-bundle'],
    RAZORPAY: ['samyak-v871-counselor-qr'],
    STUDENTS: ['samyak-v871-counselor-qr', 'samyak-v1010-night-build-bundle'],
    LEADS: ['samyak-v997-growth-bundle'],
    FRANCHISE: ['samyak-v997-growth-bundle'],
    DM: ['samyak-v940-unified-bundle'],
    CHAT_10777: ['samyak-v940-unified-bundle'],
    MY_ACTIONS: ['samyak-v890-complete-bundle'],
    TASKS: ['samyak-v890-complete-bundle'],
    FACULTY_LMS: ['samyak-v880-unified-bundle', 'samyak-v890-complete-bundle'],
    OPERATIONS: ['samyak-v880-unified-bundle', 'samyak-v890-complete-bundle', 'samyak-v950-master-bundle', 'samyak-v990-quality-bundle', 'samyak-v999-master-bundle', 'samyak-v1010-night-build-bundle', 'samyak-v1045-unified-bundle'],
    ADMIN: ['samyak-v950-master-bundle', 'samyak-v990-quality-bundle', 'samyak-v999-master-bundle', 'samyak-v1010-night-build-bundle', 'samyak-v1013-zero-drift-bundle', 'samyak-v1045-unified-bundle'],
    HELP_UNIFIED: ['samyak-v1045-unified-bundle', 'samyak-v950-master-bundle']
  };
  var __smykLazyPromisesV1064 = {};

  function loadSingleMetaOrUrlV1064(nameOrUrl) {
    if (!nameOrUrl) return Promise.resolve();
    if (__smykLazyPromisesV1064[nameOrUrl]) return __smykLazyPromisesV1064[nameOrUrl];
    var isUrl = String(nameOrUrl).indexOf('/') === 0 || String(nameOrUrl).indexOf('http') === 0;
    var src = isUrl ? nameOrUrl : '';
    if (!src) {
      var mEl = document.querySelector('meta[name="' + nameOrUrl + '"]');
      src = mEl && mEl.getAttribute('content');
    }
    if (!src) return Promise.resolve();
    if (document.querySelector('script[data-stage2-meta="' + nameOrUrl + '"]')) {
      return Promise.resolve();
    }
    // v12.1.54: in bundle mode the 7 core metas share ONE core-bundle URL — load each distinct URL once.
    if (__smykLazyPromisesV1064['@' + src]) {
      __smykLazyPromisesV1064[nameOrUrl] = __smykLazyPromisesV1064['@' + src];
      return __smykLazyPromisesV1064[nameOrUrl];
    }
    __smykLazyPromisesV1064['@' + src] = __smykLazyPromisesV1064[nameOrUrl] = new Promise(function (resolve) {
      var sc = document.createElement('script');
      sc.src = src;
      sc.async = false;
      sc.setAttribute('data-stage2-meta', nameOrUrl);
      sc.onload = function () { resolve(true); };
      sc.onerror = function () { resolve(false); };
      document.head.appendChild(sc);
    });
    return __smykLazyPromisesV1064[nameOrUrl];
  }

  window.ensureSamyakLazyBundleV1064 = loadSingleMetaOrUrlV1064;
  window.ensureSamyakTabBundlesV1064 = function (tabId, subTabId) {
    var keys = [];
    var t = String(tabId || '').toUpperCase();
    var st = String(subTabId || '').toUpperCase();
    if (TAB_LAZY_BUNDLES_V1064[t]) keys = keys.concat(TAB_LAZY_BUNDLES_V1064[t]);
    if (st && TAB_LAZY_BUNDLES_V1064[st]) keys = keys.concat(TAB_LAZY_BUNDLES_V1064[st]);
    if (st.indexOf('INVENTORY') >= 0) keys = keys.concat(TAB_LAZY_BUNDLES_V1064.PARTNER_INVENTORY);
    if (st.indexOf('STATUTORY') >= 0 || st.indexOf('TALLY') >= 0) keys = keys.concat(TAB_LAZY_BUNDLES_V1064.STATUTORY);
    if (st.indexOf('3D') >= 0 || st.indexOf('STUDIO') >= 0) keys = keys.concat(TAB_LAZY_BUNDLES_V1064['3D_STUDIO']);
    if (!keys.length) return Promise.resolve();
    var uniq = Array.from(new Set(keys));
    return Promise.all(uniq.map(loadSingleMetaOrUrlV1064));
  };
  window.__SMYK_BOOT_LAZY_META_V1064__ = {
    coreBootCount: CORE_BOOT_BUNDLES_V1064.length,
    lazySecondaryModules: Object.keys(TAB_LAZY_BUNDLES_V1064)
  };

  // Run after DOM ready + monitor auth modal close for deferred discrepancy deep-link auto-open
  function bootV860() {
    CORE_BOOT_BUNDLES_V1064.forEach(function (mName) {
      loadSingleMetaOrUrlV1064(mName);
    });

    installV860Hooks();
    sanitizeExpenseFormsDomV860();
    setTimeout(() => {
      installV860Hooks();
      window.processPendingDiscrepancyDeepLinkV860();
      window.decorateQueueDomWithV860();
    }, 320);

    // Watch if user completes Google SSO / 6-Digit OTP login modal -> auto-open their pending discrepancy link!
    let checkCount = 0;
    const authWatcher = setInterval(() => {
      checkCount += 1;
      installV860Hooks();
      if (sessionStorage.getItem(DEEPLINK_SS_KEY) && !document.getElementById('smyk710AuthModal') && window.STATE && window.STATE.bootstrap) {
        window.processPendingDiscrepancyDeepLinkV860();
      }
      if (checkCount > 60) clearInterval(authWatcher);
    }, 1000);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootV860);
  } else {
    bootV860();
  }
})();
