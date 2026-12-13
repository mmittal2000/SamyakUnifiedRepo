(function (window, document) {
  'use strict';
  if (window.__SAMYAK_V1215_LOADED__) return;
  window.__SAMYAK_V1215_LOADED__ = true;

  const DESIGNATED_CASH_CUSTODIANS = ['Zahid', 'Ankit', 'Anand', 'Shankar'];
  const APPROVED_EXPENSE_CATEGORIES = [
    'Branch Rent & Maintenance',
    'Electricity & Internet Utility',
    'Housekeeping & Pantry',
    'Printing & Stationery',
    'Local Marketing & Flyers',
    'Staff Local Conveyance',
    'Hardware / Lab Repair',
    'Student Refreshment / Event'
  ];

  function cleanStr(v) { return String(v == null ? '' : v).trim(); }
  function escHtml(v) {
    return String(v == null ? '' : v)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function toastV1215(opts) {
    if (window.SamyakV1213FormGuard && typeof window.SamyakV1213FormGuard.showCrispToast === 'function') {
      window.SamyakV1213FormGuard.showCrispToast(opts);
      return;
    }
    try { console.log('[Samyak v12.1.5]', opts && (opts.title || opts.whatFailed || opts.message)); } catch (_e) {}
  }

  function getAuthQsV1215(extra = {}) {
    const boot = window.__SAMYAK_BOOT__ || window.__samyakBoot || {};
    const user = boot.user || window.__SAMYAK_USER__ || {};
    const viewAs = window.__SAMYAK_VIEW_AS__ || {};
    const realEmail = cleanStr(user.realEmail || user.email || localStorage.getItem('smyk_user_email') || '');
    const email = cleanStr(viewAs.email || user.email || realEmail || '');
    const viewAsRole = cleanStr(viewAs.role || user.viewAsRole || '');
    const qs = new URLSearchParams();
    if (email) qs.set('email', email);
    if (realEmail) qs.set('realEmail', realEmail);
    if (viewAsRole) qs.set('viewAsRole', viewAsRole);
    Object.keys(extra || {}).forEach((k) => {
      if (extra[k] != null && String(extra[k]).trim() !== '') qs.set(k, String(extra[k]));
    });
    return qs.toString();
  }

  async function readCompressedDataUrlV1215(fileInput) {
    const f = fileInput && fileInput.files && fileInput.files[0];
    if (!f) return '';
    let targetFile = f;
    if (window.SamyakV1214Camera && typeof window.SamyakV1214Camera.compressImageFile === 'function' && String(f.type || '').startsWith('image/')) {
      try {
        const res = await window.SamyakV1214Camera.compressImageFile(f);
        if (res && res.file) targetFile = res.file;
      } catch (_e) {}
    }
    return new Promise((resolve) => {
      const rd = new FileReader();
      rd.onload = () => resolve(String(rd.result || ''));
      rd.onerror = () => resolve('');
      rd.readAsDataURL(targetFile);
    });
  }

  function openModalShellV1215(id, title, subtitle, innerHtml) {
    const old = document.getElementById(id);
    if (old) old.remove();
    const wrap = document.createElement('div');
    wrap.id = id;
    wrap.className = 'smyk1213-modal-backdrop';
    wrap.innerHTML = `
      <div class="smyk1213-modal-sheet smyk1213-bento-3d" role="dialog" aria-label="${escHtml(title)}">
        <div class="smyk1213-modal-hdr">
          <div>
            <div class="smyk1213-modal-title">${escHtml(title)}</div>
            <div class="smyk1213-modal-sub">${escHtml(subtitle)}</div>
          </div>
          <button type="button" class="smyk1213-close-btn" aria-label="Close">✕</button>
        </div>
        <div class="smyk1215-modal-body">${innerHtml}</div>
      </div>
    `;
    document.body.appendChild(wrap);
    wrap.querySelector('.smyk1213-close-btn').addEventListener('click', () => wrap.remove());
    wrap.addEventListener('click', (e) => { if (e.target === wrap) wrap.remove(); });
    if (window.SamyakV1214Camera && typeof window.SamyakV1214Camera.enhanceAllFileInputs === 'function') {
      window.SamyakV1214Camera.enhanceAllFileInputs();
    }
    return wrap;
  }

  // ===========================================================================
  // 1. CANONICAL CERTIFICATE STUDIO (₹0 1st Issue & 1st Correction; ₹500 2nd+)
  // ===========================================================================
  async function openCanonicalCertStudioV1215(prefillEnrolId) {
    const modal = openModalShellV1215(
      'smyk1215CertStudioModal',
      '🎓 Samyak Canonical Certificate Lifecycle',
      'Policy: 1st Issue = ₹0 Free · 1st Error Correction = ₹0 Free · 2nd Correction / Re-issue onward = ₹500',
      `
        <form id="smyk1215CertApplyForm" class="smyk1213-quick-add">
          <div class="smyk1213-kit-inputs">
            <input name="enrolmentId" required placeholder="Enrollment ID (e.g. 2609-21311)" value="${escHtml(prefillEnrolId || '')}" />
            <input name="course" required placeholder="Enrolled Course Name" />
          </div>
          <div class="smyk1213-kit-inputs">
            <input name="studentGmail" type="email" placeholder="Student Gmail ID (for direct delivery)" />
            <input name="feePaidRs" type="number" min="0" placeholder="Re-issue Fee Paid ₹ (0 for 1st issue / 1st correction; 500 for 2nd+)" value="0" />
          </div>
          <button type="submit" class="smyk1213-btn-primary">📤 Validate & Submit to Branch Manager Queue</button>
        </form>
        <div id="smyk1215CertQueueBox" style="margin-top:14px">Loading Approval Queue...</div>
      `
    );

    async function loadQueue() {
      const box = modal.querySelector('#smyk1215CertQueueBox');
      try {
        const r = await fetch(`/api/v1215/certificates/queue?${getAuthQsV1215()}`, { cache: 'no-store' });
        const d = await r.json();
        const list = (d && d.queue) || [];
        if (!list.length) {
          box.innerHTML = `<div class="smyk1213-branch-card">No pending certificate applications yet.</div>`;
          return;
        }
        box.innerHTML = list.slice(0, 12).map((c) => `
          <div class="smyk1213-tpl-card">
            <div class="smyk1213-tpl-hdr">
              <strong>${escHtml(c.studentName)} (${escHtml(c.enrolmentId)})</strong>
              <span class="smyk1213-tpl-badge">${escHtml(c.status)} · ₹${c.feeRequiredRs || 0}</span>
            </div>
            <div class="smyk1213-branch-addr">${escHtml(c.courseName)} · ${escHtml(c.branch)}</div>
            <div class="smyk1213-tpl-actions">
              ${c.status === 'PENDING_BM_APPROVAL'
                ? `<button type="button" class="smyk1213-btn-primary smyk1215-approve-cert" data-id="${escHtml(c.certId)}">✅ BM Approve & Issue ISO PDF + QR</button>`
                : `<a class="smyk1213-btn-primary" style="display:inline-flex;align-items:center;text-decoration:none" href="${escHtml(c.pdfDownloadUrl)}" target="_blank" rel="noopener">📄 View Official PDF</a>
                   <a class="smyk1213-btn-ghost" style="display:inline-flex;align-items:center;text-decoration:none" href="${escHtml(c.verifyUrl)}" target="_blank" rel="noopener">🔍 Verify ISO QR</a>
                   ${c.waShareUrl ? `<a class="smyk1213-btn-wa" style="display:inline-flex;align-items:center;text-decoration:none" href="${escHtml(c.waShareUrl)}" target="_blank" rel="noopener">💬 Share on WhatsApp</a>` : ''}`
              }
            </div>
          </div>
        `).join('');
        box.querySelectorAll('.smyk1215-approve-cert').forEach((btn) => {
          btn.addEventListener('click', async () => {
            const cid = btn.getAttribute('data-id');
            const resp = await fetch(`/api/v1215/certificates/${encodeURIComponent(cid)}/approve?${getAuthQsV1215()}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' });
            const out = await resp.json();
            if (!resp.ok || !out.ok) toastV1215(Object.assign({ isError: true }, out));
            else { toastV1215({ title: 'Certificate Issued & QR Verified', detail: out.verifyUrl }); loadQueue(); }
          });
        });
      } catch (_e) {
        box.innerHTML = `<div class="smyk1213-branch-card">Unable to load queue right now.</div>`;
      }
    }

    modal.querySelector('#smyk1215CertApplyForm').addEventListener('submit', async (ev) => {
      ev.preventDefault();
      const fd = new FormData(ev.currentTarget);
      const r = await fetch(`/api/v1215/certificates/apply?${getAuthQsV1215()}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          enrolmentId: fd.get('enrolmentId'),
          course: fd.get('course'),
          studentGmail: fd.get('studentGmail'),
          feePaidRs: Number(fd.get('feePaidRs') || 0)
        })
      });
      const d = await r.json();
      if (!r.ok || !d.ok) toastV1215(Object.assign({ isError: true }, d));
      else { toastV1215({ title: 'Certificate Queued for BM Approval', detail: d.message }); loadQueue(); }
    });
    loadQueue();
  }

  // ===========================================================================
  // 2. CLEAN NEW ADMISSION (7 FIELDS) & DUE FEE (AUTO-FETCH + RAZORPAY QR)
  // ===========================================================================
  function openCleanAdmissionDueDrawerV1215(defaultTab) {
    let tab = defaultTab === 'DUE' ? 'DUE' : 'ADMISSION';
    const modal = openModalShellV1215(
      'smyk1215AdmDueModal',
      '📝 Foolproof Admission & Due Forms',
      'Zero unexplained holds · Printed receipt mandatory for Cash/non-Razorpay; auto-waived ONLY on verified Razorpay',
      `
        <div class="smyk1213-ctx-pills" style="margin-bottom:12px">
          <button type="button" data-t="ADMISSION" class="${tab === 'ADMISSION' ? 'active' : ''}">🎓 New Admission (7 Fields)</button>
          <button type="button" data-t="DUE" class="${tab === 'DUE' ? 'active' : ''}">💰 Due Fee + Razorpay Link</button>
        </div>
        <div id="smyk1215AdmDueStage"></div>
      `
    );

    function renderTab() {
      modal.querySelectorAll('.smyk1213-ctx-pills button').forEach((b) => b.classList.toggle('active', b.getAttribute('data-t') === tab));
      const stage = modal.querySelector('#smyk1215AdmDueStage');
      if (tab === 'ADMISSION') {
        stage.innerHTML = `
          <form id="smyk1215NewAdmForm" class="smyk1213-quick-add">
            <div class="smyk1213-kit-inputs">
              <input name="studentName" required placeholder="1. Student Full Name" />
              <input name="mobile" required placeholder="2. 10-digit Mobile" maxlength="10" />
            </div>
            <div class="smyk1213-kit-inputs">
              <input name="course" required placeholder="3. Course Name" />
              <input name="branch" required placeholder="4. Branch Name" value="RJ - Jaipur - Pratap Nagar" />
            </div>
            <div class="smyk1213-kit-inputs">
              <input name="totalFeeRs" type="number" required placeholder="5. Agreed Total Fee ₹" />
              <input name="paidNowRs" type="number" required placeholder="6. Paid Now ₹" />
            </div>
            <div class="smyk1213-kit-inputs">
              <select name="paymentMode" id="smyk1215AdmPayMode">
                <option value="CASH">7. Cash (Printed Receipt Mandatory)</option>
                <option value="RAZORPAY">7. Verified Razorpay (Receipt Waived)</option>
                <option value="UPI">7. UPI / QR (Printed Receipt Mandatory)</option>
                <option value="BANK_TRANSFER">7. Bank Transfer (Printed Receipt Mandatory)</option>
              </select>
              <input name="razorpayPaymentId" id="smyk1215AdmRzpId" placeholder="Razorpay ID (pay_... / plink_...)" style="display:none" />
            </div>
            <div id="smyk1215AdmReceiptWrap">
              <label style="font-size:12.5px;font-weight:700">📷 Printed Colored Receipt Photo (Mandatory for Cash & non-Razorpay)</label>
              <input type="file" id="smyk1215AdmReceiptFile" accept="image/*" capture="environment" />
            </div>
            <button type="submit" class="smyk1213-btn-primary">✅ Save Clean Admission</button>
          </form>
        `;
        const modeSel = stage.querySelector('#smyk1215AdmPayMode');
        const rzpInp = stage.querySelector('#smyk1215AdmRzpId');
        const recWrap = stage.querySelector('#smyk1215AdmReceiptWrap');
        modeSel.addEventListener('change', () => {
          const isRzp = modeSel.value === 'RAZORPAY';
          rzpInp.style.display = isRzp ? '' : 'none';
          recWrap.style.display = isRzp ? 'none' : '';
        });
        if (window.SamyakV1214Camera) window.SamyakV1214Camera.enhanceAllFileInputs();
        stage.querySelector('#smyk1215NewAdmForm').addEventListener('submit', async (ev) => {
          ev.preventDefault();
          const fd = new FormData(ev.currentTarget);
          const photoDataUrl = await readCompressedDataUrlV1215(stage.querySelector('#smyk1215AdmReceiptFile'));
          const r = await fetch(`/api/v1215/forms/new-admission?${getAuthQsV1215()}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              studentName: fd.get('studentName'),
              mobile: fd.get('mobile'),
              course: fd.get('course'),
              branch: fd.get('branch'),
              totalFeeRs: Number(fd.get('totalFeeRs') || 0),
              paidNowRs: Number(fd.get('paidNowRs') || 0),
              paymentMode: fd.get('paymentMode'),
              razorpayPaymentId: fd.get('razorpayPaymentId'),
              receiptPhotoDataUrl: photoDataUrl
            })
          });
          const d = await r.json();
          if (!r.ok || !d.ok) toastV1215(Object.assign({ isError: true }, d));
          else toastV1215({ title: 'Admission Saved Cleanly', detail: d.message });
        });
      } else {
        stage.innerHTML = `
          <div class="smyk1213-kit-inputs" style="margin-bottom:10px">
            <input id="smyk1215DueEnrolInput" placeholder="Enter Enrollment ID (e.g. 2612-22401)" />
            <button type="button" id="smyk1215DueFetchBtn" class="smyk1213-btn-primary">🔍 Auto-Fetch + Razorpay Link</button>
          </div>
          <div id="smyk1215DueStudentCard"></div>
          <form id="smyk1215DueForm" class="smyk1213-quick-add" style="margin-top:10px">
            <div class="smyk1213-kit-inputs">
              <input name="amountRs" id="smyk1215DueAmount" type="number" required placeholder="Due Amount Collected ₹" />
              <select name="paymentMode" id="smyk1215DuePayMode">
                <option value="CASH">Cash (Printed Receipt Mandatory)</option>
                <option value="RAZORPAY">Verified Razorpay Link/QR (Receipt Waived)</option>
                <option value="UPI">UPI (Printed Receipt Mandatory)</option>
              </select>
            </div>
            <input name="razorpayPaymentId" id="smyk1215DueRzpId" placeholder="Razorpay Payment/Link ID (plink_... / pay_...)" style="display:none" />
            <div id="smyk1215DueReceiptWrap">
              <label style="font-size:12.5px;font-weight:700">📷 Printed Receipt Photo (Mandatory for non-Razorpay)</label>
              <input type="file" id="smyk1215DueReceiptFile" accept="image/*" capture="environment" />
            </div>
            <button type="submit" class="smyk1213-btn-primary">✅ Save Due Receipt</button>
          </form>
        `;
        const modeSel = stage.querySelector('#smyk1215DuePayMode');
        const rzpInp = stage.querySelector('#smyk1215DueRzpId');
        const recWrap = stage.querySelector('#smyk1215DueReceiptWrap');
        modeSel.addEventListener('change', () => {
          const isRzp = modeSel.value === 'RAZORPAY';
          rzpInp.style.display = isRzp ? '' : 'none';
          recWrap.style.display = isRzp ? 'none' : '';
        });
        if (window.SamyakV1214Camera) window.SamyakV1214Camera.enhanceAllFileInputs();
        stage.querySelector('#smyk1215DueFetchBtn').addEventListener('click', async () => {
          const eid = cleanStr(stage.querySelector('#smyk1215DueEnrolInput').value);
          const card = stage.querySelector('#smyk1215DueStudentCard');
          if (!eid) return;
          const r = await fetch(`/api/v1215/forms/due-lookup/${encodeURIComponent(eid)}?${getAuthQsV1215()}`, { cache: 'no-store' });
          const d = await r.json();
          if (!r.ok || !d.ok) { toastV1215(Object.assign({ isError: true }, d)); return; }
          const s = d.student;
          stage.querySelector('#smyk1215DueAmount').value = s.balanceDueRs || '';
          rzpInp.value = (d.razorpay && d.razorpay.paymentLinkId) || '';
          card.innerHTML = `
            <div class="smyk1213-branch-card">
              <strong>${escHtml(s.studentName)}</strong> · ${escHtml(s.course)} (${escHtml(s.branch)})<br/>
              Pending Due: <strong>₹${Number(s.balanceDueRs || 0).toLocaleString('en-IN')}</strong> ·
              <a href="${escHtml(d.razorpay.razorpayLinkUrl)}" target="_blank" rel="noopener">💳 Razorpay Link (${escHtml(d.razorpay.paymentLinkId)})</a>
            </div>
          `;
        });
        stage.querySelector('#smyk1215DueForm').addEventListener('submit', async (ev) => {
          ev.preventDefault();
          const eid = cleanStr(stage.querySelector('#smyk1215DueEnrolInput').value);
          const fd = new FormData(ev.currentTarget);
          const photoDataUrl = await readCompressedDataUrlV1215(stage.querySelector('#smyk1215DueReceiptFile'));
          const r = await fetch(`/api/v1215/forms/due-fee?${getAuthQsV1215()}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              enrolmentId: eid,
              amountRs: Number(fd.get('amountRs') || 0),
              paymentMode: fd.get('paymentMode'),
              razorpayPaymentId: fd.get('razorpayPaymentId'),
              receiptPhotoDataUrl: photoDataUrl
            })
          });
          const d = await r.json();
          if (!r.ok || !d.ok) toastV1215(Object.assign({ isError: true }, d));
          else toastV1215({ title: 'Due Fee Saved Cleanly', detail: d.message });
        });
      }
    }

    modal.querySelectorAll('.smyk1213-ctx-pills button').forEach((b) => {
      b.addEventListener('click', () => { tab = b.getAttribute('data-t'); renderTab(); });
    });
    renderTab();
  }

  // ===========================================================================
  // 3. STUDENT 360 CAMERA DOCS (4 FORMS) + INLINE EDITABLE GMAIL + CERTS
  // ===========================================================================
  async function openStudent360DocsAndGmailDrawerV1215(enrolmentId) {
    const eid = cleanStr(enrolmentId || '2612-22401');
    const modal = openModalShellV1215(
      'smyk1215Stu360Modal',
      `🎓 Student 360 — Camera Forms, Gmail & Certificates (${eid})`,
      '1-tap Camera scan for Admission, Feedback, Completion & Apology forms + audited Student Gmail editor',
      `
        <div class="smyk1213-branch-card">
          <div style="font-size:12.5px;font-weight:800;margin-bottom:6px">📧 Student Gmail ID (Audited Save)</div>
          <div class="smyk1213-kit-inputs">
            <input id="smyk1215StuGmailInput" type="email" placeholder="student@gmail.com" />
            <button type="button" id="smyk1215SaveGmailBtn" class="smyk1213-btn-primary">💾 Save Student Gmail</button>
          </div>
          <div id="smyk1215GmailAuditMeta" style="font-size:11.5px;margin-top:6px"></div>
        </div>
        <div class="smyk1213-branch-card">
          <div style="font-size:12.5px;font-weight:800;margin-bottom:8px">📷 1-Tap Camera / Gallery Form Scans</div>
          <div class="smyk1214-cam-form-grid">
            ${['ADMISSION_FORM', 'FEEDBACK_FORM', 'COMPLETION_FORM', 'APOLOGY_FORM'].map((dt) => `
              <div class="smyk1214-cam-field">
                <span>${dt.replace('_', ' ')}</span>
                <input type="file" data-doctype="${dt}" class="smyk1215-s360-doc-input" accept="image/*" capture="environment" />
              </div>
            `).join('')}
          </div>
        </div>
        <div id="smyk1215S360CertsBox"></div>
      `
    );

    async function refreshSummary() {
      try {
        const r = await fetch(`/api/v1215/student360/${encodeURIComponent(eid)}/summary?${getAuthQsV1215()}`, { cache: 'no-store' });
        const d = await r.json();
        if (!r.ok || !d.ok) return;
        const gInp = modal.querySelector('#smyk1215StuGmailInput');
        if (gInp && d.currentGmail) gInp.value = d.currentGmail;
        const aud = (d.gmailAudit || [])[0];
        modal.querySelector('#smyk1215GmailAuditMeta').textContent = aud
          ? `Last Gmail update: ${aud.old_email || aud.oldEmail || '(blank)'} -> ${aud.new_email || aud.newEmail} by ${aud.edited_by || aud.editedBy}`
          : 'No Gmail audit changes logged yet.';
        const certs = d.certificates || [];
        modal.querySelector('#smyk1215S360CertsBox').innerHTML = certs.length
          ? `<div class="smyk1213-branch-card"><strong>🏅 Issued / Pending Certificates</strong><br/>${certs.map((c) => `
              <div style="margin-top:6px">${escHtml(c.cert_id || c.certId)} · <strong>${escHtml(c.status)}</strong>
              ${(c.pdf_download_url || c.pdfDownloadUrl) ? ` · <a href="${escHtml(c.pdf_download_url || c.pdfDownloadUrl)}" target="_blank">Download PDF</a>` : ''}
              ${(c.verify_url || c.verifyUrl) ? ` · <a href="${escHtml(c.verify_url || c.verifyUrl)}" target="_blank">Verify QR</a>` : ''}</div>
            `).join('')}</div>`
          : '';
      } catch (_e) {}
    }

    modal.querySelector('#smyk1215SaveGmailBtn').addEventListener('click', async () => {
      const newEmail = cleanStr(modal.querySelector('#smyk1215StuGmailInput').value);
      const r = await fetch(`/api/v1215/student360/${encodeURIComponent(eid)}/gmail?${getAuthQsV1215()}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ newEmail })
      });
      const d = await r.json();
      if (!r.ok || !d.ok) toastV1215(Object.assign({ isError: true }, d));
      else { toastV1215({ title: 'Student Gmail Saved', detail: d.message }); refreshSummary(); }
    });

    modal.querySelectorAll('.smyk1215-s360-doc-input').forEach((inp) => {
      inp.addEventListener('change', async () => {
        const docType = inp.getAttribute('data-doctype');
        const dataUrl = await readCompressedDataUrlV1215(inp);
        if (!dataUrl) return;
        const r = await fetch(`/api/v1215/student360/${encodeURIComponent(eid)}/document?${getAuthQsV1215()}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ docType, dataUrl, fileName: (inp.files[0] && inp.files[0].name) || `${docType}.jpg`, fileBytes: (inp.files[0] && inp.files[0].size) || 0 })
        });
        const d = await r.json();
        if (!r.ok || !d.ok) toastV1215(Object.assign({ isError: true }, d));
        else toastV1215({ title: 'Student 360 Form Saved', detail: d.message });
      });
    });

    refreshSummary();
  }

  // ===========================================================================
  // 4. EXPENSE, FULL/PARTIAL SETTLEMENT (STRICT CASH RULE) & CLOSED-LOOP HISAB
  // ===========================================================================
  async function openCleanSettlementAndHisabDrawerV1215(defaultTab) {
    let tab = ['EXPENSE', 'SETTLEMENT', 'PASSBOOK'].includes(defaultTab) ? defaultTab : 'SETTLEMENT';
    const modal = openModalShellV1215(
      'smyk1215FinanceHisabModal',
      '💼 Expense, Settlement & Closed-Loop Hisab-Kitab',
      'Cash mode -> 4 Designated Custodians (Auto-Credit) · Non-Cash -> Given To removed + Proof Mandatory',
      `
        <div class="smyk1213-ctx-pills" style="margin-bottom:12px">
          <button type="button" data-t="SETTLEMENT" class="${tab === 'SETTLEMENT' ? 'active' : ''}">🏦 Full / Partial Settlement</button>
          <button type="button" data-t="PASSBOOK" class="${tab === 'PASSBOOK' ? 'active' : ''}">📒 Custodian Hisab Passbook & Spend</button>
          <button type="button" data-t="EXPENSE" class="${tab === 'EXPENSE' ? 'active' : ''}">🧾 Branch Expense</button>
        </div>
        <div id="smyk1215FinStage">Loading...</div>
      `
    );

    async function renderTab() {
      modal.querySelectorAll('.smyk1213-ctx-pills button').forEach((b) => b.classList.toggle('active', b.getAttribute('data-t') === tab));
      const stage = modal.querySelector('#smyk1215FinStage');

      if (tab === 'EXPENSE') {
        stage.innerHTML = `
          <form id="smyk1215ExpForm" class="smyk1213-quick-add">
            <select name="category" required>
              ${APPROVED_EXPENSE_CATEGORIES.map((c) => `<option value="${escHtml(c)}">${escHtml(c)}</option>`).join('')}
            </select>
            <div class="smyk1213-kit-inputs">
              <input name="amountRs" type="number" required placeholder="Expense Amount ₹" />
              <input name="purpose" required placeholder="Short bill remark" />
            </div>
            <button type="submit" class="smyk1213-btn-primary">💾 Save Approved Branch Expense</button>
          </form>
        `;
        stage.querySelector('#smyk1215ExpForm').addEventListener('submit', async (ev) => {
          ev.preventDefault();
          const fd = new FormData(ev.currentTarget);
          const r = await fetch(`/api/v1215/finance/expense?${getAuthQsV1215()}`, {
            method: 'POST', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ category: fd.get('category'), amountRs: Number(fd.get('amountRs') || 0), purpose: fd.get('purpose') })
          });
          const d = await r.json();
          if (!r.ok || !d.ok) toastV1215(Object.assign({ isError: true }, d));
          else toastV1215({ title: 'Expense Saved', detail: d.message });
        });
        return;
      }

      if (tab === 'SETTLEMENT') {
        const pr = await fetch(`/api/v1215/finance/settlement/pending?${getAuthQsV1215()}`, { cache: 'no-store' }).then((r) => r.json()).catch(() => ({}));
        const items = pr.unsettledItems || [];
        const custs = (pr.designatedCashCustodians || DESIGNATED_CASH_CUSTODIANS.map((n) => ({ id: n, label: n })));
        stage.innerHTML = `
          <div class="smyk1213-branch-card">
            <strong>Net Unsettled Till Date: ₹${Number(pr.netPendingRs || 0).toLocaleString('en-IN')}</strong>
            (Receipts ₹${Number(pr.receiptsTotalRs || 0).toLocaleString('en-IN')} − Expenses ₹${Number(pr.expensesTotalRs || 0).toLocaleString('en-IN')})
          </div>
          <form id="smyk1215SettleForm" class="smyk1213-quick-add">
            <div class="smyk1213-kit-inputs">
              <select name="settlementType" id="smyk1215SettleType">
                <option value="FULL">Full Settlement (Zeroes Out Pendency)</option>
                <option value="PARTIAL">Partial Settlement (Select Rows OR Enter ₹)</option>
              </select>
              <select name="mode" id="smyk1215SettleMode">
                <option value="CASH">Cash (Handover to Custodian)</option>
                <option value="BANK_DEPOSIT">Bank Deposit (Proof Mandatory)</option>
                <option value="UPI">Online / UPI (Proof Mandatory)</option>
                <option value="NEFT">NEFT / IMPS (Proof Mandatory)</option>
              </select>
            </div>
            <div id="smyk1215PartialWrap" style="display:none">
              ${items.length ? `<div style="max-height:140px;overflow:auto;margin-bottom:8px">${items.slice(0, 20).map((it) => `
                <label style="display:flex;justify-content:space-between;padding:4px 0;font-size:12px">
                  <span><input type="checkbox" class="smyk1215-pick-txn" value="${escHtml(it.txnId)}" data-amt="${it.amountRs}" /> ${escHtml(it.label || it.txnId)}</span>
                  <strong>₹${Number(it.amountRs || 0).toLocaleString('en-IN')}</strong>
                </label>`).join('')}</div>` : ''}
              <input name="amountRs" id="smyk1215PartialAmt" type="number" placeholder="Or enter Partial Settlement ₹ directly" />
            </div>
            <div id="smyk1215CashGivenToSlot">
              <label style="font-size:12px;font-weight:800">Given To (4 Designated Cash Custodians Only)</label>
              <select name="givenTo" id="smyk1215GivenToSelect">
                ${custs.map((c) => `<option value="${escHtml(c.id || c)}">${escHtml(c.label || c)}</option>`).join('')}
              </select>
            </div>
            <div id="smyk1215DepositProofSlot" style="display:none">
              <label style="font-size:12px;font-weight:800">📷 Bank Deposit / Online Payment Proof (Mandatory)</label>
              <input type="file" id="smyk1215DepositProofFile" accept="image/*" capture="environment" />
            </div>
            <button type="submit" class="smyk1213-btn-primary">✅ Submit Settlement</button>
          </form>
        `;

        const typeSel = stage.querySelector('#smyk1215SettleType');
        const modeSel = stage.querySelector('#smyk1215SettleMode');
        const partialWrap = stage.querySelector('#smyk1215PartialWrap');
        const givenSlot = stage.querySelector('#smyk1215CashGivenToSlot');
        const proofSlot = stage.querySelector('#smyk1215DepositProofSlot');

        function syncSettlementUi() {
          partialWrap.style.display = typeSel.value === 'PARTIAL' ? '' : 'none';
          const isCash = modeSel.value === 'CASH';
          // Non-Cash completely removes/hides Given To and shows Mandatory Deposit Proof
          givenSlot.style.display = isCash ? '' : 'none';
          proofSlot.style.display = isCash ? 'none' : '';
        }
        typeSel.addEventListener('change', syncSettlementUi);
        modeSel.addEventListener('change', syncSettlementUi);
        stage.querySelectorAll('.smyk1215-pick-txn').forEach((cb) => {
          cb.addEventListener('change', () => {
            const sum = Array.from(stage.querySelectorAll('.smyk1215-pick-txn:checked')).reduce((s, el) => s + Number(el.getAttribute('data-amt') || 0), 0);
            if (sum > 0) stage.querySelector('#smyk1215PartialAmt').value = sum;
          });
        });
        syncSettlementUi();
        if (window.SamyakV1214Camera) window.SamyakV1214Camera.enhanceAllFileInputs();

        stage.querySelector('#smyk1215SettleForm').addEventListener('submit', async (ev) => {
          ev.preventDefault();
          const isCash = modeSel.value === 'CASH';
          const selectedItemIds = Array.from(stage.querySelectorAll('.smyk1215-pick-txn:checked')).map((el) => el.value);
          const proofDataUrl = isCash ? '' : await readCompressedDataUrlV1215(stage.querySelector('#smyk1215DepositProofFile'));
          const payload = {
            settlementType: typeSel.value,
            mode: modeSel.value,
            selectedItemIds,
            amountRs: Number((stage.querySelector('#smyk1215PartialAmt') || {}).value || 0),
            givenTo: isCash ? (stage.querySelector('#smyk1215GivenToSelect') || {}).value : undefined,
            proofDataUrl: isCash ? undefined : proofDataUrl
          };
          const r = await fetch(`/api/v1215/finance/settlement?${getAuthQsV1215()}`, {
            method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload)
          });
          const d = await r.json();
          if (!r.ok || !d.ok) toastV1215(Object.assign({ isError: true }, d));
          else { toastV1215({ title: 'Settlement Completed', detail: d.message }); renderTab(); }
        });
        return;
      }

      // PASSBOOK + MOBILE SPEND FORM (DEBIT WITH AI PROOF SCAN)
      const pb = await fetch(`/api/v1215/hisab-kitab/passbook?${getAuthQsV1215()}`, { cache: 'no-store' }).then((r) => r.json()).catch(() => ({}));
      const rollup = pb.rollup || [];
      const entries = pb.entries || [];
      stage.innerHTML = `
        <div class="smyk1213-pro-charts-grid" style="grid-template-columns:repeat(auto-fit,minmax(160px,1fr))">
          ${rollup.map((c) => `
            <div class="smyk1213-chart-tile">
              <div class="smyk1213-chart-lbl">${escHtml(c.name)} Cash-in-Hand</div>
              <div style="font-size:19px;font-weight:800">₹${Number(c.liveCashInHandRs || 0).toLocaleString('en-IN')}</div>
              <div style="font-size:11px;opacity:0.8">+₹${Number(c.totalCreditsRs || 0).toLocaleString('en-IN')} Auto-Cr · −₹${Number(c.totalDebitsRs || 0).toLocaleString('en-IN')} Dr</div>
            </div>
          `).join('')}
        </div>
        <form id="smyk1215SpendForm" class="smyk1213-branch-card smyk1213-quick-add">
          <div style="font-weight:800;font-size:13px">📤 Mobile Custodian Spend / Deposit Form (Debit −)</div>
          <div class="smyk1213-kit-inputs">
            <select name="custodianId">
              ${rollup.map((c) => `<option value="${escHtml(c.custodianId)}">${escHtml(c.label)}</option>`).join('')}
            </select>
            <input name="amountRs" type="number" required placeholder="Amount Spent / Deposited ₹" />
          </div>
          <input name="purpose" required placeholder="What it's about & Why it was spent" />
          <label style="font-size:12px;font-weight:700">📷 Mandatory Valid Proof (AI Auto-Scans Amount & Purpose)</label>
          <input type="file" id="smyk1215SpendProofFile" accept="image/*" capture="environment" />
          <button type="submit" class="smyk1213-btn-primary">✅ Record Debit & AI-Scan Proof</button>
        </form>
        <div class="smyk1213-tpl-list">
          ${entries.slice(0, 15).map((e) => `
            <div class="smyk1213-task-row">
              <div>
                <strong>${e.direction === 'CREDIT' ? '🟢 +₹' : '🔴 −₹'}${Number(e.amountRs || 0).toLocaleString('en-IN')} · ${escHtml(e.custodianId)}</strong>
                <div style="font-size:12px">${escHtml(e.purpose)}</div>
              </div>
              <span class="smyk1213-tag">${e.isSystemCredit ? '🔒 Immutable System Credit' : escHtml(e.reviewStatus)}</span>
            </div>
          `).join('')}
        </div>
      `;
      if (window.SamyakV1214Camera) window.SamyakV1214Camera.enhanceAllFileInputs();
      stage.querySelector('#smyk1215SpendForm').addEventListener('submit', async (ev) => {
        ev.preventDefault();
        const fd = new FormData(ev.currentTarget);
        const proofFile = stage.querySelector('#smyk1215SpendProofFile');
        const proofDataUrl = await readCompressedDataUrlV1215(proofFile);
        const r = await fetch(`/api/v1215/hisab-kitab/spend?${getAuthQsV1215()}`, {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            custodianId: fd.get('custodianId'),
            amountRs: Number(fd.get('amountRs') || 0),
            purpose: fd.get('purpose'),
            proofDataUrl,
            proofName: (proofFile && proofFile.files[0] && proofFile.files[0].name) || '',
            proofBytes: (proofFile && proofFile.files[0] && proofFile.files[0].size) || 0
          })
        });
        const d = await r.json();
        if (!r.ok || !d.ok) toastV1215(Object.assign({ isError: true }, d));
        else { toastV1215({ title: 'Custodian Debit Recorded', detail: d.message }); renderTab(); }
      });
    }

    modal.querySelectorAll('.smyk1213-ctx-pills button').forEach((b) => {
      b.addEventListener('click', () => { tab = b.getAttribute('data-t'); renderTab(); });
    });
    renderTab();
  }

  window.SamyakV1215ImpactSuite = {
    openCertStudio: openCanonicalCertStudioV1215,
    openAdmissionDue: openCleanAdmissionDueDrawerV1215,
    openStudent360DocsGmail: openStudent360DocsAndGmailDrawerV1215,
    openSettlementHisab: openCleanSettlementAndHisabDrawerV1215,
    DESIGNATED_CASH_CUSTODIANS,
    APPROVED_EXPENSE_CATEGORIES
  };
})(window, document);
