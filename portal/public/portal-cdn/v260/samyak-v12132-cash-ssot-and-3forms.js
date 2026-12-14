(function () {
  'use strict';
  if (window.__SAMYAK_V12132_LOADED) return;
  window.__SAMYAK_V12132_LOADED = true;

  function esc(v) {
    return String(v == null ? '' : v)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function inr(n) {
    const v = Number(n || 0);
    return '₹' + Math.round(Number.isFinite(v) ? v : 0).toLocaleString('en-IN');
  }
  function getViewerHeaders() {
    const st = window.STATE || {};
    const v = (st.bootstrap && st.bootstrap.viewer) || {};
    const em = String(v.email || st.email || '').trim();
    const realEm = String(v.realEmail || st.realEmail || em).trim();
    const h = { 'Content-Type': 'application/json' };
    if (em) h['x-samyak-user'] = em;
    if (realEm) h['x-samyak-real-user'] = realEm;
    return h;
  }
  function getBranchList() {
    const bs = (window.STATE && window.STATE.bootstrap) || {};
    const v = bs.viewer || {};
    if (!v.canViewAllBranches && Array.isArray(v.allowedBranches) && v.allowedBranches.length) {
      return v.allowedBranches;
    }
    const list = Array.isArray(bs.allBranchesList) && bs.allBranchesList.length
      ? bs.allBranchesList
      : ['RJ - Jaipur - Gopalpura', 'RJ - Jaipur - Pratap Nagar', 'RJ - Jaipur - Vaishali Nagar', 'RJ - Kota - Talwandi', 'DL - Delhi - KalkaJi'];
    return list;
  }
  function readFileAsDataUrl(file) {
    return new Promise((resolve, reject) => {
      const r = new FileReader();
      r.onload = () => resolve(String(r.result || ''));
      r.onerror = reject;
      r.readAsDataURL(file);
    });
  }

  /**
   * 1. Live Top-Bar Branch Cash-in-Hand Pill Updater (synced to `/api/v12132/cash/ssot`)
   */
  window.refreshTopCashPillV12132 = async function (forceFresh) {
    try {
      const st = window.STATE || {};
      const v = (st.bootstrap && st.bootstrap.viewer) || {};
      if (v.isPartner) return;
      const em = encodeURIComponent(String(v.email || st.email || '').trim());
      const url = `/api/v12132/cash/ssot?email=${em}${forceFresh ? '&fresh=1' : ''}`;
      const d = await fetch(url, { headers: getViewerHeaders(), cache: 'no-store' }).then(r => r.ok ? r.json() : null);
      if (!d || !d.ok) return;
      window.__SMYK_CASH_SSOT_V12132 = d;
      const pill = document.getElementById('smyk12132TopCashPill');
      if (pill) {
        pill.style.display = 'inline-flex';
        const amtEl = pill.querySelector('.smyk12132-cash-amt');
        if (amtEl) amtEl.textContent = inr(d.topPillCashInHandRs);
        pill.setAttribute('data-cash-rs', String(d.topPillCashInHandRs));
        pill.setAttribute('data-cash-epoch', String(d.cashLedgerEpoch || 1));
        pill.title = `${d.topPillLabel || 'Branch Cash'}: ${inr(d.topPillCashInHandRs)} (Epoch #${d.cashLedgerEpoch || 1}) — Click for Smart Cash Settlement`;
      }
    } catch (_e) {}
  };

  /**
   * 2. Render all 3 newly built legacy forms natively inside All Operational Forms (`15 -> 18`):
   *    - FREE_WOMAN_RSCIT
   *    - CATALYSTS_INCENTIVE_EXP
   *    - STUDENT_RESUME_SUBMISSION
   */
  window.mountV12132LegacyForm = async function (formId, hostEl) {
    const host = hostEl || document.getElementById('smyk12132LegacyFormHost');
    if (!host) return;
    const branches = getBranchList();
    const todayIst = new Date(Date.now() + 19800000).toISOString().slice(0, 10);
    const v = (window.STATE && window.STATE.bootstrap && window.STATE.bootstrap.viewer) || {};
    const defStaff = String(v.displayName || v.staffName || v.email || '').trim();

    if (formId === 'FREE_WOMAN_RSCIT') {
      host.innerHTML = `
        <div class="card700" data-v12132-form="FREE_WOMAN_RSCIT" style="padding:16px;border-left:4px solid #db2777;">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:12px;">
            <div>
              <h3 style="margin:0;font-size:16px;font-weight:900;color:#9d174d;">👩‍💻 Free Woman RS-CIT / RS-CFA Form</h3>
              <div style="font-size:11.5px;color:#475569;">Saves directly to PostgreSQL SSOT &amp; mirrors 1-way to <code>RS-CIT Samyak!Free2024</code>.</div>
            </div>
            <span style="padding:4px 10px;border-radius:999px;background:#fdf2f8;color:#be185d;font-size:11px;font-weight:800;">Govt Free Scheme · RKCL</span>
          </div>
          <div class="smyk751-field-grid">
            <label style="font-size:12px;font-weight:800;">Course *
              <select id="fw_course" class="filter700-select" style="width:100%;margin-top:3px;">
                <option value="RS-CIT Free Woman">RS-CIT Free Woman</option>
                <option value="RS-CFA Free Woman">RS-CFA Free Woman (12th Pass)</option>
              </select>
            </label>
            <label style="font-size:12px;font-weight:800;">Branch *
              <select id="fw_branch" class="filter700-select" style="width:100%;margin-top:3px;">
                ${branches.map(b => `<option value="${esc(b)}">${esc(b)}</option>`).join('')}
              </select>
            </label>
            <label style="font-size:12px;font-weight:800;">Admission By *
              <input id="fw_admBy" type="text" class="filter700-input" style="width:100%;margin-top:3px;" value="${esc(defStaff)}" placeholder="Counselor / Staff Name" />
            </label>
            <label style="font-size:12px;font-weight:800;">Full Name of Student *
              <input id="fw_name" type="text" class="filter700-input" style="width:100%;margin-top:3px;" placeholder="As per 10th Marksheet" />
            </label>
            <label style="font-size:12px;font-weight:800;">Father's / Husband's Name *
              <input id="fw_father" type="text" class="filter700-input" style="width:100%;margin-top:3px;" placeholder="Father's / Guardian Name" />
            </label>
            <label style="font-size:12px;font-weight:800;">Date of Birth *
              <input id="fw_dob" type="date" class="filter700-input" style="width:100%;margin-top:3px;" />
            </label>
            <label style="font-size:12px;font-weight:800;">Mobile Number (OTP wala) *
              <input id="fw_mob1" type="tel" maxlength="10" class="filter700-input" style="width:100%;margin-top:3px;" placeholder="10-digit OTP mobile" />
            </label>
            <label style="font-size:12px;font-weight:800;">Second Mobile Number
              <input id="fw_mob2" type="tel" maxlength="10" class="filter700-input" style="width:100%;margin-top:3px;" placeholder="Alternate 10-digit mobile" />
            </label>
            <label style="font-size:12px;font-weight:800;">Student Email ID
              <input id="fw_email" type="email" class="filter700-input" style="width:100%;margin-top:3px;" placeholder="student@gmail.com" />
            </label>
            <label style="font-size:12px;font-weight:800;">Category / Caste
              <select id="fw_caste" class="filter700-select" style="width:100%;margin-top:3px;">
                <option value="General">General</option><option value="OBC">OBC</option><option value="SC">SC</option><option value="ST">ST</option><option value="EWS">EWS</option><option value="MBC">MBC</option>
              </select>
            </label>
          </div>
          <div style="margin-top:12px;padding:12px;border-radius:10px;background:#fdf2f8;border:1px dashed #f472b6;">
            <div style="font-size:12px;font-weight:900;color:#9d174d;margin-bottom:8px;">📎 Document Scans (Clear Photos &gt;= 8 KB each)</div>
            <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:8px;font-size:11.5px;">
              <label>10th Marksheet<input id="fw_doc_10th" type="file" accept="image/*,application/pdf" style="width:100%;margin-top:2px;"/></label>
              <label>Aadhar Front/Back<input id="fw_doc_aadhar" type="file" accept="image/*,application/pdf" style="width:100%;margin-top:2px;"/></label>
              <label>12th Marksheet (RS-CFA)<input id="fw_doc_12th" type="file" accept="image/*,application/pdf" style="width:100%;margin-top:2px;"/></label>
              <label>Jan Aadhar Card<input id="fw_doc_janaadhar" type="file" accept="image/*,application/pdf" style="width:100%;margin-top:2px;"/></label>
              <label>Front Face Photo<input id="fw_doc_photo" type="file" accept="image/*" style="width:100%;margin-top:2px;"/></label>
              <label>Signature / Caste Cert<input id="fw_doc_sig" type="file" accept="image/*,application/pdf" style="width:100%;margin-top:2px;"/></label>
            </div>
          </div>
          <div style="margin-top:14px;display:flex;justify-content:flex-end;">
            <button type="button" id="fw_submit_btn" class="btn700 btn700-emerald" style="padding:10px 18px;" onclick="window.submitFreeWomanRscitV12132()">👩‍💻 Submit Free Woman RS-CIT / RS-CFA Form</button>
          </div>
          <div id="fw_result" style="margin-top:10px;"></div>
        </div>
      `;
      return;
    }

    if (formId === 'CATALYSTS_INCENTIVE_EXP') {
      host.innerHTML = `
        <div class="card700" data-v12132-form="CATALYSTS_INCENTIVE_EXP" style="padding:16px;border-left:4px solid #d97706;">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:12px;">
            <div>
              <h3 style="margin:0;font-size:16px;font-weight:900;color:#92400e;">🏆 Catalysts Incentive Expense Form</h3>
              <div style="font-size:11.5px;color:#475569;">Saves directly to PostgreSQL SSOT &amp; mirrors 1-way to <code>2026 Fees Received Form!Incentive exp</code>.</div>
            </div>
            <span style="padding:4px 10px;border-radius:999px;background:#fffbeb;color:#b45309;font-size:11px;font-weight:800;">Brand-Owned / Admins / CMD</span>
          </div>
          <div class="smyk751-field-grid">
            <label style="font-size:12px;font-weight:800;">Name of the Branch *
              <select id="ci_branch" class="filter700-select" style="width:100%;margin-top:3px;">
                ${branches.map(b => `<option value="${esc(b)}">${esc(b)}</option>`).join('')}
              </select>
            </label>
            <label style="font-size:12px;font-weight:800;">Incentive Month with Date *
              <input id="ci_month" type="date" class="filter700-input" style="width:100%;margin-top:3px;" value="${esc(todayIst)}" />
            </label>
            <label style="font-size:12px;font-weight:800;">Total Amount of Catalysts Incentive (₹) *
              <input id="ci_total" type="number" min="1" class="filter700-input" style="width:100%;margin-top:3px;" placeholder="e.g. 8806" />
            </label>
            <label style="font-size:12px;font-weight:800;">Special Marketing Amount (If any)
              <input id="ci_mkt" type="text" class="filter700-input" style="width:100%;margin-top:3px;" placeholder="e.g. 0 or Yes 3000" />
            </label>
            <label style="font-size:12px;font-weight:800;grid-column:1/-1;">Earned Incentive for Faculty to be Deducted (Faculty Names + ₹) *
              <textarea id="ci_facDed" rows="2" class="filter700-input" style="width:100%;margin-top:3px;" placeholder="e.g. Pallavi Mam 3000, Sandeep Sir 2500 or Nil"></textarea>
            </label>
            <label style="font-size:12px;font-weight:800;grid-column:1/-1;">Amount Proposed for Faculty (Faculty Names + ₹) *
              <textarea id="ci_facProp" rows="2" class="filter700-input" style="width:100%;margin-top:3px;" placeholder="e.g. Rohit Sir 1500 or Nil"></textarea>
            </label>
            <label style="font-size:12px;font-weight:800;grid-column:1/-1;">Student Reference if any (with detail &amp; ₹)
              <input id="ci_stuRef" type="text" class="filter700-input" style="width:100%;margin-top:3px;" placeholder="e.g. Nilanshu 1000, Yuvraj 600 or Nil" />
            </label>
            <label style="font-size:12px;font-weight:800;grid-column:1/-1;">Employee Engagement Party if any
              <input id="ci_party" type="text" class="filter700-input" style="width:100%;margin-top:3px;" placeholder="e.g. 1500 or Nil" />
            </label>
          </div>
          <div style="margin-top:14px;display:flex;justify-content:flex-end;">
            <button type="button" id="ci_submit_btn" class="btn700 btn700-amber" style="padding:10px 18px;" onclick="window.submitCatalystsIncentiveV12132()">🏆 Submit Catalysts Incentive Expense</button>
          </div>
          <div id="ci_result" style="margin-top:10px;"></div>
        </div>
      `;
      return;
    }

    if (formId === 'STUDENT_RESUME_SUBMISSION') {
      const shareUrl = window.location.origin + '/?form=resume';
      host.innerHTML = `
        <div class="card700" data-v12132-form="STUDENT_RESUME_SUBMISSION" style="padding:16px;border-left:4px solid #2563eb;">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:12px;">
            <div>
              <h3 style="margin:0;font-size:16px;font-weight:900;color:#1e3a8a;">📄 Resume Submission by Samyak Students</h3>
              <div style="font-size:11.5px;color:#475569;">PDF/DOCX upload persisted to PostgreSQL Placements Vault + instant Placements Bank visibility.</div>
            </div>
            <button type="button" class="btn700 btn700-soft" style="font-size:11.5px;" onclick="navigator.clipboard&&navigator.clipboard.writeText('${esc(shareUrl)}');if(window.toast)window.toast('📋 Copied student share link: ${esc(shareUrl)}','ok');">🔗 Copy Public Student Link (/?form=resume)</button>
          </div>
          <div class="smyk751-field-grid">
            <label style="font-size:12px;font-weight:800;">Student Full Name *
              <input id="sr_name" type="text" class="filter700-input" style="width:100%;margin-top:3px;" placeholder="Student full name" />
            </label>
            <label style="font-size:12px;font-weight:800;">10-Digit Mobile *
              <input id="sr_mob" type="tel" maxlength="10" class="filter700-input" style="width:100%;margin-top:3px;" placeholder="9876543210" />
            </label>
            <label style="font-size:12px;font-weight:800;">Enrolment ID (Optional)
              <input id="sr_eid" type="text" class="filter700-input" style="width:100%;margin-top:3px;" placeholder="e.g. 2612-22510" />
            </label>
            <label style="font-size:12px;font-weight:800;">Student Email ID
              <input id="sr_email" type="email" class="filter700-input" style="width:100%;margin-top:3px;" placeholder="student@gmail.com" />
            </label>
            <label style="font-size:12px;font-weight:800;">Branch *
              <select id="sr_branch" class="filter700-select" style="width:100%;margin-top:3px;">
                ${branches.map(b => `<option value="${esc(b)}">${esc(b)}</option>`).join('')}
              </select>
            </label>
            <label style="font-size:12px;font-weight:800;">Course Completed / Pursuing *
              <input id="sr_course" type="text" class="filter700-input" style="width:100%;margin-top:3px;" placeholder="e.g. Data Analytics / Full Stack / Tally" />
            </label>
            <label style="font-size:12px;font-weight:800;">Highest Qualification
              <input id="sr_qual" type="text" class="filter700-input" style="width:100%;margin-top:3px;" placeholder="e.g. B.Tech / BCA / B.Com" />
            </label>
            <label style="font-size:12px;font-weight:800;">Experience Level
              <select id="sr_exp" class="filter700-select" style="width:100%;margin-top:3px;">
                <option value="Fresher">Fresher</option><option value="0-1 Year">0-1 Year</option><option value="1-3 Years">1-3 Years</option><option value="3+ Years">3+ Years</option>
              </select>
            </label>
            <label style="font-size:12px;font-weight:800;">Preferred Job Role &amp; City
              <input id="sr_role" type="text" class="filter700-input" style="width:100%;margin-top:3px;" placeholder="e.g. Data Analyst — Jaipur" />
            </label>
            <label style="font-size:12px;font-weight:800;">Key Technical Skills
              <input id="sr_skills" type="text" class="filter700-input" style="width:100%;margin-top:3px;" placeholder="e.g. Python, SQL, Power BI, React" />
            </label>
          </div>
          <div style="margin-top:12px;padding:12px;border-radius:10px;background:#eff6ff;border:1px dashed #60a5fa;">
            <label style="font-size:12px;font-weight:900;color:#1e3a8a;display:block;">📎 Attach Resume (PDF or DOCX, &gt;= 8 KB) *
              <input id="sr_file" type="file" accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document" style="margin-top:6px;display:block;max-width:100%;" />
            </label>
          </div>
          <div style="margin-top:14px;display:flex;justify-content:flex-end;">
            <button type="button" id="sr_submit_btn" class="btn700 btn700-blue" style="padding:10px 18px;" onclick="window.submitStudentResumeV12132()">📄 Upload Resume to Placements Bank</button>
          </div>
          <div id="sr_result" style="margin-top:10px;"></div>
          <div id="sr_bank_preview" style="margin-top:14px;"></div>
        </div>
      `;
      // Hydrate recent Placements Resume Bank list
      try {
        const list = await fetch('/api/v12132/forms/student-resumes', { headers: getViewerHeaders() }).then(r => r.json());
        const box = document.getElementById('sr_bank_preview');
        if (box && list && list.ok) {
          box.innerHTML = `<div style="font-size:12px;font-weight:900;margin-bottom:6px;">📋 Recent Placements Resume Bank (${list.count})</div>` +
            ((list.items && list.items.length)
              ? `<div style="overflow-x:auto;"><table class="tbl700"><thead><tr><th>Student</th><th>Branch</th><th>Course</th><th>Role / Skills</th><th>Resume</th></tr></thead><tbody>${list.items.slice(0, 10).map(r => `<tr><td><strong>${esc(r.student_name)}</strong><div style="font-size:10.5px;color:#64748b;">${esc(r.enrolment_id || r.mobile)}</div></td><td>${esc(r.branch)}</td><td>${esc(r.course)}</td><td>${esc(r.preferred_role || r.skills || '—')}</td><td><a href="/api/v12132/forms/student-resumes/${encodeURIComponent(r.resume_id)}/download" target="_blank" rel="noopener">📄 ${esc(r.resume_file_name)}</a></td></tr>`).join('')}</tbody></table></div>`
              : `<div style="font-size:11.5px;color:#64748b;">No resumes uploaded yet. Share <code>${esc(shareUrl)}</code> with students!</div>`);
        }
      } catch (_eL) {}
    }
  };

  window.submitFreeWomanRscitV12132 = async function () {
    const resBox = document.getElementById('fw_result');
    try {
      const docs = {};
      for (const [k, id] of [['marksheet10th', 'fw_doc_10th'], ['aadhar', 'fw_doc_aadhar'], ['marksheet12th', 'fw_doc_12th'], ['janAadhar', 'fw_doc_janaadhar'], ['photo', 'fw_doc_photo'], ['signatureOrCaste', 'fw_doc_sig']]) {
        const f = document.getElementById(id) && document.getElementById(id).files && document.getElementById(id).files[0];
        if (f) docs[k] = await readFileAsDataUrl(f);
      }
      const resp = await fetch('/api/v12132/forms/free-woman-rscit', {
        method: 'POST',
        headers: getViewerHeaders(),
        body: JSON.stringify({
          course: (document.getElementById('fw_course') || {}).value,
          branch: (document.getElementById('fw_branch') || {}).value,
          admissionBy: (document.getElementById('fw_admBy') || {}).value,
          studentName: (document.getElementById('fw_name') || {}).value,
          fatherName: (document.getElementById('fw_father') || {}).value,
          dob: (document.getElementById('fw_dob') || {}).value,
          mobileOtp: (document.getElementById('fw_mob1') || {}).value,
          secondMobile: (document.getElementById('fw_mob2') || {}).value,
          studentEmail: (document.getElementById('fw_email') || {}).value,
          casteCategory: (document.getElementById('fw_caste') || {}).value,
          docs
        })
      }).then(r => r.json());
      if (resBox) {
        resBox.innerHTML = resp && resp.ok
          ? `<div style="padding:10px;border-radius:9px;background:#ecfdf5;border:1px solid #86efac;color:#065f46;font-weight:800;">✅ Saved! Ref: ${esc(resp.submissionId)} · Synced to RS-CIT Samyak!Free2024</div>`
          : `<div style="padding:10px;border-radius:9px;background:#fef2f2;border:1px solid #fecaca;color:#991b1b;font-weight:700;">⚠️ ${esc((resp && resp.error) || 'Failed')}</div>`;
      }
    } catch (e) {
      if (resBox) resBox.innerHTML = `<div style="color:#991b1b;font-weight:700;">⚠️ ${esc(e && e.message)}</div>`;
    }
  };

  window.submitCatalystsIncentiveV12132 = async function () {
    const resBox = document.getElementById('ci_result');
    try {
      const resp = await fetch('/api/v12132/forms/catalysts-incentive', {
        method: 'POST',
        headers: getViewerHeaders(),
        body: JSON.stringify({
          branch: (document.getElementById('ci_branch') || {}).value,
          incentiveMonth: (document.getElementById('ci_month') || {}).value,
          totalIncentiveRs: Number((document.getElementById('ci_total') || {}).value || 0),
          facultyEarnedDeduction: (document.getElementById('ci_facDed') || {}).value,
          facultyProposed: (document.getElementById('ci_facProp') || {}).value,
          studentReference: (document.getElementById('ci_stuRef') || {}).value,
          specialMarketing: (document.getElementById('ci_mkt') || {}).value,
          engagementParty: (document.getElementById('ci_party') || {}).value
        })
      }).then(r => r.json());
      if (resBox) {
        resBox.innerHTML = resp && resp.ok
          ? `<div style="padding:10px;border-radius:9px;background:#ecfdf5;border:1px solid #86efac;color:#065f46;font-weight:800;">✅ Saved! Ref: ${esc(resp.submissionId)} · Queued 1-way to 2026 Fees Received Form!Incentive exp</div>`
          : `<div style="padding:10px;border-radius:9px;background:#fef2f2;border:1px solid #fecaca;color:#991b1b;font-weight:700;">⚠️ ${esc((resp && resp.error) || 'Failed')}</div>`;
      }
    } catch (e) {
      if (resBox) resBox.innerHTML = `<div style="color:#991b1b;font-weight:700;">⚠️ ${esc(e && e.message)}</div>`;
    }
  };

  window.submitStudentResumeV12132 = async function () {
    const resBox = document.getElementById('sr_result');
    try {
      const f = document.getElementById('sr_file') && document.getElementById('sr_file').files && document.getElementById('sr_file').files[0];
      if (!f) {
        if (resBox) resBox.innerHTML = `<div style="padding:10px;border-radius:9px;background:#fef2f2;color:#991b1b;font-weight:700;">⚠️ Please attach a PDF or DOCX resume file (&gt;= 8 KB).</div>`;
        return;
      }
      const dataUrl = await readFileAsDataUrl(f);
      const resp = await fetch('/api/v12132/forms/student-resumes', {
        method: 'POST',
        headers: getViewerHeaders(),
        body: JSON.stringify({
          enrolmentId: (document.getElementById('sr_eid') || {}).value,
          studentName: (document.getElementById('sr_name') || {}).value,
          mobile: (document.getElementById('sr_mob') || {}).value,
          email: (document.getElementById('sr_email') || {}).value,
          branch: (document.getElementById('sr_branch') || {}).value,
          course: (document.getElementById('sr_course') || {}).value,
          qualification: (document.getElementById('sr_qual') || {}).value,
          skills: (document.getElementById('sr_skills') || {}).value,
          preferredRole: (document.getElementById('sr_role') || {}).value,
          experienceLevel: (document.getElementById('sr_exp') || {}).value,
          resumeFileName: f.name,
          resumeMime: f.type || 'application/pdf',
          resumeDataUrl: dataUrl
        })
      }).then(r => r.json());
      if (resBox) {
        resBox.innerHTML = resp && resp.ok
          ? `<div style="padding:10px;border-radius:9px;background:#ecfdf5;border:1px solid #86efac;color:#065f46;font-weight:800;">✅ Resume uploaded! Ref: ${esc(resp.resumeId)} · Visible immediately in Placements Bank</div>`
          : `<div style="padding:10px;border-radius:9px;background:#fef2f2;border:1px solid #fecaca;color:#991b1b;font-weight:700;">⚠️ ${esc((resp && resp.error) || 'Failed')}</div>`;
      }
    } catch (e) {
      if (resBox) resBox.innerHTML = `<div style="color:#991b1b;font-weight:700;">⚠️ ${esc(e && e.message)}</div>`;
    }
  };

  setTimeout(() => { window.refreshTopCashPillV12132(false); }, 900);
})();
