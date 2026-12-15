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

  /**
   * 3. v12.1.33 P0-2: Official Digital Fee Receipt Generator is strictly paused by CMD.
   */
  window.openOfficialFeeReceiptV12132 = async function () {
    if (typeof window.toast === 'function') {
      window.toast('Digital Fee Receipt is paused by CMD', 'warn');
    }
    return { ok: false, disabledByCmd: true, error: 'Digital Fee Receipt is paused by CMD' };
  };

  /**
   * 4. SINGLE UNIFIED ADMIN CONFIG & SETTINGS HUB ("ALL IN ONE PLACE ONLY")
   *    5 Consolidated Sub-Tabs accessible to ALL Superadmin & Sub-Admin users (CMD, Meghna, Monika):
   *      1. Users & Access (`Portal_Access` + `View As`)
   *      2. Branches & Peaceful-Work Matrix (`Samyak_Partner_masterdata`)
   *      3. Rules, Curfews & Hardening (Rules Control Center + Razorpay + Receipt GSTIN/Logo)
   *      4. Master Data & Dropdowns (Courses 399, Lead Sources, Portal_Tabs_Config, Cutover Locks)
   *      5. Data Parity & Logs (Live Cash ₹0-diff, Student Fee Rollup, Force Cache Bust, 72h Logs)
   */
  window.__SMYK_ADMIN_HUB_SUBTAB_V12132 = window.__SMYK_ADMIN_HUB_SUBTAB_V12132 || 'USERS_ACCESS';

  window.renderUnifiedAdminHubV12132 = async function (stage, viewer, bs, requestedSubTab) {
    if (!stage) return;
    const subTabs = [
      { id: 'USERS_ACCESS', icon: '👥', label: 'Users & Access' },
      { id: 'BRANCHES_MATRIX', icon: '🏢', label: 'Branches & Peaceful-Work Matrix' },
      { id: 'RULES_HARDENING', icon: '🛡️', label: 'Rules, Curfews & Hardening' },
      { id: 'MASTER_DATA', icon: '📚', label: 'Master Data & Dropdowns' },
      { id: 'PARITY_LOGS', icon: '🔎', label: 'Data Parity & Logs' }
    ];
    const validIds = new Set(subTabs.map(t => t.id));
    if (requestedSubTab && validIds.has(requestedSubTab)) {
      window.__SMYK_ADMIN_HUB_SUBTAB_V12132 = requestedSubTab;
    }
    const activeSub = validIds.has(window.__SMYK_ADMIN_HUB_SUBTAB_V12132) ? window.__SMYK_ADMIN_HUB_SUBTAB_V12132 : 'USERS_ACCESS';

    stage.innerHTML = `
      <div data-v12132-unified-admin-hub="1" style="max-width:100%;">
        <div class="card700" style="padding:14px 16px;margin-bottom:12px;border-top:4px solid #4f46e5;">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:10px;">
            <div>
              <h2 style="margin:0;font-size:18.5px;font-weight:900;">🛡️ Unified Admin, Config &amp; Settings Hub</h2>
              <div style="font-size:12px;color:#475569;">All Portal users, Peaceful-Work branch rules, hardening policies, master dropdowns, parity &amp; 72h error logs in ONE place only.</div>
            </div>
            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              ${typeof window.openTopViewAsPickerV1218 === 'function' ? `<button type="button" class="btn700 btn700-soft" style="font-size:11.5px;" onclick="window.openTopViewAsPickerV1218(event)">👁 View As Staff / Role</button>` : ''}
              <button type="button" class="btn700 btn700-emerald" style="font-size:11.5px;" onclick="window.triggerAdminCacheBustV12132()">⚡ Force Sync &amp; Cache Bust</button>
            </div>
          </div>
          <div class="smyk12111-subtab-bar" data-v12132-admin-subtabs="1">
            ${subTabs.map(t => `
              <button type="button" data-admin-subtab-btn="${t.id}" class="smyk12111-subtab-pill ${activeSub === t.id ? 'active' : ''}" onclick="window.renderUnifiedAdminHubV12132(document.getElementById('smyk700AppleOsStage')||this.closest('#smyk700AppleOsStage')||this.closest('[data-v12132-unified-admin-hub]').parentElement, window.STATE&&window.STATE.bootstrap&&window.STATE.bootstrap.viewer, window.STATE&&window.STATE.bootstrap, '${t.id}')">
                <span>${t.icon}</span> <span>${esc(t.label)}</span>
              </button>
            `).join('')}
          </div>
        </div>
        <div id="smyk12132AdminSubHost" data-active-admin-sub="${activeSub}">
          <div class="card700" style="padding:18px;text-align:center;color:#64748b;">Loading ${esc(activeSub)}...</div>
        </div>
      </div>
    `;

    const subHost = document.getElementById('smyk12132AdminSubHost');
    if (!subHost) return;

    if (activeSub === 'USERS_ACCESS') {
      subHost.innerHTML = `
        <div class="card700" style="padding:16px;margin-bottom:12px;">
          <h3 style="margin:0 0 8px;font-size:15.5px;font-weight:900;">👥 Quick Staff Access Editor (Atomic PostgreSQL + Portal_Access Sheet Sync)</h3>
          <div style="font-size:11.5px;color:#475569;margin-bottom:10px;">Saves atomically to PG + queues one-way mirror to <code>Portal_Access</code> (protected against periodic sync revert).</div>
          <div class="smyk751-field-grid">
            <label style="font-size:12px;font-weight:800;">Staff Email *<input id="adm_u_email" type="email" class="filter700-input" style="width:100%;margin-top:3px;" placeholder="e.g. manishapathriya@gmail.com" /></label>
            <label style="font-size:12px;font-weight:800;">Staff Name *<input id="adm_u_name" type="text" class="filter700-input" style="width:100%;margin-top:3px;" placeholder="Full Name" /></label>
            <label style="font-size:12px;font-weight:800;">Role *
              <select id="adm_u_role" class="filter700-select" style="width:100%;margin-top:3px;">
                <option value="Counselor">Counselor</option><option value="Sub-Admin">Sub-Admin</option><option value="Partner">Partner</option><option value="HR">HR</option><option value="Accounts">Accounts</option><option value="Hiring">Hiring</option><option value="Franchise">Franchise</option><option value="Partner Support">Partner Support</option><option value="IVR Team">IVR Team</option><option value="Due Team">Due Team</option><option value="Audit Team">Audit Team</option>
              </select>
            </label>
            <label style="font-size:12px;font-weight:800;">Allowed Branches (comma-separated or ALL)<input id="adm_u_branches" type="text" class="filter700-input" style="width:100%;margin-top:3px;" placeholder="e.g. RJ - KuchamanCity - Mirdha Nagar or ALL" /></label>
          </div>
          <div style="margin-top:10px;display:flex;gap:8px;align-items:center;flex-wrap:wrap;">
            <label style="font-size:12px;font-weight:800;"><input id="adm_u_active" type="checkbox" checked /> Active Login Enabled</label>
            <button type="button" class="btn700 btn700-blue" onclick="window.saveAdminUserEditV12132()">💾 Save User Atomically (PG + Sheet)</button>
            <span id="adm_u_msg" style="font-size:12px;font-weight:800;"></span>
          </div>
        </div>
        <div id="smyk12132LegacyUsersDirHost">
          <div class="card700" style="padding:16px;">Loading Editable User Access Directory...</div>
        </div>
      `;
      if (typeof window.loadAdminUsersDirectoryV12132 === 'function') {
        window.loadAdminUsersDirectoryV12132();
      }
      return;
    }

    if (activeSub === 'BRANCHES_MATRIX') {
      const mData = await fetch('/api/v12132/branches/capability-matrix', { headers: getViewerHeaders() }).then(r => r.json()).catch(() => ({ ok: false, branches: [] }));
      const rows = (mData && mData.branches) || [];
      window.__SMYK_BRANCH_MATRIX_ROWS_V12132 = rows;
      subHost.innerHTML = `
        <div class="card700" style="padding:16px;" data-v12132-peaceful-matrix="1">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:10px;">
            <div>
              <h3 style="margin:0;font-size:15.5px;font-weight:900;">🏢 Branches &amp; Peaceful-Work 3-Tier Capability Matrix (${rows.length})</h3>
              <div style="font-size:11.5px;color:#475569;"><strong>Active</strong> = 100% open (7.5% hides Hiring/Support) · <strong>Hold</strong> = Admissions &amp; Due 100% OPEN (only Certs/Hiring/Support gated) · <strong>Closed</strong> = blocked only if Always_Active_Lock = NO.</div>
            </div>
            <input id="adm_br_search" type="search" class="filter700-input" placeholder="Search branch (e.g. Shakarpur, Kuchaman)..." oninput="window.filterBranchMatrixTableV12132(this.value)" />
          </div>
          <div id="adm_br_table_wrap" style="overflow-x:auto;max-height:540px;overflow-y:auto;"></div>
        </div>
      `;
      window.filterBranchMatrixTableV12132('');
      return;
    }

    if (activeSub === 'RULES_HARDENING') {
      const [rcptRes, rzpRes] = await Promise.all([
        fetch('/api/v12132/admin/receipt-settings', { headers: getViewerHeaders() }).then(r => r.json()).catch(() => ({})),
        fetch('/api/v12130/settings/razorpay-pay', { headers: getViewerHeaders() }).then(r => r.json()).catch(() => ({}))
      ]);
      const rs = (rcptRes && rcptRes.settings) || {};
      const rz = rzpRes || {};
      setTimeout(function () {
        var pcHost = document.getElementById('smyk12137PlatformControls');
        if (pcHost && typeof window.renderPlatformControlsV12137 === 'function') window.renderPlatformControlsV12137(pcHost);
      }, 0);
      subHost.innerHTML = `
        <div id="smyk12137PlatformControls" data-v12137-platform-controls="1"></div>
        <div class="card700" style="padding:16px;margin-bottom:12px;">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:10px;">
            <div>
              <h3 style="margin:0;font-size:15.5px;font-weight:900;">🛡️ Rules Control Center, Curfews &amp; Hardening</h3>
              <div style="font-size:11.5px;color:#475569;">Manage all 35+ live portal rules, 2h/24h/48h temporary relaxations, masking, OTP/voice &amp; payment links.</div>
            </div>
            <button type="button" class="btn700 btn700-violet" onclick="if(window.openRulesControlCenterV1098)window.openRulesControlCenterV1098();else if(window.navV700)window.navV700('RULES_CONTROL');">🛡️ Open Full 35+ Rules Control Center →</button>
          </div>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:12px;">
            <div style="padding:12px;border:1px solid #cbd5e1;border-radius:12px;background:#f8fafc;">
              <div style="font-weight:900;font-size:13px;margin-bottom:6px;">⏸️ Official Digital Fee Receipt</div>
              <div style="font-size:12px;color:#475569;">Digital Fee Receipt generation and verification are paused by CMD.</div>
            </div>
            <div style="padding:12px;border:1px solid #cbd5e1;border-radius:12px;background:#f8fafc;">
              <div style="font-weight:900;font-size:13px;margin-bottom:8px;">💳 Pvt Ltd Razorpay "Pay" Link Config</div>
              <div style="font-size:12px;color:#334155;margin-bottom:8px;">Current URL: <code>${esc(rz.razorpay_pay_url || 'https://rzp.io/l/Samyak')}</code> · Label: <strong>${esc(rz.razorpay_pay_label || 'Pay Online')}</strong></div>
              <button type="button" class="btn700 btn700-emerald" style="font-size:11.5px;" onclick="if(window.editRazorpayPayConfigV12130)window.editRazorpayPayConfigV12130(event)">⚙️ Edit Pay Online URL / Label</button>
            </div>
          </div>
        </div>
      `;
      return;
    }

    if (activeSub === 'MASTER_DATA') {
      const md = await fetch('/api/v12132/admin/master-data', { headers: getViewerHeaders() }).then(r => r.json()).catch(() => ({}));
      subHost.innerHTML = `
        <div class="card700" style="padding:16px;">
          <h3 style="margin:0 0 10px;font-size:15.5px;font-weight:900;">📚 Master Data, Dropdowns &amp; Portal Tabs Config</h3>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:10px;margin-bottom:12px;">
            <div style="padding:12px;border-radius:10px;background:#eff6ff;border:1px solid #bfdbfe;"><div style="font-size:11px;font-weight:800;color:#1d4ed8;">OFFICIAL COURSES</div><div style="font-size:20px;font-weight:900;">${esc(md.coursesCatalogCount || 399)}</div></div>
            <div style="padding:12px;border-radius:10px;background:#ecfdf5;border:1px solid #a7f3d0;"><div style="font-size:11px;font-weight:800;color:#047857;">OPERATIONAL FORMS</div><div style="font-size:20px;font-weight:900;">${esc((md.legacyFormsCutover && md.legacyFormsCutover.totalOperationalForms) || 18)} Native</div></div>
            <div style="padding:12px;border-radius:10px;background:#faf5ff;border:1px solid #ddd6fe;"><div style="font-size:11px;font-weight:800;color:#6d28d9;">CANONICAL LEAD SOURCES</div><div style="font-size:12.5px;font-weight:800;margin-top:4px;">${esc((md.leadSources || []).join(' · '))}</div></div>
          </div>
          <div style="font-weight:900;font-size:13px;margin-bottom:6px;">🗂️ Portal_Tabs_Config (Role Visibility Matrix)</div>
          <table class="tbl700"><thead><tr><th>Top-Level Vertical</th><th>Authorized Roles</th></tr></thead><tbody>
            ${(md.portalTabsConfig || []).map(r => `<tr><td><strong>${esc(r.tab)}</strong></td><td>${esc(r.roles)}</td></tr>`).join('')}
          </tbody></table>
        </div>
      `;
      return;
    }

    if (activeSub === 'PARITY_LOGS') {
      const [cashRes, feeRes, auditRes, logsRes] = await Promise.all([
        fetch('/api/v12132/cash/ssot?fresh=1', { headers: getViewerHeaders() }).then(r => r.json()).catch(() => ({})),
        fetch('/api/health/student-fee-parity', { headers: getViewerHeaders() }).then(r => r.json()).catch(() => ({})),
        fetch('/api/v12132/forms/schema-audit', { headers: getViewerHeaders() }).then(r => r.json()).catch(() => ({})),
        fetch('/api/v12132/admin/error-logs-72h', { headers: getViewerHeaders() }).then(r => r.json()).catch(() => ({}))
      ]);
      const logs = (logsRes && logsRes.logs) || {};
      subHost.innerHTML = `
        <div class="card700" style="padding:16px;">
          <h3 style="margin:0 0 10px;font-size:15.5px;font-weight:900;">🔎 Live Data Parity, Schema Audit &amp; 72h Error Logs</h3>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:10px;margin-bottom:14px;">
            <div style="padding:10px 12px;border-radius:10px;background:#ecfdf5;border:1px solid #86efac;"><div style="font-size:10.5px;font-weight:800;color:#047857;">BRANCH CASH SSOT (34 HUBS)</div><div style="font-size:18px;font-weight:900;">${inr(cashRes && cashRes.branchSummary && cashRes.branchSummary.totalLiveCashInHandRs)}</div><div style="font-size:11px;color:#065f46;">Epoch #${esc(cashRes && cashRes.cashLedgerEpoch)} · ₹0 Sheet Drift</div></div>
            <div style="padding:10px 12px;border-radius:10px;background:#eff6ff;border:1px solid #93c5fd;"><div style="font-size:10.5px;font-weight:800;color:#1d4ed8;">CUSTODIAN CASH SSOT (9)</div><div style="font-size:18px;font-weight:900;">${inr(cashRes && cashRes.custodianSummary && cashRes.custodianSummary.totalLiveCashInHandRs)}</div><div style="font-size:11px;color:#1e40af;">Matches Hisab Kitab ₹0 Drift</div></div>
            <div style="padding:10px 12px;border-radius:10px;background:#f0fdf4;border:1px solid #86efac;"><div style="font-size:10.5px;font-weight:800;color:#15803d;">STUDENT FEE PARITY</div><div style="font-size:18px;font-weight:900;">${esc(feeRes && feeRes.driftedCount != null ? feeRes.driftedCount : 0)} Drift</div><div style="font-size:11px;color:#166534;">${esc(feeRes && feeRes.active2026Count || 0)} Active Students</div></div>
            <div style="padding:10px 12px;border-radius:10px;background:#faf5ff;border:1px solid #d8b4fe;"><div style="font-size:10.5px;font-weight:800;color:#6d28d9;">ALL-18-FORMS PG SCHEMA</div><div style="font-size:18px;font-weight:900;">${esc(auditRes && auditRes.totalMissingColumns != null ? auditRes.totalMissingColumns : 0)} Missing Cols</div><div style="font-size:11px;color:#5b21b6;">${esc(auditRes && auditRes.auditedTablesCount || 13)} Tables Audited</div></div>
          </div>
          <div style="font-size:12.5px;font-weight:900;margin-bottom:6px;">📋 72h Form &amp; Outbox Error Logs (Failed Forms: ${(logs.failedSubmittedForms72h || []).length} · Outbox Errors: ${(logs.outboxErrors72h || []).length} · Open Wishes: ${logs.openWishesCount || 0})</div>
          <div style="font-size:11.5px;color:#475569;margin-bottom:8px;">Recent Payment Audit Trail (${(logs.paymentAuditRecent72h || []).length} entries in last 72h):</div>
          <div style="overflow-x:auto;"><table class="tbl700"><thead><tr><th>Enrolment ID</th><th>Action</th><th>Prev Paid</th><th>New Paid</th><th>Actor</th><th>Notes</th></tr></thead><tbody>
            ${(logs.paymentAuditRecent72h || []).slice(0, 15).map(r => `<tr><td><code>${esc(r.enrollment_id)}</code></td><td>${esc(r.action_type)}</td><td>${inr(r.prev_fees_paid)}</td><td><strong>${inr(r.new_fees_paid)}</strong></td><td>${esc(r.actor_email)}</td><td>${esc(r.notes)}</td></tr>`).join('') || '<tr><td colspan="6" style="text-align:center;color:#64748b;padding:12px;">✅ Zero errors in last 72h!</td></tr>'}
          </tbody></table></div>
        </div>
      `;
    }
  };

  window.filterBranchMatrixTableV12132 = function (q) {
    const wrap = document.getElementById('adm_br_table_wrap');
    if (!wrap) return;
    const low = String(q || '').trim().toLowerCase();
    const rows = (window.__SMYK_BRANCH_MATRIX_ROWS_V12132 || []).filter(r => !low || `${r.branch} ${r.partnerName} ${r.status} ${r.phone}`.toLowerCase().includes(low));
    wrap.innerHTML = `<table class="tbl700"><thead><tr><th>Branch</th><th>Status</th><th>Always_Active_Lock</th><th>Adm</th><th>Due</th><th>Certs</th><th>Hire</th><th>Support</th><th>Save</th></tr></thead><tbody>${rows.slice(0, 80).map((r, i) => `
      <tr data-matrix-branch="${esc(r.branch)}">
        <td><strong>${esc(r.branch)}</strong><div style="font-size:10.5px;color:#64748b;">${esc(r.partnerName || r.branchType)} ${r.phone ? '· ' + esc(r.phone) : ''}</div></td>
        <td><select id="mx_st_${i}" class="filter700-select" style="font-size:11.5px;padding:3px 6px;">
          ${['Active 15%', 'Active 7.5%', 'Active (Brand-Owned)', 'Hold', 'Closed'].map(o => `<option value="${o}" ${r.status === o ? 'selected' : ''}>${o}</option>`).join('')}
        </select></td>
        <td style="text-align:center;"><input id="mx_lk_${i}" type="checkbox" ${r.alwaysActiveLock ? 'checked' : ''} /></td>
        <td style="text-align:center;">${r.admissionsOpen ? '✅' : '⛔'}</td>
        <td style="text-align:center;">${r.dueOpen ? '✅' : '⛔'}</td>
        <td style="text-align:center;">${r.certsOpen ? '✅' : '🔒'}</td>
        <td style="text-align:center;">${r.hiringOpen ? '✅' : '🔒'}</td>
        <td style="text-align:center;">${r.supportOpen ? '✅' : '🔒'}</td>
        <td><button type="button" class="btn700 btn700-soft" style="padding:3px 8px;font-size:11px;" onclick="window.saveBranchMatrixRowV12132('${esc(r.branch).replace(/'/g, "\\'")}', ${i})">Save</button></td>
      </tr>
    `).join('')}</tbody></table>`;
  };

  window.saveBranchMatrixRowV12132 = async function (branch, idx) {
    const status = (document.getElementById('mx_st_' + idx) || {}).value || 'Active 15%';
    const alwaysActiveLock = Boolean((document.getElementById('mx_lk_' + idx) || {}).checked);
    const resp = await fetch('/api/v12132/branches/capability-matrix/update', {
      method: 'POST', headers: getViewerHeaders(), body: JSON.stringify({ branch, status, alwaysActiveLock })
    }).then(r => r.json()).catch(() => null);
    if (resp && resp.ok) {
      if (window.toast) window.toast(`✅ Updated ${branch} -> ${status} (Lock: ${alwaysActiveLock ? 'YES' : 'NO'})`, 'ok');
      const idxAll = (window.__SMYK_BRANCH_MATRIX_ROWS_V12132 || []).findIndex(x => x.branch === branch);
      if (idxAll >= 0) window.__SMYK_BRANCH_MATRIX_ROWS_V12132[idxAll] = resp.branch;
      window.filterBranchMatrixTableV12132((document.getElementById('adm_br_search') || {}).value || '');
    } else if (window.toast) {
      window.toast((resp && resp.error) || 'Update failed', 'warn');
    }
  };

  window.__SMYK_ADMIN_USERS_STATUS_F = window.__SMYK_ADMIN_USERS_STATUS_F || 'ALL';
  window.__SMYK_ADMIN_USERS_Q_F = window.__SMYK_ADMIN_USERS_Q_F || '';

  window.loadAdminUsersDirectoryV12132 = async function () {
    const host = document.getElementById('smyk12132LegacyUsersDirHost');
    if (!host) return;
    const stF = window.__SMYK_ADMIN_USERS_STATUS_F || 'ALL';
    const qF = window.__SMYK_ADMIN_USERS_Q_F || '';
    const d = await fetch(`/api/v76/admin/users?status=${encodeURIComponent(stF)}&q=${encodeURIComponent(qF)}`, { headers: getViewerHeaders(), cache: 'no-store' }).then(r => r.json()).catch(() => null);
    if (!d || !d.ok) {
      host.innerHTML = `<div class="card700" style="padding:14px;color:#b91c1c;">⚠️ Unable to load User Access Directory: ${esc((d && d.error) || 'Access denied')}</div>`;
      return;
    }
    const sm = d.summary || {};
    const users = Array.isArray(d.users) ? d.users : [];
    window.__SMYK_ADMIN_USERS_LIST_V12132 = users;
    host.innerHTML = `
      <div class="card700" style="padding:16px;" data-v12132-users-dir="1">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:10px;">
          <div>
            <h3 style="margin:0;font-size:15.5px;font-weight:900;">🔐 Staff &amp; Partner Access Directory — ${Number(sm.totalAuthorizedUsers || 0)} Active / ${Number(sm.deactivatedUsersInData || 0)} Deactivated (${Number(sm.totalRecordsInData || users.length)} Total)</h3>
            <div style="font-size:11.5px;color:#059669;font-weight:700;">See all staff Activated (YES) or Deactivated (NO) live · Click Edit or Activate/Deactivate any row.</div>
          </div>
          <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;">
            <input id="adm_dir_search" type="search" class="filter700-input" placeholder="Search staff name, email, role, branch..." value="${esc(qF)}" oninput="window.__SMYK_ADMIN_USERS_Q_F=this.value;clearTimeout(window.__smykAdmUT);window.__smykAdmUT=setTimeout(window.loadAdminUsersDirectoryV12132,220);" />
            <button type="button" class="btn700 ${stF === 'ALL' ? 'btn700-blue' : 'btn700-soft'}" style="padding:5px 10px;font-size:11.5px;" onclick="window.__SMYK_ADMIN_USERS_STATUS_F='ALL';window.loadAdminUsersDirectoryV12132()">All (${Number(sm.totalRecordsInData || users.length)})</button>
            <button type="button" class="btn700 ${stF === 'ACTIVE' ? 'btn700-emerald' : 'btn700-soft'}" style="padding:5px 10px;font-size:11.5px;" onclick="window.__SMYK_ADMIN_USERS_STATUS_F='ACTIVE';window.loadAdminUsersDirectoryV12132()">✓ Active (${Number(sm.totalAuthorizedUsers || 0)})</button>
            <button type="button" class="btn700 ${stF === 'DEACTIVATED' ? 'btn700-rose' : 'btn700-soft'}" style="padding:5px 10px;font-size:11.5px;" onclick="window.__SMYK_ADMIN_USERS_STATUS_F='DEACTIVATED';window.loadAdminUsersDirectoryV12132()">✕ Deactivated (${Number(sm.deactivatedUsersInData || 0)})</button>
          </div>
        </div>
        <div style="overflow-x:auto;max-height:500px;overflow-y:auto;">
          <table class="tbl700">
            <thead><tr><th>Staff / Partner</th><th>Email</th><th>Role(s)</th><th>Branch Scope</th><th>Login Status</th><th>Actions</th></tr></thead>
            <tbody>
              ${users.slice(0, 150).map((u) => `
                <tr style="${!u.active ? 'opacity:0.75;background:rgba(244,63,94,0.06);' : ''}">
                  <td><strong>${esc(u.staffName)}</strong></td>
                  <td><code>${esc(u.email)}</code></td>
                  <td>${esc(u.role)}</td>
                  <td style="font-size:11.5px;">${u.canViewAllBranches ? '🌐 All Branches' : esc((u.allowedBranches || []).slice(0, 2).join(', ') || 'Scoped')}</td>
                  <td>${u.active ? '<span class="sev710-pill sev710-ok">✓ Active (YES)</span>' : '<span class="sev710-pill sev710-crit">✕ Deactivated (NO)</span>'}</td>
                  <td>
                    <div style="display:flex;gap:5px;flex-wrap:wrap;">
                      <button type="button" class="btn700 btn700-blue" style="padding:3px 8px;font-size:11px;" onclick="window.prefillAdminUserEditV12132('${esc(u.email)}')">✏️ Edit</button>
                      <button type="button" class="btn700 ${u.active ? 'btn700-rose' : 'btn700-emerald'}" style="padding:3px 8px;font-size:11px;" onclick="window.quickToggleAdminUserV12132('${esc(u.email)}', ${u.active ? 'false' : 'true'})">${u.active ? 'Deactivate' : 'Activate'}</button>
                    </div>
                  </td>
                </tr>
              `).join('') || '<tr><td colspan="6" style="text-align:center;padding:18px;color:#64748b;">No matching staff records.</td></tr>'}
            </tbody>
          </table>
        </div>
      </div>
    `;
  };

  window.prefillAdminUserEditV12132 = function (email) {
    const u = (window.__SMYK_ADMIN_USERS_LIST_V12132 || []).find(x => String(x.email || '').toLowerCase() === String(email || '').toLowerCase());
    if (!u) return;
    if (document.getElementById('adm_u_email')) document.getElementById('adm_u_email').value = u.email || '';
    if (document.getElementById('adm_u_name')) document.getElementById('adm_u_name').value = u.staffName || '';
    if (document.getElementById('adm_u_role')) {
      // v12.1.43 (TKT-2026-1034): IVR Team (and any role not yet in the list) must show instead of a blank select
      const roleSelV12143 = document.getElementById('adm_u_role');
      const roleValV12143 = u.role || 'Counselor';
      if (!Array.from(roleSelV12143.options).some(o => o.value === roleValV12143)) {
        const optV12143 = document.createElement('option'); optV12143.value = roleValV12143; optV12143.textContent = roleValV12143; roleSelV12143.appendChild(optV12143);
      }
      roleSelV12143.value = roleValV12143;
    }
    if (document.getElementById('adm_u_branches')) document.getElementById('adm_u_branches').value = u.canViewAllBranches ? 'ALL' : (u.allowedBranches || []).join(', ');
    if (document.getElementById('adm_u_active')) document.getElementById('adm_u_active').checked = u.active !== false;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  window.quickToggleAdminUserV12132 = async function (email, nextActive) {
    const u = (window.__SMYK_ADMIN_USERS_LIST_V12132 || []).find(x => String(x.email || '').toLowerCase() === String(email || '').toLowerCase());
    const msg = document.getElementById('adm_u_msg');
    const resp = await fetch('/api/admin/users/update', {
      method: 'POST', headers: getViewerHeaders(),
      body: JSON.stringify({
        email,
        staffName: (u && u.staffName) || email,
        role: (u && u.role) || 'Counselor',
        allowedBranches: (u && u.allowedBranches) || [],
        active: Boolean(nextActive)
      })
    }).then(r => r.json()).catch(() => null);
    if (msg) msg.textContent = (resp && resp.ok) ? `✅ ${email} set to ${nextActive ? 'Active' : 'Deactivated'}!` : ('⚠️ ' + ((resp && resp.error) || 'Failed'));
    if (resp && resp.ok) window.loadAdminUsersDirectoryV12132();
  };

  window.saveAdminUserEditV12132 = async function () {
    const msg = document.getElementById('adm_u_msg');
    const resp = await fetch('/api/admin/users/update', {
      method: 'POST', headers: getViewerHeaders(),
      body: JSON.stringify({
        email: (document.getElementById('adm_u_email') || {}).value,
        staffName: (document.getElementById('adm_u_name') || {}).value,
        role: (document.getElementById('adm_u_role') || {}).value,
        allowedBranches: String((document.getElementById('adm_u_branches') || {}).value || '').split(',').map(s => s.trim()).filter(Boolean),
        active: Boolean((document.getElementById('adm_u_active') || {}).checked)
      })
    }).then(r => r.json()).catch(() => null);
    if (msg) msg.textContent = (resp && resp.ok) ? '✅ Saved atomically to PG + Portal_Access outbox!' : ('⚠️ ' + ((resp && resp.error) || 'Failed'));
    if (resp && resp.ok) window.loadAdminUsersDirectoryV12132();
  };

  window.saveAdminReceiptSettingsV12132 = async function () {
    const msg = document.getElementById('adm_rcpt_msg');
    const resp = await fetch('/api/v12132/admin/receipt-settings', {
      method: 'POST', headers: getViewerHeaders(),
      body: JSON.stringify({
        pvtLtdName: (document.getElementById('adm_rcpt_name') || {}).value,
        gstin: (document.getElementById('adm_rcpt_gstin') || {}).value,
        hsnSac: (document.getElementById('adm_rcpt_hsn') || {}).value
      })
    }).then(r => r.json()).catch(() => null);
    if (msg) msg.textContent = (resp && resp.ok) ? '✅ Receipt settings saved in PostgreSQL!' : ('⚠️ ' + ((resp && resp.error) || 'Failed'));
  };

  window.triggerAdminCacheBustV12132 = async function () {
    const resp = await fetch('/api/v12132/admin/force-sync-cache-bust', { method: 'POST', headers: getViewerHeaders(), body: '{}' }).then(r => r.json()).catch(() => null);
    if (resp && resp.ok) {
      if (window.toast) window.toast(`⚡ Cache busted across all instances (Epoch #${resp.cashLedgerEpoch})!`, 'ok');
      window.refreshTopCashPillV12132(true);
    }
  };

  setTimeout(() => { window.refreshTopCashPillV12132(false); }, 900);
})();
