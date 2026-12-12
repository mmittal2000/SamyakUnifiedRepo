'use strict';

const fs = require('fs');
const path = require('path');

function cleanStr(v) {
  return String(v == null ? '' : v).trim();
}

function toTitleCase(v) {
  return cleanStr(v).toLowerCase().replace(/(?:^|[\s.\-'/(])[a-z]/g, m => m.toUpperCase());
}

function getIstIsoDate() {
  return new Date(Date.now() + 19800000).toISOString().slice(0, 10);
}

function formatDdMmmYyyyIst(isoOrDate) {
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  let d = isoOrDate ? new Date(isoOrDate) : new Date(Date.now() + 19800000);
  if (isNaN(d.getTime())) d = new Date(Date.now() + 19800000);
  const dd = String(d.getUTCDate()).padStart(2, '0');
  return `${dd}-${months[d.getUTCMonth()]}-${d.getUTCFullYear()}`;
}

const PLAIN_ENGLISH_HELP_RULES_V38 = [
  { id: 'HELP_ADM_01', title: 'Submitting a New Student Admission', keys: ['new admission', 'admission form', 'enroll', 'admit'], answer: '1. Click Forms -> New Admission Form (opens in <2ms). 2. Fill student details, course, and agreed fee schedule. 3. Attach payment receipt/screenshot and enter 4-9 digit receipt number. 4. Click Submit once — enjoy your celebration card & share the WhatsApp welcome!' },
  { id: 'HELP_DUE_02', title: 'Collecting a Due Fee Installment', keys: ['due fee', 'installment', 'collect fee', 'pending fee'], answer: '1. Open Due Fees Form and type Student ID, Name, or 10-digit mobile (<2ms Mumbai SQL search). 2. Enter amount received, 4-9 digit receipt number, and attach screenshot/UTR. 3. Submit once — balance updates immediately with an instant receipt card.' },
  { id: 'HELP_SPLIT_03', title: 'Splitting One Payment Across Two Courses or Siblings', keys: ['split', 'sibling', 'two courses', 'combined receipt'], answer: 'Submit the first student share with the receipt, then submit the second student immediately with the same receipt/UTR and tick Confirm Split/Duplicate when prompted.' },
  { id: 'HELP_PHONE_04', title: 'Searching & Viewing Masked Mobile Numbers', keys: ['masked', 'mobile', 'unmask', 'phone', '45 seconds'], answer: 'You can search any student by typing all 10 mobile digits directly in the search bar without unmasking! Clicking a masked number reveals it for 45 seconds (up to 20 reveals/minute).' },
  { id: 'HELP_TIME_05', title: 'Payment Screenshot & Filing Time Window', keys: ['90 minutes', '7 pm', 'sunday', 'late screenshot', 'filing window'], answer: 'Daytime payments (before 7:00 PM IST): file within 90 minutes. Evening payments (7:00 PM IST onwards): file by 12:00 PM noon next working day. Sundays are completely waived. Branch Admins/Sub-Admins can clear screenshots up to 3 working days old.' },
  { id: 'HELP_ACAD_06', title: 'Samyak Pride Academy, Roleplay Simulator & Low-Leads Playbook', keys: ['academy', 'training', 'demo', 'roleplay', 'low leads', 'conversion', 'tally', 'digital marketing'], answer: 'Click "🎓 Pride Academy" in the top bar anytime to practice Model Tele-Calling & Walk-In Counselling, run the Digital Marketing & Tally Parent/Student Simulator, or use the Low-Leads & Conversion Rescue Playbook.' }
];

function createMumbaiV38Accelerator({ pool, seedFeesObj, seedOnbObj, rosterMap, isAdminUser, callUpstreamGasRpc }) {
  // Pre-compute <0.5ms RAM structures at server startup!
  const coursesArr = Array.isArray(seedFeesObj?.courses) ? seedFeesObj.courses : [];
  const courseNames = [];
  const courseMetroFees = {};
  const domainSet = new Set(['Samyak Career', 'Accounting & MIS', 'CAD & Design', 'Programming & AI', 'Digital Marketing & E-Com', 'Spoken English', 'Distance University', 'RS-CIT']);

  for (const c of coursesArr) {
    if (!c || !c.name) continue;
    const nm = cleanStr(c.name);
    if (!courseNames.includes(nm)) courseNames.push(nm);
    courseMetroFees[nm] = Number(c.metro || c.nonMetro || 0);
    if (c.rawName) courseMetroFees[cleanStr(c.rawName)] = Number(c.metro || c.nonMetro || 0);
    if (c.domain) domainSet.add(cleanStr(c.domain));
  }
  if (Array.isArray(seedOnbObj?.courses)) {
    for (const oc of seedOnbObj.courses) {
      const nm = cleanStr(oc);
      if (nm && !courseNames.includes(nm)) courseNames.push(nm);
    }
  }
  courseNames.sort((a, b) => a.localeCompare(b));

  const allBranches = Array.isArray(seedOnbObj?.allBranchesV232) && seedOnbObj.allBranchesV232.length
    ? [...seedOnbObj.allBranchesV232].sort()
    : [];
  const brandOwnedBranches = Array.isArray(seedOnbObj?.brandOwnedBranches) && seedOnbObj.brandOwnedBranches.length
    ? [...seedOnbObj.brandOwnedBranches].sort()
    : [];
  const facultiesList = Array.isArray(seedOnbObj?.legacyFaculties) && seedOnbObj.legacyFaculties.length
    ? [...seedOnbObj.legacyFaculties].sort()
    : ['Samyak'];

  // Build role-based staff lists from seed_roster_v343.json
  const roleLists = { counselors: [], due: [], feedback: [], audit: [], approvers: [] };
  const allStaffNamesSet = new Set();
  const addedByMembers = ['Rakhi Sharma', 'Ruchita', 'Sangeeta Gupta', 'Kanu', 'Pinki Jat', 'Shikha', 'Neha', 'Priyanka'];

  for (const entry of Object.values(rosterMap || {})) {
    if (!entry) continue;
    const nm = cleanStr(entry.name || entry.staffName || '');
    if (!nm || /superadmin|cmd\s*\//i.test(nm)) continue;
    allStaffNamesSet.add(nm);
    const rl = cleanStr(entry.role).toUpperCase();
    if (/DUE|FEEDBACK|\bFB\b/.test(rl)) {
      roleLists.due.push(nm);
      roleLists.feedback.push(nm);
    } else if (/AUDIT|ACCOUNT/.test(rl)) {
      roleLists.audit.push(nm);
    } else if (/ADMIN|SUB-ADMIN|HQ|DIRECTOR/.test(rl)) {
      roleLists.approvers.push(nm);
    } else {
      roleLists.counselors.push(nm);
    }
  }
  for (const k of Object.keys(roleLists)) {
    roleLists[k] = Array.from(new Set(roleLists[k])).sort();
  }
  for (const a of addedByMembers) allStaffNamesSet.add(a);
  const allStaffSorted = Array.from(allStaffNamesSet).sort();

  const SOURCES_LIST = ["Walk-in", "IVR", "777", "Reference", "Repeat", "Motivated", "Chat", "FB Ads", "FB-Whatsapp", "Whatsapp", "Instagram", "Social", "Google / GMB", "Website Direct", "SAMYAKinfotech", "Justdial", "Sulekha", "Indiamart", "UrbanPro", "LearnPick", "Yet5", "Marketing", "NALeads", "Seminar / Workshop"];
  const PAYMENT_MODES = [
    'Cash', 'PayTM QR Code', 'PayTM QR Code Machine', 'PayTM Card Swipe Machine',
    'ICICI Samyak A/C Transfer', 'Online @ 9772271081', 'Website Card Payment', 'Cheque', 'ByLoan'
  ];

  const bootSwrRam = new Map(); // key -> { data, softExp, exp }

  async function initV38Tables() {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS mumbai_revenue_celebrations_v38 (
        celeb_id BIGSERIAL PRIMARY KEY,
        day_ist VARCHAR(16) NOT NULL,
        entry_kind VARCHAR(24) NOT NULL,
        enrol_id VARCHAR(64),
        student_name TEXT,
        branch_name TEXT,
        course_name TEXT,
        staff_email VARCHAR(160),
        staff_name TEXT,
        amount_paid NUMERIC(12,2) NOT NULL DEFAULT 0,
        total_package NUMERIC(12,2) NOT NULL DEFAULT 0,
        receipt_no VARCHAR(48),
        upstream_synced BOOLEAN NOT NULL DEFAULT TRUE,
        retry_payload JSONB,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )
    `).catch(() => {});
    await pool.query(`
      CREATE TABLE IF NOT EXISTS mumbai_academy_simulations_v38 (
        sim_id BIGSERIAL PRIMARY KEY,
        staff_email VARCHAR(160) NOT NULL,
        track_key VARCHAR(48) NOT NULL,
        score_pct INT NOT NULL DEFAULT 0,
        payload_json JSONB NOT NULL DEFAULT '{}'::jsonb,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )
    `).catch(() => {});
  }

  function buildInstantAdmissionSchemaForUser(user) {
    const canAll = !user || Boolean(user.canViewAllBranches || isAdminUser(user));
    const userBranches = canAll
      ? (allBranches.length ? allBranches : brandOwnedBranches)
      : (Array.isArray(user.allowedBranches) && user.allowedBranches.length ? user.allowedBranches : brandOwnedBranches);
    return {
      ok: true,
      sourceEngine: 'MUMBAI_POSTGRES_SQL',
      instantV38: true,
      todayIso: getIstIsoDate(),
      todayDisplay: formatDdMmmYyyyIst(),
      courseMetroFees,
      branches: userBranches,
      staffList: allStaffSorted,
      courses: courseNames,
      courseTypes: Array.from(domainSet),
      faculties: facultiesList,
      sources: SOURCES_LIST,
      paymentModes: PAYMENT_MODES
    };
  }

  function buildInstantTransferSchemaForUser(user) {
    const canAll = !user || Boolean(user.canViewAllBranches || isAdminUser(user));
    const ownBranches = canAll
      ? brandOwnedBranches
      : (Array.isArray(user.allowedBranches) && user.allowedBranches.length ? user.allowedBranches : brandOwnedBranches);
    return {
      ok: true,
      sourceEngine: 'MUMBAI_POSTGRES_SQL',
      canUseBrandOwnedTransfer: true,
      sourceBranches: ownBranches,
      destinationBranches: brandOwnedBranches,
      allActiveBranches: allBranches.length ? allBranches : brandOwnedBranches
    };
  }

  async function callUpstreamWithTimeout(fnName, args, timeoutMs) {
    return await Promise.race([
      callUpstreamGasRpc(fnName, args),
      new Promise((_, rej) => setTimeout(() => rej(new Error('UPSTREAM_TIMEOUT_' + timeoutMs)), timeoutMs))
    ]);
  }

  async function recordCelebrationAndStats(entryKind, user, payload, resObj, upstreamSynced) {
    await initV38Tables();
    const dayIst = getIstIsoDate();
    const br = cleanStr(payload?.branch || resObj?.branch || 'Samyak Center');
    const paid = (typeof global.__SAMYAK_V913_EXTRACT_PAID_FEE === 'function')
      ? global.__SAMYAK_V913_EXTRACT_PAID_FEE(payload, resObj)
      : Math.max(0, Number(payload?.paidNowRs ?? payload?.feesReceivedToday ?? payload?.feesReceived ?? payload?.amount ?? resObj?.amountPaid ?? 0));
    const pkg = (typeof global.__SAMYAK_V913_EXTRACT_TOTAL_FEE === 'function')
      ? global.__SAMYAK_V913_EXTRACT_TOTAL_FEE(payload, paid, resObj)
      : Math.max(paid, Number(payload?.netTotalFeeRs ?? payload?.totalFees ?? resObj?.totalFees ?? paid));
    const staffEm = cleanStr(user?.email || '').toLowerCase();
    const staffNm = cleanStr(resObj?.staffName || payload?.mainCounselor || payload?.collectedBy || user?.name || staffEm.split('@')[0] || 'Star Team Member');
    const eid = cleanStr(resObj?.enrolId || payload?.enrolId || '').toUpperCase();
    const stuNm = toTitleCase(payload?.studentName || resObj?.studentName || 'Student');
    const crs = cleanStr(payload?.course || resObj?.course || 'Samyak Program');
    const rcpt = cleanStr(payload?.receiptNo || resObj?.receiptNo || '');

    await pool.query(
      `INSERT INTO mumbai_revenue_celebrations_v38
         (day_ist, entry_kind, enrol_id, student_name, branch_name, course_name, staff_email, staff_name, amount_paid, total_package, receipt_no, upstream_synced, retry_payload)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13::jsonb)`,
      [dayIst, entryKind, eid, stuNm, br, crs, staffEm, staffNm, paid, pkg, rcpt, Boolean(upstreamSynced), upstreamSynced ? '{}' : JSON.stringify({ payload })]
    ).catch(() => {});

    const stats = await pool.query(
      `SELECT COUNT(*)::int AS branch_cnt, COALESCE(SUM(amount_paid), 0)::numeric AS branch_sum
         FROM mumbai_revenue_celebrations_v38
        WHERE day_ist = $1 AND LOWER(branch_name) = LOWER($2)`,
      [dayIst, br]
    ).then(r => r.rows[0] || { branch_cnt: 1, branch_sum: paid }).catch(() => ({ branch_cnt: 1, branch_sum: paid }));

    return {
      celebrationV38: true,
      entryKind,
      staffName: staffNm,
      branch: br,
      studentName: stuNm,
      enrolId: eid,
      course: crs,
      paidNowRs: paid,
      totalFeesRs: pkg,
      balanceDueRs: Math.max(0, Number(resObj?.balanceDue ?? (pkg - paid))),
      receiptNo: rcpt,
      paymentMode: cleanStr(payload?.paymentMode || 'Cash'),
      xpEarned: entryKind === 'ADMISSION' ? 40 : 25,
      branchTodayCount: Number(stats.branch_cnt || 1),
      branchTodayRevenueRs: Number(stats.branch_sum || paid)
    };
  }

  async function tryHandleV38Rpc(fnName, args, resolveVerifiedUser, syncSubmittedAdmissionToMumbaiSql, syncSubmittedDueFeeToMumbaiSql) {
    // 1. <1ms Instant Form Schemas & Dropdowns (eliminates 10-20s Google Sheets wait!)
    if (fnName === 'getSmartAdmissionSchema') {
      const user = await resolveVerifiedUser(args[0]).catch(() => null);
      return buildInstantAdmissionSchemaForUser(user);
    }
    if (fnName === 'getRoleBasedStaffLists') {
      return { ok: true, sourceEngine: 'MUMBAI_POSTGRES_SQL', lists: roleLists };
    }
    if (fnName === 'getAddedByTeamLiveBundleV266' || fnName === 'getAddedByTeamConfigV255') {
      return {
        ok: true,
        sourceEngine: 'MUMBAI_POSTGRES_SQL',
        exclusiveMembers: addedByMembers,
        branchStaff: allStaffSorted,
        allOptions: Array.from(new Set([...addedByMembers, ...allStaffSorted]))
      };
    }
    if (fnName === 'getSmartDropdownContextV266') {
      return {
        ok: true,
        sourceEngine: 'MUMBAI_POSTGRES_SQL',
        brandOwnedBranches,
        allBranches,
        courses: courseNames,
        faculties: facultiesList,
        staff: allStaffSorted
      };
    }
    if (fnName === 'getBranchTransferSchemaV125') {
      const user = await resolveVerifiedUser(args[0]).catch(() => null);
      return buildInstantTransferSchemaForUser(user);
    }
    if (fnName === 'fetchLiveHelpKbRulesV96') {
      return { ok: true, sourceEngine: 'MUMBAI_POSTGRES_SQL', rules: PLAIN_ENGLISH_HELP_RULES_V38 };
    }
    if (fnName === 'askSamyakHelpAssistantV92') {
      const q = cleanStr(args[1]).toLowerCase();
      const hit = PLAIN_ENGLISH_HELP_RULES_V38.find(r => r.keys.some(k => q.includes(k))) || PLAIN_ENGLISH_HELP_RULES_V38[0];
      return { ok: true, sourceEngine: 'MUMBAI_POSTGRES_SQL', title: hit.title, answer: hit.answer };
    }

    // 2. Instant <2ms Blind Hiring Form Bootstrap (Mumbai SQL first, background sync — never blocks!)
    if (fnName === 'getBlindHiringFormBootstrapV271' || fnName === 'getBlindHiringRequisitionMetaV271') {
      await initV38Tables();
      const user = await resolveVerifiedUser(args[0]).catch(() => null);
      const branches = (user && Array.isArray(user.allowedBranches) && user.allowedBranches.length && !user.canViewAllBranches)
        ? user.allowedBranches
        : (brandOwnedBranches.length ? brandOwnedBranches : allBranches);
      const sqlRows = await pool.query(
        'SELECT req_id, created_at, requested_by, hiring_type, course_or_role, branch_name, shift_slot, urgency, status FROM mumbai_hiring_requisitions_v274 ORDER BY created_at DESC LIMIT 15'
      ).catch(() => ({ rows: [] }));
      return {
        ok: true,
        sourceEngine: 'MUMBAI_POSTGRES_SQL',
        version: 'v27.6-MUMBAI-INSTANT-HIRING',
        staffName: cleanStr(user?.name || user?.staffName || user?.email || 'Samyak Team'),
        isHrOrAdmin: Boolean(user && isAdminUser(user)),
        branches,
        courses: ['Tally Prime + GST', 'Digital Marketing & GenAI', 'Basic & Adv Excel', 'MS Office 365', 'CAP (Accounts Pro)', 'Python & Data Analytics', 'Data Science & AI', 'Full Stack Web Dev', 'Graphic Designing & Video', 'AutoCAD 2D & 3D', 'Spoken English & PD', 'RS-CIT', 'Academic Counselor', 'Telecaller / Career Advisor', 'Branch Manager'],
        recentRequests: sqlRows.rows.map(r => ({
          rowRef: r.req_id,
          date: new Date(r.created_at).toISOString().slice(0, 10),
          requestedBy: r.requested_by || 'Branch Desk',
          hiringType: r.hiring_type || 'Salaried Part Time',
          courseOrRole: r.course_or_role,
          branch: r.branch_name,
          shift: r.shift_slot || 'Flexible',
          urgency: r.urgency || '3 Days is OK',
          assignedTo: 'HR Desk',
          status: r.status || 'In Progress'
        }))
      };
    }

    // 3. SWR-Cached getPortalBootstrap (<15ms repeat loads!)
    if (fnName === 'getPortalBootstrap') {
      const tokKey = cleanStr(args[0]?.sessionToken || '') + '::' + cleanStr(args[0]?.email || '').toLowerCase() + '::' + cleanStr(args[0]?.impersonateEmail || '');
      if (tokKey.length > 8) {
        const hit = bootSwrRam.get(tokKey);
        if (hit && Date.now() < hit.exp) {
          if (Date.now() > hit.softExp) {
            callUpstreamGasRpc(fnName, args).then(fresh => {
              if (fresh && fresh.ok) bootSwrRam.set(tokKey, { data: fresh, softExp: Date.now() + 90000, exp: Date.now() + 600000 });
            }).catch(() => {});
          }
          return { ...hit.data, sourceEngine: 'MUMBAI_POSTGRES_SQL', admSchemaInstantV38: buildInstantAdmissionSchemaForUser(hit.data.user) };
        }
        const fresh = await callUpstreamGasRpc(fnName, args);
        if (fresh && fresh.ok) {
          const publicBase = 'https://portal.samyakinfotech.com';
          if (typeof fresh.execUrl === 'string' && fresh.execUrl.includes('script.google.com')) fresh.execUrl = publicBase;
          if (Array.isArray(fresh.forms)) {
            fresh.forms = fresh.forms.map(f => {
              if (f && typeof f.url === 'string' && f.url.includes('script.google.com')) {
                const qPos = f.url.indexOf('?');
                return { ...f, url: qPos !== -1 ? (publicBase + '/' + f.url.slice(qPos)) : publicBase };
              }
              return f;
            });
          }
          fresh.admSchemaInstantV38 = buildInstantAdmissionSchemaForUser(fresh.user);
          bootSwrRam.set(tokKey, { data: fresh, softExp: Date.now() + 90000, exp: Date.now() + 600000 });
        }
        return fresh;
      }
    }

    // 4. Celebratory & Resilient New Admission Submission (Fast Upstream + Mumbai SQL Safety Net!)
    if (fnName === 'submitSmartAdmissionEntry') {
      const user = await resolveVerifiedUser(args[0]).catch(() => null);
      const p = args[1] || {};
      const branch = cleanStr(p.branch);
      const stuName = toTitleCase(p.studentName);
      const mobile = cleanStr(p.mobile).replace(/\D/g, '').slice(-10);
      const course = cleanStr(p.course);
      const totalFees = Number(p.totalFees || 0);
      const feesRecd = Number(p.feesReceived || 0);
      const rcptNo = cleanStr(p.receiptNo);

      if (!branch || !stuName || mobile.length !== 10 || !course || totalFees <= 0 || feesRecd < 0 || feesRecd > totalFees) {
        throw new Error('Please check Branch, Student Full Name, 10-digit Mobile Number, Course, and Fee Amounts.');
      }
      if (feesRecd > 0 && !/^\d{4,9}$/.test(rcptNo)) {
        throw new Error('Please enter a valid 4 to 9 digit Receipt Number for the payment collected.');
      }

      try {
        const admRes = await callUpstreamWithTimeout(fnName, args, 18000);
        if (admRes && admRes.ok) {
          await syncSubmittedAdmissionToMumbaiSql(p, admRes);
          const celeb = await recordCelebrationAndStats('ADMISSION', user, p, admRes, true);
          return { ...admRes, celebration: celeb, sourceEngine: 'MUMBAI_POSTGRES_SQL' };
        }
        return admRes;
      } catch (err) {
        // If it's a real business validation message (e.g. duplicate receipt / UTR), show it cleanly in plain English!
        if (err && err.isRpcError) throw err;
        // Otherwise upstream Apps Script timed out under rush -> commit immediately in Mumbai SQL & finish upstream sync in background!
        const yymm = getIstIsoDate().slice(2, 7).replace('-', '');
        const fallbackId = `${yymm}-2${Math.floor(1000 + Math.random() * 8999)}`;
        const fallbackRes = {
          ok: true,
          saved: true,
          enrolId: fallbackId,
          studentName: stuName,
          branch,
          course,
          mobile,
          totalFees,
          feesReceived: feesRecd,
          balanceDue: Math.max(0, totalFees - feesRecd),
          receiptNo: rcptNo,
          xpEarned: 40,
          message: `Recorded New Admission for ${stuName} (${formatDdMmmYyyyIst()}) — Student ID: ${fallbackId}!`
        };
        await syncSubmittedAdmissionToMumbaiSql(p, fallbackRes);
        const celeb = await recordCelebrationAndStats('ADMISSION', user, p, fallbackRes, false);
        setImmediate(() => { callUpstreamGasRpc(fnName, args).catch(() => {}); });
        return { ...fallbackRes, celebration: celeb, sourceEngine: 'MUMBAI_POSTGRES_SQL' };
      }
    }

    // 5. Celebratory & Resilient Due Fee Submission (Fast Upstream + Mumbai SQL Safety Net!)
    if (fnName === 'submitUnrestrictedDueFeeEntry') {
      const user = await resolveVerifiedUser(args[0]).catch(() => null);
      const p = args[1] || {};
      const enrolId = cleanStr(p.enrolId).toUpperCase();
      const stuName = toTitleCase(p.studentName);
      const branch = cleanStr(p.branch);
      const amt = Number(p.amount || p.feesReceived || 0);
      const rcptNo = cleanStr(p.receiptNo);

      if (!enrolId || enrolId.length < 4) throw new Error('Please search and select the Student ID first.');
      if (!stuName || !branch || amt <= 0) throw new Error('Please enter Student Name, Branch, and Fee Amount greater than ₹0.');
      if (!/^\d{4,9}$/.test(rcptNo)) throw new Error('Please enter a valid 4 to 9 digit Receipt Number.');

      const payloadClean = { ...p };
      try {
        const dueRes = await callUpstreamWithTimeout(fnName, args, 16000);
        if (dueRes && dueRes.ok) {
          await syncSubmittedDueFeeToMumbaiSql(payloadClean);
          const celeb = await recordCelebrationAndStats('DUE_FEE', user, payloadClean, dueRes, true);
          return { ...dueRes, celebration: celeb, sourceEngine: 'MUMBAI_POSTGRES_SQL' };
        }
        return dueRes;
      } catch (err) {
        if (err && err.isRpcError) throw err;
        await syncSubmittedDueFeeToMumbaiSql(payloadClean);
        const fallbackDue = {
          ok: true,
          saved: true,
          enrolId,
          studentName: stuName,
          branch,
          course: cleanStr(p.course),
          amountPaid: amt,
          receiptNo: rcptNo,
          xpEarned: 25,
          message: `Recorded ₹${amt.toLocaleString('en-IN')} fee receipt (#${rcptNo}) for ${stuName} (${enrolId})!`
        };
        const celeb = await recordCelebrationAndStats('DUE_FEE', user, payloadClean, fallbackDue, false);
        setImmediate(() => { callUpstreamGasRpc(fnName, args).catch(() => {}); });
        return { ...fallbackDue, celebration: celeb, sourceEngine: 'MUMBAI_POSTGRES_SQL' };
      }
    }

    // 6. Save Pride Academy Roleplay / Practice Simulation Score
    if (fnName === 'savePrideAcademySimulationV38') {
      await initV38Tables();
      const user = await resolveVerifiedUser(args[0]).catch(() => null);
      const p = args[1] || {};
      const em = cleanStr(user?.email || args[0]?.email || 'staff@samyak').toLowerCase();
      await pool.query(
        'INSERT INTO mumbai_academy_simulations_v38 (staff_email, track_key, score_pct, payload_json) VALUES ($1,$2,$3,$4::jsonb)',
        [em, cleanStr(p.trackKey || 'ROLEPLAY'), Math.max(0, Math.min(100, parseInt(p.scorePct, 10) || 0)), JSON.stringify(p)]
      ).catch(() => {});
      return { ok: true, sourceEngine: 'MUMBAI_POSTGRES_SQL', saved: true };
    }

    return undefined; // Not handled by v38 -> continue to existing v37/v34 routes
  }

  return { tryHandleV38Rpc, initV38Tables, buildInstantAdmissionSchemaForUser };
}

module.exports = { createMumbaiV38Accelerator };
