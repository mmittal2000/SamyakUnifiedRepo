/* =========================================================================
   SAMYAK v3.9 + v27.7 CONTEXT-AWARE RIGHT-EDGE MODULE GUIDE & QUICK TRAINER
   Detects whichever of the 14 modules is open on screen and provides:
   1. What to Do  2. Which Form  3. Which Action  4. Where to See It
   + 1-2 Hour Interactive Practice Checklist + 1-Click Form/Action Jump
   ========================================================================= */
(function() {
  if (window.__smykModuleEdgeGuideV39Loaded) return;
  window.__smykModuleEdgeGuideV39Loaded = true;

  var MODS_V39 = [
    {
      id: 'MOD-01', key: 'leads', short: '📞 Leads CRM', hours: '1.5h',
      title: 'Leads & Meritto / WATI Walk-In CRM',
      roles: 'Counsellors, Tele-Counsellors, Center Managers',
      what: 'Call every fresh Meritto (2,78,983 synced), WATI WhatsApp, Meta Ad, and Walk-In enquiry within 15 minutes using 1-on-1 Expert Career Counselling & Technical Consultation (strict NO-DEMO rule; Helpline 9.105.106.105).',
      form: 'Top Bar 📞 Leads → "+ Add Walk-In Lead" (instant 10-digit mobile deduplication).',
      action: 'Click Call/WhatsApp (••••••Last4 safe), log genuine call outcome + next follow-up slot, share 4-page Course PDF, or click "1-Click Convert to Admission" once paid.',
      where: '📞 Leads stage pipeline (New / Counselling Done / Callback / Converted), Overdue pill, and Right-Edge 👔 My Actions.',
      jumpBtn: { label: 'Open 📞 Leads Workspace', clickId: 'wsLeads' },
      tasks: [
        'Add a walk-in lead and verify mobile duplicate protection',
        'Log a Technical Consultation outcome and share a 4-page modular PDF',
        'Clear overdue follow-ups in 📞 Leads until personal badge drops'
      ]
    },
    {
      id: 'MOD-02', key: 'admissions', short: '🎓 Admissions & Fees', hours: '1.5h',
      title: 'Admissions, Smart Fee Master & 132 Modular Brochures',
      roles: 'Counsellors, Admission Desk, Branch Heads',
      what: 'Match students to 177 courses, 21 PLUS Combos & 1-Year Job Diplomas using Metro/Non-Metro fee slabs and 0% NBFC EMI options, and submit zero-error enrollments.',
      form: 'Top Bar 📝 Forms → "Form #1: New Admission" (?form=admission) within 90 minutes of fee collection.',
      action: 'Search Fees & Investment Structure, click "Share 4-Page Course PDF" (never send the full master book), attach UPI/Cash/Loan proof, and set installment dates.',
      where: 'Operations → Students (newest live row), Samyak Information → Admission, and 📝 Forms → My Submissions.',
      jumpBtn: { label: 'Open 📝 Forms (#1 Admission)', clickId: 'wsForms' },
      tasks: [
        'Compare Metro vs Non-Metro fee and 0% EMI for a 1-Year Job Diploma',
        'Preview and share 2 single-course 4-page modular PDF brochures',
        'Walk through Form #1: New Admission with installment dates'
      ]
    },
    {
      id: 'MOD-03', key: 'students', short: '👥 Student 360 & Dues', hours: '2.0h',
      title: 'Student Sheet 360, Dues & Brand-Owned Cancellation Desk',
      roles: 'Counsellors, Center Managers, HQ Due Desk (Nisha & Shikha)',
      what: 'Manage active student balances (live reconciled SQL ledger), remind politely 3 days before due date, split combined sibling/multi-course UTRs cleanly, and close genuine dropouts properly.',
      form: 'Top Bar 📝 Forms → "Form #5: Fees Received" (tick Split Payment for combined UTRs) & Cancel Student Modal.',
      action: 'Open student row → Log Due Call, Send Polite Fee Reminder, Assign Faculty, or Mark Brand-Owned Cancelled (HQ Expert Due verifies & clears balance to ₹0).',
      where: 'Operations → Students mode pills (Students | Due View | Assign Faculty | Cert Feedback | Absentee Watch) + Right-Edge 👔 My Actions.',
      jumpBtn: { label: 'Switch to Due View', clickId: 'stuMode_due_view_v91' },
      tasks: [
        'Filter Due View for upcoming 3-day installments and log a call note',
        'Practice a Split Payment receipt across 2 enrollments',
        'Review Brand-Owned Cancellation → HQ Due verification → ₹0 write-off'
      ]
    },
    {
      id: 'MOD-04', key: 'forms', short: '📝 All Forms & 90m Hub', hours: '1.0h',
      title: 'All Forms & 90-Minute Screenshot Filing Hub',
      roles: 'All Branch & HQ Staff',
      what: 'Submit 100% of official entries natively in Samyak One Portal (14 legacy Google Forms permanently closed; 5 shared forms bridged automatically) with UTR duplicate guard.',
      form: 'Top Bar 📝 Forms → #1 Admission, #2 MOS/Adobe/SAP, #3 Tally, #4 NIELIT, #5 Fees Received, Corrections, Branch Transfer (?portal=transfer), CCF (?form=ccf).',
      action: 'Upload uncropped UPI/bank screenshot within 90 mins (<7:00 PM IST) or by 12:00 PM next working day (>=7:00 PM IST; Sundays exempt). Use Corrections if late or wrong.',
      where: '📝 Forms → My Submissions live status pill & Corrections Approval Modal.',
      jumpBtn: { label: 'Open 📝 Forms Hub', clickId: 'wsForms' },
      tasks: [
        'Check daytime (90m) vs post-7 PM (next working day 12 PM) screenshot rule',
        'Verify how duplicate UTR detection blocks double entries',
        'Inspect or raise a sample Correction Request'
      ]
    },
    {
      id: 'MOD-05', key: 'classroom', short: '👨‍🏫 Classroom & Batches', hours: '1.5h',
      title: 'Classroom LMS, 31-Branch Batch Attendance & Student Care',
      roles: 'Internal & Visiting Faculty, Academic Heads, Counsellors',
      what: 'Assign faculty within 24 hours of admission, mark daily batch attendance + syllabus topic across all 31 branch sheets, and call 2-day absentees with care.',
      form: 'Top Bar 👨‍🏫 Classroom → "+ Create Batch", Daily Attendance Grid, & Student CCF Feedback (?form=ccf).',
      action: 'Mark Present/Absent, log exact topic covered, click "Care Call / WhatsApp" in Absentee Watch, and review monthly trainer quality scores.',
      where: '👨‍🏫 Classroom (My Batches / Branch Attendance Sync / Absentee Watch / Trainer Ratings).',
      jumpBtn: { label: 'Open 👨‍🏫 Classroom', clickId: 'wsFaculty' },
      tasks: [
        'Assign an unassigned new admission to an active batch within 24h',
        'Mark daily batch attendance and log syllabus topic taught',
        'Complete 2 care follow-ups inside Absentee Watch'
      ]
    },
    {
      id: 'MOD-06', key: 'certs', short: '📜 Certs & Exam Desk', hours: '2.0h',
      title: 'Certificates & Govt / Vendor Exam Desk (NIELIT, Tally, RKCL, NSDC)',
      roles: 'Exam Desk (Mahak, Anand, Ranjeet, Gaurav) & Branch Coordinators',
      what: 'Issue QR-verified Samyak certificates (auto-unlocked at ₹0 pending balance + CCF done) and track NIELIT (235 active; ₹6,000 O-Level), Tally (2,984 rows + Level 1/3 vouchers), RKCL WCD, NSDC eKYC & Gopalpura Distance docs.',
      form: 'Operations → Smyk Certificate request + 📝 Forms → #2 MOS/Adobe/SAP, #3 Tally, #4 NIELIT.',
      action: 'Click Branch OK → HQ PrintOK → Issue QR Cert; confirm Partner Exam Fee before releasing Tally Voucher; verify ₹6,000 NIELIT fee; log Gopalpura physical mark-sheet handover.',
      where: 'Operations → Smyk Certificate status pills (Pending / Hold / Branch OK / PrintOK / Issued) & Exam Desk sub-tabs.',
      jumpBtn: { label: 'Open Certificate Desk', clickId: 'certMode_certs' },
      tasks: [
        'Verify the ₹0 pending balance + CCF completion gate on a certificate',
        'Check Tally voucher release and NIELIT ₹6,000 fee verification flow',
        'Review RKCL WCD batch status and Gopalpura physical doc handover'
      ]
    },
    {
      id: 'MOD-07', key: 'placement', short: '💼 Placement & Offers', hours: '1.5h',
      title: 'Placement Drives, Offer Letter Vault & 2nd-Saturday Readiness',
      roles: 'Placement Cell, Career Mentors, Branch Heads, Senior Students',
      what: 'Run mandatory 2nd-Saturday Placement Readiness sessions (ATS resume + mock interview), connect Drive-Ready students to 562+ active / 3,179 master employers, archive Offer Letters, and showcase Placement Highlights.',
      form: 'Placement Hub → 2nd-Saturday Readiness Check, ATS Resume (?classroom=1), & Upload Offer Letter.',
      action: 'Certify student "2nd-Sat Drive Ready" to unlock Drive Entry Pass, shortlist for employer drives, upload signed Offer Letter PDF, and pin to Placement Highlights.',
      where: 'Placement Hub (2nd-Sat Readiness Funnel / Campus Drive Shortlist / Offer Letter Vault) & Top Highlights Banner.',
      jumpBtn: { label: 'Log Readiness / Offer Letter', actionFn: 'openPlacementQuickModalV39' },
      tasks: [
        'Mark a student 2nd-Saturday Drive-Ready to unlock Campus Drive Pass',
        'Shortlist ready students against an active employer drive',
        'Upload an Offer Letter and feature it in Placement Highlights'
      ]
    },
    {
      id: 'MOD-08', key: 'partner', short: '🤝 Partner & Royalty OS', hours: '2.0h',
      title: 'Partner 360, Partner Connect & 25th / 1st Auto-Royalty OS',
      roles: '169 Franchise Partners, Success Managers, Girish Goyal (COO), Accounts',
      what: 'Give partners live online admissions and real-time royalty clarity, onboard Partner Counsellors in-portal, log Meeting MoMs/transcripts, route Partner Connect tickets by department, and automate 25th/1st royalty billing.',
      form: '🤝 Partner OS → Partner Counsellor Onboarding (?form=onboarding), Partner Connect Dept Ticket, Meeting MoM Log, & Royalty UTR Upload.',
      action: 'Send 25th Projected Royalty preview, trigger 1st Final Royalty WhatsApp + Email + Payment Link (IDFC First 10152884945), route Partner Connect to Accounts/Exam/DM/Tech, and archive MoMs.',
      where: '🤝 Partner OS modal (360 Ledger / 25th & 1st Auto-Royalty / Partner Connect Dept Queue / Meeting MoM Vault).',
      jumpBtn: { label: 'Open Partner Connect / Royalty Tool', actionFn: 'openPartnerSmartModalV39' },
      tasks: [
        'Preview 25th Projected & 1st Final Auto-Royalty + Official Payment Link',
        'Route a Partner Connect ticket to Accounts, Exam Desk, or Marketing',
        'Save a Partner Meeting MoM / transcript & onboard a Partner Counsellor'
      ]
    },
    {
      id: 'MOD-09', key: 'accounts', short: '📒 Accounts, Loans & Hisab', hours: '2.0h',
      title: 'Accounts Audit, ByLoan NBFC Bounce/FLDG & Mumbai Hisab Kitab',
      roles: 'Accounts Team (Shankar, Sham, Mahak, Monika), 9 Custodians, CMD',
      what: 'Balance daily custodian cash (live reconciled ledger in <4ms), verify 6 Accounts Issue Review queues, and reconcile 1,375+ NBFC loans (Bajaj, Varthana, Northern Arc, Fin-Z, Gyan Dhan) including subvention & EMI bounces.',
      form: '📒 Hisab Kitab Cash/Bank Entry & ByLoan Verification Queue.',
      action: 'Custodians enter own rows; Accounts ticks Verified & runs safe 30-day archive; match NBFC Net Disbursed + Subvention so student due hits ₹0; chase May–Jul Bounce & FLDG-Varthana alerts.',
      where: '📒 Hisab Kitab custodian pills, 6 Accounts Review Tabs, & ByLoan/Bounce Queue.',
      jumpBtn: { label: 'Open Mumbai Hisab Kitab', actionFn: 'openHisabSafeV39' },
      tasks: [
        'Post and verify a custodian cash/expense entry in Hisab Kitab',
        'Reconcile an NBFC loan disbursement + subvention charge to ₹0 due',
        'Review an EMI Bounce / FLDG-Varthana alert and an Accounts Review item'
      ]
    },
    {
      id: 'MOD-10', key: 'pulse', short: '⏱️ Pulse & Payroll', hours: '1.0h',
      title: 'Samyak Pulse Attendance, Leave & Confidential Payroll',
      roles: 'All Staff (Punch/Leave) | Strictly HR, Payroll & CMD (Salary)',
      what: 'Track daily biometric + web punches across EMP-1001..EMP-1071+, approve leaves inside Samyak Pulse (bridging the Employee Leave Form), and compute strictly confidential monthly NEFT payroll.',
      form: '⏱️ Samyak Pulse (?portal=pulse) → Web Punch, Leave Request, Punch Regularization, & Catalyst Incentive Claim.',
      action: 'Punch on time, apply leave prior to absence, approve team leaves in 1 click, and (HR/Payroll/CMD only) finalize Present Days, Catalyst Incentives & NEFT batch.',
      where: '⏱️ Samyak Pulse My Calendar, Manager Leave Queue, & Confidential Payroll Vault.',
      jumpBtn: { label: 'Open Samyak Pulse', urlHash: '?portal=pulse' },
      tasks: [
        'Review personal monthly First-In / Last-Out punch calendar',
        'Submit or approve a team leave / missed-punch regularization',
        'Confirm strict salary confidentiality wall for general roles'
      ]
    },
    {
      id: 'MOD-11', key: 'hiring', short: '🎯 Hiring & Ext Faculty', hours: '1.5h',
      title: 'Smart Hiring Gate, TalentOS & External Faculty QR Escrow',
      roles: 'Branch Heads, Partners, HR/Recruiters (Rakesh), Visiting Faculty',
      what: 'Enforce 100% Hiring Form completion BEFORE any interview across self & franchise centers, deduplicate candidates in TalentOS, and govern visiting trainers under the 1/3 fee cap + QR student attendance.',
      form: 'Blind Staff Hiring Gate (?form=hiring), Public Careers (?form=careers), Walk-In QR (?form=walkin), External Faculty OS (?portal=ext_faculty_os).',
      action: 'Submit blind Hiring Requisition (zero salary leakage), shortlist TalentOS bench, score L1 demo, and release External Faculty milestone payout after QR session logs.',
      where: 'Hiring Requisition Pipeline, TalentOS Ready Bench, & External Faculty Escrow Queue.',
      jumpBtn: { label: 'Open Blind Hiring Form', openUrl: '/?form=hiring' },
      tasks: [
        'Open /?form=hiring and inspect blind trainer requisition fields',
        'Verify 10-digit mobile deduplication in TalentOS bench',
        'Check External Faculty 1/3 course-fee cap and QR payout gate'
      ]
    },
    {
      id: 'MOD-12', key: 'inventory', short: '📦 Books, Stock & Godown', hours: '1.0h',
      title: 'Books, Branch Hardware Stock & Central Godown Hub',
      roles: 'Central Godown Incharge, Branch Managers, IT/Infra Support',
      what: 'Prevent zero-stock book delays across 26 SKUs and maintain an audited register of physical branch hardware (335 PCs, 44 Laptops, 30 ACs, 27 LEDs, 217 Furniture & 129 Shifting items).',
      form: '📦 Inventory & Godown Hub → Branch Book Indent, Central Godown Dispatch, & Hardware Asset / Shifting Log.',
      action: 'Raise Book Indent when branch stock hits reorder floor, log courier/Porter dispatch from Central Godown, confirm branch receipt, and log PC/Laptop/AC shifting.',
      where: '📦 Inventory & Godown Hub (26-SKU Live Stock | Pending Indents | Hardware & Shifting Register).',
      jumpBtn: { label: 'Open HQ / Inventory Command', clickId: 'wsHq' },
      tasks: [
        'Inspect reorder-floor book alerts across 26 SKUs and raise an indent',
        'Log a Central Godown courier dispatch to a branch',
        'Verify branch PC, Laptop, and AC counts in the Hardware Register'
      ]
    },
    {
      id: 'MOD-13', key: 'academy', short: '🏆 Academy & Edge Guide', hours: '1.5h',
      title: 'Udaan Academy, Pride Academy, 3-Day Kit & Right-Edge Trainer',
      roles: 'Every New Joinee, Existing Staff Refresher & Partner Counsellor',
      what: 'Certify new staff in 3 structured days, practice Parent+Student roleplays in Pride Academy, and complete the 1–2 hour quick training right here on the right edge of every module.',
      form: 'Right-Edge 📘 Module Guide, Right-Edge 🎓 3-Day Kit, & Top-Bar 🎓 Pride Academy.',
      action: 'Open 📘 Module Guide on any screen, review What to Do / Which Form / Which Action / Where to See It, tick off the 3 hands-on exercises, and score >=7/9 on the Mastery Check.',
      where: 'Right-Edge 📘 Module Guide completion counter, 3-Day Certified badge, & HR Training Scorecard.',
      jumpBtn: { label: 'Open 🎓 3-Day Mastery Kit', actionFn: 'open3DayKitV39' },
      tasks: [
        'Switch across 3 workspaces and watch 📘 Module Guide auto-adapt',
        'Complete all 3 practice checkboxes for your primary daily module',
        'Pass the 9-question Certification Quiz (>=7/9) in 3-Day Kit'
      ]
    },
    {
      id: 'MOD-14', key: 'hq', short: '🏛️ HQ & Security Sentinel', hours: '1.5h',
      title: 'HQ Projects, Zoho Mail Guard & Foul-Play Security Sentinel',
      roles: 'CMD (Manish Mittal), COO (Girish Goyal), Sub-Admins, Dept Heads',
      what: 'Steer 15 HQ project tracks, verify written commitments across 17 @samyakinfotech.com Zoho mailboxes + 42 connected sheets, and enforce 7 AM–9 PM branch curfew & anti-scraping guards.',
      form: '🏛️ Founder / HQ Command → "+ Assign HQ Task", Admin Access (?portal=admin_access), & Zoho + 42-Source Audit.',
      action: 'Log dated milestone updates (MM/DD | status), check Zoho written waivers before commercial decisions, and resolve Foul-Play / Duplicate-UTR / Phone-Reveal alerts.',
      where: '🏛️ Founder / HQ Command Hub, Zoho & 42-Source Registry Modal, Right-Edge 👔 My Actions, & Security Sentinel Feed.',
      jumpBtn: { label: 'Open 🏛️ HQ Command', clickId: 'wsFounder' },
      tasks: [
        'Inspect live sync status across all 42 Owned + Shared sources',
        'Log a dated milestone update on an active HQ project task',
        'Review and close a sample Foul-Play / Duplicate-UTR alert'
      ]
    }
  ];

  var st39 = {
    open: false,
    manualLockUntil: 0,
    activeIdx: 2, // default Students
    progress: {},
    loadedServer: false
  };

  try {
    var locProg = localStorage.getItem('smyk39_mod_prog');
    if (locProg) st39.progress = JSON.parse(locProg) || {};
  } catch (_e) {}

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function creds39() {
    try {
      var s = window.state || {};
      return {
        sessionToken: s.sessionToken || localStorage.getItem('samyak_portal_session_v1') || '',
        email: (s.user && s.user.email) || localStorage.getItem('samyak_portal_email_v1') || ''
      };
    } catch (_e) {
      return { sessionToken: '', email: '' };
    }
  }

  function rpc39(fn, args, cb) {
    fetch('/api/v34/rpc/' + encodeURIComponent(fn), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ args: args || [] })
    })
      .then(function(r) { return r.json(); })
      .then(function(d) { if (d && d.ok) cb(null, d.rpcResult); else cb(new Error((d && d.rpcError) || 'Failed')); })
      .catch(function(e) { if (cb) cb(e); });
  }

  function detectActiveModuleIdx39() {
    if (Date.now() < st39.manualLockUntil) return st39.activeIdx;
    try {
      var pModal = document.getElementById('smykPartnerOsModalV257');
      if (pModal && pModal.offsetParent !== null) return 7; // MOD-08 Partner
      var hModal = document.getElementById('smyk37HisabOverlay');
      if (hModal && hModal.style.display !== 'none' && hModal.offsetParent !== null) return 8; // MOD-09 Accounts/Hisab
      var aModal = document.getElementById('smyk37AcademyOverlay');
      if (aModal && aModal.style.display !== 'none' && aModal.offsetParent !== null) return 12; // MOD-13 Academy
      var zModal = document.getElementById('smykZohoGuardModal258');
      if (zModal && zModal.offsetParent !== null) return 13; // MOD-14 HQ

      var qs = String(location.search || '').toLowerCase();
      if (qs.indexOf('hiring') !== -1 || qs.indexOf('ext_faculty') !== -1) return 10;
      if (qs.indexOf('pulse') !== -1) return 9;

      var isAct = function(id) {
        var el = document.getElementById(id);
        return el && (el.classList.contains('active') || el.getAttribute('aria-selected') === 'true');
      };
      if (isAct('wsLeads')) return 0; // MOD-01 Leads
      if (isAct('wsForms') || (document.getElementById('formsPanel') && document.getElementById('formsPanel').offsetParent !== null)) {
        var ft = (document.getElementById('activeFormTitle') && document.getElementById('activeFormTitle').textContent) || '';
        if (/Admission/i.test(ft)) return 1; // MOD-02
        return 3; // MOD-04 Forms
      }
      if (isAct('wsFaculty')) return 4; // MOD-05 Classroom
      if (isAct('wsFounder') || isAct('wsHq')) return 13; // MOD-14 HQ
      if (document.getElementById('gridCerts') && document.getElementById('gridCerts').offsetParent !== null) return 5; // MOD-06 Certs
    } catch (_eD) {}
    return 2; // MOD-03 Students default
  }

  function mountEdgeControls39() {
    if (!document.getElementById('smyk39EdgeGuideBtn')) {
      var btn = document.createElement('button');
      btn.id = 'smyk39EdgeGuideBtn';
      btn.type = 'button';
      btn.title = 'Open Context-Aware 1-Page Guide & 1–2 Hour Quick Training for This Module';
      btn.innerHTML = '<span>📘</span><span>Module Guide</span><span class="smyk39-hrs-pill" id="smyk39BtnHrs">2.0h</span>';
      btn.onclick = function() {
        st39.open = !st39.open;
        renderDrawer39();
      };
      document.body.appendChild(btn);
    }
    if (!document.getElementById('smyk39EdgeDrawer')) {
      var dr = document.createElement('aside');
      dr.id = 'smyk39EdgeDrawer';
      document.body.appendChild(dr);
    }
  }

  window.smyk39SelectMod = function(idx) {
    st39.activeIdx = (Number(idx) + MODS_V39.length) % MODS_V39.length;
    st39.manualLockUntil = Date.now() + 90000;
    renderDrawer39();
  };

  window.smyk39ToggleStep = function(modId, sIdx) {
    if (!st39.progress[modId]) st39.progress[modId] = {};
    var nextVal = !st39.progress[modId][sIdx];
    st39.progress[modId][sIdx] = nextVal;
    try { localStorage.setItem('smyk39_mod_prog', JSON.stringify(st39.progress)); } catch (_e) {}
    renderDrawer39();
    var c = creds39();
    if (c.email || c.sessionToken) {
      rpc39('recordModuleQuickTrainingTickV277', [c, { moduleId: modId, taskIndex: sIdx, completed: nextVal }], function() {});
    }
  };

  window.smyk39RunJump = function() {
    var m = MODS_V39[st39.activeIdx];
    if (!m || !m.jumpBtn) return;
    var jb = m.jumpBtn;
    if (jb.clickId) {
      var el = document.getElementById(jb.clickId);
      if (el) { el.click(); return; }
    }
    if (jb.openUrl) {
      window.open(jb.openUrl, '_blank');
      return;
    }
    if (jb.actionFn === 'openHisabSafeV39' && typeof window.openMumbaiHisabKitab37 === 'function') {
      window.openMumbaiHisabKitab37();
      return;
    }
    if (jb.actionFn === 'open3DayKitV39' && typeof window.openSamyak3DayAcademy37 === 'function') {
      window.openSamyak3DayAcademy37(1);
      return;
    }
    if (jb.actionFn === 'openPartnerSmartModalV39') {
      openPartnerSmartOverlay39();
      return;
    }
    if (jb.actionFn === 'openPlacementQuickModalV39') {
      openPlacementSmartOverlay39();
      return;
    }
  };

  function openPartnerSmartOverlay39() {
    var ov = document.getElementById('smyk39SmartModal');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'smyk39SmartModal';
      ov.className = 'smyk37-overlay';
      document.body.appendChild(ov);
    }
    ov.style.display = 'flex';
    ov.innerHTML =
      '<div class="smyk37-sheet-box" style="max-width:760px;padding:20px;">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid #e2e8f0;padding-bottom:10px;margin-bottom:14px;">' +
          '<div><div style="font-size:17px;font-weight:900;color:#0f172a;">🤝 Partner 25th/1st Auto-Royalty, Partner Connect &amp; MoM Desk</div>' +
          '<div style="font-size:12px;color:#475569;">Official IDFC First Bank A/c 10152884945 (IFSC IDFB0043416) • Support 74138.50777</div></div>' +
          '<button type="button" class="smyk39-mini-btn" onclick="document.getElementById(\'smyk39SmartModal\').style.display=\'none\'">✕ Close</button>' +
        '</div>' +
        '<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;font-size:12.5px;margin-bottom:12px;">' +
          '<label><b>Partner Branch</b><input id="s39PBr" value="RJ - Sikar - Piprali Road" style="width:100%;padding:7px;border:1px solid #cbd5e1;border-radius:8px;margin-top:3px;"></label>' +
          '<label><b>Cycle / Action</b><select id="s39PCyc" style="width:100%;padding:7px;border:1px solid #cbd5e1;border-radius:8px;margin-top:3px;"><option value="25TH_PROJECTED">25th Projected Royalty Alert</option><option value="1ST_FINAL">1st Final Royalty + Payment Link</option></select></label>' +
          '<label><b>Gross Collection (₹)</b><input id="s39PGross" type="number" value="225000" style="width:100%;padding:7px;border:1px solid #cbd5e1;border-radius:8px;margin-top:3px;"></label>' +
          '<label><b>Slab % / Partner Connect Dept</b><select id="s39PSlab" style="width:100%;padding:7px;border:1px solid #cbd5e1;border-radius:8px;margin-top:3px;"><option value="15">15% Unit Slab</option><option value="7.5">7.5% Master / Opt-Out Slab</option></select></label>' +
        '</div>' +
        '<div style="display:flex;gap:8px;margin-bottom:12px;flex-wrap:wrap;">' +
          '<button type="button" class="smyk39-mini-btn primary" onclick="window.__s39PreviewRoy()">Preview 25th / 1st Royalty Dispatch →</button>' +
          '<select id="s39PDept" style="padding:6px 10px;border:1px solid #cbd5e1;border-radius:8px;font-size:12px;"><option value="EXAMS">Route Ticket: Exam Desk</option><option value="ACCOUNTS">Route Ticket: Accounts</option><option value="MARKETING">Route Ticket: Marketing/GMB</option><option value="ACADEMICS">Route Ticket: Academics</option><option value="LEADERSHIP">Escalation: COO Desk</option></select>' +
          '<input id="s39PSubj" placeholder="Partner Connect subject or Meeting MoM summary..." style="flex:1;min-width:180px;padding:6px 10px;border:1px solid #cbd5e1;border-radius:8px;font-size:12px;">' +
          '<button type="button" class="smyk39-mini-btn" onclick="window.__s39SendPC()">Route Partner Connect</button>' +
          '<button type="button" class="smyk39-mini-btn" onclick="window.__s39SaveMom()">Save Meeting MoM</button>' +
        '</div>' +
        '<div id="s39POut" style="background:#0f172a;color:#f8fafc;padding:12px;border-radius:10px;font-size:12px;line-height:1.5;">Select any action above to run live on Mumbai SQL.</div>' +
      '</div>';
  }

  window.__s39PreviewRoy = function() {
    var br = document.getElementById('s39PBr').value;
    var cyc = document.getElementById('s39PCyc').value;
    var gr = Number(document.getElementById('s39PGross').value || 0);
    var sl = Number(document.getElementById('s39PSlab').value || 15);
    rpc39('runPartnerRoyaltySchedulePreviewV277', [creds39(), { partnerBranch: br, cycleMode: cyc, monthlyCollectionRs: gr, royaltySlabPct: sl }], function(err, res) {
      var out = document.getElementById('s39POut');
      if (out) out.textContent = err ? err.message : (res && res.whatsAppPreview) || 'Ready';
    });
  };

  window.__s39SendPC = function() {
    var br = document.getElementById('s39PBr').value;
    var dp = document.getElementById('s39PDept').value;
    var sb = document.getElementById('s39PSubj').value || 'Partner Support Request';
    rpc39('submitPartnerConnectDepartmentTicketV277', [creds39(), { partnerBranch: br, department: dp, subject: sb }], function(err, res) {
      var out = document.getElementById('s39POut');
      if (out) out.textContent = err ? err.message : (res && res.message) || 'Routed';
    });
  };

  window.__s39SaveMom = function() {
    var br = document.getElementById('s39PBr').value;
    var sb = document.getElementById('s39PSubj').value || 'Monthly Partner Review MoM recorded';
    rpc39('savePartnerMeetingMomVaultV277', [creds39(), { partnerBranch: br, momSummary: sb }], function(err, res) {
      var out = document.getElementById('s39POut');
      if (out) out.textContent = err ? err.message : (res && res.message) || 'Saved MoM';
    });
  };

  function openPlacementSmartOverlay39() {
    var ov = document.getElementById('smyk39SmartModal');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'smyk39SmartModal';
      ov.className = 'smyk37-overlay';
      document.body.appendChild(ov);
    }
    ov.style.display = 'flex';
    ov.innerHTML =
      '<div class="smyk37-sheet-box" style="max-width:680px;padding:20px;">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid #e2e8f0;padding-bottom:10px;margin-bottom:14px;">' +
          '<div><div style="font-size:17px;font-weight:900;color:#0f172a;">💼 2nd-Saturday Placement Readiness &amp; Offer Letter Vault</div>' +
          '<div style="font-size:12px;color:#475569;">562 Active Drive Employers (3,179 Master) • Links Readiness Directly to Campus Drives</div></div>' +
          '<button type="button" class="smyk39-mini-btn" onclick="document.getElementById(\'smyk39SmartModal\').style.display=\'none\'">✕ Close</button>' +
        '</div>' +
        '<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;font-size:12.5px;margin-bottom:12px;">' +
          '<label><b>Entry Mode</b><select id="s39PlMode" style="width:100%;padding:7px;border:1px solid #cbd5e1;border-radius:8px;margin-top:3px;"><option value="READINESS">2nd-Saturday Drive-Ready Certification</option><option value="OFFER_LETTER">Archive Student Offer Letter</option></select></label>' +
          '<label><b>Student Name</b><input id="s39PlStu" placeholder="Student Full Name" style="width:100%;padding:7px;border:1px solid #cbd5e1;border-radius:8px;margin-top:3px;"></label>' +
          '<label><b>Employer / Workshop</b><input id="s39PlComp" value="2nd-Saturday ATS + Mock Interview" style="width:100%;padding:7px;border:1px solid #cbd5e1;border-radius:8px;margin-top:3px;"></label>' +
          '<label><b>Offer Letter Drive URL / Package</b><input id="s39PlUrl" placeholder="https://drive.google.com/... or 4.2 LPA" style="width:100%;padding:7px;border:1px solid #cbd5e1;border-radius:8px;margin-top:3px;"></label>' +
        '</div>' +
        '<label style="display:flex;align-items:center;gap:6px;font-size:12.5px;margin-bottom:12px;"><input type="checkbox" id="s39PlFeat" checked> Feature this win on Portal Placement Highlights Banner</label>' +
        '<button type="button" class="smyk39-mini-btn primary" onclick="window.__s39SavePlacement()">Save to Placement Vault →</button>' +
        '<div id="s39PlOut" style="margin-top:12px;background:#ecfdf5;color:#065f46;padding:10px;border-radius:10px;font-size:12px;font-weight:700;">Ready to log 2nd-Saturday Readiness or Offer Letter.</div>' +
      '</div>';
  }

  window.__s39SavePlacement = function() {
    var md = document.getElementById('s39PlMode').value;
    var st = document.getElementById('s39PlStu').value || 'Student';
    var cp = document.getElementById('s39PlComp').value;
    var ur = document.getElementById('s39PlUrl').value;
    var ft = document.getElementById('s39PlFeat').checked;
    rpc39('logPlacementOfferAndReadinessV277', [creds39(), { mode: md, studentName: st, companyOrSession: cp, offerLetterUrl: ur, featureInBanner: ft }], function(err, res) {
      var out = document.getElementById('s39PlOut');
      if (out) out.textContent = err ? err.message : (res && res.message) || 'Saved!';
    });
  };

  function renderDrawer39() {
    mountEdgeControls39();
    var m = MODS_V39[st39.activeIdx] || MODS_V39[0];
    var hrsEl = document.getElementById('smyk39BtnHrs');
    if (hrsEl) hrsEl.textContent = m.hours;

    var dr = document.getElementById('smyk39EdgeDrawer');
    if (!dr) return;
    dr.className = st39.open ? 'open' : '';
    if (!st39.open) return;

    var mp = st39.progress[m.id] || {};
    var doneCnt = (mp[0] ? 1 : 0) + (mp[1] ? 1 : 0) + (mp[2] ? 1 : 0);

    var optsHtml = MODS_V39.map(function(it, idx) {
      return '<option value="' + idx + '" ' + (idx === st39.activeIdx ? 'selected' : '') + '>' + esc(it.id + ' • ' + it.short) + '</option>';
    }).join('');

    var tasksHtml = m.tasks.map(function(t, idx) {
      var ck = mp[idx] ? 'checked' : '';
      return '<label class="smyk39-task-row' + (mp[idx] ? ' done' : '') + '">' +
        '<input type="checkbox" ' + ck + ' onchange="window.smyk39ToggleStep(\'' + m.id + '\',' + idx + ')" style="margin-top:2px;">' +
        '<span>' + esc(t) + '</span>' +
      '</label>';
    }).join('');

    dr.innerHTML =
      '<div class="smyk39-dr-head">' +
        '<div style="flex:1;min-width:0;">' +
          '<div style="display:flex;align-items:center;gap:6px;margin-bottom:5px;">' +
            '<select onchange="window.smyk39SelectMod(this.value)" style="background:rgba(255,255,255,0.18);color:#fff;border:1px solid rgba(255,255,255,0.35);border-radius:8px;padding:3px 7px;font-size:11.5px;font-weight:800;max-width:215px;">' + optsHtml + '</select>' +
            '<span style="font-size:11px;font-weight:800;color:#99f6e4;">⏱️ ' + esc(m.hours) + ' Train</span>' +
          '</div>' +
          '<div style="font-size:14px;font-weight:900;line-height:1.3;">' + esc(m.title) + '</div>' +
          '<div style="font-size:11px;opacity:0.9;margin-top:2px;">Role: ' + esc(m.roles) + '</div>' +
        '</div>' +
        '<button type="button" onclick="document.getElementById(\'smyk39EdgeDrawer\').className=\'\';window.__smyk39Close();" style="background:rgba(255,255,255,0.18);border:none;color:#fff;border-radius:8px;padding:5px 9px;font-weight:900;cursor:pointer;">✕</button>' +
      '</div>' +
      '<div class="smyk39-dr-body">' +
        '<div class="smyk39-card-sec" style="border-left:4px solid #0f766e;">' +
          '<div class="kicker" style="color:#0f766e;">1. What to Do (Purpose &amp; Routine)</div>' +
          '<div>' + esc(m.what) + '</div>' +
        '</div>' +
        '<div class="smyk39-card-sec" style="border-left:4px solid #4338ca;">' +
          '<div class="kicker" style="color:#4338ca;">2. Which Form to Use</div>' +
          '<div style="font-weight:700;">' + esc(m.form) + '</div>' +
        '</div>' +
        '<div class="smyk39-card-sec" style="border-left:4px solid #b45309;">' +
          '<div class="kicker" style="color:#b45309;">3. Which Action to Click</div>' +
          '<div>' + esc(m.action) + '</div>' +
        '</div>' +
        '<div class="smyk39-card-sec" style="border-left:4px solid #0f172a;">' +
          '<div class="kicker" style="color:#0f172a;">4. Where to See Things Happening</div>' +
          '<div style="font-weight:700;">' + esc(m.where) + '</div>' +
        '</div>' +
        '<div>' +
          '<div style="display:flex;justify-content:space-between;align-items:center;font-size:12px;font-weight:900;margin:2px 0 6px;">' +
            '<span>✅ ' + esc(m.hours) + ' Quick-Training Practice Lab</span>' +
            '<span style="color:#0f766e;">' + doneCnt + '/3 Done</span>' +
          '</div>' +
          '<div style="display:flex;flex-direction:column;gap:6px;">' + tasksHtml + '</div>' +
        '</div>' +
        '<div style="display:flex;gap:6px;flex-wrap:wrap;padding-top:2px;">' +
          '<button type="button" class="smyk39-mini-btn primary" onclick="window.smyk39RunJump()">⚡ ' + esc(m.jumpBtn.label) + ' →</button>' +
          '<a href="https://docs.google.com/document/d/1geqGensQn8cCgtOQdkDwPnHLxz1hYZpsjlGl3q8lbwU/edit" target="_blank" rel="noopener" class="smyk39-mini-btn" style="text-decoration:none;">📄 1-Page Manual ↗</a>' +
        '</div>' +
      '</div>' +
      '<div class="smyk39-dr-foot">' +
        '<span style="font-weight:800;color:#475569;">Auto-detects active module</span>' +
        '<div style="display:flex;gap:6px;">' +
          '<button type="button" class="smyk39-mini-btn" onclick="window.smyk39SelectMod(' + (st39.activeIdx - 1) + ')">← Prev</button>' +
          '<button type="button" class="smyk39-mini-btn primary" onclick="window.smyk39SelectMod(' + (st39.activeIdx + 1) + ')">Next →</button>' +
        '</div>' +
      '</div>';
  }

  window.__smyk39Close = function() { st39.open = false; };

  function syncProgressFromServer39() {
    if (st39.loadedServer) return;
    var c = creds39();
    if (!c.email && !c.sessionToken) return;
    st39.loadedServer = true;
    rpc39('getModuleIntelligenceAndGuideCatalogV277', [c], function(err, res) {
      if (!err && res && res.userProgress) {
        Object.keys(res.userProgress).forEach(function(k) {
          st39.progress[k] = Object.assign({}, st39.progress[k] || {}, res.userProgress[k] || {});
        });
        if (st39.open) renderDrawer39();
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mountEdgeControls39);
  } else {
    mountEdgeControls39();
  }

  setInterval(function() {
    mountEdgeControls39();
    syncProgressFromServer39();
    var detected = detectActiveModuleIdx39();
    if (detected !== st39.activeIdx) {
      st39.activeIdx = detected;
      var m = MODS_V39[st39.activeIdx];
      var hrsEl = document.getElementById('smyk39BtnHrs');
      if (hrsEl && m) hrsEl.textContent = m.hours;
      if (st39.open) renderDrawer39();
    }
  }, 1200);
})();
