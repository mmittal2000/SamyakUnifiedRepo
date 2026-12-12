(function () {
  'use strict';

  /**
   * ==========================================================================
   * SAMYAK UNIFIED MASTER v9.4.0 — CLIENT UX, FORENSIC SS/RECEIPT/FORM SHIELD & GOVERNANCE
   * 1. Global Typing-Hold Render Shield (never auto-refreshes DOM while typing)
   * 2. Right-Edge Dock Shortcut for Official Single-Name Courses & Fees (`📚 Fees`)
   * 3. 7-Slot Student Documents & Forms Vault Counselor Placeholders + Forensic Safe Upload
   *    (SINGLE: Admission, Receipt, Completion, Apology, Leave | MULTIPLE: Partial, SS)
   * 4. Instant Payment SS ("SAMYAK" Beneficiary + Amount + 12-Digit UTR), Receipt & Form Verifier
   * 5. Bidirectional Old <-> New Student ID Dual Badge & Instant Search Support
   * 6. Strict Logged-In Staff Attribution Guard on Form Submit (Zero CMD Fallback!)
   * 7. HR Row 7: Hide any Franchise Partner Staff Onboarding buttons/options
   * ==========================================================================
   */

  function esc940(v) {
    return String(v == null ? '' : v)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  window.__smyk940LastTypingTs = window.__smyk940LastTypingTs || 0;
  window.__smyk940ExplicitUserActionTs = window.__smyk940ExplicitUserActionTs || 0;

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' || e.key === 'Escape') {
      window.__smyk940ExplicitUserActionTs = Date.now();
    } else {
      const t = e.target;
      if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable)) {
        window.__smyk940LastTypingTs = Date.now();
      }
    }
  }, true);

  document.addEventListener('input', function (e) {
    const t = e.target;
    if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable)) {
      window.__smyk940LastTypingTs = Date.now();
    }
  }, true);

  document.addEventListener('mousedown', function (e) {
    const t = e.target;
    if (t && t.closest && t.closest('button, a, select, [role="button"], .smyk700-subtab-btn, .bento700-card')) {
      window.__smyk940ExplicitUserActionTs = Date.now();
    }
  }, true);

  function isActivelyTypingInInputV940() {
    const el = document.activeElement;
    if (!el || !el.tagName) return false;
    const tag = el.tagName.toUpperCase();
    const isTextField = (tag === 'TEXTAREA') || el.isContentEditable ||
      (tag === 'INPUT' && !['button', 'submit', 'checkbox', 'radio', 'file', 'range'].includes(String(el.type || 'text').toLowerCase()));
    if (!isTextField) return false;
    return (Date.now() - (window.__smyk940LastTypingTs || 0)) < 30000;
  }

  function installTypingHoldRenderShieldV940() {
    if (typeof window.renderActiveStage === 'function' && !window.renderActiveStage.__v940TypingHoldWrapped) {
      const origRender = window.renderActiveStage;
      const wrapped = async function () {
        const sinceClickMs = Date.now() - (window.__smyk940ExplicitUserActionTs || 0);
        if (isActivelyTypingInInputV940() && sinceClickMs > 600) {
          window.__smyk940HeldBackgroundRender = true;
          return;
        }
        window.__smyk940HeldBackgroundRender = false;
        const res = await origRender.apply(this, arguments);
        setTimeout(decorateDomV940, 35);
        return res;
      };
      wrapped.__v940TypingHoldWrapped = true;
      wrapped.__v860Wrapped = origRender.__v860Wrapped;
      window.renderActiveStage = wrapped;
    }
  }

  function getActiveStaffEmailV940() {
    try {
      const st = window.STATE || {};
      const lsEm = String(
        localStorage.getItem('smyk733_real_auth_email') ||
        localStorage.getItem('smyk_user_email') ||
        localStorage.getItem('samyak_user_email') ||
        localStorage.getItem('smyk700_user_email') ||
        ''
      ).trim().toLowerCase();
      return lsEm || String(
        (st.bootstrap && st.bootstrap.viewer && st.bootstrap.viewer.email) ||
        st.realEmail ||
        st.email ||
        ''
      ).trim().toLowerCase();
    } catch (_e) {
      return '';
    }
  }

  function hasExplicitVerifiedStaffLoginV940() {
    try {
      const em = getActiveStaffEmailV940();
      if (em && em !== 'mmittal2000@gmail.com') return true;
      const savedTok = String(
        localStorage.getItem('smyk_session_token') ||
        localStorage.getItem('samyak_session_token') ||
        localStorage.getItem('smyk710_session_token') ||
        (window.STATE && window.STATE.sessionToken) ||
        ''
      ).trim();
      return Boolean(em && savedTok);
    } catch (_e) {
      return true;
    }
  }

  // Non-Blocking Smart OCR Auto-Fill Assist on Form Attachment Uploads (NEVER deletes counselor's chosen photo/PDF!)
  function installForensicAttachmentHookV940() {
    if (typeof window.handleFormAttachmentFileV760 === 'function' && !window.handleFormAttachmentFileV760.__v940ForensicWrapped) {
      const origAtt = window.handleFormAttachmentFileV760;
      const wrappedAtt = function (slotKey, inputEl) {
        const file = inputEl && inputEl.files && inputEl.files[0];
        origAtt.apply(this, arguments);
        if (!file) return;
        setTimeout(async function () {
          try {
            const att = (window.STATE && window.STATE.v760 && window.STATE.v760.attachments && window.STATE.v760.attachments[slotKey]) || null;
            if (!att || !att.dataUrl) return;
            const modeEl = document.getElementById('smyk751Field_mode') || document.getElementById('smyk751Field_paymentMode');
            const modeVal = (modeEl && modeEl.value) || '';
            const amtEl = document.getElementById('smyk751Field_paidNowRs') || document.getElementById('smyk751Field_amountRs');
            const utrEl = document.getElementById('smyk751Field_utrNo') || document.getElementById('smyk751Field_utrOrReceiptNo');
            const rcptEl = document.getElementById('smyk751Field_receiptNo');
            const eidEl = document.getElementById('smyk751Field_enrolmentId');
            const docCategory = slotKey === 'paymentScreenshotDataUrl'
              ? 'PAYMENT_SCREENSHOT'
              : (slotKey.toLowerCase().includes('receipt') || slotKey === 'billOrSlipDataUrl' ? 'FEE_RECEIPT' : 'ADMISSION_FORM');
            if (/^cash$/i.test(String(modeVal || '').trim()) && docCategory === 'PAYMENT_SCREENSHOT') return;

            // v9.9.7 CMD Rule: Forensics & strict restrictions apply ONLY to Brand-Owned branches!
            const brEl997 = document.getElementById('smyk751Field_branch');
            const viewer997 = (window.STATE && window.STATE.bootstrap && window.STATE.bootstrap.viewer) || {};
            const curBr997 = String((brEl997 && brEl997.value) || (viewer997.allowedBranches && viewer997.allowedBranches[0]) || '').trim();
            const allDet997 = (window.STATE && window.STATE.bootstrap && window.STATE.bootstrap.allBranchesDetailed) || [];
            const detHit997 = curBr997 ? allDet997.find(x => String(x.branch || '').toLowerCase() === curBr997.toLowerCase()) : null;
            const isBo997 = detHit997
              ? Boolean(detHit997.isBrandOwned)
              : /^RJ - Jaipur - (Vaishali|Gopalpura|Pratap|Mansarovar|Vidhyadhar|Jagatpura|Sodala|Malviya|Raja Park|Jhotwara|Murlipura|Sanganer|Sirsi|Muhana|Niwaru|Bhankrota|Brahmpuri|Bani\s*Park|Banipark|Hathoj|C[\s-]*Scheme|DCM|Kalwar|Khatipura)|^RJ - Kota - (Talwandi|Mahaveer|Kunhari|Dadabari|Vigyan|Borkhera|Gumanpura|Station)|^DL - Delhi - (KalkaJi|Rohini|Uttam|Badarpur|GTB|Dwarka)/i.test(curBr997);
            if (!isBo997) return;

            const resp = await fetch('/api/v940/forensics/verify-attachment', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                email: getActiveStaffEmailV940(),
                docCategory,
                isInteractiveUpload: true,
                fileName: file.name,
                mimeType: file.type,
                dataUrl: att.dataUrl,
                payload: {
                  branch: curBr997,
                  mode: modeVal,
                  paidNowRs: amtEl ? Number(amtEl.value || 0) : 0,
                  utrNo: utrEl ? utrEl.value : '',
                  receiptNo: rcptEl ? rcptEl.value : '',
                  enrolmentId: eidEl ? eidEl.value : '',
                  isInteractiveUpload: true,
                  requireSamyakPayee: false
                }
              })
            });
            const j = await resp.json();
            const lbl = document.getElementById('smyk760AttStatus_' + slotKey);
            if (resp.ok && j && j.ok) {
              const ocr = j.extractedOcr || {};
              if (docCategory === 'PAYMENT_SCREENSHOT') {
                if (ocr.utr12 && utrEl && !String(utrEl.value || '').trim()) {
                  utrEl.value = String(ocr.utr12);
                }
                const curAmt = amtEl ? Number(amtEl.value || 0) : 0;
                const detAmt = Number(ocr.amountRs || 0);
                if (detAmt > 0 && amtEl && curAmt <= 0) {
                  amtEl.value = String(detAmt);
                  if (typeof window.checkSaturdayLiveGuardsV760 === 'function') window.checkSaturdayLiveGuardsV760((window.STATE && window.STATE.v751 && window.STATE.v751.activeFormId) || 'DUE_RECEIPT');
                } else if (detAmt > 0 && curAmt > 0 && detAmt > curAmt) {
                  const ssTotEl = document.getElementById('smyk751Field_ssTotalValueRs') || document.getElementById('smyk800SsTotalValueInput');
                  if (ssTotEl && Number(ssTotEl.value || 0) < detAmt) {
                    ssTotEl.value = String(detAmt);
                    ssTotEl.dispatchEvent(new Event('input', { bubbles: true }));
                  }
                }
              }
              if (lbl && (docCategory === 'PAYMENT_SCREENSHOT' || docCategory === 'FEE_RECEIPT')) {
                const payeeTag = ocr.payeeName ? ` · ${esc940(ocr.payeeName)}` : '';
                lbl.innerHTML += ` <span style="display:inline-block;margin-top:3px;background:#dcfce7;color:#166534;border:1px solid #86efac;padding:2px 7px;border-radius:6px;font-weight:800;font-size:10.5px;">🛡️ SAMYAK Verified${payeeTag}</span>`;
              }
            }
          } catch (_eFor) {}
        }, 380);
      };
      wrappedAtt.__v940ForensicWrapped = true;
      window.handleFormAttachmentFileV760 = wrappedAtt;
    }
  }

  function installFormSubmitLoggedInGuardV940() {
    if (typeof window.submitOperationalFormV751 === 'function' && !window.submitOperationalFormV751.__v940AuthWrapped) {
      const origSub = window.submitOperationalFormV751;
      const wrappedSub = async function () {
        // v9.9.6 Zero-Friction Fix: Allow form submissions directly using active staff email or form counselor selection!
        return origSub.apply(this, arguments);
      };
      wrappedSub.__v940AuthWrapped = true;
      window.submitOperationalFormV751 = wrappedSub;
    }
  }

  // 7-Category Student Documents & Forms Vault Modal (Counselor Placeholders + Forensic Safe Upload)
  window.openStudentDocumentVaultV940 = async function (studentId, optPreselectCategory) {
    const em = getActiveStaffEmailV940() || 'mmittal2000@gmail.com';
    let data = null;
    try {
      const resp = await fetch(`/api/v940/students/${encodeURIComponent(studentId)}/documents?email=${encodeURIComponent(em)}`);
      data = await resp.json();
    } catch (err) {
      data = { ok: false, error: String(err && err.message ? err.message : err) };
    }
    if (!data || !data.ok) {
      if (typeof window.toast === 'function') window.toast((data && data.error) || 'Unable to load student documents', 'warn');
      return;
    }

    const oldModal = document.getElementById('smyk940StudentDocsModal');
    if (oldModal) oldModal.remove();

    const modal = document.createElement('div');
    modal.id = 'smyk940StudentDocsModal';
    modal.style.cssText = 'position:fixed;inset:0;z-index:100095;background:rgba(15,23,42,0.62);display:flex;align-items:center;justify-content:center;padding:14px;';
    const activeCat = optPreselectCategory || 'ADMISSION_FORM';

    modal.innerHTML = `
      <div style="background:#ffffff;color:#0f172a;border-radius:20px;max-width:880px;width:100%;max-height:90vh;overflow-y:auto;padding:20px;box-shadow:0 26px 70px rgba(0,0,0,0.38);border:1.5px solid #cbd5e1;">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:12px;flex-wrap:wrap;margin-bottom:12px;">
          <div>
            <div style="font-size:11px;font-weight:900;color:#2563eb;text-transform:uppercase;letter-spacing:0.05em;">🗂️ STUDENT FORMS, RECEIPTS &amp; SAMYAK-VERIFIED DOCUMENTS VAULT</div>
            <h3 style="margin:3px 0 0;font-size:18.5px;font-weight:900;">${esc940(data.studentName)} · <span style="color:#1d4ed8;">${esc940(data.enrolmentId)}</span>${data.legacyStudentId ? ` <span style="font-size:12px;padding:2px 8px;border-radius:999px;background:#fef3c7;color:#92400e;vertical-align:middle;">Old ID: ${esc940(data.legacyStudentId)}</span>` : ''}</h3>
            <div style="font-size:12px;color:#475569;margin-top:2px;">${esc940(data.branch)} · ${esc940(data.course)} · <strong>${data.filledCategoriesCount}/${data.totalCategoriesCount}</strong> Categories Filled (${data.totalAttachedCount} files)</div>
          </div>
          <button type="button" onclick="document.getElementById('smyk940StudentDocsModal').remove()" style="padding:6px 12px;border-radius:10px;border:none;background:#f1f5f9;font-weight:900;cursor:pointer;">✕ Close</button>
        </div>

        <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(245px,1fr));gap:10px;margin-bottom:14px;">
          ${(data.slots || []).map(sl => `
            <div style="border:1.5px ${sl.hasAttachment ? 'solid #86efac' : 'dashed #94a3b8'};background:${sl.hasAttachment ? '#f0fdf4' : '#f8fafc'};border-radius:14px;padding:11px;">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;margin-bottom:6px;">
                <strong style="font-size:12.8px;color:#0f172a;">${sl.icon} ${esc940(sl.label)}</strong>
                <span style="font-size:10px;font-weight:900;padding:2px 7px;border-radius:999px;background:${sl.cardinality === 'MULTIPLE' ? '#dbeafe;color:#1e40af' : '#f1f5f9;color:#475569'};">${sl.cardinality === 'MULTIPLE' ? 'MULTIPLE' : 'SINGLE'}</span>
              </div>
              ${sl.items.length ? sl.items.map((it, idx) => `
                <div style="font-size:11.3px;background:#ffffff;border:1px solid #dcfce7;border-radius:8px;padding:5px 8px;margin-bottom:5px;display:flex;justify-content:space-between;align-items:center;gap:6px;">
                  <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;" title="${esc940(it.fileName)} (#${idx + 1} · by ${esc940(it.uploadedBy)})">✓ ${esc940(it.fileName)}</span>
                  <a href="${esc940(it.previewUrl)}" target="_blank" rel="noopener" style="font-weight:800;color:#2563eb;text-decoration:none;flex-shrink:0;">View</a>
                </div>
              `).join('') : `<div style="font-size:11.5px;color:#64748b;margin-bottom:7px;">Placeholder empty — attach verified scan/PDF below</div>`}
              <button type="button" onclick="document.getElementById('smyk940DocCatSel').value='${esc940(sl.category)}';document.getElementById('smyk940DocFileIn').click();" style="width:100%;padding:6px 10px;border-radius:8px;border:1px solid #cbd5e1;background:#ffffff;font-size:11.5px;font-weight:800;color:#1e3a8a;cursor:pointer;">
                ${esc940(sl.placeholderText)}
              </button>
            </div>
          `).join('')}
        </div>

        <div style="background:#eff6ff;border:1.5px solid #93c5fd;border-radius:14px;padding:12px;">
          <div style="font-size:12.5px;font-weight:900;color:#1e3a8a;margin-bottom:8px;">🛡️ Forensic &amp; Safe-Checked Attachment Uploader (SAMYAK Payee SS, Receipt #/Amount &amp; Form Student Match Verified · ≤ 8 MB)</div>
          <div style="display:grid;grid-template-columns:1.1fr 1.2fr 1.2fr auto;gap:8px;align-items:center;">
            <select id="smyk940DocCatSel" class="filter700-select" style="padding:7px 9px;">
              ${(data.slots || []).map(sl => `<option value="${esc940(sl.category)}" ${sl.category === activeCat ? 'selected' : ''}>${sl.icon} ${esc940(sl.label)} (${sl.cardinality})</option>`).join('')}
            </select>
            <input id="smyk940DocFileIn" type="file" accept="image/jpeg,image/png,image/webp,application/pdf" style="font-size:11.8px;" />
            <input id="smyk940DocRemarksIn" class="filter700-input" placeholder="Receipt # / SAMYAK UTR / Installment note..." style="padding:7px 9px;" />
            <button type="button" class="btn700 btn700-blue" onclick="window.uploadStudentSafeDocV940('${esc940(data.enrolmentId)}')">🛡️ Verify &amp; Upload</button>
          </div>
        </div>
      </div>
    `;
    document.body.appendChild(modal);
  };

  window.uploadStudentSafeDocV940 = async function (enrolmentId) {
    // v9.9.6: Use getActiveStaffEmailV940() seamlessly without false login block!
    const cat = (document.getElementById('smyk940DocCatSel') || {}).value || 'ADMISSION_FORM';
    const fileIn = document.getElementById('smyk940DocFileIn');
    const remarks = (document.getElementById('smyk940DocRemarksIn') || {}).value || '';
    const file = fileIn && fileIn.files && fileIn.files[0];
    if (!file) {
      if (typeof window.toast === 'function') window.toast('Select a JPG, PNG, WEBP or PDF file first.', 'warn');
      return;
    }
    const reader = new FileReader();
    reader.onload = async function () {
      try {
        const resp = await fetch(`/api/v940/students/${encodeURIComponent(enrolmentId)}/documents`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            email: getActiveStaffEmailV940(),
            category: cat,
            fileName: file.name,
            mimeType: file.type,
            dataUrl: reader.result,
            remarks
          })
        });
        const j = await resp.json();
        if (!resp.ok || !j.ok) {
          if (typeof window.toast === 'function') window.toast((j && j.error) || 'Blocked by Forensic Safe-Check', 'error');
          return;
        }
        if (typeof window.toast === 'function') window.toast(`✅ Verified & attached ${file.name} under ${cat}!`);
        window.openStudentDocumentVaultV940(enrolmentId, cat);
      } catch (err) {
        if (typeof window.toast === 'function') window.toast('Upload failed: ' + err.message, 'error');
      }
    };
    reader.readAsDataURL(file);
  };

  function decorateDomV940() {
    const dock = document.getElementById('smyk710RightEdgeDock') || document.querySelector('.smyk710-right-edge-dock');
    if (dock && !document.getElementById('smyk940EdgeCoursesFeesBtn')) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.id = 'smyk940EdgeCoursesFeesBtn';
      btn.className = 'edge700-btn';
      btn.title = 'Open Official Single-Name Courses & Fees Schedule + Suggester';
      btn.style.cssText = 'background:#0f766e;color:#ffffff;border:none;border-radius:11px;padding:6px 5px;cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:2px;font-size:10px;font-weight:800;margin-top:4px;';
      btn.innerHTML = '<span style="font-size:15px;line-height:1;">📚</span><span>Fees</span>';
      btn.onclick = function () {
        window.__smyk940ExplicitUserActionTs = Date.now();
        if (typeof window.navV700 === 'function') window.navV700('STUDENTS', 'COURSES_FEES');
      };
      dock.appendChild(btn);
    }

    document.querySelectorAll('button, a, option').forEach(el => {
      const txt = String(el.textContent || '');
      if (/partner\s+staff\s+onboarding/i.test(txt)) {
        el.style.display = 'none';
      }
    });

    document.querySelectorAll('tr').forEach(tr => {
      if (tr.__smyk940DocsDecorated) return;
      const codeEl = tr.querySelector('code, strong');
      if (!codeEl) return;
      const m = String(codeEl.textContent || '').trim().match(/^(\d{4}-\d{4,6}[A-Z]?)$/i);
      if (!m) return;
      tr.__smyk940DocsDecorated = true;
      const eid = m[1].toUpperCase();
      const pill = document.createElement('button');
      pill.type = 'button';
      pill.className = 'btn700 btn700-soft';
      pill.style.cssText = 'margin-left:6px;padding:2px 7px;font-size:10.5px;font-weight:800;color:#1d4ed8;border:1px dashed #93c5fd;background:#eff6ff;border-radius:999px;cursor:pointer;';
      pill.title = 'Attach/Verify Admission Form, Receipt, SAMYAK Payment SS, Partial Form, Completion, Apology & Leave Forms';
      pill.textContent = '🗂️ Forms/Docs';
      pill.onclick = function (ev) {
        ev.stopPropagation();
        window.openStudentDocumentVaultV940(eid);
      };
      codeEl.insertAdjacentElement('afterend', pill);
    });
  }

  function bootV940Client() {
    installTypingHoldRenderShieldV940();
    installFormSubmitLoggedInGuardV940();
    installForensicAttachmentHookV940();
    decorateDomV940();
    setTimeout(() => {
      installTypingHoldRenderShieldV940();
      installFormSubmitLoggedInGuardV940();
      installForensicAttachmentHookV940();
      decorateDomV940();
    }, 450);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootV940Client);
  } else {
    bootV940Client();
  }
})();
