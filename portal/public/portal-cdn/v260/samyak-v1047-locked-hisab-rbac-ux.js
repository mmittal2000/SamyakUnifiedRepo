/* ============================================================================
 * Samyak Unified Master v10.4.7 — Client UX & Locked Hisab Kitab Form Engine
 * - Role-Focused "What Matters Most" Priority Action Bar & Strict Tab Declutter
 * - "HO Expenses / Custodians Settlement Form" + Last-30-Days View-Only Rows
 * - Universal Inline Attachment Preview before Submit (Students R97 / WISH-282000)
 * - Prominent Submit Success/Failure Banner with Ref ID (Students R96 / WISH-987673)
 * - Anti-Scroll-Bounce Guard (WISH-498046) & Zero-Negative Display Guard
 * ============================================================================ */
(function initSamyakV1047UxEngine() {
  if (typeof window === 'undefined' || window.__SAMYAK_V1047_UX_ACTIVE__) return;
  window.__SAMYAK_V1047_UX_ACTIVE__ = true;

  function getActiveEmailV1047() {
    try {
      if (window.STATE && window.STATE.user && window.STATE.user.email) return String(window.STATE.user.email).trim().toLowerCase();
      if (window.STATE && window.STATE.bootstrap && window.STATE.bootstrap.user && window.STATE.bootstrap.user.email) {
        return String(window.STATE.bootstrap.user.email).trim().toLowerCase();
      }
      var ls = localStorage.getItem('samyak_user_email') || localStorage.getItem('smyk_auth_email') || '';
      return String(ls).trim().toLowerCase();
    } catch (_e) {
      return '';
    }
  }

  function getActiveRoleV1047() {
    try {
      if (window.STATE && window.STATE.user && window.STATE.user.role) return String(window.STATE.user.role);
      if (window.STATE && window.STATE.bootstrap && window.STATE.bootstrap.user && window.STATE.bootstrap.user.role) {
        return String(window.STATE.bootstrap.user.role);
      }
    } catch (_e) {}
    return '';
  }

  // 1. Prominent Submit Confirmation Banner (Students R96 / WISH-987673)
  window.showSamyakSubmitBannerV1047 = function (msg, isOk) {
    try {
      var old = document.getElementById('smyk1047SubmitBanner');
      if (old && old.parentNode) old.parentNode.removeChild(old);
      var bar = document.createElement('div');
      bar.id = 'smyk1047SubmitBanner';
      bar.setAttribute('data-tone', isOk === false ? 'err' : 'ok');
      var span = document.createElement('span');
      span.textContent = (isOk === false ? '⚠️ ' : '✅ ') + String(msg || (isOk === false ? 'Submission could not be completed.' : 'Form submitted and synced!'));
      var closeBtn = document.createElement('button');
      closeBtn.type = 'button';
      closeBtn.textContent = '✕';
      closeBtn.style.cssText = 'background:transparent;border:none;color:inherit;font-size:15px;font-weight:700;cursor:pointer;';
      closeBtn.onclick = function () { if (bar.parentNode) bar.parentNode.removeChild(bar); };
      bar.appendChild(span);
      bar.appendChild(closeBtn);
      document.body.appendChild(bar);
      setTimeout(function () { if (bar.parentNode) bar.parentNode.removeChild(bar); }, isOk === false ? 9000 : 6500);
    } catch (_e) {}
  };

  // Wrap global fetch so EVERY form submit POST automatically triggers clear confirmation feedback!
  var _origFetch1047 = window.fetch;
  if (typeof _origFetch1047 === 'function') {
    window.fetch = function (input, init) {
      var urlStr = typeof input === 'string' ? input : (input && input.url ? input.url : '');
      var method = String((init && init.method) || 'GET').toUpperCase();
      var isFormPost = method === 'POST' && (
        urlStr.indexOf('/api/v735/forms/submit') !== -1 ||
        urlStr.indexOf('/api/v1047/hisab-kitab/submit-entry') !== -1 ||
        urlStr.indexOf('/api/v82/onboarding/submit') !== -1 ||
        urlStr.indexOf('/api/v79/branch-cash/submit-smart') !== -1 ||
        urlStr.indexOf('/api/v1047/students/cancellation-request') !== -1 ||
        urlStr.indexOf('/api/v1047/partner-support/tickets') !== -1
      );
      return _origFetch1047.apply(this, arguments).then(function (resp) {
        if (isFormPost) {
          resp.clone().json().then(function (data) {
            if (data && data.ok) {
              var fid = (data.form && data.form.formId) || (data.entry && data.entry.entryId) || (data.ticket && data.ticket.ticketId) || (data.request && data.request.requestId) || data.formId || '';
              window.showSamyakSubmitBannerV1047(
                data.confirmationMessage || data.message || ('Submitted Successfully!' + (fid ? ' Reference ID: ' + fid : '')),
                true
              );
            } else if (data && data.error) {
              window.showSamyakSubmitBannerV1047('Not Submitted: ' + data.error, false);
            }
          }).catch(function () {});
        }
        return resp;
      });
    };
  }

  // 2. Universal Inline Attachment Preview on Every File Input (Students R97 / WISH-282000)
  document.addEventListener('change', function (ev) {
    var inp = ev && ev.target;
    if (!inp || inp.tagName !== 'INPUT' || inp.type !== 'file') return;
    var prevId = inp.getAttribute('data-smyk1047-prev-id');
    if (!prevId) {
      prevId = 'smyk1047Prev_' + Math.random().toString(36).slice(2, 9);
      inp.setAttribute('data-smyk1047-prev-id', prevId);
    }
    var existing = document.getElementById(prevId);
    if (existing && existing.parentNode) existing.parentNode.removeChild(existing);
    if (!inp.files || !inp.files.length) return;

    var file = inp.files[0];
    var box = document.createElement('div');
    box.id = prevId;
    box.className = 'smyk1047-attach-preview';
    var kb = Math.max(1, Math.round(file.size / 1024));

    if (file.type && file.type.indexOf('image/') === 0) {
      var img = document.createElement('img');
      var objUrl = URL.createObjectURL(file);
      img.src = objUrl;
      img.alt = file.name;
      img.title = 'Click to view full attachment in new tab';
      img.onclick = function () { window.open(objUrl, '_blank'); };
      box.appendChild(img);
    }

    var meta = document.createElement('div');
    meta.style.flex = '1';
    meta.innerHTML = '<strong>📎 Attached for Verification:</strong> ' +
      String(file.name).replace(/[<>&]/g, '') + ' <span style="color:#64748b;">(' + kb + ' KB)</span>';
    box.appendChild(meta);

    var clr = document.createElement('button');
    clr.type = 'button';
    clr.textContent = 'Remove';
    clr.style.cssText = 'padding:3px 8px;border-radius:6px;border:1px solid #cbd5e1;background:#fff;cursor:pointer;font-size:11.5px;font-weight:600;';
    clr.onclick = function () {
      inp.value = '';
      if (box.parentNode) box.parentNode.removeChild(box);
    };
    box.appendChild(clr);

    if (inp.parentNode) inp.parentNode.insertBefore(box, inp.nextSibling);
  }, true);

  // 3. Anti-Scroll-Bounce Guard on Filter Pills / Red Status Clicks (WISH-498046)
  document.addEventListener('click', function (ev) {
    var a = ev.target && ev.target.closest && ev.target.closest('a[href="#"]');
    if (a) {
      ev.preventDefault();
    }
  }, true);

  // 3b. Universal Single-Click Submit Lock on ALL Forms across the Portal (Students!R115)
  window.__SAMYAK_FORM_LOCK_ACTIVE_V1052 = true;
  function releaseFormLockV1052(form) {
    if (!form) return;
    form.removeAttribute('data-smyk-submitting');
    form.querySelectorAll('button[type="submit"], input[type="submit"], [data-smyk-submit-btn="1"]').forEach(function (b) {
      if (b.getAttribute('data-smyk-lock-owned') === '1') {
        b.disabled = false;
        b.removeAttribute('data-smyk-lock-owned');
        if (b.dataset.smykOrigLabel) {
          b.textContent = b.dataset.smykOrigLabel;
          delete b.dataset.smykOrigLabel;
        }
      }
    });
  }
  document.addEventListener('submit', function (ev) {
    var form = ev && ev.target;
    if (!form || form.tagName !== 'FORM') return;
    if (form.getAttribute('data-smyk-submitting') === '1') {
      ev.preventDefault();
      ev.stopImmediatePropagation();
      return;
    }
    form.setAttribute('data-smyk-submitting', '1');
    form.querySelectorAll('button[type="submit"], input[type="submit"], [data-smyk-submit-btn="1"]').forEach(function (b) {
      if (!b.disabled) {
        b.setAttribute('data-smyk-lock-owned', '1');
        b.disabled = true;
        if (b.tagName === 'BUTTON' && !b.dataset.smykOrigLabel) {
          b.dataset.smykOrigLabel = b.textContent || 'Submit';
          b.textContent = '⏳ Submitting...';
        }
      }
    });
    setTimeout(function () { releaseFormLockV1052(form); }, 10000);
  }, true);
  // Also guard rapid double-click on standalone submit buttons (e.g. onclick="submit...")
  document.addEventListener('click', function (ev) {
    var btn = ev && ev.target && ev.target.closest && ev.target.closest('button[type="submit"], [data-smyk-single-click="1"], #smyk751SubmitFormBtn, #smyk1047SubmitHoBtn');
    if (!btn) return;
    if (btn.disabled || btn.getAttribute('data-smyk-submitting') === '1') {
      ev.preventDefault();
      ev.stopImmediatePropagation();
      return;
    }
    var nowMs = Date.now();
    var lastTap = Number(btn.getAttribute('data-smyk-last-tap-ms') || 0);
    if (lastTap && (nowMs - lastTap) < 1200) {
      ev.preventDefault();
      ev.stopImmediatePropagation();
      return;
    }
    btn.setAttribute('data-smyk-last-tap-ms', String(nowMs));
  }, true);

  // 4. "HO Expenses / Custodians Settlement Form" + Last-30-Days View-Only Modal
  window.openHoExpensesCustodianModalV1047 = function (defaultTab) {
    var em = getActiveEmailV1047();
    var oldM = document.getElementById('smyk1047HoHisabModal');
    if (oldM && oldM.parentNode) oldM.parentNode.removeChild(oldM);

    var wrap = document.createElement('div');
    wrap.id = 'smyk1047HoHisabModal';
    wrap.className = 'smyk1047-modal-backdrop';
    wrap.innerHTML =
      '<div class="smyk1047-modal-card">' +
        '<div style="display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid #e2e8f0;padding-bottom:10px;">' +
          '<div>' +
            '<div style="font-size:16px;font-weight:800;color:#0f172a;">🧾 HO Expenses / Custodians Settlement Form</div>' +
            '<div style="font-size:12px;color:#475569;">Locked Hisab Kitab Sheet Bridge · Zero-Negative Balance Guard · Last 30 Days View-Only Rows</div>' +
          '</div>' +
          '<button type="button" id="smyk1047CloseHoModal" style="border:1px solid #cbd5e1;background:#f8fafc;border-radius:8px;padding:5px 11px;font-weight:700;cursor:pointer;">Close ✕</button>' +
        '</div>' +
        '<div id="smyk1047HoBalStrip" style="margin-top:10px;padding:9px 12px;background:#ecfdf5;border:1px solid #a7f3d0;border-radius:10px;font-size:12.5px;font-weight:700;color:#065f46;">Loading live locked Hisab Kitab balance...</div>' +
        '<form id="smyk1047HoForm" class="smyk1047-form-grid">' +
          '<div class="smyk1047-field"><label>Custodian *</label><select id="smyk1047Cust" required></select></div>' +
          '<div class="smyk1047-field"><label>Transaction Type *</label>' +
            '<select id="smyk1047Type" required>' +
              '<option value="HO_EXPENSE_PAID">HO / Vendor Expense Paid (Outflow)</option>' +
              '<option value="BANK_CDM_DEPOSIT">Bank / CDM Cash Deposit (Outflow)</option>' +
              '<option value="INTER_CUSTODIAN_TRANSFER">Inter-Custodian Cash Handover</option>' +
              '<option value="CASH_IN_RECEIVED">Cash Received at HO</option>' +
            '</select>' +
          '</div>' +
          '<div class="smyk1047-field"><label>Amount (₹) * (Zero-Negative Checked)</label><input type="number" id="smyk1047Amt" min="1" step="0.5" placeholder="e.g. 2500" required /></div>' +
          '<div class="smyk1047-field"><label>Purpose Category *</label>' +
            '<select id="smyk1047Cat" required>' +
              '<option value="UtilityExpense">UtilityExpense</option>' +
              '<option value="Rent">Rent</option>' +
              '<option value="Traveling">Traveling</option>' +
              '<option value="OfficeMaintenance">OfficeMaintenance</option>' +
              '<option value="PrintingStationery">PrintingStationery</option>' +
              '<option value="MonthlySalary">MonthlySalary</option>' +
              '<option value="CashtoBank">CashtoBank (IDFC / ICICI / AU)</option>' +
              '<option value="RecdfromBranch">RecdfromBranch</option>' +
              '<option value="Fees to HO">Fees to HO</option>' +
              '<option value="InterCustodian">InterCustodian</option>' +
              '<option value="Others">Others</option>' +
            '</select>' +
          '</div>' +
          '<div class="smyk1047-field"><label>From / To Person or Vendor *</label><input type="text" id="smyk1047Person" placeholder="Vendor / Bank / Person Name" required /></div>' +
          '<div class="smyk1047-field"><label>For Branch / Cost Center *</label><input type="text" id="smyk1047Branch" value="CO" required /></div>' +
          '<div class="smyk1047-field" id="smyk1047ToCustWrap" style="display:none;"><label>Receiving HQ Custodian *</label>' +
            '<select id="smyk1047ToCust"><option value="">-- Select Custodian --</option><option>Shankar</option><option>Zahid</option><option>Anand</option><option>Ankit</option><option>Rakesh</option><option>Krishna</option><option>Sarwar</option><option>Dev</option><option>Ajit</option><option>Ranjeet</option></select>' +
          '</div>' +
          '<div class="smyk1047-field"><label>Bank UTR / CDM Slip / Bill No. *</label><input type="text" id="smyk1047Utr" placeholder="Mandatory for Bank Deposit / Bill Ref" /></div>' +
          '<div class="smyk1047-field"><label>Bill / Deposit Slip Proof (Previewed)</label><input type="file" id="smyk1047ProofFile" accept="image/*,application/pdf" /></div>' +
          '<div class="smyk1047-field" style="grid-column:1 / -1;"><label>Detailed Narration *</label><input type="text" id="smyk1047Narr" placeholder="Exact purpose & bill/deposit details (syncs to locked Hisab Kitab)" required /></div>' +
          '<div style="grid-column:1 / -1;display:flex;justify-content:flex-end;gap:10px;margin-top:4px;">' +
            '<button type="submit" id="smyk1047SubmitHoBtn" style="background:#059669;color:#fff;border:none;border-radius:9px;padding:9px 18px;font-size:13px;font-weight:800;cursor:pointer;">✓ Validate & Post to Locked Hisab Kitab</button>' +
          '</div>' +
        '</form>' +
        '<div style="margin-top:16px;border-top:1px solid #e2e8f0;padding-top:12px;">' +
          '<div style="font-size:13.5px;font-weight:800;color:#0f172a;">📒 Last 30 Days Custodian Ledger (View-Only · Locked Sheet Parity)</div>' +
          '<div id="smyk1047Ledger30dWrap" style="max-height:260px;overflow-y:auto;margin-top:6px;font-size:12px;color:#475569;">Loading 30-day rows...</div>' +
        '</div>' +
      '</div>';

    document.body.appendChild(wrap);
    document.getElementById('smyk1047CloseHoModal').onclick = function () {
      if (wrap.parentNode) wrap.parentNode.removeChild(wrap);
    };
    document.getElementById('smyk1047Type').onchange = function () {
      var v = this.value;
      document.getElementById('smyk1047ToCustWrap').style.display = v === 'INTER_CUSTODIAN_TRANSFER' ? 'block' : 'none';
    };

    function refreshLedger30d() {
      fetch('/api/v1047/hisab-kitab/custodian-ledger-30d?email=' + encodeURIComponent(em))
        .then(function (r) { return r.json(); })
        .then(function (d) {
          if (!d || !d.ok) {
            document.getElementById('smyk1047HoBalStrip').textContent = (d && d.error) || 'Restricted to HQ Custodians, Accounts & CMD.';
            return;
          }
          var bals = d.custodianBalancesRs || {};
          var cSel = document.getElementById('smyk1047Cust');
          cSel.innerHTML = '';
          Object.keys(bals).forEach(function (cn) {
            var opt = document.createElement('option');
            opt.value = cn;
            opt.textContent = cn + ' (Live Cash: ₹' + Number(bals[cn] || 0).toLocaleString('en-IN') + ')';
            cSel.appendChild(opt);
          });
          document.getElementById('smyk1047HoBalStrip').textContent =
            '🔒 Sheet Locked Against Manual Edits · Scope: ' + d.viewerScope +
            ' · Live Cash-in-Hand: ₹' + Number(d.totalVisibleBalanceRs || 0).toLocaleString('en-IN') +
            ' (Cutoff: ' + d.cutoff30DaysYmd + ' -> Today · Max 30 Days View-Only)';

          var rows = d.rows || [];
          if (!rows.length) {
            document.getElementById('smyk1047Ledger30dWrap').textContent = 'No transactions in the last 30 days for this custodian.';
            return;
          }
          var canAudit = Boolean(d.directSheetLinkAllowed);
          var html = '<table class="smyk1047-table"><thead><tr><th>Date</th><th>Custodian</th><th>Person/Ref</th><th>Category & Narration</th><th>+Recd</th><th>-Spent</th><th>Balance</th><th>Audit</th></tr></thead><tbody>';
          rows.slice(0, 80).forEach(function (r) {
            var auditCell = r.checkedStatus === 'YES'
              ? '<span style="color:#059669;font-weight:700;">✓ Checked</span>'
              : (r.checkedStatus === 'SEED_HISTORIC'
                ? '<span style="color:#475569;font-weight:700;" title="v12.1.40: static seed row, excluded from CMD Approvals">🗄 Historic</span>'
                : (canAudit
                  ? '<button type="button" data-audit-id="' + r.entryId + '" style="background:#2563eb;color:#fff;border:none;border-radius:5px;padding:2px 7px;font-size:11px;cursor:pointer;">Approve ✓</button>'
                  : '<span style="color:#d97706;font-weight:700;">⏳ Pending</span>'));
            html += '<tr>' +
              '<td>' + (r.dateFormatted || r.dateYmd) + '</td>' +
              '<td><strong>' + r.custodian + '</strong></td>' +
              '<td>' + String(r.fromToPerson || '').replace(/[<>&]/g, '') + '</td>' +
              '<td><strong>' + r.purposeCategory + ':</strong> ' + String(r.narration || '').slice(0, 75).replace(/[<>&]/g, '') + '</td>' +
              '<td style="color:#059669;font-weight:700;">' + (r.amountReceivedRs > 0 ? '+₹' + r.amountReceivedRs.toLocaleString('en-IN') : '—') + '</td>' +
              '<td style="color:#b45309;font-weight:700;">' + (r.amountSpentRs > 0 ? '-₹' + r.amountSpentRs.toLocaleString('en-IN') : '—') + '</td>' +
              '<td style="font-weight:800;">₹' + Math.max(0, Number(r.balanceAfterRs || 0)).toLocaleString('en-IN') + '</td>' +
              '<td>' + auditCell + '</td>' +
              '</tr>';
          });
          html += '</tbody></table>';
          var lWrap = document.getElementById('smyk1047Ledger30dWrap');
          lWrap.innerHTML = html;
          lWrap.querySelectorAll('[data-audit-id]').forEach(function (btn) {
            btn.onclick = function () {
              var eid = btn.getAttribute('data-audit-id');
              fetch('/api/v1047/hisab-kitab/audit-check', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email: em, entryId: eid, decision: 'YES' })
              }).then(function () { refreshLedger30d(); });
            };
          });
        })
        .catch(function () {});
    }

    refreshLedger30d();
    if (defaultTab === 'LEDGER_ONLY') {
      document.getElementById('smyk1047HoForm').style.display = 'none';
    }

    var hoFormEl = document.getElementById('smyk1047HoForm');
    hoFormEl.onsubmit = function (ev) {
      ev.preventDefault();
      if (hoFormEl.getAttribute('data-smyk-ho-inflight') === '1') return;
      hoFormEl.setAttribute('data-smyk-ho-inflight', '1');
      var btn = document.getElementById('smyk1047SubmitHoBtn');
      btn.disabled = true;
      btn.textContent = 'Posting to Locked Hisab Kitab...';
      var fInp = document.getElementById('smyk1047ProofFile');
      var proofMeta = (fInp && fInp.files && fInp.files[0]) ? ('FILE:' + fInp.files[0].name + ':' + fInp.files[0].size) : '';
      var idemKey = 'HOHISAB-' + Date.now() + '-' + Math.random().toString(36).slice(2, 8);
      var payload = {
        email: em,
        idempotencyKey: idemKey,
        custodian: document.getElementById('smyk1047Cust').value,
        entryType: document.getElementById('smyk1047Type').value,
        amountRs: Number(document.getElementById('smyk1047Amt').value || 0),
        purposeCategory: document.getElementById('smyk1047Cat').value,
        fromToPerson: document.getElementById('smyk1047Person').value,
        forBranch: document.getElementById('smyk1047Branch').value,
        toCustodian: document.getElementById('smyk1047ToCust').value,
        utrOrSlipRef: document.getElementById('smyk1047Utr').value,
        proofUrl: proofMeta,
        narration: document.getElementById('smyk1047Narr').value
      };
      fetch('/api/v1047/hisab-kitab/submit-entry', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Idempotency-Key': idemKey },
        body: JSON.stringify(payload)
      })
        .then(function (r) { return r.json(); })
        .then(function (d) {
          hoFormEl.removeAttribute('data-smyk-ho-inflight');
          releaseFormLockV1052(hoFormEl);
          btn.disabled = false;
          btn.textContent = '✓ Validate & Post to Locked Hisab Kitab';
          if (d && d.ok) {
            document.getElementById('smyk1047Amt').value = '';
            document.getElementById('smyk1047Narr').value = '';
            document.getElementById('smyk1047Utr').value = '';
            refreshLedger30d();
          }
        })
        .catch(function () {
          hoFormEl.removeAttribute('data-smyk-ho-inflight');
          releaseFormLockV1052(hoFormEl);
          btn.disabled = false;
          btn.textContent = '✓ Validate & Post to Locked Hisab Kitab';
        });
    };
  };

  // 5. Role-Focused "What Matters Most" Priority Action Bar & Safe Top-Nav Decluttering (v10.5.3 + v10.6.4: zero CLS jitter, coalesced fetch, collapses redundant strip when #smyk1063MyTodayStrip is active!)
  var __v1047PriorityBarInterval = null;
  var __v1047InFlight = false;
  var __v1047LastKey = '';
  function mountWhatMattersMostBarV1047() {
    var em = getActiveEmailV1047();
    if (!em || __v1047InFlight) return;
    // Wait for bootstrap viewer before calling so we never fire a duplicate pre-login request
    if (!(window.STATE && window.STATE.bootstrap && window.STATE.bootstrap.viewer)) return;
    var hdr = document.getElementById('smyk700AppleHeader');
    if (!hdr) return;
    var roleNow = getActiveRoleV1047();
    var reqKey = em + '|' + roleNow;
    if (document.getElementById('smyk1047PriorityBar') && __v1047LastKey === reqKey) {
      if (__v1047PriorityBarInterval) {
        clearInterval(__v1047PriorityBarInterval);
        __v1047PriorityBarInterval = null;
      }
      return;
    }
    __v1047InFlight = true;
    __v1047LastKey = reqKey;

    var url1047 = '/api/v1047/ux/what-matters-most?email=' + encodeURIComponent(em) + '&role=' + encodeURIComponent(roleNow);
    var fetchP = (typeof window.samyakCoalescedFetchV1064 === 'function')
      ? window.samyakCoalescedFetchV1064(url1047, {}, 60000)
      : fetch(url1047).then(function (r) { return r.json(); });

    fetchP
      .then(function (cfg) {
        __v1047InFlight = false;
        if (!cfg || !cfg.ok) return;

        // Declutter top navigation pills ONLY for restricted roles — NEVER hide CMD/Sub-Admin tabs, HELP_UNIFIED, AUTOMATION, MENU, or STUDENTS for counselor/admission roles!
        var isFullAdminProfile = (cfg.roleProfile === 'CMD_SUPERADMIN' || cfg.roleProfile === 'SUB_ADMIN_FULL_ACTION');
        if (Array.isArray(cfg.allowedTopTabs) && cfg.allowedTopTabs.length > 0 && !isFullAdminProfile) {
          var allowedSet = { MENU: true, HELP_UNIFIED: true, AUTOMATION: true };
          if (typeof window.isV10777ChatPermittedUi === 'function' && window.isV10777ChatPermittedUi()) {
            allowedSet.CHAT_10777 = true;
          }
          cfg.allowedTopTabs.forEach(function (t) { allowedSet[String(t).toUpperCase()] = true; });
          var roleLow = String(getActiveRoleV1047() || '').toLowerCase();
          var isFranTeam1047 = typeof window.isFranchiseTeamMemberUi === 'function' && window.isFranchiseTeamMemberUi();
          if (isFranTeam1047) {
            delete allowedSet.LEADS;
            delete allowedSet.STUDENTS;
            allowedSet.FRANCHISE = true;
          } else if (/(counselor|counsellor|branch|center\s*head|centre\s*head|partner|sub-?admin|admin|cmd|due|operation|telecaller|front\s*desk)/.test(roleLow)) {
            allowedSet.STUDENTS = true;
          }
          allowedSet.FORMS = true;
          allowedSet.MENU = true;
          if (allowedSet.FRANCHISE || /(partner|sub-?admin|admin|cmd|franchise|account)/i.test(roleLow)) {
            allowedSet.PARTNERS = true;
          }
          document.querySelectorAll('#smyk700TopNavBar [data-tab]').forEach(function (btn) {
            var tb = String(btn.getAttribute('data-tab') || '').toUpperCase();
            if (tb && tb !== 'FORMS' && tb !== 'MENU' && !allowedSet[tb]) {
              if (btn.style.display !== 'none') btn.style.display = 'none';
            } else if (tb && allowedSet[tb] && btn.style.display === 'none') {
              btn.style.display = '';
            }
          });
        }

        if (document.getElementById('smyk1047PriorityBar')) return;
        var bar = document.createElement('section');
        bar.id = 'smyk1047PriorityBar';
        bar.setAttribute('aria-label', 'What Matters Most Quick Actions');
        // [v10.6.4] Collapse redundant bar above #smyk1063MyTodayStrip so primary working area stays above the fold!
        if (document.getElementById('smyk1063MyTodayStrip')) {
          bar.className = 'smyk1064-collapsed';
        }
        var titleDiv = document.createElement('div');
        titleDiv.className = 'smyk1047-prio-title';
        titleDiv.textContent = '⚡ ' + (cfg.headline || 'What Matters Most');
        var actsDiv = document.createElement('div');
        actsDiv.className = 'smyk1047-prio-actions';

        (cfg.primaryActions || []).forEach(function (act) {
          var b = document.createElement('button');
          b.type = 'button';
          b.className = 'smyk1047-prio-btn';
          b.setAttribute('data-hl', act.highlight || 'blue');
          b.innerHTML = String(act.label || '') + (act.badge ? ' <span class="smyk1047-prio-badge">' + act.badge + '</span>' : '');
          b.onclick = function () {
            if (act.action === 'OPEN_HO_HISAB_MODAL' || act.action === 'OPEN_HO_HISAB_AUDIT') {
              window.openHoExpensesCustodianModalV1047('FORM');
            } else if (act.action === 'OPEN_MY_30D_HISAB') {
              window.openHoExpensesCustodianModalV1047('LEDGER_ONLY');
            } else if (act.action === 'OPEN_ONB_CONSOLE_V12143' && typeof window.openOnboardingConsoleV12143 === 'function') {
              window.openOnboardingConsoleV12143(); // v12.1.43 Gate 158
            } else if (act.action === 'OPEN_ONB_CONSOLE_V12143' && typeof window.navV700 === 'function') {
              window.navV700('TASKS', 'ADMIN_PENDING');
            } else if (act.action === 'OPEN_PARTNER_TICKET_MODAL') {
              if (typeof window.openPartnerSupportTicketModalV780 === 'function') {
                window.openPartnerSupportTicketModalV780();
              } else if (typeof window.openPortalWishModalV710 === 'function') {
                window.openPortalWishModalV710('PARTNER_SUPPORT');
              } else if (typeof window.navV700 === 'function') {
                window.navV700('FRANCHISE', 'PARTNER_SUPPORT');
              }
            } else if (act.openForm && typeof window.openOperationalFormV751 === 'function') {
              window.openOperationalFormV751(act.openForm);
            } else if (act.openForm && typeof window.openFormModalV735 === 'function') {
              window.openFormModalV735(act.openForm);
            } else if (act.jumpTab && typeof window.navV700 === 'function') {
              window.navV700(act.jumpTab, act.jumpSubTab || undefined);
            }
          };
          actsDiv.appendChild(b);
        });

        bar.appendChild(titleDiv);
        bar.appendChild(actsDiv);
        bar.style.cssText = 'display:flex;align-items:center;justify-content:space-between;gap:8px;padding:4px 14px;min-height:34px;max-height:38px;overflow-x:auto;overflow-y:hidden;white-space:nowrap;border-bottom:1px solid #e2e8f0;background:#f8fafc;contain:layout style;';
        var slot1061 = document.getElementById('smyk1061StaticRibbonHost');
        if (!slot1061 && hdr.parentNode) {
          slot1061 = document.createElement('div');
          slot1061.id = 'smyk1061StaticRibbonHost';
          slot1061.style.cssText = 'width:100%;contain:layout style;';
          hdr.parentNode.insertBefore(slot1061, hdr.nextSibling);
        }
        if (slot1061) {
          // Never wipe #smyk700OfflineBanner if present in slot1061
          var existingOff = document.getElementById('smyk700OfflineBanner');
          if (!existingOff) {
            slot1061.appendChild(bar);
          } else {
            slot1061.appendChild(bar);
          }
        } else if (hdr.parentNode) {
          hdr.parentNode.insertBefore(bar, hdr.nextSibling);
        }
      })
      .catch(function () { __v1047InFlight = false; });
  }

  // CLS=0: Mount once cleanly on stage-rendered (zero pre-login duplicate fetch, zero 3s polling interval!)
  window.addEventListener('samyak:stage-rendered', function () {
    if (getActiveEmailV1047()) {
      requestAnimationFrame(mountWhatMattersMostBarV1047);
    }
  });
})();
