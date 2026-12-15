
// ============================================================================
// v10.6.2 — SECURITY & ANTI-POACHING UI LOCK:
//   1. Dynamic Forensic Diagonal Screen Watermark (Email • Staff ID • IST • IP)
//   2. Anti-Copy / ContextMenu Lock + Hide Bulk Export Buttons for Non-CMD
//   3. 5-Second Instant Offboarding Kill-Switch (`instantOffboardAndRevokeUserV1062`)
// ============================================================================
(function initSecurityAntiPoachingUiV1062() {
  if (window.__smykV1062SecurityUiInit) return;
  window.__smykV1062SecurityUiInit = true;

  const CMD_SET = new Set([
    'mmittal2000@gmail.com',
    'm.mittal2000@gmail.com',
    'manish.mittal@samyakinfotech.com',
    'cmd@samyakinfotech.com',
    'vault.admin@samyakinfotech.com',
    'vault.admin@samyakportal.com'
  ]);
  const WATERMARK_TABS = new Set(['STUDENTS', 'LEADS', 'FRANCHISE', 'ACCOUNTS', 'HISAB', 'FINANCIALS', 'PNL', 'BRANCH_CASH', 'CHAT_10777']);

  let wmCtx = { email: '', staffId: '', ipAddress: '', isCmd: false, fetchedAt: 0 };

  function getActiveEmail1062() {
    const S = window.STATE || {};
    const v = (S.bootstrap && S.bootstrap.viewer) || {};
    return String(S.previewEmail || S.email || v.email || S.realEmail || '').trim().toLowerCase();
  }
  function isCmdViewer1062() {
    const S = window.STATE || {};
    const v = (S.bootstrap && S.bootstrap.viewer) || {};
    const em = getActiveEmail1062();
    return Boolean(v.isCmd || v.isEffectiveCmd || CMD_SET.has(em));
  }
  function nowIstLabel1062() {
    return new Date(Date.now() + 19800000).toISOString().slice(0, 16).replace('T', ' ') + ' IST';
  }

  let _wmInFlight1062 = null;
  async function refreshWatermarkContext1062() {
    const em = getActiveEmail1062();
    if (!em) return;
    if (wmCtx.email === em && (Date.now() - wmCtx.fetchedAt) < 240000) return;
    if (_wmInFlight1062) return _wmInFlight1062;
    _wmInFlight1062 = (async () => {
      try {
        const j = typeof window.samyakCoalescedFetchV1064 === 'function'
          ? await window.samyakCoalescedFetchV1064('/api/security/watermark-context?email=' + encodeURIComponent(em), { headers: { 'x-samyak-user-email': em } }, 240000)
          : await fetch('/api/security/watermark-context?email=' + encodeURIComponent(em), { headers: { 'x-samyak-user-email': em } }).then(r => r.json());
        if (j && j.ok) {
          wmCtx = {
            email: j.email || em,
            staffId: j.staffId || ('SMYK-' + em.split('@')[0].slice(0, 8).toUpperCase()),
            ipAddress: j.ipAddress || 'PORTAL-IP',
            isCmd: Boolean(j.isCmd),
            fetchedAt: Date.now()
          };
        }
      } catch (_e) {
        wmCtx = {
          email: em,
          staffId: 'SMYK-' + em.split('@')[0].slice(0, 8).toUpperCase(),
          ipAddress: 'LIVE',
          isCmd: isCmdViewer1062(),
          fetchedAt: Date.now()
        };
      } finally {
        _wmInFlight1062 = null;
      }
    })();
    return _wmInFlight1062;
  }

  // v12.1.27 P0: Permanently disable & remove repeating diagonal screen watermark across all screens/drawers/modals
  // (keeps masked mobile numbers, strict RBAC/403 walls, anti-scraping & zero bulk CSV exports 100% intact).
  function renderForensicWatermark1062() {
    if (typeof document === 'undefined') return;
    document.querySelectorAll('#smyk1062ForensicWatermark, [data-smyk-watermark="1"]').forEach(function (el) {
      try { el.remove(); } catch (_eRm) {}
    });
  }

  function applyAntiScrapingDomShield1062() {
    if (typeof document === 'undefined') return;
    const isCmd = isCmdViewer1062();
    let st = document.getElementById('smyk1062AntiScrapeCss');
    if (!isCmd) {
      if (!st) {
        st = document.createElement('style');
        st.id = 'smyk1062AntiScrapeCss';
        st.textContent = [
          'table.tbl700, table.smyk854-tbl, [data-anti-poach-table="1"] { user-select: none !important; -webkit-user-select: none !important; }',
          'table.tbl700 input, table.tbl700 select, table.tbl700 textarea, table.smyk854-tbl input, table.smyk854-tbl select { user-select: text !important; -webkit-user-select: text !important; }'
        ].join('\n');
        (document.head || document.documentElement).appendChild(st);
      }
      // Hide bulk CSV/Excel export links/buttons for non-CMD users
      document.querySelectorAll('a[href*="export.csv"], a[href*="export.xlsx"], button[data-bulk-export="1"]').forEach(el => {
        el.style.display = 'none';
      });
    } else if (st) {
      st.remove();
    }
  }

  // Block bulk copy & right-click contextmenu on Lead/Student/Franchise directory tables for non-CMD (keeps WA/call & explicit 1-phone copy working)
  document.addEventListener('copy', function (ev) {
    if (isCmdViewer1062()) return;
    const active = document.activeElement;
    if (active && (active.tagName === 'INPUT' || active.tagName === 'TEXTAREA' || active.getAttribute('data-smyk-safe-phone-copy') === '1')) return;
    const target = ev.target && ev.target.closest ? ev.target.closest('table.tbl700, table.smyk854-tbl, [data-anti-poach-table="1"]') : null;
    if (target) {
      ev.preventDefault();
      if (window.toast) window.toast('🔒 Bulk table copying is disabled by Samyak Anti-Poaching Policy. Use the Click-to-Call / WA button.', 'warn');
    }
  }, true);

  document.addEventListener('contextmenu', function (ev) {
    if (isCmdViewer1062()) return;
    const target = ev.target && ev.target.closest ? ev.target.closest('table.tbl700, table.smyk854-tbl, [data-anti-poach-table="1"]') : null;
    if (target && !(ev.target && (ev.target.tagName === 'INPUT' || ev.target.tagName === 'TEXTAREA'))) {
      ev.preventDefault();
    }
  }, true);

  window.instantOffboardAndRevokeUserV1062 = async function (targetEmail, displayName) {
    const em = String(targetEmail || '').trim().toLowerCase();
    if (!em) return;
    const actorEmail = getActiveEmail1062();
    const ok = window.confirm(
      `🔒 5-SECOND INSTANT OFFBOARDING KILL-SWITCH\n\n` +
      `Staff: ${displayName || em} (${em})\n\n` +
      `This will IMMEDIATELY:\n` +
      `1. Set account Inactive & increment token_version (rejecting all active sessions with HTTP 401)\n` +
      `2. Revoke 10777 WhatsApp Inbox access\n` +
      `3. Enqueue Drive & Google Sheet permission revocation\n\n` +
      `Proceed with Instant Offboard & Revoke?`
    );
    if (!ok) return;
    const reason = window.prompt('Offboarding reason (optional, logged in security_audit_logs):', 'Staff offboarded — instant access revocation') || 'Instant Offboarding Kill-Switch';
    try {
      const r = await fetch('/api/security/instant-revoke?email=' + encodeURIComponent(actorEmail), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-samyak-user-email': actorEmail },
        body: JSON.stringify({ email: actorEmail, targetEmail: em, reason })
      });
      const j = await r.json();
      if (!r.ok || !j.ok) {
        if (window.toast) window.toast('⚠️ ' + ((j && j.error) || 'Revoke failed'), 'err');
        return;
      }
      if (window.toast) window.toast(`🔒 Revoked ${em} immediately (token v${j.tokenVersion}, 10777 revoked, Drive/Sheet queued).`);
      if (typeof window.quickToggleUserActiveV760 === 'function') {
        try { await window.quickToggleUserActiveV760(em, false); } catch (_e) {}
      } else if (typeof window.renderActiveStage === 'function') {
        window.renderActiveStage();
      }
    } catch (err) {
      if (window.toast) window.toast('⚠️ Network error executing instant revoke.', 'err');
    }
  };

  async function syncSecurityOverlay1062() {
    renderForensicWatermark1062();
    applyAntiScrapingDomShield1062();
  }

  window.addEventListener('samyak:stage-rendered', function () {
    requestAnimationFrame(function () { syncSecurityOverlay1062(); });
  });
})();
