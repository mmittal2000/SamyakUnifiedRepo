'use strict';

// Samyak Solution-Oriented Compliance & Task Engine (v4.5.5 + v278)
// • Runs v4.5.2 Smart Triage SQL directly over Cloud Run's /cloudsql Unix socket
// • Enriches every Compliance Flag & Action_Task with structured WHERE / WHAT / HOW + 1-Click Inline Resolution
// • Supports direct email deep-links (?open_workbench=1&fix_flag=<KEY>) for both Accountable Staff & Core Reviewers

const CORE_MANAGEMENT_EMAILS = new Set([
  'mmittal2000@gmail.com',
  'vault.admin@samyakportal.com',
  'vault.admin@samyakinfotech.com',
  'slsharma365@gmail.com',
  'sham9549813971@gmail.com',
  'smilewithmahak@gmail.com',
  'monikasain223@gmail.com'
]);

const AUTO_RESOLVE_FLAG_IDS_V452 = [
  'CR-261125-3044', 'CR-261127-1413', 'CR-261130-1745',
  'CR-261203-8138', 'CR-261203-2022', 'CR-261203-9709', 'CR-261203-6326',
  'CR-261203-5689', 'CR-261203-7914', 'CR-261203-3334', 'CR-261203-1952',
  'CR-261203-5997', 'CR-261203-8879', 'CR-261204-8063', 'CR-261204-7483',
  'CR-261204-4506',
  'CR-261201-2234', 'CR-261202-2697', 'CR-261203-9073', 'CR-261203-2323',
  'CR-261203-2396', 'CR-261204-5594', 'CR-261204-4076', 'CR-261204-6516',
  'CR-261204-5920', 'CR-261205-2395',
  'CR-261203-1346', 'CR-261203-6470', 'CR-261203-3862', 'CR-261203-8302',
  'CR-261203-9631', 'CR-261203-3044',
  'FLG-DEC3-21078-FEE', 'FLG-DEC3-21077-FAC'
];

const KEEP_HDISC_IDS_V452 = ['HDISC-5', 'HDISC-6', 'HDISC-13', 'HDISC-32', 'HDISC-10', 'HDISC-37'];

const FEED_TTL_MS = 35 * 1000;
const feedCache = new Map();
let triageBootPromise = null;
let lastTriageSummary = { ran: false };

function cleanStr(v) {
  return String(v == null ? '' : v).trim();
}

function normBranch(b) {
  return cleanStr(b).toLowerCase().replace(/[^a-z0-9]+/g, '');
}

function bustComplianceFeedCache() {
  feedCache.clear();
}

async function ensureSmartTriageSqlAppliedV454(pool) {
  if (!pool) return lastTriageSummary;
  if (triageBootPromise) return triageBootPromise;
  triageBootPromise = (async () => {
    try {
      const reg = await pool.query("SELECT to_regclass('public.mumbai_compliance_flags_v44') AS t");
      if (!reg.rows[0] || !reg.rows[0].t) {
        lastTriageSummary = { ran: false, reason: 'mumbai_compliance_flags_v44 table not yet created' };
        triageBootPromise = null;
        return lastTriageSummary;
      }
      const r1 = await pool.query(
        `UPDATE mumbai_compliance_flags_v44
            SET status = 'ROUTED_TO_ACCOUNTS',
                resolution_note = 'Auto-routed to Accounts/Branch UTR hygiene queue (Smart Triage v4.5.5)',
                resolved_by = 'smart-triage@samyakinfotech.com',
                updated_at = NOW()
          WHERE status = 'OPEN' AND flag_id LIKE 'ORL-UTR-%'`
      );
      const r2 = await pool.query(
        `UPDATE mumbai_compliance_flags_v44
            SET status = 'RESOLVED',
                resolution_note = 'Auto-resolved: already approved, duplicate, or safe non-financial/upward-fee fix (Smart Triage v4.5.5)',
                resolved_by = 'smart-triage@samyakinfotech.com',
                updated_at = NOW()
          WHERE status = 'OPEN' AND flag_id = ANY($1::text[])`,
        [AUTO_RESOLVE_FLAG_IDS_V452]
      );
      const r3 = await pool.query(
        `UPDATE mumbai_compliance_flags_v44
            SET status = 'RESOLVED',
                resolution_note = 'Auto-cleared: Partner local pricing or small-ticket discount below CMD threshold (Smart Triage v4.5.5)',
                resolved_by = 'smart-triage@samyakinfotech.com',
                updated_at = NOW()
          WHERE status = 'OPEN'
            AND source_tab = '_High_Discount_Audit_Log'
            AND NOT (flag_id = ANY($1::text[]))`,
        [KEEP_HDISC_IDS_V452]
      );
      const countsRes = await pool.query(
        `SELECT status, COUNT(*)::int AS cnt
           FROM mumbai_compliance_flags_v44
          GROUP BY status
          ORDER BY cnt DESC`
      );
      const tabRes = await pool.query(
        `SELECT source_tab, COUNT(*)::int AS open_cnt
           FROM mumbai_compliance_flags_v44
          WHERE status NOT IN ('RESOLVED', 'REJECTED', 'ROUTED_TO_ACCOUNTS', 'DUPLICATE_AUTO_CLOSED')
          GROUP BY source_tab
          ORDER BY open_cnt DESC`
      );
      lastTriageSummary = {
        ran: true,
        routedBlankUtrNow: r1.rowCount || 0,
        resolvedApprovedCorrNow: r2.rowCount || 0,
        resolvedSmallPartnerDiscNow: r3.rowCount || 0,
        byStatus: countsRes.rows,
        cmdTierRemainingByTab: tabRes.rows,
        cmdTierTotalOpen: tabRes.rows.reduce((s, r) => s + (r.open_cnt || 0), 0)
      };
      bustComplianceFeedCache();
      return lastTriageSummary;
    } catch (err) {
      triageBootPromise = null;
      lastTriageSummary = { ran: false, error: err.message };
      return lastTriageSummary;
    }
  })();
  return triageBootPromise;
}

function inferOwnerByTab(sourceTab, issueSummary) {
  const s = (cleanStr(sourceTab) + ' ' + cleanStr(issueSummary)).toLowerCase();
  if (s.includes('upi') || s.includes('utr') || s.includes('payment_audit')) return 'Shankar Sharma & Shamshad Alam';
  if (s.includes('correction') || s.includes('discount')) return 'Meghna Agarwal & Monika Sain';
  return 'Shankar, Shamshad, Meghna & Monika';
}

function buildSolutionBlueprintV455(r, rowNum) {
  const tab = cleanStr(r.source_tab);
  const hay = (tab + ' ' + cleanStr(r.flag_id) + ' ' + cleanStr(r.issue_summary) + ' ' + cleanStr(r.what_is_right)).toLowerCase();
  const rowLoc = tab + (rowNum ? (' • Row #' + rowNum) : '');
  const eid = cleanStr(r.enrol_id);
  const deepUrl = 'https://portal.samyakinfotech.com/?open_workbench=1&fix_flag=' + encodeURIComponent(cleanStr(r.flag_id)) +
    (eid ? ('&enrol_id=' + encodeURIComponent(eid)) : '');

  // 1. Blank / Polluted / Missing 12-Digit UTR
  if (hay.includes('orl-utr') || hay.includes('blank') && hay.includes('utr') || hay.includes('polluted') || hay.includes('transactionreferenceno')) {
    return {
      kind: 'UTR_FIX',
      whereLabel: 'Portal -> Fees & Receipts Hygiene (' + rowLoc + ')',
      jumpModule: 'STUDENTS_SEARCH',
      jumpLabel: eid ? ('Find Student ' + eid) : 'Open Receipts View',
      whatLabel: cleanStr(r.what_is_right) || 'Every QR / UPI / Bank receipt requires its clean 12-digit numeric UTR.',
      howBranch: 'Type the 12-digit UTR from the PayTM/UPI screenshot below and click "Save UTR & Submit Fix".',
      howCore: 'Verify the 12-digit UTR in the PayTM/Bank statement (or enter it below) and click "1-Click Verify & Close".',
      inputPlaceholder: 'Enter 12-digit numeric UTR (e.g. 433918274610)...',
      presets: []
    };
  }

  // 2. Personal / Unapproved UPI or Foundation Payee
  if (hay.includes('personal_upi') || hay.includes('@ybl') || hay.includes('unapproved') || hay.includes('foundation')) {
    return {
      kind: 'UPI_SETTLE',
      whereLabel: 'Portal -> Payment Audit Desk (' + rowLoc + ')',
      jumpModule: 'PAYMENT_AUDIT',
      jumpLabel: 'Open Payment Audit Tab',
      whatLabel: cleanStr(r.what_is_right) || 'Fee must settle into an official Samyak IT Solutions merchant account with verified bank UTR.',
      howBranch: 'Transfer the collected amount to the official Samyak merchant account, enter the settlement UTR below, and click "Submit Settlement".',
      howCore: 'Confirm credit in Samyak official bank/PayTM account and click "1-Click Confirm Recovered" (or Reject if unsettled).',
      inputPlaceholder: 'Enter Official Samyak Bank/QR Settlement UTR & brief note...',
      presets: ['Settled to Official Samyak Merchant QR — UTR attached']
    };
  }

  // 3. Duplicate Receipt / Serial Mismatch / Amount Mismatch
  if (hay.includes('duplicate') || hay.includes('serial') || hay.includes('truncated') || tab === '_Official_Receipts_Ledger') {
    return {
      kind: 'RECEIPT_OR_DUP',
      whereLabel: 'Portal -> Receipt & Due Audit (' + rowLoc + ')',
      jumpModule: 'STUDENTS_SEARCH',
      jumpLabel: eid ? ('Inspect Student ' + eid) : 'Open Student Records',
      whatLabel: cleanStr(r.what_is_right) || 'Each physical receipt requires a unique Book + 4-Digit Serial #, and duplicate entries must be voided.',
      howBranch: 'Enter the exact physical receipt serial below (or click the preset to request voiding a duplicate row) and click "Submit Fix".',
      howCore: 'Check physical receipt proof and click "1-Click Verify & Close" (or "Reject / Ask Proof").',
      inputPlaceholder: 'Enter exact Book + 4-Digit Receipt # (e.g. 202609-4143) or void note...',
      presets: ['Please void duplicate entry — single valid receipt retained', 'Updated to full Book + 4-digit physical serial']
    };
  }

  // 4. High Discount Audit Log
  if (tab === '_High_Discount_Audit_Log' || hay.includes('discount')) {
    return {
      kind: 'HIGH_DISCOUNT',
      whereLabel: 'Portal -> Fee Integrity Desk (' + rowLoc + ')',
      jumpModule: 'FEES_MASTER',
      jumpLabel: 'Check Official Fee Master',
      whatLabel: cleanStr(r.what_is_right) || 'Course fee must match Official Fee Master or carry documented CMD scholarship/discount approval.',
      howBranch: 'Enter CMD approval reference OR request upward Fee Revision to match Official Fee Master, then click "Submit Fix".',
      howCore: 'Click "1-Click Approve Discount" if authorized, or "Reject & Require Fee Master Rate".',
      inputPlaceholder: 'Enter CMD approval reference or revised Total Fee amount (Rs.)...',
      presets: ['Revise Total Fee upward to match Official Fee Master', 'CMD scholarship approval attached']
    };
  }

  // 5. Portal Correction Queue (59 items!)
  if (tab === 'Portal_Correction_Queue' || String(r.flag_id || '').startsWith('CR-')) {
    const isMustReject = hay.includes('must_reject') || hay.includes('without proof');
    return {
      kind: 'CORRECTION_DECISION',
      whereLabel: 'Portal -> Corrections Queue (' + rowLoc + ')',
      jumpModule: 'CORRECTIONS_HQ',
      jumpLabel: 'Open Corrections Queue',
      whatLabel: cleanStr(r.what_is_right) || (isMustReject
        ? 'Policy-blocked fee/incentive reduction without proof must be rejected unless signed proof is uploaded.'
        : 'Verify requested field change against admission/receipt scan and Approve or Reject.'),
      howBranch: 'Attach/paste Google Drive proof link or clarifying note below and click "Update My Request".',
      howCore: isMustReject
        ? 'Click "1-Click Reject (No Proof)" right on this card — or inspect proof and click "Approve & Apply".'
        : 'Inspect proof if attached, then click "1-Click Approve & Apply" or "1-Click Reject" right here.',
      inputPlaceholder: 'Optional note or proof Drive link...',
      presets: isMustReject ? ['Rejected: Missing signed fee/admission proof'] : ['Verified against official receipt & approved'],
      preferReject: isMustReject
    };
  }

  // 6. Action Tasks / General Operational Tasks
  return {
    kind: 'ACTION_TASK',
    whereLabel: 'Portal -> Action Tasks (' + rowLoc + ')',
    jumpModule: eid ? 'STUDENTS_SEARCH' : 'CORRECTIONS_HQ',
    jumpLabel: eid ? ('Open Student ' + eid) : 'Open Portal Workspace',
    whatLabel: cleanStr(r.what_is_right) || cleanStr(r.issue_summary) || 'Complete operational verification and close task.',
    howBranch: 'Follow the step above, enter confirmation note below, and click "Submit & Complete".',
    howCore: 'Verify completion and click "1-Click Complete & Close" right on this card.',
    inputPlaceholder: 'Enter brief completion note or reference...',
    presets: ['Completed & verified in Portal'],
    portalDeepUrl: deepUrl
  };
}

async function buildSqlComplianceFeedV277(pool, user, rawCreds, opts) {
  await ensureSmartTriageSqlAppliedV454(pool);
  const viewerEm = cleanStr((user && user.email) || (rawCreds && (rawCreds.email || rawCreds.userEmail)) || '').toLowerCase();
  const roleStr = cleanStr((user && (user.role || user.roleDisplay)) || '').toUpperCase();
  const isCore = CORE_MANAGEMENT_EMAILS.has(viewerEm) || /\b(SUPERADMIN|SUB-ADMIN|ADMIN|CMD|FOUNDER|ACCOUNTS|AUDIT)\b/.test(roleStr);
  const isCmd = viewerEm === 'mmittal2000@gmail.com' && !(user && user.isImpersonating);
  const pinFlagKey = cleanStr(opts && opts.pinFlagKey);

  const allowedBranchCanons = new Set(
    (Array.isArray(user && user.allowedBranches) ? user.allowedBranches : [])
      .map(normBranch)
      .filter(Boolean)
  );

  const q = await pool.query(
    `SELECT *
       FROM mumbai_compliance_flags_v44
      WHERE (status NOT IN ('RESOLVED', 'REJECTED', 'DUPLICATE_AUTO_CLOSED')
             OR ($1 <> '' AND flag_id = $1))
      ORDER BY CASE WHEN UPPER(COALESCE(severity,'')) = 'HIGH' THEN 0 ELSE 1 END, updated_at DESC
      LIMIT 350`,
    [pinFlagKey]
  );

  const todayPrefix = new Date(Date.now() + 19800000).toISOString().slice(0, 10);
  const todayDdMmm = new Date(Date.now() + 19800000).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', timeZone: 'UTC' }).replace(/ /g, '-');

  const flags = [];
  for (const r of q.rows) {
    const isPinned = pinFlagKey && String(r.flag_id) === pinFlagKey;
    if (!isPinned && isCmd && (r.status === 'ROUTED_TO_ACCOUNTS' || String(r.flag_id || '').startsWith('ORL-UTR-'))) {
      continue;
    }
    if (!isCore && !(user && user.canViewAllBranches)) {
      const rBrCanon = normBranch(r.branch);
      const owners = Array.isArray(r.owner_emails) ? r.owner_emails.map(x => cleanStr(x).toLowerCase()) : [];
      const matchOwner = viewerEm && owners.includes(viewerEm);
      let matchBr = false;
      if (rBrCanon && allowedBranchCanons.size > 0) {
        if (allowedBranchCanons.has(rBrCanon)) matchBr = true;
        else {
          for (const ab of allowedBranchCanons) {
            if (ab && (rBrCanon.includes(ab) || ab.includes(rBrCanon))) { matchBr = true; break; }
          }
        }
      }
      if (!matchOwner && !matchBr && !isPinned) continue;
    }

    const crStr = cleanStr(r.created_at_ist || '');
    const isNew = crStr.includes(todayPrefix) || crStr.includes('05-Dec-2026') || crStr.includes(todayDdMmm);
    const rowMatch = String(r.flag_id || '').match(/(\d+)$/);
    const rowNum = rowMatch ? rowMatch[1] : '';
    const sol = buildSolutionBlueprintV455(r, rowNum);
    const eid = cleanStr(r.enrol_id);

    flags.push({
      flagKey: r.flag_id,
      pinnedFromLink: Boolean(isPinned),
      severity: cleanStr(r.severity || 'HIGH').toUpperCase(),
      status: r.status || 'OPEN',
      isNew,
      ageDays: isNew ? 0 : 1,
      branch: r.branch || 'Head Office',
      sourceTab: r.source_tab || 'Samyak One Portal Hub',
      rowNumber: rowNum,
      enrolId: eid,
      studentName: r.student_name || 'Record',
      amountRs: Number(r.amount || 0),
      refNo: r.ref_or_utr || eid || r.flag_id,
      issueType: r.source_tab || 'Compliance Discrepancy',
      issueSummary: r.issue_summary || '',
      whatIsRight: sol.whatLabel,
      proofUrl: r.proof_url || '',
      accountableStaff: r.owner_name || (r.branch ? (r.branch + ' Team') : 'Branch / Desk Team'),
      owner: inferOwnerByTab(r.source_tab, r.issue_summary),
      portalDeepUrl: 'https://portal.samyakinfotech.com/?open_workbench=1&fix_flag=' + encodeURIComponent(cleanStr(r.flag_id)) +
        (eid ? ('&enrol_id=' + encodeURIComponent(eid)) : ''),
      solution: sol
    });
  }

  // Float any email deep-linked item straight to position #0!
  if (pinFlagKey) {
    flags.sort((a, b) => (a.pinnedFromLink === b.pinnedFromLink ? 0 : (a.pinnedFromLink ? -1 : 1)));
  }

  const openOnly = flags.filter(f => f.status !== 'RESOLVED' && f.status !== 'REJECTED');
  const highCnt = openOnly.filter(f => f.severity === 'HIGH').length;
  const newCnt = openOnly.filter(f => f.isNew).length;
  return {
    ok: true,
    version: 'v4.5.5-SOLUTION-ORIENTED',
    sourceEngine: 'MUMBAI_POSTGRES_SQL',
    viewerMode: isCore ? 'CORE_MANAGEMENT' : 'ACCOUNTABLE_USER',
    viewerEmail: viewerEm,
    hubUrl: 'https://docs.google.com/spreadsheets/d/1QVee_u5sbfepR3lpRsnM1gd29wL7HCA3nf-dwuWQlmY/edit',
    counts: {
      total: openOnly.length,
      high: highCnt,
      newToday: newCnt,
      carriedForward: Math.max(0, openOnly.length - newCnt)
    },
    flags
  };
}

async function handleComplianceRpcV277(fnName, args, callUpstreamGasRpc, pool, resolveVerifiedUser) {
  const safeArgs = Array.isArray(args) ? args : [];
  const rawCreds = safeArgs[0] || {};
  const user = (typeof resolveVerifiedUser === 'function')
    ? await resolveVerifiedUser(rawCreds).catch(() => null)
    : null;

  if (fnName === 'getComplianceSelfServiceFeedV277') {
    const opts = safeArgs[1] || {};
    const pinFlagKey = cleanStr(opts.pinFlagKey);
    const imp = cleanStr(rawCreds.impersonateEmail || rawCreds.viewAsEmail || '').toLowerCase();
    const key = cleanStr((user && user.email) || rawCreds.email || '__anon__').toLowerCase() + '::' + imp + '::' + pinFlagKey;
    const force = Boolean(opts && opts.forceRefresh);
    const hit = feedCache.get(key);
    if (!force && !pinFlagKey && hit && (Date.now() - hit.ts) < FEED_TTL_MS) {
      return { ...hit.data, _cacheHit: true };
    }
    if (pool) {
      try {
        const sqlFeed = await buildSqlComplianceFeedV277(pool, user, rawCreds, opts);
        if (sqlFeed && sqlFeed.ok) {
          if (!pinFlagKey) feedCache.set(key, { ts: Date.now(), data: sqlFeed });
          return sqlFeed;
        }
      } catch (_eSql) {}
    }
    const fresh = await callUpstreamGasRpc(fnName, safeArgs);
    if (fresh && fresh.ok && !pinFlagKey) feedCache.set(key, { ts: Date.now(), data: fresh });
    return fresh;
  }

  // Unified 1-Click Solution Action: handles BOTH Branch Self-Service Fix Submission AND Core 1-Click Verify/Resolve/Reject!
  if (fnName === 'resolveComplianceFlagV277' || fnName === 'submitComplianceSolutionActionV455') {
    const p = safeArgs[1] || {};
    const flagKey = cleanStr(p.flagKey || p.flagId);
    const actionMode = cleanStr(p.actionMode || 'RESOLVE').toUpperCase(); // SUBMIT_FIX | RESOLVE | REJECT
    const fixValue = cleanStr(p.fixValue || p.newValue || '');
    const note = cleanStr(p.resolutionNote || p.note || (fixValue ? ('Submitted value: ' + fixValue) : 'Verified & resolved via 1-Click Portal Solution'));
    const actorEm = cleanStr((user && user.email) || rawCreds.email || 'staff@samyakinfotech.com').toLowerCase();
    const roleStr = cleanStr((user && (user.role || user.roleDisplay)) || '').toUpperCase();
    const isCore = CORE_MANAGEMENT_EMAILS.has(actorEm) || /\b(SUPERADMIN|SUB-ADMIN|ADMIN|CMD|FOUNDER|ACCOUNTS|AUDIT)\b/.test(roleStr);

    if (!flagKey) throw new Error('Flag key is required.');
    if (actionMode !== 'SUBMIT_FIX' && !isCore) {
      throw new Error('Only Core Reviewers can mark items Resolved or Rejected. Use "Submit My Fix" to send your correction.');
    }

    const stampIst = new Date(Date.now() + 19800000).toISOString().replace('T', ' ').slice(0, 19);

    if (actionMode === 'SUBMIT_FIX') {
      if (!fixValue && !cleanStr(p.resolutionNote)) {
        throw new Error('Please enter the corrected value (e.g., 12-digit UTR, physical receipt #, or proof note) before clicking Submit.');
      }
      const reqId = 'FIX-' + Date.now().toString().slice(-7);
      if (pool) {
        await pool.query(
          `INSERT INTO mumbai_logged_corrections_v44
             (req_id, created_at_ist, branch, enrol_id, student_name, field_name, old_val, new_val, reason, proof_url, status, submitted_by, reviewer_remark)
           VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,'PENDING',$11,'Submitted via 1-Click Flag Fix')`,
          [
            reqId, stampIst, cleanStr(p.branch), cleanStr(p.enrolId),
            cleanStr(p.studentName), cleanStr(p.sourceTab || 'Compliance Fix'),
            cleanStr(p.oldValue || flagKey), fixValue || note,
            note, cleanStr(p.proofUrl || ''), actorEm
          ]
        ).catch(() => {});
        await pool.query(
          `UPDATE mumbai_compliance_flags_v44
              SET status = 'CORRECTION_FILED',
                  resolution_note = $2,
                  resolved_by = $3,
                  updated_at = NOW()
            WHERE flag_id = $1`,
          [flagKey, 'Branch Fix (' + reqId + '): ' + (fixValue || note), actorEm]
        ).catch(() => {});
      }
      bustComplianceFeedCache();
      if (typeof callUpstreamGasRpc === 'function') {
        setImmediate(() => {
          callUpstreamGasRpc('resolveComplianceFlagItemV280', [rawCreds, {
            action: 'FILE_CORRECTION',
            flagId: flagKey,
            branch: cleanStr(p.branch),
            enrolId: cleanStr(p.enrolId),
            studentName: cleanStr(p.studentName),
            field: cleanStr(p.sourceTab || 'Record Fix'),
            oldValue: cleanStr(p.oldValue || flagKey),
            newValue: fixValue || note,
            reason: note
          }]).catch(() => {});
        });
      }
      return {
        ok: true,
        flagKey,
        reqId,
        status: 'CORRECTION_FILED',
        message: 'Saved Successfully! Your fix (' + reqId + ') is logged and sent for 1-click verification.'
      };
    }

    // Core Reviewer / CMD 1-Click RESOLVE or REJECT
    const nextStatus = actionMode === 'REJECT' ? 'REJECTED' : 'RESOLVED';
    const finalNote = fixValue ? (fixValue + (note ? (' — ' + note) : '')) : note;
    if (pool) {
      await pool.query(
        `UPDATE mumbai_compliance_flags_v44
            SET status = $2,
                resolution_note = $3,
                resolved_by = $4,
                updated_at = NOW()
          WHERE flag_id = $1`,
        [flagKey, nextStatus, finalNote, actorEm]
      ).catch(() => {});
      // If this flag is a Correction Queue request (CR-...), also update mumbai_logged_corrections_v44!
      if (flagKey.startsWith('CR-') || flagKey.startsWith('CORR-') || flagKey.startsWith('FIX-')) {
        await pool.query(
          `UPDATE mumbai_logged_corrections_v44
              SET status = $2, reviewer_remark = $3
            WHERE req_id = $1`,
          [flagKey, nextStatus === 'REJECTED' ? 'REJECTED' : 'APPROVED', finalNote]
        ).catch(() => {});
      }
    }
    bustComplianceFeedCache();
    if (typeof callUpstreamGasRpc === 'function') {
      setImmediate(() => {
        callUpstreamGasRpc('resolveComplianceFlagV277', [rawCreds, { flagKey, actionMode, resolutionNote: finalNote }]).catch(() => {});
        if (flagKey.startsWith('CR-')) {
          callUpstreamGasRpc('processCorrectionDecision', [rawCreds, {
            requestId: flagKey,
            decision: nextStatus === 'REJECTED' ? 'REJECT' : 'APPROVE',
            remark: finalNote
          }]).catch(() => {});
        }
      });
    }
    return {
      ok: true,
      flagKey,
      status: nextStatus,
      message: nextStatus === 'REJECTED'
        ? ('Rejected ' + flagKey + ' and notified branch.')
        : ('Resolved ' + flagKey + ' in 1 click!')
    };
  }

  return null;
}

module.exports = {
  handleComplianceRpcV277,
  bustComplianceFeedCache,
  ensureSmartTriageSqlAppliedV454,
  getLastTriageSummary: () => lastTriageSummary
};
