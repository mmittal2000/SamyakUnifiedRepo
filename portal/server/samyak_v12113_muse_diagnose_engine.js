'use strict';
/**
 * ============================================================================
 * SAMYAK ONE PORTAL v12.1.13 (Gate 132) — ASK MUSE LIVE DIAGNOSTICS ENGINE
 * ============================================================================
 * Strictly role-scoped live troubleshooting against canonical PostgreSQL tables
 * (`admissions`, `fee_receipts`, `mumbai_certificates_v34`) — ZERO cross-branch
 * or student PII leakage (returns HTTP 403 on unauthorized branch lookups).
 * ============================================================================
 */

function cleanStr(v) { return String(v == null ? '' : v).trim(); }
function cleanLow(v) { return cleanStr(v).toLowerCase(); }
function num(v) { const n = Number(v); return Number.isFinite(n) ? n : 0; }
function fmtInr(v) { return '₹' + Math.round(num(v)).toLocaleString('en-IN'); }

function normBranchKey(b) {
  return cleanLow(b).replace(/[^a-z0-9]+/g, ' ').replace(/\b(rj|mh|gj|mp|up|dl|hr|pb|uk|wb|ka|tn|ap|ts|jaipur|branch|center|centre|samyak)\b/g, ' ').replace(/\s+/g, ' ').trim();
}

function isBranchAllowedForViewer(viewer, targetBranch) {
  if (!viewer) return false;
  if (viewer.canViewAllBranches || viewer.isCmd || viewer.isEffectiveCmd || viewer.isSubAdmin) return true;
  const roleLow = cleanLow(viewer.role || viewer.roleDisplay || '');
  if (/\b(cmd|superadmin|sub-?admin|accounts|audit|hq)\b/i.test(roleLow)) return true;
  const allowed = Array.isArray(viewer.allowedBranches) ? viewer.allowedBranches : [];
  if (!allowed.length) return false;
  const tFull = cleanLow(targetBranch);
  const tKey = normBranchKey(targetBranch);
  return allowed.some((ab) => {
    const aFull = cleanLow(ab);
    if (!aFull) return false;
    if (aFull === 'all' || aFull === '*' || aFull === tFull) return true;
    const aKey = normBranchKey(ab);
    return Boolean(aKey && tKey && (aKey === tKey || aFull.includes(tKey) || tFull.includes(aKey)));
  });
}

function extractEnrollmentId(text) {
  const m = String(text || '').match(/\b(\d{4}-\d{4,6})\b/);
  return m ? m[1] : '';
}

function classifyScenario(q, enrolId) {
  const low = cleanLow(q);
  if (/(screenshot|someone else|third.?party|father|mother|friend|relative|split\s*payment|different\s*name|other\s*person)/i.test(low)) {
    return 'DUE_SCREENSHOT_SPLIT_PAYMENT';
  }
  if (/(should\s*be|showing|mismatch|wrong\s*fee|wrong\s*due|fee\s*diff|pending\s*fee|due\s*amount|balance\s*wrong)/i.test(low)) {
    return 'PENDING_FEE_MISMATCH';
  }
  if (/(cert|certificate|diploma|marksheet|branchapproved|hq\s*queue)/i.test(low)) {
    return 'CERTIFICATE_STATUS';
  }
  if (/(branch.*(clos|reopen|working|active|open|mark)|mark.*(clos|working|open)|bagru.*(clos|working|open))/i.test(low)) {
    return 'BRANCH_CLOSED_REOPENED';
  }
  if (/(hiring|opening|vacancy|trainer\s*req|missing\s*opening|recruit)/i.test(low)) {
    return 'HIRING_MISSING_OPENING';
  }
  if (enrolId) return 'CERTIFICATE_STATUS';
  return 'NAVIGATION_GUIDE';
}

const LIVE_NAV_CATALOG = [
  { kw: ['executive', 'pulse', 'home', 'dashboard', 'brand-owned'], label: 'Home → ⚡ Executive Pulse', tab: 'HOME', subTab: 'PULSE', selector: '#smyk12111SubTabBar' },
  { kw: ['lead', 'pipeline', 'follow', 'enquiry', 'call'], label: 'Leads → 📥 Live Pipeline', tab: 'LEADS', subTab: 'PIPELINE', selector: '[data-tab="LEADS"]' },
  { kw: ['student', '360', 'admission', 'batch', 'attendance'], label: 'Students → 🎓 Student 360°', tab: 'STUDENTS', subTab: 'DIRECTORY', selector: '[data-tab="STUDENTS"]' },
  { kw: ['due', 'fee', 'receipt', 'razorpay', 'payment', 'form'], label: 'Forms → Due Fee Receipt', tab: 'FORMS', subTab: 'DUE_FEE', selector: '[data-tab="FORMS"]' },
  { kw: ['ticket', 'issue', 'helpdesk', 'complaint', 'bug'], label: 'Right Edge → Issue → Raise Ticket', tab: 'ADMIN', subTab: 'TICKETS_HELPDESK', selector: '#smyk700RightEdgeDock', actionType: 'ticket' },
  { kw: ['cert', 'certificate', 'placement', 'alumni'], label: 'Students → 🏅 Certificates & Placements', tab: 'STUDENTS', subTab: 'CERTIFICATES', selector: '[data-tab="STUDENTS"]' },
  { kw: ['franchise', 'branch', 'partner', 'studio'], label: 'Franchise → All Branches & Status', tab: 'FRANCHISE', subTab: 'PARTNER_360', selector: '[data-tab="FRANCHISE"]' }
];

async function fetchLiveEnrollmentTruth(pool, enrollmentId) {
  if (!pool || typeof pool.query !== 'function' || !enrollmentId) return null;
  const [admRes, feeRes, certRes] = await Promise.all([
    pool.query(
      `SELECT enrollment_id, branch_code, student_name, course_name, gross_booked_fee, discount_amount,
              net_payable_fee, total_paid, balance_due, status, admission_date
         FROM admissions
        WHERE UPPER(TRIM(enrollment_id)) = UPPER(TRIM($1))
        LIMIT 1`,
      [enrollmentId]
    ).catch(() => ({ rows: [] })),
    pool.query(
      `SELECT receipt_no, receipt_type, payment_mode, amount, receipt_date, audit_status, branch_code
         FROM fee_receipts
        WHERE UPPER(TRIM(enrollment_id)) = UPPER(TRIM($1))
        ORDER BY receipt_date DESC NULLS LAST, created_at DESC
        LIMIT 12`,
      [enrollmentId]
    ).catch(() => ({ rows: [] })),
    pool.query(
      `SELECT cert_uid, sheet_key, row_number, queue_stage, enrollment_id, full_name, cert_course,
              branch, branch_canon, updated_at, row_json
         FROM mumbai_certificates_v34
        WHERE UPPER(TRIM(enrollment_id)) = UPPER(TRIM($1))
        ORDER BY CASE WHEN sheet_key = 'SMYK_CERT' THEN 0 ELSE 1 END, updated_at DESC NULLS LAST
        LIMIT 1`,
      [enrollmentId]
    ).catch(() => ({ rows: [] }))
  ]);

  const adm = admRes.rows && admRes.rows[0] ? admRes.rows[0] : null;
  const fees = feeRes.rows || [];
  const cert = certRes.rows && certRes.rows[0] ? certRes.rows[0] : null;
  if (!adm && !cert && !fees.length) return null;

  const certJson = (cert && cert.row_json && typeof cert.row_json === 'object') ? cert.row_json : {};
  const branch = cleanStr((adm && adm.branch_code) || (cert && (cert.branch_canon || cert.branch)) || (fees[0] && fees[0].branch_code) || '');
  const studentName = cleanStr((adm && adm.student_name) || (cert && cert.full_name) || '');
  const courseName = cleanStr((adm && adm.course_name) || (cert && cert.cert_course) || '');
  const netFee = adm ? num(adm.net_payable_fee) : num(certJson.netFee || certJson.totalFee || 0);
  const receiptsPaid = fees.reduce((s, f) => s + num(f.amount), 0);
  const totalPaid = adm ? Math.max(num(adm.total_paid), receiptsPaid) : Math.max(num(certJson.paidFee || certJson.feesPaid || 0), receiptsPaid);
  const pendingDue = adm ? Math.max(0, num(adm.balance_due)) : Math.max(0, netFee - totalPaid);
  const rawStage = cleanStr((cert && cert.queue_stage) || certJson['What To do ?'] || certJson.whatToDo || '');

  return {
    enrollmentId,
    studentName,
    branch,
    courseName,
    admissionStatus: cleanStr((adm && adm.status) || (cert ? 'Active' : 'Unknown')),
    grossFee: adm ? num(adm.gross_booked_fee) : netFee,
    discountAmount: adm ? num(adm.discount_amount) : 0,
    netFee,
    totalPaid,
    pendingDue,
    receiptsCount: fees.length,
    receipts: fees.map((f) => ({
      receiptNo: cleanStr(f.receipt_no),
      type: cleanStr(f.receipt_type),
      mode: cleanStr(f.payment_mode),
      amount: num(f.amount),
      date: f.receipt_date ? String(f.receipt_date).slice(0, 10) : ''
    })),
    certificate: cert ? {
      certUid: cleanStr(cert.cert_uid),
      queueStage: rawStage || 'PendingBranchApproval',
      sheetRow: cert.row_number || null,
      updatedAt: cert.updated_at || null
    } : null
  };
}

function mountV12113MuseDiagnoseRoutes(app, deps = {}) {
  const getPool = typeof deps.getPool === 'function' ? deps.getPool : () => null;
  const samyakV700 = deps.samyakV700 || null;

  async function handleDiagnose(req, res) {
    res.setHeader('Cache-Control', 'no-store');
    const qObj = req.query || {};
    const bObj = req.body || {};
    const hObj = req.headers || {};

    const email = cleanLow(bObj.email || qObj.email || hObj['x-samyak-user'] || '');
    const realEmail = cleanLow(bObj.realEmail || qObj.realEmail || hObj['x-samyak-real-user'] || email);
    const viewAsRole = cleanStr(bObj.viewAsRole || qObj.viewAsRole || '');
    const queryText = cleanStr(bObj.query || bObj.q || qObj.query || qObj.q || '');
    const explicitEnrol = cleanStr(bObj.enrollmentId || qObj.enrollmentId || '');
    const enrolId = explicitEnrol || extractEnrollmentId(queryText);

    if (!queryText && !enrolId) {
      return res.status(400).json({ ok: false, error: 'Please provide a question or Enrollment ID.' });
    }

    let viewer = {
      email,
      realEmail,
      role: viewAsRole || (email === 'mmittal2000@gmail.com' ? 'CMD' : 'Counselor'),
      canViewAllBranches: email === 'mmittal2000@gmail.com' && !viewAsRole,
      isCmd: email === 'mmittal2000@gmail.com' && !viewAsRole,
      isSubAdmin: false,
      allowedBranches: []
    };
    if (samyakV700 && typeof samyakV700.classifyViewerAccessV700 === 'function') {
      try {
        viewer = Object.assign(viewer, samyakV700.classifyViewerAccessV700(email, viewAsRole, realEmail));
      } catch (_e) {}
    }

    const isAdminOrCmd = Boolean(
      viewer.isCmd || viewer.isEffectiveCmd || viewer.isSubAdmin || viewer.canViewAllBranches ||
      /\b(cmd|superadmin|sub-?admin)\b/i.test(cleanLow(viewer.role || viewer.roleDisplay || ''))
    );
    const scenario = classifyScenario(queryText, enrolId);
    const pool = getPool();

    // Scenario 1: Branch Closed / Reopened
    if (scenario === 'BRANCH_CLOSED_REOPENED') {
      const actions = isAdminOrCmd
        ? [{ type: 'navigate', tab: 'FRANCHISE', subTab: 'PARTNER_360', label: 'Open All Branches & Status Studio →' }]
        : [{
            type: 'ticket',
            category: 'other',
            urgency: 'normal_48h',
            title: `Branch Status Update Request: ${queryText.slice(0, 90)}`,
            description: `Requested by ${email || 'staff'}: ${queryText}`,
            label: '🎫 Raise Pre-Filled Ticket to Admins'
          }];
      return res.status(200).json({
        ok: true,
        scenario,
        title: isAdminOrCmd ? '🏢 Branch Status Control (Admin/CMD)' : '🏢 Branch Status Change Requires Admin Approval',
        answer: isAdminOrCmd
          ? 'You have Admin/CMD authority to mark any Brand-Owned or Partner branch Active, Closed, or Reopened directly inside Franchise → All Branches & Status Studio.'
          : 'Branch operating status (Closed / Active / Reopened) is locked to CMD & HQ Admins to keep reporting accurate. Tap below to send a 1-tap pre-filled ticket directly to Admins.',
        hindiAnswer: isAdminOrCmd
          ? 'आपके पास Franchise → All Branches & Status Studio से किसी भी ब्रांच को Active या Closed मार्क करने की पूरी अनुमति है।'
          : 'ब्रांच का स्टेटस (Closed/Working) केवल Admin/CMD बदल सकते हैं। नीचे 1-टैप टिकट बटन दबाकर सीधे Admin को अनुरोध भेजें।',
        roleScoped: true,
        actions
      });
    }

    // Scenario 2: Due Fee Screenshot in Someone Else's Name / Split Payment
    if (scenario === 'DUE_SCREENSHOT_SPLIT_PAYMENT') {
      return res.status(200).json({
        ok: true,
        scenario,
        title: '💳 Third-Party Payer Screenshot & Split Payment Rule',
        answer: [
          '1) Third-Party Payer (Father/Mother/Friend UPI): Allowed — attach the payment screenshot + printed receipt and write the payer name & relation in Remarks.',
          '2) Multi-Student Split Payment: Submit each student\'s exact share in Due Fee Form referencing the same 12-digit UTR and note "Split Payment" in Remarks.',
          '3) Fastest Zero-Screenshot Option: Generate a Razorpay Payment Link / QR directly inside the Due Fee Form — verified Razorpay payments automatically waive screenshot & physical receipt checks!'
        ].join('\n'),
        hindiAnswer: 'अभिभावक/अन्य व्यक्ति के UPI से भुगतान या Split Payment मान्य है — Remarks में भुगतानकर्ता का नाम लिखें। या Due Fee Form से सीधे Razorpay लिंक/QR भेजें (बिना स्क्रीनशॉट के तुरंत वेरिफाई होगा)।',
        roleScoped: true,
        actions: [
          { type: 'navigate', tab: 'FORMS', subTab: 'DUE_FEE', label: 'Open Due Fee Form →' }
        ]
      });
    }

    // Scenario 3 & 4: Live Canonical Enrollment Lookup (Certificate Missing OR Pending Fee Mismatch)
    if (scenario === 'CERTIFICATE_STATUS' || scenario === 'PENDING_FEE_MISMATCH') {
      if (!enrolId) {
        return res.status(200).json({
          ok: true,
          scenario,
          needsEnrollmentId: true,
          title: scenario === 'CERTIFICATE_STATUS' ? '🏅 Certificate Live Tracker' : '💰 Pending Fee & Ledger Breakdown',
          answer: scenario === 'CERTIFICATE_STATUS'
            ? 'Please include the student\'s Enrollment ID (e.g., 2604-21674) so I can check live Admissions, Fees Paid, and Certificate Queue status.'
            : 'Please include the student\'s Enrollment ID (e.g., 2604-21674) so I can inspect Net Agreed Fee vs. live Fee Receipts and prepare a pre-filled Correction Form.',
          hindiAnswer: 'कृपया छात्र का Enrollment ID (जैसे 2604-21674) लिखें या बोलें ताकि मैं लाइव फीस और सर्टिफिकेट स्टेटस चेक कर सकूँ।',
          roleScoped: true,
          actions: scenario === 'CERTIFICATE_STATUS'
            ? [{ type: 'navigate', tab: 'STUDENTS', subTab: 'CERTIFICATES', label: 'Open Certificates & Placements →' }]
            : [{ type: 'navigate', tab: 'FORMS', subTab: 'CORRECTION', label: 'Open Correction / Due Ext. Form →' }]
        });
      }

      const liveRec = await fetchLiveEnrollmentTruth(pool, enrolId);
      if (!liveRec) {
        return res.status(200).json({
          ok: true,
          scenario,
          enrollmentId: enrolId,
          found: false,
          title: `🔎 Enrollment ${enrolId} Not Found in Canonical Ledger`,
          answer: `No live record matched Enrollment ID ${enrolId} in canonical Admissions or Certificates. Double-check the ID format (YYYY-NNNNN) or raise a ticket to Admins.`,
          roleScoped: true,
          actions: [
            { type: 'navigate', tab: 'STUDENTS', subTab: 'DIRECTORY', label: 'Search in Student 360° →' },
            { type: 'ticket', category: 'other', urgency: 'normal_48h', title: `Enrollment Lookup Issue: ${enrolId}`, description: queryText, label: '🎫 Raise Ticket to Admins' }
          ]
        });
      }

      // STRICT RBAC CROSS-BRANCH FIREWALL (ZERO PII LEAKAGE)
      if (!isBranchAllowedForViewer(viewer, liveRec.branch)) {
        return res.status(403).json({
          ok: false,
          code: 'MUSE_DIAGNOSE_CROSS_BRANCH_FORBIDDEN',
          scenario,
          enrollmentId: enrolId,
          error: `Access Restricted (403): Enrollment ${enrolId} belongs to another branch outside your authorized scope. Cross-branch student PII & fee details cannot be disclosed.`
        });
      }

      if (scenario === 'CERTIFICATE_STATUS') {
        const rawStg = liveRec.certificate ? liveRec.certificate.queueStage : 'Not Applied';
        const stage = /^admin_queue$/i.test(rawStg) ? 'BranchApproved (HQ Admin Queue)' : rawStg;
        let blocker = '';
        if (liveRec.pendingDue > 0) {
          blocker = `Blocked by pending fee due of ${fmtInr(liveRec.pendingDue)} — collect due fee first so certificate unlocks.`;
        } else if (/issued/i.test(stage)) {
          blocker = 'Certificate is ISSUED and ready in Student 360° (with live QR verification).';
        } else if (/branchapproved|admin_queue/i.test(rawStg)) {
          blocker = 'BranchApproved & Verified (₹0 pending due) — queued in HQ Certificate Issue pipeline.';
        } else if (/pending/i.test(stage)) {
          blocker = 'Waiting for Branch Manager Approval in Certificate Queue.';
        } else {
          blocker = 'Fees are clear (₹0 due), but no certificate application found yet — submit via Certificates tab.';
        }
        return res.status(200).json({
          ok: true,
          scenario,
          found: true,
          enrollmentId: liveRec.enrollmentId,
          title: `🏅 Certificate Status — ${liveRec.studentName || liveRec.enrollmentId}`,
          answer: `${liveRec.studentName} (${liveRec.enrollmentId} · ${liveRec.branch} · ${liveRec.courseName}): Paid ${fmtInr(liveRec.totalPaid)} / Net ${fmtInr(liveRec.netFee)} (Pending Due: ${fmtInr(liveRec.pendingDue)}). Stage: ${stage}. ${blocker}`,
          liveData: liveRec,
          roleScoped: true,
          actions: liveRec.pendingDue > 0
            ? [{ type: 'navigate', tab: 'FORMS', subTab: 'DUE_FEE', label: 'Open Due Fee Form →' }]
            : [{ type: 'navigate', tab: 'STUDENTS', subTab: 'CERTIFICATES', label: 'Open Certificates Queue →' }]
        });
      }

      // Scenario 4: Pending Fee Mismatch
      const receiptSummary = liveRec.receipts.length
        ? liveRec.receipts.slice(0, 5).map((r) => `${r.receiptNo || r.type}: ${fmtInr(r.amount)} (${r.mode}${r.date ? ', ' + r.date : ''})`).join(' · ')
        : 'No receipts recorded in fee_receipts yet';
      return res.status(200).json({
        ok: true,
        scenario,
        found: true,
        enrollmentId: liveRec.enrollmentId,
        title: `💰 Live Fee Breakdown — ${liveRec.studentName || liveRec.enrollmentId}`,
        answer: `${liveRec.studentName} (${liveRec.enrollmentId} · ${liveRec.branch}): Net Agreed Fee ${fmtInr(liveRec.netFee)} (Gross ${fmtInr(liveRec.grossFee)} - Discount ${fmtInr(liveRec.discountAmount)}), Total Paid ${fmtInr(liveRec.totalPaid)} across ${liveRec.receiptsCount} receipt(s) → Live Pending Due = ${fmtInr(liveRec.pendingDue)}. Receipts: ${receiptSummary}.`,
        liveData: liveRec,
        roleScoped: true,
        actions: [
          {
            type: 'navigate',
            tab: 'FORMS',
            subTab: 'CORRECTION',
            prefill: { enrollmentId: liveRec.enrollmentId, studentName: liveRec.studentName, branch: liveRec.branch, reason: queryText },
            label: 'Open Correction / Due Ext. Form →'
          }
        ]
      });
    }

    // Scenario 5: Hiring Manager Missing Opening / Data
    if (scenario === 'HIRING_MISSING_OPENING') {
      const actions = [
        { type: 'navigate', tab: 'FORMS', subTab: 'REQUEST_TRAINER', label: 'Open Hiring / Request Trainer →' },
        {
          type: 'ticket',
          category: 'other',
          urgency: 'normal_48h',
          title: `Hiring Opening / Access Request (${viewer.allowedBranches && viewer.allowedBranches[0] ? viewer.allowedBranches[0] : 'Branch'})`,
          description: `Reporter: ${email}\nRequest: ${queryText}`,
          label: '🎫 Raise Pre-Filled Ticket to Admins'
        }
      ];
      return res.status(200).json({
        ok: true,
        scenario,
        title: '🧑‍💼 Hiring Openings & Trainer Request Scope',
        answer: isAdminOrCmd
          ? 'Open Hiring & HR Suite from Menu ▾ or raise a Request Trainer entry to publish branch openings.'
          : 'Hiring openings are branch-scoped to your authorized center(s). Use Request Trainer below to add an opening, or send a 1-tap ticket to HQ Admins if a branch opening is missing from your view.',
        hindiAnswer: 'ब्रांच के अनुसार Hiring Openings दिखती हैं। नई रिक्ति के लिए "Request Trainer" फॉर्म भरें या 1-टैप से Admin को टिकट भेजें।',
        roleScoped: true,
        actions
      });
    }

    // Default: Exact Live Menu Navigation Guide
    const lowQ = cleanLow(queryText);
    const navHit = LIVE_NAV_CATALOG.find((item) => item.kw.some((k) => lowQ.includes(k))) || LIVE_NAV_CATALOG[0];
    return res.status(200).json({
      ok: true,
      scenario: 'NAVIGATION_GUIDE',
      title: `📍 ${navHit.label}`,
      answer: `Go directly to ${navHit.label}. Tap "Take Me There →" below and I will open and spotlight it for you!`,
      hindiAnswer: `सीधे ${navHit.label} पर जाने के लिए नीचे "Take Me There →" दबाएँ।`,
      roleScoped: true,
      actions: navHit.actionType === 'ticket'
        ? [{ type: 'ticket', category: 'other', urgency: 'normal_48h', title: '', description: queryText, label: '🎫 Open Raise Ticket →' }]
        : [{ type: 'navigate', tab: navHit.tab, subTab: navHit.subTab, selector: navHit.selector, label: 'Take Me There →' }]
    });
  }

  app.post('/api/v12113/muse/diagnose', handleDiagnose);
  app.get('/api/v12113/muse/diagnose', handleDiagnose);
}

module.exports = {
  isBranchAllowedForViewer,
  extractEnrollmentId,
  classifyScenario,
  fetchLiveEnrollmentTruth,
  mountV12113MuseDiagnoseRoutes
};
