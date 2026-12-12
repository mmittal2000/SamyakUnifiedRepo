'use strict';

/**
 * ============================================================================
 * SAMYAK UNIFIED MASTER v8.6.0 — ACCOUNTING CORRECTIONS, DISCREPANCY DEEP-LINK
 * AUTO-OPEN, POST-ACTION QUEUE SPLIT ("PENDING ON ME" vs "PENDING ON OTHERS &
 * HISTORY"), 1-CLICK REMIND, NO-COST EMI LOAN 18+ AUTO-FETCH & EXPENSE CLEANUP
 * ============================================================================
 */

const fs = require('fs');
const path = require('path');
const express = require('express');

function cleanStr(v) {
  return String(v == null ? '' : v).trim();
}
function cleanLow(v) {
  return cleanStr(v).toLowerCase();
}
function nowIstStr() {
  const d = new Date(Date.now() + 330 * 60 * 1000);
  return d.toISOString().slice(0, 19).replace('T', ' ') + ' IST';
}

const STATE_V860 = {
  tablesReady: false,
  actionsByItemId: new Map(),   // itemId -> ledger record
  remindersByItemId: new Map(), // itemId -> Array of reminder entries
  loanAppsById: new Map()       // loanAppId -> loan application object
};

async function ensureV860Tables(pool) {
  if (!pool || STATE_V860.tablesReady) return;
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS samyak_flag_action_ledger_v860 (
        item_id VARCHAR(120) PRIMARY KEY,
        source_queue VARCHAR(64) NOT NULL DEFAULT 'CORRECTIONS',
        enrolment_id VARCHAR(64) DEFAULT '',
        student_name VARCHAR(200) DEFAULT '',
        branch VARCHAR(180) DEFAULT '',
        last_action VARCHAR(80) NOT NULL DEFAULT 'UPDATED',
        actor_email VARCHAR(160) NOT NULL DEFAULT '',
        actor_name VARCHAR(180) NOT NULL DEFAULT '',
        actor_role VARCHAR(80) DEFAULT '',
        acted_at_ist VARCHAR(48) NOT NULL DEFAULT '',
        status_after VARCHAR(80) NOT NULL DEFAULT '',
        pending_on_role VARCHAR(80) NOT NULL DEFAULT 'NONE_CLOSED',
        pending_on_label VARCHAR(200) NOT NULL DEFAULT 'Resolved & Closed',
        pending_on_emails JSONB DEFAULT '[]'::jsonb,
        what_happened TEXT DEFAULT '',
        history_json JSONB DEFAULT '[]'::jsonb,
        updated_at TIMESTAMPTZ DEFAULT NOW()
      );
      CREATE TABLE IF NOT EXISTS samyak_flag_reminders_v860 (
        reminder_id VARCHAR(96) PRIMARY KEY,
        item_id VARCHAR(120) NOT NULL,
        source_queue VARCHAR(64) DEFAULT '',
        reminded_by_email VARCHAR(160) NOT NULL,
        reminded_by_name VARCHAR(180) NOT NULL,
        pending_on_label VARCHAR(200) DEFAULT '',
        pending_on_emails JSONB DEFAULT '[]'::jsonb,
        note TEXT DEFAULT '',
        reminded_at_ist VARCHAR(48) NOT NULL,
        created_at TIMESTAMPTZ DEFAULT NOW()
      );
      CREATE INDEX IF NOT EXISTS idx_smyk_flag_rem_item_v860 ON samyak_flag_reminders_v860 (item_id, created_at DESC);
      CREATE TABLE IF NOT EXISTS samyak_nbfc_loan_applications_v860 (
        loan_app_id VARCHAR(96) PRIMARY KEY,
        form_id VARCHAR(96) NOT NULL,
        enrolment_id VARCHAR(64) NOT NULL,
        branch VARCHAR(180) NOT NULL,
        student_name VARCHAR(200) NOT NULL,
        mobile VARCHAR(24) DEFAULT '',
        alternate_mobile VARCHAR(24) DEFAULT '',
        course VARCHAR(220) DEFAULT '',
        loan_tenure VARCHAR(48) DEFAULT '',
        total_fees_rs NUMERIC DEFAULT 0,
        paid_already_rs NUMERIC DEFAULT 0,
        loan_amount_rs NUMERIC DEFAULT 0,
        borrower_name VARCHAR(200) DEFAULT '',
        borrower_email VARCHAR(180) DEFAULT '',
        borrower_aadhaar_masked VARCHAR(32) DEFAULT '',
        borrower_pan VARCHAR(24) DEFAULT '',
        occupation_type VARCHAR(96) DEFAULT '',
        account_holder_name VARCHAR(200) DEFAULT '',
        account_number_masked VARCHAR(40) DEFAULT '',
        ifsc_code VARCHAR(24) DEFAULT '',
        remarks TEXT DEFAULT '',
        submitted_by_email VARCHAR(160) DEFAULT '',
        submitted_by_name VARCHAR(180) DEFAULT '',
        submitted_at_ist VARCHAR(48) DEFAULT '',
        payload_json JSONB DEFAULT '{}'::jsonb,
        created_at TIMESTAMPTZ DEFAULT NOW()
      );
    `);

    const actRes = await pool.query('SELECT * FROM samyak_flag_action_ledger_v860 ORDER BY updated_at DESC LIMIT 2000');
    for (const r of (actRes.rows || [])) {
      if (/^PROBE-DRY-/i.test(r.item_id) || /^PROBE-DRY-/i.test(r.enrolment_id)) continue;
      STATE_V860.actionsByItemId.set(r.item_id, {
        itemId: r.item_id,
        sourceQueue: r.source_queue,
        enrolmentId: r.enrolment_id || '',
        studentName: r.student_name || '',
        branch: r.branch || '',
        lastAction: r.last_action,
        actorEmail: r.actor_email,
        actorName: r.actor_name,
        actorRole: r.actor_role || '',
        actedAtIst: r.acted_at_ist,
        statusAfter: r.status_after,
        pendingOnRole: r.pending_on_role,
        pendingOnLabel: r.pending_on_label,
        pendingOnEmails: Array.isArray(r.pending_on_emails) ? r.pending_on_emails : [],
        whatHappened: r.what_happened || '',
        history: Array.isArray(r.history_json) ? r.history_json : []
      });
    }

    const remRes = await pool.query('SELECT * FROM samyak_flag_reminders_v860 ORDER BY created_at ASC LIMIT 3000');
    for (const r of (remRes.rows || [])) {
      if (/^PROBE-DRY-/i.test(r.item_id)) continue;
      const arr = STATE_V860.remindersByItemId.get(r.item_id) || [];
      arr.push({
        reminderId: r.reminder_id,
        itemId: r.item_id,
        sourceQueue: r.source_queue || '',
        remindedByEmail: r.reminded_by_email,
        remindedByName: r.reminded_by_name,
        pendingOnLabel: r.pending_on_label || '',
        pendingOnEmails: Array.isArray(r.pending_on_emails) ? r.pending_on_emails : [],
        note: r.note || '',
        remindedAtIst: r.reminded_at_ist
      });
      STATE_V860.remindersByItemId.set(r.item_id, arr);
    }

    STATE_V860.tablesReady = true;
  } catch (_e) {
    // Non-blocking fallback to RAM store if local dev has no PG connection
  }
}

function buildPortalDiscrepancyUrlV860(itemId, optTab, optSubTab) {
  const base = 'https://portal.samyakinfotech.com/?discrepancy=' + encodeURIComponent(cleanStr(itemId));
  const extra = [];
  if (optTab) extra.push('tab=' + encodeURIComponent(optTab));
  if (optSubTab) extra.push('sub=' + encodeURIComponent(optSubTab));
  return extra.length ? `${base}&${extra.join('&')}` : base;
}

/**
 * Determine who an item is currently pending on + human-readable "What Happened"
 */
function inferPendingOwnerAndTrailV860({ itemId, sourceQueue, status, isMoneyMutation, department, requesterEmail, requesterName, branch, reviewedBy, reviewRemarks, ledgerEntry }) {
  const stUp = cleanStr(status || (ledgerEntry && ledgerEntry.statusAfter) || 'PENDING').toUpperCase();
  const qUp = cleanStr(sourceQueue || (ledgerEntry && ledgerEntry.sourceQueue) || 'CORRECTIONS').toUpperCase();

  if (ledgerEntry && ledgerEntry.pendingOnRole && stUp === cleanStr(ledgerEntry.statusAfter).toUpperCase()) {
    return {
      pendingOnRole: ledgerEntry.pendingOnRole,
      pendingOnLabel: ledgerEntry.pendingOnLabel,
      pendingOnEmails: ledgerEntry.pendingOnEmails || [],
      isClosed: ledgerEntry.pendingOnRole === 'NONE_CLOSED',
      whatHappened: ledgerEntry.whatHappened || reviewRemarks || ''
    };
  }

  // Closed / terminal states
  if (
    /^(APPROVED|AUTO_APPROVED|APPLIED|APPROVED_APPLIED_TO_MAIN|RESOLVED|CONFIRMED_VERIFIED|VERIFIED_GENUINE|VERIFIED_CLEAN|APPROVED_SUBVENTION_SPLIT|RESOLVED_VERIFIED|DONE|COMPLETED)$/.test(stUp)
  ) {
    return {
      pendingOnRole: 'NONE_CLOSED',
      pendingOnLabel: '✅ Resolved & Closed',
      pendingOnEmails: [],
      isClosed: true,
      whatHappened: cleanStr(
        (ledgerEntry && ledgerEntry.whatHappened) ||
        (reviewedBy ? `${stUp.replace(/_/g, ' ')} by ${reviewedBy}${reviewRemarks ? ' — ' + reviewRemarks : ''}` : `Completed (${stUp.replace(/_/g, ' ')})`)
      )
    };
  }
  if (/^(REJECTED|VOIDED)$/.test(stUp)) {
    return {
      pendingOnRole: 'NONE_CLOSED',
      pendingOnLabel: '❌ Rejected & Closed',
      pendingOnEmails: requesterEmail ? [cleanLow(requesterEmail)] : [],
      isClosed: true,
      whatHappened: cleanStr(
        (ledgerEntry && ledgerEntry.whatHappened) ||
        `Rejected${reviewedBy ? ' by ' + reviewedBy : ''}${reviewRemarks ? ': ' + reviewRemarks : ''}`
      )
    };
  }
  if (/HOLD_CONFIRMED_TAMPER|SENT_BACK|SENDBACK/.test(stUp)) {
    const counselorTarget = requesterName ? `Branch Counselor (${requesterName})` : (branch ? `Branch Team (${branch})` : 'Branch Counselor');
    return {
      pendingOnRole: 'BRANCH_COUNSELOR',
      pendingOnLabel: `🏫 Pending on ${counselorTarget}`,
      pendingOnEmails: requesterEmail ? [cleanLow(requesterEmail)] : [],
      isClosed: false,
      whatHappened: cleanStr(
        (ledgerEntry && ledgerEntry.whatHappened) ||
        `Sent back for Payment SS / clarification${reviewedBy ? ' by ' + reviewedBy : ''}${reviewRemarks ? ' — ' + reviewRemarks : ''}`
      )
    };
  }
  if (stUp === 'PENDING_CMD_APPROVAL' || stUp === 'PENDING_CMD_SALARY_APPROVAL' || qUp === 'CMD_MODIFICATION_APPROVALS') {
    return {
      pendingOnRole: 'CMD',
      pendingOnLabel: '👑 Pending on CMD Final Approval',
      pendingOnEmails: ['mmittal2000@gmail.com'],
      isClosed: false,
      whatHappened: cleanStr(
        (ledgerEntry && ledgerEntry.whatHappened) ||
        (reviewedBy ? `Verified by ${reviewedBy}; awaiting CMD final sign-off` : 'Escalated for CMD final approval')
      )
    };
  }
  if (qUp === 'CORRECTIONS') {
    if (isMoneyMutation) {
      return {
        pendingOnRole: 'ACCOUNTS',
        pendingOnLabel: '🏦 Pending on Accounts Verification (Shankar / Accounts Desk)',
        pendingOnEmails: ['slsharma365@gmail.com', 'sham9549813971@gmail.com'],
        isClosed: false,
        whatHappened: cleanStr(
          (ledgerEntry && ledgerEntry.whatHappened) ||
          `Raised${requesterName ? ' by ' + requesterName : ''} — awaiting Accounts financial verification before CMD gate`
        )
      };
    }
    return {
      pendingOnRole: 'AUDIT_SUBADMIN',
      pendingOnLabel: '🔍 Pending on Audit / Sub-Admin Desk',
      pendingOnEmails: ['palakbofficial03@gmail.com', 'monikasain223@gmail.com', 'smilewithmahak@gmail.com'],
      isClosed: false,
      whatHappened: cleanStr(
        (ledgerEntry && ledgerEntry.whatHappened) ||
        `Raised${requesterName ? ' by ' + requesterName : ''} — awaiting Audit / Sub-Admin 1-click verification`
      )
    };
  }
  if (qUp === 'DEPT_ISSUES_INBOX') {
    const deptUp = cleanStr(department || 'ACCOUNTS').toUpperCase();
    if (deptUp === 'AUDIT') {
      return {
        pendingOnRole: 'AUDIT_SUBADMIN',
        pendingOnLabel: '🔍 Pending on Audit Desk',
        pendingOnEmails: ['palakbofficial03@gmail.com', 'monikasain223@gmail.com'],
        isClosed: false,
        whatHappened: (ledgerEntry && ledgerEntry.whatHappened) || 'Flagged for Audit proof/data check'
      };
    }
    if (deptUp === 'DUE_DESK') {
      return {
        pendingOnRole: 'DUE_TEAM',
        pendingOnLabel: '📞 Pending on Due Team Desk',
        pendingOnEmails: ['nishagoyal2006@gmail.com'],
        isClosed: false,
        whatHappened: (ledgerEntry && ledgerEntry.whatHappened) || 'Routed to Due Desk for installment check'
      };
    }
    if (deptUp === 'CMD') {
      return {
        pendingOnRole: 'CMD',
        pendingOnLabel: '👑 Pending on CMD Final Approval',
        pendingOnEmails: ['mmittal2000@gmail.com'],
        isClosed: false,
        whatHappened: (ledgerEntry && ledgerEntry.whatHappened) || 'Awaiting CMD exception approval'
      };
    }
    return {
      pendingOnRole: 'ACCOUNTS',
      pendingOnLabel: `🏦 Pending on ${deptUp.replace(/_/g, ' ')} Desk`,
      pendingOnEmails: ['slsharma365@gmail.com', 'sham9549813971@gmail.com'],
      isClosed: false,
      whatHappened: (ledgerEntry && ledgerEntry.whatHappened) || `Queued for ${deptUp.replace(/_/g, ' ')} review`
    };
  }

  // Default Accounts / Audit queues (PAYMENT_TAMPER_AUDIT, NBFC_BYLOAN_RECON, DUE_HQ_STAGING, FACULTY_DOCS_STAGING)
  if (qUp === 'FACULTY_DOCS_STAGING') {
    return {
      pendingOnRole: 'AUDIT_SUBADMIN',
      pendingOnLabel: '🔍 Pending on Audit Desk',
      pendingOnEmails: ['palakbofficial03@gmail.com'],
      isClosed: false,
      whatHappened: (ledgerEntry && ledgerEntry.whatHappened) || 'Awaiting faculty & batch documentation audit'
    };
  }
  return {
    pendingOnRole: 'ACCOUNTS',
    pendingOnLabel: '🏦 Pending on Accounts & Audit Desk',
    pendingOnEmails: ['slsharma365@gmail.com', 'palakbofficial03@gmail.com'],
    isClosed: false,
    whatHappened: (ledgerEntry && ledgerEntry.whatHappened) || 'Flagged discrepancy awaiting Accounts/Audit verdict'
  };
}

/**
 * Does `pendingOnRole` currently require action from `viewer`?
 * CRITICAL RULE: Once the logged-in user takes action on an item:
 *   - If it closes -> moves to OTHER tab (`ACTION_TAKEN_OR_PENDING_OTHERS`)
 *   - If it escalates/transfers to someone else (e.g. Accounts -> CMD, Audit -> Branch Counselor, Counselor -> Audit/Accounts) -> moves immediately to OTHER tab (`ACTION_TAKEN_OR_PENDING_OTHERS`)!
 */
function classifyBucketForViewerV860(viewer, ownerInfo, ledgerEntry, requesterEmail) {
  const v = viewer || {};
  const vEmail = cleanLow(v.email || v.realEmail || '');
  const role = ownerInfo.pendingOnRole;

  if (ownerInfo.isClosed || role === 'NONE_CLOSED') {
    return 'OTHER_TAB';
  }

  // If the logged-in user already acted on this item and is NOT the new target role (or explicitly handed off), move out of Pending on Me!
  const actorActedOnCurrentStatus = Boolean(
    ledgerEntry &&
    cleanLow(ledgerEntry.actorEmail) === vEmail &&
    ledgerEntry.pendingOnRole !== 'SELF_REOPENED'
  );

  let matchesMyRole = false;
  if (role === 'CMD') {
    matchesMyRole = Boolean(v.isEffectiveCmd || v.isCmd);
  } else if (role === 'ACCOUNTS') {
    matchesMyRole = Boolean(v.isAccounts || (v.isEffectiveCmd && !actorActedOnCurrentStatus));
  } else if (role === 'AUDIT_SUBADMIN') {
    matchesMyRole = Boolean(v.isAudit || v.isSubAdmin || (v.isEffectiveCmd && !actorActedOnCurrentStatus));
  } else if (role === 'DUE_TEAM') {
    matchesMyRole = Boolean(v.isDueTeam || (v.isEffectiveCmd && !actorActedOnCurrentStatus));
  } else if (role === 'BRANCH_COUNSELOR') {
    if (requesterEmail && cleanLow(requesterEmail) === vEmail) matchesMyRole = true;
    else if (!v.isAccounts && !v.isAudit && !v.isEffectiveCmd && !v.isSubAdmin) matchesMyRole = true;
  }

  // Even for CMD/Admin: if this exact logged-in user already took an action that forwarded/sent-back/closed the item (e.g. ASK_SS, ACCOUNTS_VERIFY, REJECT, APPROVE), move it to the Other tab!
  if (actorActedOnCurrentStatus) {
    const lastAct = cleanStr(ledgerEntry.lastAction).toUpperCase();
    if (lastAct !== 'REMIND' && !(role === 'CMD' && (v.isEffectiveCmd || v.isCmd) && lastAct !== 'SENDBACK_MISSING_SS' && lastAct !== 'HOLD_CONFIRMED_TAMPER')) {
      return 'OTHER_TAB';
    }
  }

  return matchesMyRole ? 'PENDING_ON_ME' : 'OTHER_TAB';
}

async function recordFlagOrCorrectionActionV860(pool, {
  itemId,
  sourceQueue,
  enrolmentId,
  studentName,
  branch,
  action,
  statusAfter,
  viewer,
  remarks,
  isMoneyMutation,
  requesterEmail,
  requesterName,
  department,
  sanityDryRun
}) {
  const id = cleanStr(itemId);
  if (!id) return null;
  await ensureV860Tables(pool);

  const atIst = nowIstStr();
  const actorEmail = cleanLow((viewer && (viewer.email || viewer.realEmail)) || 'mmittal2000@gmail.com');
  const actorName = cleanStr((viewer && viewer.displayName) || actorEmail);
  const actorRole = cleanStr((viewer && viewer.role) || 'Staff');
  const actUp = cleanStr(action || 'UPDATED').toUpperCase();
  const stAfter = cleanStr(statusAfter || 'UPDATED').toUpperCase();

  // Compute exact next pending owner based on action
  let pendingOnRole = 'NONE_CLOSED';
  let pendingOnLabel = '✅ Resolved & Closed';
  let pendingOnEmails = [];
  let whatHappened = '';

  if (actUp === 'ACCOUNTS_VERIFY' || stAfter === 'PENDING_CMD_APPROVAL') {
    pendingOnRole = 'CMD';
    pendingOnLabel = '👑 Pending on CMD Final Approval';
    pendingOnEmails = ['mmittal2000@gmail.com'];
    whatHappened = `Verified by ${actorName} (${atIst}) → Escalated to CMD for final approval${remarks ? ' · ' + remarks : ''}`;
  } else if (actUp === 'VERIFY_FORWARD_CMD' || stAfter === 'PENDING_CMD_SALARY_APPROVAL') {
    pendingOnRole = 'CMD';
    pendingOnLabel = '👑 Pending on CMD Salary Approval';
    pendingOnEmails = ['mmittal2000@gmail.com'];
    whatHappened = `Verified by ${actorName} (${atIst}) → Forwarded to CMD for salary sign-off${remarks ? ' · ' + remarks : ''}`;
  } else if (actUp === 'SENDBACK_MISSING_SS' || stAfter === 'SENT_BACK_FOR_SS' || actUp === 'HOLD_CONFIRMED_TAMPER' || stAfter === 'HOLD_CONFIRMED_TAMPER') {
    const targetLbl = requesterName ? `Branch Counselor (${requesterName})` : (branch ? `Branch Team (${branch})` : 'Branch Counselor');
    pendingOnRole = 'BRANCH_COUNSELOR';
    pendingOnLabel = `🏫 Pending on ${targetLbl}`;
    pendingOnEmails = requesterEmail ? [cleanLow(requesterEmail)] : [];
    whatHappened = `Action by ${actorName} (${atIst}): Sent back to ${targetLbl} for Payment SS / clarification${remarks ? ' · ' + remarks : ''}`;
  } else if (actUp === 'BRANCH_REUPLOAD_SS' || actUp === 'RAISE_NEW') {
    if (isMoneyMutation || cleanStr(department).toUpperCase() === 'ACCOUNTS') {
      pendingOnRole = 'ACCOUNTS';
      pendingOnLabel = '🏦 Pending on Accounts Desk (Shankar / Accounts)';
      pendingOnEmails = ['slsharma365@gmail.com', 'sham9549813971@gmail.com'];
    } else {
      pendingOnRole = 'AUDIT_SUBADMIN';
      pendingOnLabel = '🔍 Pending on Audit / Sub-Admin Desk';
      pendingOnEmails = ['palakbofficial03@gmail.com', 'monikasain223@gmail.com'];
    }
    whatHappened = `${actUp === 'BRANCH_REUPLOAD_SS' ? 'Proof re-uploaded' : 'Submitted'} by ${actorName} (${atIst}) → Routed to ${pendingOnLabel.replace(/^[^\s]+\s+Pending on\s+/, '')}${remarks ? ' · ' + remarks : ''}`;
  } else if (actUp === 'REVERT_AUTO_APPROVAL') {
    pendingOnRole = 'ACCOUNTS';
    pendingOnLabel = '🏦 Pending on Accounts Manual Review';
    pendingOnEmails = ['slsharma365@gmail.com'];
    whatHappened = `Moved to manual review by ${actorName} (${atIst})`;
  } else if (actUp === 'REJECT' || stAfter === 'REJECTED') {
    pendingOnRole = 'NONE_CLOSED';
    pendingOnLabel = '❌ Rejected & Closed';
    pendingOnEmails = requesterEmail ? [cleanLow(requesterEmail)] : [];
    whatHappened = `Rejected by ${actorName} (${atIst})${remarks ? ': ' + remarks : ''}`;
  } else {
    pendingOnRole = 'NONE_CLOSED';
    pendingOnLabel = '✅ Approved & Closed';
    pendingOnEmails = [];
    whatHappened = `Resolved (${stAfter.replace(/_/g, ' ')}) by ${actorName} (${atIst})${remarks ? ' · ' + remarks : ''}`;
  }

  const prev = STATE_V860.actionsByItemId.get(id);
  const step = {
    action: actUp,
    actorEmail,
    actorName,
    actorRole,
    atIst,
    statusAfter: stAfter,
    pendingOnLabel,
    note: cleanStr(remarks || '')
  };
  const history = prev && Array.isArray(prev.history) ? [...prev.history.slice(-14), step] : [step];

  const entry = {
    itemId: id,
    sourceQueue: cleanStr(sourceQueue || (prev && prev.sourceQueue) || 'CORRECTIONS'),
    enrolmentId: cleanStr(enrolmentId || (prev && prev.enrolmentId) || ''),
    studentName: cleanStr(studentName || (prev && prev.studentName) || ''),
    branch: cleanStr(branch || (prev && prev.branch) || ''),
    lastAction: actUp,
    actorEmail,
    actorName,
    actorRole,
    actedAtIst: atIst,
    statusAfter: stAfter,
    pendingOnRole,
    pendingOnLabel,
    pendingOnEmails,
    whatHappened,
    history
  };

  if (!sanityDryRun && !/^PROBE-DRY-/i.test(id)) {
    STATE_V860.actionsByItemId.set(id, entry);
    if (pool) {
      await pool.query(
        `INSERT INTO samyak_flag_action_ledger_v860
           (item_id, source_queue, enrolment_id, student_name, branch, last_action, actor_email, actor_name, actor_role,
            acted_at_ist, status_after, pending_on_role, pending_on_label, pending_on_emails, what_happened, history_json, updated_at)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14::jsonb,$15,$16::jsonb,NOW())
         ON CONFLICT (item_id) DO UPDATE SET
           source_queue = EXCLUDED.source_queue,
           enrolment_id = CASE WHEN EXCLUDED.enrolment_id <> '' THEN EXCLUDED.enrolment_id ELSE samyak_flag_action_ledger_v860.enrolment_id END,
           student_name = CASE WHEN EXCLUDED.student_name <> '' THEN EXCLUDED.student_name ELSE samyak_flag_action_ledger_v860.student_name END,
           branch = CASE WHEN EXCLUDED.branch <> '' THEN EXCLUDED.branch ELSE samyak_flag_action_ledger_v860.branch END,
           last_action = EXCLUDED.last_action,
           actor_email = EXCLUDED.actor_email,
           actor_name = EXCLUDED.actor_name,
           actor_role = EXCLUDED.actor_role,
           acted_at_ist = EXCLUDED.acted_at_ist,
           status_after = EXCLUDED.status_after,
           pending_on_role = EXCLUDED.pending_on_role,
           pending_on_label = EXCLUDED.pending_on_label,
           pending_on_emails = EXCLUDED.pending_on_emails,
           what_happened = EXCLUDED.what_happened,
           history_json = EXCLUDED.history_json,
           updated_at = NOW()`,
        [
          entry.itemId, entry.sourceQueue, entry.enrolmentId, entry.studentName, entry.branch,
          entry.lastAction, entry.actorEmail, entry.actorName, entry.actorRole, entry.actedAtIst,
          entry.statusAfter, entry.pendingOnRole, entry.pendingOnLabel,
          JSON.stringify(entry.pendingOnEmails), entry.whatHappened, JSON.stringify(entry.history)
        ]
      ).catch(() => {});
    }
  }
  return entry;
}

function decorateDiscrepancyOrCorrectionItemV860(rawItem, sourceQueue, viewer) {
  const itemId = cleanStr(
    rawItem.requestId || rawItem.issueId || rawItem.uid || rawItem.caseKey ||
    rawItem.id || rawItem.certUid || rawItem.Enrolment_Or_Ref || rawItem.Enrolment_ID || ''
  );
  const ledgerEntry = STATE_V860.actionsByItemId.get(itemId) || null;
  const reminders = STATE_V860.remindersByItemId.get(itemId) || [];
  const lastRem = reminders.length ? reminders[reminders.length - 1] : null;
  const status = cleanStr(rawItem.status || rawItem.liveVerdict || rawItem.Accounts_Verdict || rawItem.Accounts_Decision || (ledgerEntry && ledgerEntry.statusAfter) || 'PENDING');

  const ownerInfo = inferPendingOwnerAndTrailV860({
    itemId,
    sourceQueue,
    status,
    isMoneyMutation: Boolean(rawItem.isMoneyMutation),
    department: rawItem.department,
    requesterEmail: rawItem.requesterEmail || rawItem.raisedByEmail || '',
    requesterName: rawItem.requesterName || rawItem.raisedByName || '',
    branch: rawItem.branch || rawItem.Branch || '',
    reviewedBy: rawItem.reviewedBy || rawItem.decidedBy || '',
    reviewRemarks: rawItem.reviewRemarks || rawItem.resolutionNote || '',
    ledgerEntry
  });

  const viewerBucket = classifyBucketForViewerV860(
    viewer,
    ownerInfo,
    ledgerEntry,
    rawItem.requesterEmail || rawItem.raisedByEmail || ''
  );

  const tabForLink = sourceQueue === 'CORRECTIONS' ? 'STUDENTS' : 'ACCOUNTS';
  const subForLink = sourceQueue === 'CORRECTIONS' ? 'CORRECTIONS' : sourceQueue;

  return {
    itemId,
    sourceQueue,
    viewerBucket, // 'PENDING_ON_ME' | 'OTHER_TAB'
    isClosed: ownerInfo.isClosed,
    pendingOnRole: ownerInfo.pendingOnRole,
    pendingOnLabel: ownerInfo.pendingOnLabel,
    pendingOnEmails: ownerInfo.pendingOnEmails,
    whatHappened: ownerInfo.whatHappened,
    canRemind: !ownerInfo.isClosed,
    reminderCount: reminders.length,
    lastRemindedAtIst: lastRem ? lastRem.remindedAtIst : '',
    lastRemindedBy: lastRem ? lastRem.remindedByName : '',
    actionHistory: ledgerEntry ? ledgerEntry.history : [],
    directPortalUrl: buildPortalDiscrepancyUrlV860(itemId, tabForLink, subForLink)
  };
}

function mountV860Routes(app, { getPool, samyakV700, samyakV710, samyakV735, v760Engine, v770Engine, samyakV790, samyakV820 }) {
  const resolveViewer = async (req, bodyObj) => {
    const b = bodyObj || req.body || {};
    const rawTarget = cleanStr(b.email || req.query.email || req.headers['x-samyak-user'] || 'mmittal2000@gmail.com').toLowerCase();
    const rawAuth = cleanStr(b.realEmail || req.query.realEmail || req.headers['x-samyak-real-user'] || rawTarget).toLowerCase();
    const rawRole = cleanStr(b.viewAsRole || req.query.viewAsRole || req.headers['x-samyak-view-as-role'] || '');
    return samyakV700.classifyViewerAccessV700(rawTarget, rawRole, rawAuth);
  };

  const seedV700Bo = (() => {
    try {
      return JSON.parse(fs.readFileSync(path.join(__dirname, 'seed_v700_yoy_dm_backoffice.json'), 'utf8')).backOffice || {};
    } catch (_e) {
      return {};
    }
  })();

  // -------------------------------------------------------------------------
  // 1. UNIVERSAL DISCREPANCY / FLAG / CORRECTION DEEP-LINK RESOLVER
  //    GET /api/v86/discrepancy/resolve?id=<ID>
  // -------------------------------------------------------------------------
  app.get('/api/v86/discrepancy/resolve', async (req, res) => {
    const pool = typeof getPool === 'function' ? getPool() : null;
    await ensureV860Tables(pool);
    const viewer = await resolveViewer(req);
    const rawId = cleanStr(req.query.id || req.query.discrepancy || req.query.caseKey || req.query.flagId || req.query.corrId || req.query.uid || '');
    if (!rawId) {
      return res.status(400).json({ ok: false, error: 'Missing discrepancy/correction identifier.' });
    }
    const idLow = cleanLow(rawId);

    // Search across all live queues in deterministic priority order:
    let found = null;
    let sourceQueue = '';
    let targetTab = 'ACCOUNTS';
    let targetSubTab = 'PAYMENT_TAMPER_AUDIT';

    // A. Corrections Queue (CR-*, MOD-*)
    if (v760Engine && v760Engine.STATE_V760 && v760Engine.STATE_V760.correctionsById) {
      for (const c of v760Engine.STATE_V760.correctionsById.values()) {
        if (cleanLow(c.requestId) === idLow || (c.enrolmentId && cleanLow(c.enrolmentId) === idLow && rawId.toUpperCase().startsWith('CR-'))) {
          found = c;
          sourceQueue = 'CORRECTIONS';
          targetTab = 'STUDENTS';
          targetSubTab = 'CORRECTIONS';
          break;
        }
      }
    }

    // B. CMD Modification Approvals (MOD-*)
    if (!found && samyakV700 && samyakV700.MEM_STORE_V700 && Array.isArray(samyakV700.MEM_STORE_V700.modifications)) {
      const mHit = samyakV700.MEM_STORE_V700.modifications.find(m => cleanLow(m.id) === idLow);
      if (mHit) {
        found = {
          requestId: mHit.id,
          enrolmentId: mHit.studentId || '',
          studentName: mHit.studentName || '',
          branch: mHit.branch || '',
          fieldLabel: mHit.fieldChanged || mHit.type || 'Fee / Ledger Modification',
          oldValue: mHit.oldValue || '',
          newValue: mHit.newValue || '',
          reason: mHit.reason || '',
          requesterName: mHit.raisedByName || '',
          requesterEmail: mHit.raisedByEmail || '',
          isMoneyMutation: true,
          status: mHit.status || 'PENDING_CMD_APPROVAL'
        };
        sourceQueue = 'CMD_MODIFICATION_APPROVALS';
        targetTab = 'ACCOUNTS';
        targetSubTab = 'CMD_MODIFICATION_APPROVALS';
      }
    }

    // C. Department Approval & Discrepancy Issues (ISS-*)
    if (!found && v770Engine && v770Engine.STATE_V770 && v770Engine.STATE_V770.deptIssuesById) {
      for (const iss of v770Engine.STATE_V770.deptIssuesById.values()) {
        if (cleanLow(iss.issueId) === idLow || cleanLow(iss.formId) === idLow) {
          found = iss;
          sourceQueue = 'DEPT_ISSUES_INBOX';
          targetTab = 'ACCOUNTS';
          targetSubTab = 'DEPT_ISSUES_INBOX';
          break;
        }
      }
    }

    // D. Payment Receipt & Tamper Audit (TAMPER-* or exact caseKey / Enrolment_Or_Ref)
    if (!found) {
      const v912Eng = require('./samyak_v912_tamper_audit_identity_and_statutory_sync_engine');
      const v912DirectHit = v912Eng.resolveTamperCaseByAnyIdV912(rawId);
      if (v912DirectHit && v912DirectHit.row) {
        const r = v912DirectHit.row;
        const tUid = r.caseKey;
        const vMem = (samyakV710 && samyakV710.MEM_V710 && samyakV710.MEM_V710.auditVerdicts && (samyakV710.MEM_V710.auditVerdicts[tUid] || samyakV710.MEM_V710.auditVerdicts[r.Legacy_Case_Key])) || null;
        found = {
          uid: tUid,
          caseKey: tUid,
          legacyCaseKey: r.Legacy_Case_Key,
          legacyAliasRedirected: Boolean(v912DirectHit.legacyAliasRedirected),
          enrolmentId: cleanStr(r.Enrolment_Or_Ref || ''),
          formId: cleanStr(r.Form_ID || ''),
          studentName: cleanStr(r.Student_Or_Expense || ''),
          branch: cleanStr(r.Branch || ''),
          amountRs: Number(r.Claimed_Amount_Rs || 0),
          modeOrUtr: cleanStr(r.Mode_Or_UTR || ''),
          proofUrl: cleanStr(r.Proof_URL || ''),
          hasProofUploaded: Boolean(r.Has_Proof_Uploaded),
          identityVerified: r.Identity_Verified !== false,
          issue: cleanStr(r.Plain_English_Issue || r.System_Audit_Flag || ''),
          status: (vMem && vMem.verdict) || cleanStr(r.Accounts_Verdict || 'PENDING_REVIEW'),
          reviewedBy: (vMem && vMem.by) || cleanStr(r.Decided_By || '')
        };
        sourceQueue = 'PAYMENT_TAMPER_AUDIT';
        targetTab = 'ACCOUNTS';
        targetSubTab = 'PAYMENT_TAMPER_AUDIT';
      }
      const tamperList = found ? [] : (v912Eng.getLiveVerifiedTamperRowsV912() || seedV700Bo.paymentHisabAudit || []);
      for (let idx = 0; idx < tamperList.length; idx++) {
        const r = tamperList[idx];
        const tUid = 'TAMPER-' + cleanStr(r.Enrolment_Or_Ref || idx) + '-' + cleanStr(r.Sheet_Row || idx);
        const cKey = cleanStr(r.caseKey || `${r.Source_Tab || 'TAB'}_${r.Sheet_Row || idx}_${r.Enrolment_Or_Ref || idx}`);
        if (cleanLow(tUid) === idLow || cleanLow(cKey) === idLow || cleanLow(r.caseKey) === idLow || cleanLow(r.Enrolment_Or_Ref) === idLow) {
          const vMem = (samyakV710 && samyakV710.MEM_V710 && samyakV710.MEM_V710.auditVerdicts && (samyakV710.MEM_V710.auditVerdicts[cKey] || samyakV710.MEM_V710.auditVerdicts[tUid])) || null;
          found = {
            uid: tUid,
            caseKey: r.caseKey || cKey,
            enrolmentId: cleanStr(r.Enrolment_Or_Ref || ''),
            studentName: cleanStr(r.Student_Or_Expense || ''),
            branch: cleanStr(r.Branch || ''),
            amountRs: Number(r.Claimed_Amount_Rs || 0),
            modeOrUtr: cleanStr(r.Mode_Or_UTR || ''),
            sourceTab: cleanStr(r.Source_Tab || ''),
            sheetRow: cleanStr(r.Sheet_Row || ''),
            severity: cleanStr(r.severity || 'DISCREPANCY'),
            whatFlagged: cleanStr(r.plainIssue || r.Audit_Finding || `Flagged ₹${Number(r.Claimed_Amount_Rs || 0).toLocaleString('en-IN')} on ${r.Source_Tab || 'Sheet'} #${r.Sheet_Row || ''}`),
            whyFlagged: 'Automated Receipt, Duplicate UTR & Cash Hisab Cross-Audit flagged this entry for verification.',
            howToResolve: 'Verify payment screenshot / bank UTR or adjust claimed fee inline and record your audit verdict.',
            status: (vMem && vMem.verdict) || cleanStr(r.liveVerdict || r.Accounts_Verdict || 'PENDING_REVIEW'),
            reviewedBy: (vMem && vMem.by) || ''
          };
          sourceQueue = 'PAYMENT_TAMPER_AUDIT';
          targetTab = 'ACCOUNTS';
          targetSubTab = 'PAYMENT_TAMPER_AUDIT';
          break;
        }
      }
    }

    // E. NBFC ByLoan Reconciliation (LOAN-*)
    if (!found) {
      const loanList = seedV700Bo.loanCases || [];
      for (let idx = 0; idx < loanList.length; idx++) {
        const r = loanList[idx];
        const lUid = 'LOAN-' + cleanStr(r.Enrolment_ID || idx);
        const cKey = cleanStr(r.caseKey || lUid);
        if (cleanLow(lUid) === idLow || cleanLow(cKey) === idLow || (rawId.toUpperCase().startsWith('LOAN-') && cleanLow(r.Enrolment_ID) === idLow.replace(/^loan-/, ''))) {
          found = {
            uid: lUid,
            caseKey: cKey,
            enrolmentId: cleanStr(r.Enrolment_ID || ''),
            studentName: cleanStr(r.Student_Name || ''),
            branch: cleanStr(r.Branch || ''),
            course: cleanStr(r.Course || ''),
            nbfcPartner: cleanStr(r.NBFC_Partner || 'NBFC'),
            amountRs: Number(r.Disbursed_ByLoan_Rs || 0),
            grossBookedFeeRs: Number(r.Gross_Booked_Fee_Rs || 0),
            approvedSubventionRs: Number(r.Approved_Bank_Charges_Rs || 0),
            genuineStudentDueRs: Number(r.Genuine_Student_Due_Rs || 0),
            whatFlagged: `Booked ₹${Number(r.Gross_Booked_Fee_Rs || 0).toLocaleString('en-IN')} vs Disbursed ₹${Number(r.Disbursed_ByLoan_Rs || 0).toLocaleString('en-IN')} (Subvention ₹${Number(r.Approved_Bank_Charges_Rs || 0).toLocaleString('en-IN')})`,
            whyFlagged: 'NBFC subvention deduction must be split from student due so counselor does not chase settled loan balance.',
            howToResolve: 'Confirm NBFC disbursal UTR & click Approve Split.',
            status: cleanStr(r.liveVerdict || r.Accounts_Decision || 'PENDING_CHECK')
          };
          sourceQueue = 'NBFC_BYLOAN_RECON';
          targetTab = 'ACCOUNTS';
          targetSubTab = 'NBFC_BYLOAN_RECON';
          break;
        }
      }
    }

    // F. Fallback match by Enrolment ID across Corrections / Dept Issues / Student Directory
    if (!found && v760Engine && v760Engine.STATE_V760) {
      for (const c of v760Engine.STATE_V760.correctionsById.values()) {
        if (c.enrolmentId && cleanLow(c.enrolmentId) === idLow) {
          found = c;
          sourceQueue = 'CORRECTIONS';
          targetTab = 'STUDENTS';
          targetSubTab = 'CORRECTIONS';
          break;
        }
      }
    }
    if (!found && v770Engine && v770Engine.STATE_V770) {
      for (const iss of v770Engine.STATE_V770.deptIssuesById.values()) {
        if (iss.enrolmentId && cleanLow(iss.enrolmentId) === idLow) {
          found = iss;
          sourceQueue = 'DEPT_ISSUES_INBOX';
          targetTab = 'ACCOUNTS';
          targetSubTab = 'DEPT_ISSUES_INBOX';
          break;
        }
      }
    }
    if (!found && /^FLG-/i.test(rawId)) {
      // GAS Portal_Action_Items Flag ID (e.g. FLG-DEC3-21078-FEE) -> extract embedded enrolment pattern if present
      const mEid = rawId.match(/(\d{4}-\d{4,6})/) || rawId.match(/-(\d{5})-/);
      const eidGuess = mEid ? (mEid[1].includes('-') ? mEid[1] : `2612-${mEid[1]}`) : '';
      found = {
        uid: rawId,
        requestId: rawId,
        enrolmentId: eidGuess,
        studentName: `Flag Review (${rawId})`,
        branch: (viewer.allowedBranches && viewer.allowedBranches[0]) || 'HQ Audit & Accounts',
        whatFlagged: `Sheet Discrepancy Flag ${rawId}${eidGuess ? ' for Enrolment ' + eidGuess : ''}`,
        whyFlagged: 'Opened directly from Google Sheet / Action Digest Discrepancy Link.',
        howToResolve: 'Inspect proof & student ledger below, apply inline correction or raise/approve update.',
        status: 'PENDING_REVIEW'
      };
      sourceQueue = (viewer.isAccounts || viewer.isAudit || viewer.isEffectiveCmd || viewer.isSubAdmin) ? 'PAYMENT_TAMPER_AUDIT' : 'CORRECTIONS';
      targetTab = sourceQueue === 'CORRECTIONS' ? 'STUDENTS' : 'ACCOUNTS';
      targetSubTab = sourceQueue;
    }

    if (!found) {
      return res.status(404).json({
        ok: false,
        error: `No discrepancy or correction entry matched ID "${rawId}".`,
        fallbackNav: { tab: 'STUDENTS', subTab: 'CORRECTIONS', q: rawId }
      });
    }

    // Role / branch access check for non-global staff
    const recBranch = cleanStr(found.branch || found.Branch || '');
    if (!viewer.canViewAllBranches && recBranch && recBranch !== 'HQ' && viewer.allowedBranches && viewer.allowedBranches.length > 0) {
      const canSee = samyakV700.canViewerAccessStudentWithXferV835
        ? samyakV700.canViewerAccessStudentWithXferV835(viewer, recBranch)
        : samyakV700.branchMatchesAllowedV733(recBranch, viewer.allowedBranches);
      if (!canSee) {
        return res.status(403).json({ ok: false, error: 'This discrepancy belongs to another center outside your authorized branch scope.' });
      }
    }

    // If counselor/partner cannot access ACCOUNTS tab, route cleanly to STUDENTS -> CORRECTIONS!
    if (targetTab === 'ACCOUNTS' && !(viewer.isEffectiveCmd || viewer.isSubAdmin || viewer.isAccounts || viewer.isAudit || viewer.isDueTeam)) {
      targetTab = 'STUDENTS';
      targetSubTab = 'CORRECTIONS';
    }

    const meta = decorateDiscrepancyOrCorrectionItemV860(found, sourceQueue, viewer);
    const canLightbox = v760Engine && typeof v760Engine.canViewProofLightboxV760 === 'function' ? v760Engine.canViewProofLightboxV760(viewer) : false;
    const safeEntry = Object.assign({}, found, {
      proofUrl: canLightbox ? (found.proofUrl || '') : ''
    });

    return res.json({
      ok: true,
      version: '8.6.0',
      requestedId: rawId,
      resolvedId: meta.itemId,
      targetTab,
      targetSubTab,
      queueBucket: meta.viewerBucket,
      meta,
      entry: safeEntry
    });
  });

  // -------------------------------------------------------------------------
  // 2. VIEWER-AWARE QUEUE SPLIT & ACTION HISTORY STATE
  //    GET /api/v86/flags-corrections/queue-state
  // -------------------------------------------------------------------------
  app.get('/api/v86/flags-corrections/queue-state', async (req, res) => {
    const pool = typeof getPool === 'function' ? getPool() : null;
    await ensureV860Tables(pool);
    const viewer = await resolveViewer(req);

    const byItemId = {};
    const movedItems = [];
    let pendingOnMeCount = 0;

    const ingest = (raw, sq) => {
      const recBr = cleanStr(raw.branch || raw.Branch || '');
      if (!viewer.canViewAllBranches && recBr && recBr !== 'HQ' && viewer.allowedBranches && viewer.allowedBranches.length > 0) {
        const okBr = samyakV700.canViewerAccessStudentWithXferV835
          ? samyakV700.canViewerAccessStudentWithXferV835(viewer, recBr)
          : samyakV700.branchMatchesAllowedV733(recBr, viewer.allowedBranches);
        if (!okBr) return;
      }
      const dec = decorateDiscrepancyOrCorrectionItemV860(raw, sq, viewer);
      if (!dec.itemId) return;
      byItemId[dec.itemId] = dec;
      if (dec.viewerBucket === 'PENDING_ON_ME') {
        pendingOnMeCount += 1;
      } else {
        movedItems.push(Object.assign({}, dec, {
          enrolmentId: cleanStr(raw.enrolmentId || raw.Enrolment_Or_Ref || raw.Enrolment_ID || raw.studentId || ''),
          studentName: cleanStr(raw.studentName || raw.Student_Or_Expense || raw.Student_Name || raw.title || dec.itemId),
          branch: recBr || 'HQ',
          titleOrField: cleanStr(raw.fieldLabel || raw.title || raw.plainIssue || raw.NBFC_Partner || sq),
          status: cleanStr(raw.status || raw.liveVerdict || raw.Accounts_Verdict || raw.Accounts_Decision || 'UPDATED')
        }));
      }
    };

    if (v760Engine && v760Engine.STATE_V760) {
      for (const c of v760Engine.STATE_V760.correctionsById.values()) ingest(c, 'CORRECTIONS');
    }
    if (v770Engine && v770Engine.STATE_V770 && (viewer.isEffectiveCmd || viewer.isSubAdmin || viewer.isAccounts || viewer.isAudit || viewer.isDueTeam)) {
      for (const iss of v770Engine.STATE_V770.deptIssuesById.values()) ingest(iss, 'DEPT_ISSUES_INBOX');
    }
    if (viewer.isEffectiveCmd || viewer.isSubAdmin || viewer.isAccounts || viewer.isAudit) {
      (seedV700Bo.paymentHisabAudit || []).forEach((r, idx) => {
        const cKey = cleanStr(r.caseKey || `${r.Source_Tab || 'TAB'}_${r.Sheet_Row || idx}_${r.Enrolment_Or_Ref || idx}`);
        const vMem = (samyakV710 && samyakV710.MEM_V710 && samyakV710.MEM_V710.auditVerdicts && samyakV710.MEM_V710.auditVerdicts[cKey]) || null;
        ingest(Object.assign({}, r, { caseKey: cKey, liveVerdict: (vMem && vMem.verdict) || r.Accounts_Verdict || 'PENDING_REVIEW', decidedBy: (vMem && vMem.by) || '' }), 'PAYMENT_TAMPER_AUDIT');
      });
      (seedV700Bo.loanCases || []).slice(0, 60).forEach((r, idx) => {
        const cKey = cleanStr(r.caseKey || `LOAN-${r.Enrolment_ID || idx}`);
        const vMem = (samyakV710 && samyakV710.MEM_V710 && samyakV710.MEM_V710.auditVerdicts && samyakV710.MEM_V710.auditVerdicts[cKey]) || null;
        ingest(Object.assign({}, r, { caseKey: cKey, liveVerdict: (vMem && vMem.verdict) || r.Accounts_Decision || 'PENDING_CHECK', decidedBy: (vMem && vMem.by) || '' }), 'NBFC_BYLOAN_RECON');
      });
      if (samyakV700 && samyakV700.MEM_STORE_V700) {
        (samyakV700.MEM_STORE_V700.modifications || []).forEach(m => ingest(m, 'CMD_MODIFICATION_APPROVALS'));
      }
    }

    // Also include any ledger items explicitly acted on in this session
    for (const [id, led] of STATE_V860.actionsByItemId.entries()) {
      if (!byItemId[id]) {
        const dec = decorateDiscrepancyOrCorrectionItemV860({
          id,
          enrolmentId: led.enrolmentId,
          studentName: led.studentName,
          branch: led.branch,
          status: led.statusAfter
        }, led.sourceQueue, viewer);
        byItemId[id] = dec;
        if (dec.viewerBucket !== 'PENDING_ON_ME') {
          movedItems.unshift(Object.assign({}, dec, {
            enrolmentId: led.enrolmentId,
            studentName: led.studentName || id,
            branch: led.branch || 'HQ',
            titleOrField: led.whatHappened,
            status: led.statusAfter
          }));
        }
      }
    }

    return res.json({
      ok: true,
      version: '8.6.0',
      viewerEmail: viewer.email,
      viewerRole: viewer.role,
      counts: {
        pendingOnMe: pendingOnMeCount,
        otherTabTotal: movedItems.length,
        pendingOnSomeoneElse: movedItems.filter(x => !x.isClosed).length,
        completedClosed: movedItems.filter(x => x.isClosed).length
      },
      byItemId,
      otherTabItems: movedItems.slice(0, 220)
    });
  });

  // -------------------------------------------------------------------------
  // 3. RECORD ACTION & MOVE ITEM OUT OF "PENDING ON ME" IMMEDIATELY
  //    POST /api/v86/flags-corrections/record-action
  // -------------------------------------------------------------------------
  app.post('/api/v86/flags-corrections/record-action', express.json(), async (req, res) => {
    const body = req.body || {};
    const pool = typeof getPool === 'function' ? getPool() : null;
    const viewer = await resolveViewer(req, body);
    const itemId = cleanStr(body.itemId || body.requestId || body.issueId || body.caseKey || body.uid);
    if (!itemId) return res.status(400).json({ ok: false, error: 'Missing itemId' });

    const entry = await recordFlagOrCorrectionActionV860(pool, {
      itemId,
      sourceQueue: body.sourceQueue || 'CORRECTIONS',
      enrolmentId: body.enrolmentId || '',
      studentName: body.studentName || '',
      branch: body.branch || '',
      action: body.action || 'UPDATED',
      statusAfter: body.statusAfter || body.action || 'UPDATED',
      viewer,
      remarks: body.remarks || '',
      isMoneyMutation: Boolean(body.isMoneyMutation),
      requesterEmail: body.requesterEmail || '',
      requesterName: body.requesterName || '',
      department: body.department || '',
      sanityDryRun: Boolean(body.sanityDryRun)
    });

    const meta = decorateDiscrepancyOrCorrectionItemV860(
      { id: itemId, status: entry.statusAfter, requesterEmail: body.requesterEmail || '' },
      entry.sourceQueue,
      viewer
    );

    return res.json({
      ok: true,
      movedToOtherTab: meta.viewerBucket === 'OTHER_TAB',
      entry,
      meta
    });
  });

  // -------------------------------------------------------------------------
  // 4. 1-CLICK REMIND WHEN PENDING ON SOMEONE ELSE
  //    POST /api/v86/discrepancy/remind
  // -------------------------------------------------------------------------
  app.post('/api/v86/discrepancy/remind', express.json(), async (req, res) => {
    const body = req.body || {};
    const pool = typeof getPool === 'function' ? getPool() : null;
    await ensureV860Tables(pool);
    const viewer = await resolveViewer(req, body);
    const itemId = cleanStr(body.itemId || body.id);
    if (!itemId) return res.status(400).json({ ok: false, error: 'Missing itemId to remind.' });

    const sourceQueue = cleanStr(body.sourceQueue || 'CORRECTIONS');
    const pendingOnLabel = cleanStr(body.pendingOnLabel || 'Pending Reviewer');
    const pendingOnEmails = Array.isArray(body.pendingOnEmails) ? body.pendingOnEmails.map(cleanLow).filter(Boolean) : [];
    const note = cleanStr(body.note || `Gentle reminder from ${viewer.displayName || viewer.email} to complete pending review on ${itemId}.`);
    const remindedAtIst = nowIstStr();
    const reminderId = `REM-${Date.now().toString().slice(-6)}-${Math.floor(1000 + Math.random() * 8999)}`;

    const remObj = {
      reminderId,
      itemId,
      sourceQueue,
      remindedByEmail: viewer.email,
      remindedByName: viewer.displayName || viewer.email,
      pendingOnLabel,
      pendingOnEmails,
      note,
      remindedAtIst,
      directPortalUrl: buildPortalDiscrepancyUrlV860(itemId)
    };

    const existingList = STATE_V860.remindersByItemId.get(itemId) || [];
    const totalCount = existingList.length + 1;

    if (!body.sanityDryRun && !/^PROBE-DRY-/i.test(itemId)) {
      existingList.push(remObj);
      STATE_V860.remindersByItemId.set(itemId, existingList);
      if (pool) {
        await pool.query(
          `INSERT INTO samyak_flag_reminders_v860
             (reminder_id, item_id, source_queue, reminded_by_email, reminded_by_name, pending_on_label, pending_on_emails, note, reminded_at_ist)
           VALUES ($1,$2,$3,$4,$5,$6,$7::jsonb,$8,$9)
           ON CONFLICT (reminder_id) DO NOTHING`,
          [
            reminderId, itemId, sourceQueue, remObj.remindedByEmail, remObj.remindedByName,
            pendingOnLabel, JSON.stringify(pendingOnEmails), note, remindedAtIst
          ]
        ).catch(() => {});
      }
    }

    return res.json({
      ok: true,
      sanityDryRun: Boolean(body.sanityDryRun),
      reminder: remObj,
      reminderCount: totalCount,
      message: `Reminder #${totalCount} sent to ${pendingOnLabel.replace(/^[^\s]+\s+Pending on\s+/i, '')} with direct portal link!`
    });
  });

  // -------------------------------------------------------------------------
  // 5. NO-COST EMI LOAN AUTO-FETCH & COURSE TENURE RESOLVER
  //    GET /api/v86/emi-loan/prefill?q=<EnrolmentID_or_Mobile>
  // -------------------------------------------------------------------------
  app.get('/api/v86/emi-loan/prefill', async (req, res) => {
    const viewer = await resolveViewer(req);
    let q = cleanStr(req.query.q || req.query.enrolmentId || '').replace(/^(?:ID\s*[:\-]?\s*|[:\-\s·]+)/i, '').replace(/[\s·]+$/, '').trim();
    if (global.__SAMYAK_V860_SPLIT_ID_REMAP && global.__SAMYAK_V860_SPLIT_ID_REMAP[q.toUpperCase()]) {
      q = global.__SAMYAK_V860_SPLIT_ID_REMAP[q.toUpperCase()];
    }
    if (!q) return res.status(400).json({ ok: false, error: 'Enter Enrolment ID or 10-digit Mobile Number to auto-fetch.' });

    const allActive = (samyakV700 && typeof samyakV700.buildFallbackSeedStudentsV700 === 'function')
      ? samyakV700.buildFallbackSeedStudentsV700(false)
      : [];
    const qLow = cleanLow(q);
    const qDigits = q.replace(/\D/g, '');

    let stu = (samyakV735 && typeof samyakV735.getReconciledStudentById === 'function')
      ? samyakV735.getReconciledStudentById(q)
      : null;

    if (!stu && allActive.length) {
      stu = allActive.find(s => {
        if (!viewer.canViewAllBranches && viewer.allowedBranches && viewer.allowedBranches.length > 0) {
          const okB = samyakV700.canViewerAccessStudentWithXferV835
            ? samyakV700.canViewerAccessStudentWithXferV835(viewer, s.branch)
            : samyakV700.branchMatchesAllowedV733(s.branch, viewer.allowedBranches);
          if (!okB) return false;
        }
        if (cleanLow(s.enrolmentId) === qLow) return true;
        if (qDigits.length === 10 && (s.mobileFull === qDigits || s.secondaryMobileFull === qDigits)) return true;
        return false;
      }) || null;
    }

    if (!stu) {
      return res.status(404).json({ ok: false, error: `No student found for "${q}".` });
    }

    const canAccess = samyakV700.canViewerAccessStudentWithXferV835
      ? samyakV700.canViewerAccessStudentWithXferV835(viewer, stu.branch)
      : (viewer.canViewAllBranches || samyakV700.branchMatchesAllowedV733(stu.branch, viewer.allowedBranches || []));
    if (!canAccess) {
      return res.status(403).json({ ok: false, error: 'Student belongs to another branch outside your authorized scope.' });
    }

    const totalFeesRs = Math.max(0, Math.round(Number(stu.totalFeeRs || 0)));
    const paidAlreadyRs = Math.max(0, Math.round(Number(stu.paidFeeRs || 0)));
    const defaultLoanAmountRs = Math.max(0, totalFeesRs - paidAlreadyRs);

    // Course / Fee Slab allowed No-Cost EMI Tenures (3, 6, 9, 12 Months)
    let recommendedTenure = '6 Months';
    let allowedTenures = ['3 Months', '6 Months', '9 Months', '12 Months'];
    if (totalFeesRs >= 65000) {
      recommendedTenure = '12 Months';
    } else if (totalFeesRs >= 35000) {
      recommendedTenure = '9 Months';
    } else if (totalFeesRs >= 18000) {
      recommendedTenure = '6 Months';
    } else {
      recommendedTenure = '3 Months';
    }

    const phObj = (samyakV735 && typeof samyakV735.resolveRealPhoneForStudentV735 === 'function')
      ? samyakV735.resolveRealPhoneForStudentV735(stu.enrolmentId, stu.mobileFull || '')
      : { phone: stu.mobileFull || '', masked: stu.mobileMasked || '' };

    return res.json({
      ok: true,
      enrolmentId: stu.enrolmentId,
      branch: stu.branch,
      studentName: stu.studentName,
      mobile: cleanStr(phObj.phone || stu.mobileFull || ''),
      mobileMasked: cleanStr(phObj.masked || stu.mobileMasked || ''),
      alternateMobile: cleanStr(stu.secondaryMobileFull || stu.alternateMobile || ''),
      course: stu.course,
      totalFeesRs,
      paidAlreadyRs,
      defaultLoanAmountRs,
      allowedTenures,
      recommendedTenure
    });
  });
}

module.exports = {
  STATE_V860,
  ensureV860Tables,
  buildPortalDiscrepancyUrlV860,
  recordFlagOrCorrectionActionV860,
  decorateDiscrepancyOrCorrectionItemV860,
  mountV860Routes
};
