
/* ============================================================================
 * SAMYAK UNIFIED MASTER v8.2.0 — 6-TAB CENTRALIZED HR MASTER & PAYROLL UI
 * Interconnected Single Source of Truth:
 *  1. MASTER_DATA (Main Database + Onboarded Staff + Mismatch Radar, 0 truncation)
 *  2. ATTENDANCE (Complete Dec-26 & Nov-26 In-Time/Out-Time, Shift Hours & Reports)
 *  3. PAYROLL (Exact Salary-2026 + Master-linked Payroll Math & Mismatch Badges)
 *  4. ONBOARDING_QUEUE (Live PostgreSQL /?form=onboarding + 3-Way Deduplication)
 *  5. CHANGE_REQUESTS (Employee Update Form: Joining, Salary +/-, Shift, Hours)
 *  6. APPROVED_LEDGER (Immutable Approved Data Audit Trail + CSV Export)
 * ============================================================================ */
(function () {
  const HR820 = {
    data: null,
    masterFilter: 'ACTIVE_MAIN', // ACTIVE_MAIN | ONBOARDED | MISMATCHES | MULTI_BRANCH | NCR_POOL | ALL_RECORDS
    masterBranch: 'ALL',
    masterQ: '',
    attMonth: 'Dec-26',
    attPool: 'SAMYAK_MAIN', // v12.1.67: Brand-Owned (Samyak Main Pool) by default; NCR Partner Pool under its own filter
    attQ: '',
    payMonth: 'Nov-26',
    payFilter: 'SAMYAK_MAIN', // v12.1.67 default · ALL | SAMYAK_MAIN | NCR_PARTNER | ON_ROLL_R | MISMATCHES
    payQ: '',
    onbFilter: 'PENDING', // PENDING default so approved rows leave Pending queue immediately (WISH-528571)
    onbQ: '',
    chgType: 'SHIFT_TIMING_CHANGE',
    chgSelectedMasterKey: '',
    aprFilter: 'ALL',
    aprQ: ''
  };

  function esc(v) {
    return String(v == null ? '' : v)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function fmtInr(n) {
    if (n == null || n === '' || isNaN(Number(n))) return '—';
    return '₹' + Math.round(Number(n)).toLocaleString('en-IN');
  }

  function getViewerContext820() {
    const ST = window.STATE || {};
    const email = ((ST.bootstrap && ST.bootstrap.viewer && ST.bootstrap.viewer.email) || ST.realEmail || ST.email || (window.localStorage.getItem('smyk733_real_auth_email') || window.localStorage.getItem('smyk_user_email') || window.localStorage.getItem('samyak_user_email') || window.localStorage.getItem('smyk700_user_email')) || window.localStorage.getItem('smyk_user_email') || '').trim().toLowerCase();
    const viewAsRole = ST.viewAsRole || '';
    return { ST, email, viewAsRole };
  }

  async function apiGet820(url) {
    const ctx = getViewerContext820();
    let full = url;
    if (ctx.email && !full.includes('email=')) full += (full.includes('?') ? '&' : '?') + 'email=' + encodeURIComponent(ctx.email);
    if (ctx.viewAsRole && !full.includes('viewAsRole=')) full += (full.includes('?') ? '&' : '?') + 'viewAsRole=' + encodeURIComponent(ctx.viewAsRole);
    const r = await fetch(full, { headers: ctx.email ? { 'x-samyak-user': ctx.email } : {} });
    return r.json();
  }

  async function apiPost820(url, payload) {
    const ctx = getViewerContext820();
    const body = Object.assign({ email: ctx.email, viewAsRole: ctx.viewAsRole }, payload || {});
    const r = await fetch(url, {
      method: 'POST',
      headers: Object.assign({ 'Content-Type': 'application/json' }, ctx.email ? { 'x-samyak-user': ctx.email } : {}),
      body: JSON.stringify(body)
    });
    return r.json();
  }

  function toast820(msg, isErr) {
    if (typeof window.showToast === 'function') return window.showToast(msg, isErr ? 'error' : 'success');
    let host = document.getElementById('smyk700ToastHost');
    if (!host) {
      host = document.createElement('div');
      host.id = 'smyk700ToastHost';
      host.style.cssText = 'position:fixed;bottom:18px;right:132px;max-width:calc(100vw - 148px);z-index:99999;display:flex;flex-direction:column;gap:8px;';
      document.body.appendChild(host);
    }
    const el = document.createElement('div');
    el.style.cssText = 'padding:10px 16px;border-radius:11px;font-size:12.5px;font-weight:800;color:#fff;box-shadow:0 10px 25px rgba(15,23,42,0.25);background:' + (isErr ? '#dc2626' : '#059669') + ';';
    el.textContent = msg;
    host.appendChild(el);
    setTimeout(() => { if (el.parentNode) el.remove(); }, 4000);
  }

  function downloadCsv820(filename, headers, rows) {
    const csvCell = (v) => '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"';
    const lines = [headers.map(csvCell).join(',')];
    for (const r of rows) lines.push(r.map(csvCell).join(','));
    const blob = new Blob(['\uFEFF' + lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 400);
  }

  function normalizeSubTab820(rawSub, perms) {
    const map = {
      MASTER_DATA: 'MASTER_DATA',
      ATTENDANCE: 'ATTENDANCE',
      ATTENDANCE_PULSE: 'ATTENDANCE',
      PAYROLL: 'PAYROLL',
      ONBOARDING: 'ONBOARDING_QUEUE',
      ONBOARDING_QUEUE: 'ONBOARDING_QUEUE',
      ROSTER_AUDIT_46: 'MASTER_DATA',
      LEAVE_SHIFT_DESK: 'CHANGE_REQUESTS',
      CHANGE_REQUESTS: 'CHANGE_REQUESTS',
      APPROVED_LEDGER: 'APPROVED_LEDGER',
      COMPLIANCES: 'PAYROLL'
    };
    if (rawSub && map[rawSub]) return map[rawSub];
    return (perms && perms.canSeeAllHr) ? 'MASTER_DATA' : 'ATTENDANCE';
  }

  window.switchHrTabV820 = function (tabId, optFilter) {
    const ST = window.STATE || {};
    ST.subTab = ST.subTab || {};
    ST.subTab.HR = tabId;
    if (tabId === 'MASTER_DATA' && optFilter) HR820.masterFilter = optFilter;
    const stage = document.getElementById('smyk700AppleOsStage') || document.getElementById('smyk700Stage') || document.querySelector('.smyk700-stage');
    if (stage && HR820.data) paintHrWorkspaceV820(stage, HR820.data);
    else if (typeof window.renderActiveStage === 'function') window.renderActiveStage();
  };

  window.setHrFilterV820 = function (key, val) {
    HR820[key] = val;
    const stage = document.getElementById('smyk700AppleOsStage') || document.getElementById('smyk700Stage') || document.querySelector('.smyk700-stage');
    if (stage && HR820.data) paintHrWorkspaceV820(stage, HR820.data);
    else if (typeof window.renderActiveStage === 'function') window.renderActiveStage();
  };

  window.openQuickEmployeeUpdateV820 = function (masterKey, defaultType) {
    HR820.chgSelectedMasterKey = masterKey || '';
    HR820.chgType = defaultType || 'SHIFT_TIMING_CHANGE';
    window.switchHrTabV820('CHANGE_REQUESTS');
  };

  window.exportHrCsvV820 = function (kind) {
    const d = HR820.data;
    if (!d) return;
    const showSal = Boolean(d.permissions && d.permissions.canSeeSalaryFigures);
    if (kind === 'MASTER') {
      const rows = getFilteredMasterRows820(d);
      downloadCsv820(
        'Samyak_HR_Centralized_Master_Data.csv',
        ['Emp Code', 'Employee Name', 'Email', 'Masked Mobile', 'Role', 'On Rolls', 'Payroll Pool', 'Home Branch', 'Assigned Branches', 'In-Time', 'Out-Time', 'Shift Timing', 'Daily Hours', 'Main Data Hrs', 'Salary Sheet Hrs', 'Monthly Base Salary (INR)', 'Onboarded', 'Portal SSO Active', 'Joining Date', 'Sync / Mismatch Notes'],
        rows.map(e => [
          e.displayEmpCode, e.fullName, e.email, e.mobileMasked, e.role, e.onRolls, e.payrollPool, e.homeBranch,
          (e.assignedBranches || []).join(' | '), e.inTime, e.outTime, e.workTiming, e.dailyHours,
          e.mainDataHours ?? '', e.salarySheetHours ?? '', showSal ? (e.monthlyBaseSalaryRs ?? '') : 'CONFIDENTIAL',
          e.onboarded ? 'YES' : 'NO', e.portalSsoActive ? 'YES' : 'NO', e.joiningDate,
          (e.mismatches || []).map(m => m.code + ': ' + m.detail).join(' ; ') || 'MATCHED_OK'
        ])
      );
    } else if (kind === 'ATTENDANCE') {
      const rows = getFilteredAttendanceRows820(d);
      downloadCsv820(
        `Samyak_HR_Attendance_${HR820.attMonth}.csv`,
        ['Month', 'Emp Code', 'Employee Name', 'Role', 'Branch', 'Pool', 'In-Time', 'Out-Time', 'Work Timing', 'Daily Hours', 'Present Days', 'Earned Paid Offs', 'Absent Days', 'Lates', '5-Late Penalty Days', 'Payable Days'],
        rows.map(r => [
          r.monthTag, r.empCode || r.rawCode || 'ASSIGN_SMYK', r.fullName, r.role, r.branch, r.payrollPool,
          r.inTime, r.outTime, r.workTiming, r.dailyHours, r.presentDays, r.paidOffs, r.absentDays, r.latesCount, r.latePenaltyDays, r.payableDays
        ])
      );
    } else if (kind === 'PAYROLL') {
      const rows = getFilteredPayrollRows820(d);
      downloadCsv820(
        `Samyak_HR_Payroll_${HR820.payMonth}.csv`,
        ['Month', 'Emp Code', 'Employee Name', 'Role', 'On Rolls', 'Branch', 'Payroll Pool', 'Work Timing', 'Daily Hours', 'Present', 'Paid Offs', 'Lates', 'Late Penalty', 'Payable Days', 'Base Salary (INR)', 'PF/ESIC Ded (INR)', 'Net Payable (INR)', 'Status / Mismatches'],
        rows.map(r => [
          HR820.payMonth, r.displayEmpCode || r.empCode, r.name, r.role, r.onRolls, r.branch, r.payrollPool,
          r.workTiming, r.dailyHours, r.presentDays, r.paidOffs, r.latesCount, r.latePenaltyDays, r.payableDays,
          showSal ? (r.baseSalaryRs ?? '') : 'CONFIDENTIAL', showSal ? (r.pfEsiDedRs ?? 0) : 'CONFIDENTIAL',
          showSal ? (r.netPayableRs ?? '') : 'CONFIDENTIAL',
          ((r.mismatchCodes || []).join(', ') || r.payStatus || 'OK')
        ])
      );
    } else if (kind === 'APPROVED') {
      const rows = getFilteredApprovedRows820(d);
      downloadCsv820(
        'Samyak_HR_Approved_Changes_Audit.csv',
        ['Approval ID', 'Category', 'Emp Code', 'Employee Name', 'Branch', 'Previous Value', 'Approved New Value', 'Effective Date', 'Verified By', 'Approved By', 'Approved At (IST)', 'Notes'],
        rows.map(a => [
          a.approvalId, a.category, a.empCode, a.fullName, a.branch, a.oldValue, a.newValue, a.effectiveDate, a.verifiedBy, a.approvedBy, a.approvedAtIst, a.notes
        ])
      );
    }
  };

  function getFilteredMasterRows820(d) {
    const q = (HR820.masterQ || '').trim().toLowerCase();
    const br = HR820.masterBranch || 'ALL';
    const f = HR820.masterFilter || 'ACTIVE_MAIN';
    return (d.masterEmployees || []).filter(e => {
      if (f === 'ACTIVE_MAIN' && !e.inMainData) return false;
      if (f === 'ONBOARDED' && !e.onboarded) return false;
      if (f === 'MISMATCHES' && !(e.mismatchCount > 0)) return false;
      if (f === 'MULTI_BRANCH' && !e.isMultiBranch) return false;
      if (f === 'NCR_POOL' && e.payrollPool !== 'NCR Partner Pool') return false;
      if (br !== 'ALL' && e.homeBranch !== br && !(e.assignedBranches || []).includes(br)) return false;
      if (q) {
        const hay = `${e.displayEmpCode} ${e.fullName} ${e.email} ${e.role} ${e.homeBranch} ${(e.assignedBranches || []).join(' ')} ${(e.mismatches || []).map(m => m.code).join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }

  function getFilteredAttendanceRows820(d) {
    const list = HR820.attMonth === 'Nov-26' ? (d.attendanceNov26 || []) : (d.attendanceDec26 || []);
    const q = (HR820.attQ || '').trim().toLowerCase();
    const pool = HR820.attPool || 'ALL';
    return list.filter(r => {
      if (pool === 'SAMYAK_MAIN' && r.payrollPool !== 'Samyak Main Pool') return false;
      if (pool === 'NCR_PARTNER' && r.payrollPool !== 'NCR Partner Pool') return false;
      if (q) {
        const hay = `${r.empCode} ${r.rawCode} ${r.fullName} ${r.branch} ${r.role} ${r.workTiming}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }

  function getFilteredPayrollRows820(d) {
    const list = HR820.payMonth === 'Dec-26' ? (d.payrollDec26 || []) : (d.payrollNov26 || []);
    const q = (HR820.payQ || '').trim().toLowerCase();
    const pf = HR820.payFilter || 'ALL';
    return list.filter(r => {
      if (pf === 'SAMYAK_MAIN' && r.payrollPool !== 'Samyak Main Pool') return false;
      if (pf === 'NCR_PARTNER' && r.payrollPool !== 'NCR Partner Pool') return false;
      if (pf === 'ON_ROLL_R' && r.onRolls !== 'R') return false;
      if (pf === 'MISMATCHES' && !((r.mismatchCodes && r.mismatchCodes.length > 0) || r.payStatus === 'RATE_MISSING' || Number(r.baseSalaryRs || 0) <= 0)) return false;
      if (q) {
        const hay = `${r.displayEmpCode} ${r.empCode} ${r.name} ${r.branch} ${r.role} ${(r.mismatchCodes || []).join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }

  function getFilteredOnboardingRows820(d) {
    const q = (HR820.onbQ || '').trim().toLowerCase();
    const f = HR820.onbFilter || 'ALL';
    return (d.onboardingQueue || []).filter(o => {
      if (f === 'PENDING' && o.status !== 'PENDING_VERIFICATION') return false;
      if (f === 'APPROVED' && o.status !== 'APPROVED') return false;
      if (f === 'DISCREPANCY' && !o.hasDiscrepancy) return false;
      if (q) {
        const hay = `${o.onboardingId} ${o.fullName} ${o.email} ${o.homeBranch} ${o.role} ${o.matchedEmpCode} ${o.matchStatus}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }

  function getFilteredApprovedRows820(d) {
    const q = (HR820.aprQ || '').trim().toLowerCase();
    const f = HR820.aprFilter || 'ALL';
    return (d.approvedLedger || []).filter(a => {
      if (f !== 'ALL' && a.category !== f) return false;
      if (q) {
        const hay = `${a.approvalId} ${a.category} ${a.empCode} ${a.fullName} ${a.branch} ${a.oldValue} ${a.newValue} ${a.approvedBy}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }

  // --- Action Handlers ---
  window.alignMasterMismatchV820 = async function (masterKey, autoGenCode, alignHours) {
    const r = await apiPost820('/api/v82/hr-master-suite/act', {
      action: 'ASSIGN_OR_SYNC_MASTER_HOURS_CODE',
      masterKey,
      autoGenerateSmyk: Boolean(autoGenCode),
      alignHoursToMainData: Boolean(alignHours)
    });
    if (!r || !r.ok) return toast820((r && r.error) || 'Could not update Master Data', true);
    toast820(`✅ Synced ${r.masterRecord.displayEmpCode} (${r.masterRecord.fullName}) in Centralized Master Data!`);
    await reloadHrSuiteV820();
  };

  window.submitHrInPortalOnboardingV820 = async function (approveImmediately) {
    const val = (id) => { const el = document.getElementById(id); return el ? String(el.value || '').trim() : ''; };
    const r = await apiPost820('/api/v82/hr-master-suite/act', {
      action: 'SUBMIT_IN_PORTAL_ONBOARDING',
      empCode: val('hr820OnbCode'),
      firstName: val('hr820OnbFirst'),
      lastName: val('hr820OnbLast'),
      targetEmail: val('hr820OnbEmail'),
      mobile: val('hr820OnbMob'),
      role: val('hr820OnbRole'),
      homeBranch: val('hr820OnbBranch'),
      inTime: val('hr820OnbIn') || '9:30 AM',
      outTime: val('hr820OnbOut') || '6:30 PM',
      dailyHours: Number(val('hr820OnbHrs') || 9),
      monthlySalaryRs: val('hr820OnbSal') ? Number(val('hr820OnbSal')) : null,
      effectiveDate: val('hr820OnbDate'),
      approveImmediately: Boolean(approveImmediately)
    });
    if (!r || !r.ok) return toast820((r && r.error) || 'Onboarding submission failed', true);
    toast820('✅ ' + (r.message || 'Onboarding saved & verified against Master Data!'));
    await reloadHrSuiteV820();
  };

  window.approveOnboardingRecordV820 = async function (onboardingId) {
    const codeInput = document.getElementById('hr820AssignCode_' + onboardingId);
    const assignedEmpCode = codeInput ? String(codeInput.value || '').trim() : '';
    const r = await apiPost820('/api/v82/hr-master-suite/act', {
      action: 'APPROVE_ONBOARDING_RECORD',
      onboardingId,
      assignedEmpCode
    });
    if (!r || !r.ok) return toast820((r && r.error) || 'Onboarding approval blocked', true);
    toast820('✅ ' + (r.message || 'Approved & merged into Master Data without duplicates!'));
    await reloadHrSuiteV820();
  };

  window.submitEmployeeChangeReqV820 = async function () {
    const val = (id) => { const el = document.getElementById(id); return el ? String(el.value || '').trim() : ''; };
    const reqType = val('hr820ChgType') || HR820.chgType;
    const payload = {
      action: 'SUBMIT_CHANGE_REQUEST',
      requestType: reqType,
      masterKey: val('hr820ChgEmp'),
      fullName: val('hr820ChgNewName'),
      targetEmail: val('hr820ChgNewEmail'),
      targetMobile: val('hr820ChgNewMob'),
      role: val('hr820ChgNewRole'),
      branch: val('hr820ChgNewBranch'),
      onRolls: val('hr820ChgOnRolls') || 'A',
      proposedInTime: val('hr820ChgIn'),
      proposedOutTime: val('hr820ChgOut'),
      proposedDailyHours: val('hr820ChgHrs') ? Number(val('hr820ChgHrs')) : null,
      proposedSalaryRs: val('hr820ChgSal') ? Number(val('hr820ChgSal')) : null,
      effectiveDate: val('hr820ChgEffDate'),
      reason: val('hr820ChgReason'),
      queueOnly: Boolean(document.getElementById('hr820QueueOnlyChk') && document.getElementById('hr820QueueOnlyChk').checked)
    };
    const r = await apiPost820('/api/v82/hr-master-suite/act', payload);
    if (!r || !r.ok) return toast820((r && r.error) || 'Could not submit update request', true);
    toast820('✅ ' + (r.message || (r.autoApproved ? 'Approved & updated in Centralized Master Data!' : 'Submitted to verification queue!')));
    await reloadHrSuiteV820();
  };

  window.decideEmployeeChangeReqV820 = async function (requestId, decision) {
    const r = await apiPost820('/api/v82/hr-master-suite/act', {
      action: 'DECIDE_CHANGE_REQUEST',
      requestId,
      decision
    });
    if (!r || !r.ok) return toast820((r && r.error) || 'Approval action blocked by governance policy', true);
    toast820('✅ ' + (r.message || 'Change request updated!'));
    await reloadHrSuiteV820();
  };

  window.updateDecAttendanceDayV820 = async function (slotRow, dayNum, selectEl) {
    const attCode = selectEl ? String(selectEl.value || '').trim().toUpperCase() : '';
    const r = await apiPost820('/api/v82/hr-master-suite/act', {
      action: 'UPDATE_ATTENDANCE_CELL',
      slotRow: Number(slotRow),
      dayOfMonth: Number(dayNum),
      attCode
    });
    if (!r || !r.ok) return toast820((r && r.error) || 'Attendance update locked', true);
    toast820(`✅ Updated Day ${dayNum} -> '${attCode || '-'}' (Payable: ${r.updatedAttendanceRow.payableDays}d)`);
    await reloadHrSuiteV820();
  };

  async function reloadHrSuiteV820() {
    const stage = document.getElementById('smyk700AppleOsStage') || document.getElementById('smyk700Stage') || document.querySelector('.smyk700-stage');
    if (!stage) return;
    const fresh = await apiGet820('/api/v82/hr-master-suite');
    if (fresh && fresh.ok) {
      HR820.data = fresh;
      paintHrWorkspaceV820(stage, fresh);
    }
  }

  function paintHrWorkspaceV820(stage, d) {
    const perms = d.permissions || {};
    const kp = d.kpis || {};
    const showSal = Boolean(perms.canSeeSalaryFigures);
    const canWrite = Boolean(perms.canWriteHr);
    const canFinalSal = Boolean(perms.canFinalApproveSalary);
    const canSeeAll = Boolean(perms.canSeeAllHr);
    const ST = window.STATE || {};
    // v12.1.43 Gate 158: Monika / Priyanka get the zero-salary Onboarding Approval Console (samyak-v12143-admin-pending.js).
    const onbConsoleV12143 = Boolean(!canSeeAll && typeof window.isOnboardingConsoleViewerV12143 === 'function' && window.isOnboardingConsoleViewerV12143());
    let sub = normalizeSubTab820(ST.subTab && ST.subTab.HR, perms);
    if (onbConsoleV12143 && (!(ST.subTab && ST.subTab.HR) || String(ST.subTab.HR).toUpperCase() === 'ONBOARDING_QUEUE')) sub = 'ONBOARDING_QUEUE';
    const allBranches = Array.from(new Set((d.masterEmployees || []).map(e => e.homeBranch).filter(Boolean))).sort();

    const pendingTotal = Number(kp.pendingOnboardingCount || 0) + Number(kp.pendingHrChangeRequestsCount || 0) + Number(kp.pendingCmdSalaryApprovalsCount || 0);

    let tabBodyHtml = '';

    // ========================================================================
    // TAB 1: CENTRALIZED MASTER DATA (G. Master Data + C. Onboarded Staff + Mismatches)
    // ========================================================================
    if (sub === 'MASTER_DATA') {
      const rows = getFilteredMasterRows820(d);
      const pill = (id, lbl) => `<button type="button" class="btn700 ${HR820.masterFilter === id ? 'btn700-blue' : 'btn700-soft'}" style="padding:5px 11px;font-size:11.5px;" onclick="window.setHrFilterV820('masterFilter','${id}')">${lbl}</button>`;
      tabBodyHtml = `
        <div class="card700">
          <div style="display:flex;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;gap:10px;margin-bottom:12px;">
            <div>
              <h3 style="margin:0;font-size:18px;font-weight:900;">🗂️ Centralized Master Data (Single Source of Truth · Main Data + Salary-2026 + Onboarded Staff)</h3>
              <div style="font-size:12px;color:#475569;">All active employees displayed without truncation · Strict <code>CITY - First Name Last Name</code> · ${kp.partnerAccountsExcludedCount || 189} Franchise Partner logins excluded from Corporate Payroll.</div>
            </div>
            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              ${canWrite ? `<button class="btn700 btn700-blue" onclick="window.openQuickEmployeeUpdateV820('','NEW_JOINING')">➕ New Joining / Change Request</button>` : ''}
              <button class="btn700 btn700-soft" onclick="window.exportHrCsvV820('MASTER')">⬇ Export Master CSV (${rows.length})</button>
            </div>
          </div>

          <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px;">
            ${pill('ACTIVE_MAIN', `Active Main Data (${kp.activeMainDataEmployees || 194} Staff · ${kp.activeMainDataSlots || 282} Slots)`)}
            ${pill('ONBOARDED', `✅ Onboarded Staff (${kp.onboardedEmployeesCount || 0})`)}
            ${pill('MISMATCHES', `⚠️ Sheet Mismatches (${kp.mismatchEmployeesCount || 0})`)}
            ${pill('MULTI_BRANCH', `🔀 Multi-Branch (${kp.multiBranchEmployeesCount || 0})`)}
            ${pill('NCR_POOL', '🏢 NCR Partner Pool')}
            ${pill('ALL_RECORDS', `All Records incl. Nov-Only (${kp.totalMasterEmployees || 0})`)}
          </div>

          <div style="display:grid;grid-template-columns:minmax(220px,2fr) minmax(200px,1fr);gap:8px;margin-bottom:12px;">
            <input class="filter700-input" placeholder="🔍 Search any employee name, SMYK code, @gmail.com, role, branch, or mismatch code..." value="${esc(HR820.masterQ)}" oninput="window.handleMin3SearchV793(this,(v)=>{HR820.masterQ=v;return window.setHrFilterV820('masterQ',v);},'hr_m_q',false)" />
            <select class="filter700-select" onchange="window.setHrFilterV820('masterBranch',this.value)">
              <option value="ALL">All Corporate &amp; NCR Branches (${allBranches.length})</option>
              ${allBranches.map(b => `<option value="${esc(b)}" ${HR820.masterBranch === b ? 'selected' : ''}>${esc(b)}</option>`).join('')}
            </select>
          </div>

          <div style="font-size:12px;font-weight:800;color:#334155;margin-bottom:8px;">Showing all <strong>${rows.length}</strong> matched employee records (0 hidden / 0 truncated):</div>
          <div class="tbl700-wrap" style="max-height:640px;overflow:auto;">
            <table class="tbl700">
              <thead>
                <tr>
                  <th>Emp Code</th>
                  <th>Employee Name &amp; Contact</th>
                  <th>Role &amp; Roll</th>
                  <th>Branch &amp; Slots</th>
                  <th>Shift In-Time / Out-Time &amp; Hrs</th>
                  ${showSal ? '<th>Master Salary ₹</th>' : ''}
                  <th>Onboarded &amp; Joining</th>
                  <th>Main Data vs Salary Sheet Sync</th>
                  ${canWrite ? '<th>Actions</th>' : ''}
                </tr>
              </thead>
              <tbody>
                ${rows.map(e => {
                  const hasMm = (e.mismatches && e.mismatches.length > 0);
                  const needsCode = (e.mismatches || []).some(m => m.code === 'MISSING_SMYK_CODE');
                  const needsHrs = (e.mismatches || []).some(m => m.code === 'HOURS_MISMATCH');
                  return `<tr style="${hasMm ? 'background:#fffbeb;' : ''}">
                    <td><code style="font-weight:900;color:${e.empCode ? '#0f172a' : '#dc2626'};">${esc(e.displayEmpCode)}</code></td>
                    <td>
                      <strong>${esc(e.fullName)}</strong>
                      <div style="font-size:11px;color:#64748b;">${esc(e.email || 'No Gmail linked')}${e.mobileMasked ? ' · ' + esc(e.mobileMasked) : ''}</div>
                    </td>
                    <td>
                      <strong>${esc(e.role)}</strong>
                      <div style="font-size:11px;color:#475569;">Roll: <strong>${esc(e.onRolls)}</strong> · ${esc(e.payrollPool === 'NCR Partner Pool' ? 'NCR Pool' : 'Samyak Main')}</div>
                    </td>
                    <td>
                      <strong>${esc(e.homeBranch)}</strong>
                      ${e.isMultiBranch ? `<div style="font-size:11px;color:#6d28d9;font-weight:700;">${e.slotsCount} Slots: ${esc((e.assignedBranches || []).map(b => b.split('-').pop().trim()).join(', '))}</div>` : ''}
                    </td>
                    <td>
                      <div style="font-size:12px;font-weight:800;color:#0f172a;">${e.inTime && e.outTime ? `In: ${esc(e.inTime)} → Out: ${esc(e.outTime)}` : esc(e.workTiming || '—')}</div>
                      <div style="font-size:11px;color:#475569;"><strong>${e.dailyHours}h/day</strong>${(e.mainDataHours != null || e.salarySheetHours != null) ? ` (MD: ${e.mainDataHours ?? '—'}h | Sal: ${e.salarySheetHours ?? '—'}h)` : ''}</div>
                    </td>
                    ${showSal ? `<td style="font-weight:900;color:${(e.monthlyBaseSalaryRs && e.monthlyBaseSalaryRs > 0) ? '#059669' : '#dc2626'};">${(e.monthlyBaseSalaryRs && e.monthlyBaseSalaryRs > 0) ? fmtInr(e.monthlyBaseSalaryRs) : '⚠️ Missing ₹'}</td>` : ''}
                    <td>
                      <span class="sev710-pill ${e.onboarded ? 'sev710-ok' : 'sev710-warn'}">${e.onboarded ? (e.portalSsoActive ? '✓ Onboarded · SSO' : '✓ Onboarded') : 'Pending Form'}</span>
                      <div style="font-size:10.5px;color:#64748b;margin-top:2px;">Joined: ${esc(e.joiningDate || '—')}</div>
                    </td>
                    <td style="max-width:250px;">
                      ${hasMm
                        ? (e.mismatches || []).map(m => `<div style="font-size:11px;color:${m.severity === 'HIGH' ? '#b91c1c' : '#92400e'};font-weight:700;margin-bottom:2px;">⚠️ ${esc(m.code)}: <span style="font-weight:500;">${esc(m.detail)}</span></div>`).join('')
                        : '<span class="sev710-pill sev710-ok">✓ 100% Matched</span>'}
                    </td>
                    ${canWrite ? `<td style="white-space:nowrap;">
                      <button class="btn700 btn700-soft" style="padding:4px 8px;font-size:11px;margin-bottom:3px;" onclick="window.openQuickEmployeeUpdateV820('${esc(e.masterKey)}','SHIFT_TIMING_CHANGE')">✎ Update</button>
                      ${(needsCode || needsHrs) ? `<br/><button class="btn700 btn700-emerald" style="padding:3px 8px;font-size:10.5px;" onclick="window.alignMasterMismatchV820('${esc(e.masterKey)}',${needsCode},${needsHrs})">⚡ Align Sheet</button>` : ''}
                    </td>` : ''}
                  </tr>`;
                }).join('')}
              </tbody>
            </table>
          </div>
        </div>
      `;
    }

    // ========================================================================
    // TAB 2: ATTENDANCE MODULE (Points 4 & 6A — Complete Staff Attendance, In/Out, Monthly Reports)
    // ========================================================================
    else if (sub === 'ATTENDANCE') {
      const rows = getFilteredAttendanceRows820(d);
      const isDec = HR820.attMonth === 'Dec-26';
      const showDayCols = isDec ? [1, 2, 3, 4, 5, 6, 7] : [25, 26, 27, 28, 29, 30];
      const attCodes = ['', 'P', 'A', 'L', 'E', 'B', '1H', '2H', 'D', 'G', 'UP'];
      tabBodyHtml = `
        <div class="card700">
          <div style="display:flex;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;gap:10px;margin-bottom:12px;">
            <div>
              <h3 style="margin:0;font-size:18px;font-weight:900;">⏱️ HR Attendance Module — Complete Staff Attendance, Shift In-Time / Out-Time &amp; Monthly Reports</h3>
              <div style="font-size:12px;color:#475569;">Earned Paid Weekly Offs = <code>MIN(${isDec ? 4 : 5}, FLOOR(Present / 4.5))</code> · Late Deduction = <code>FLOOR(Lates / 5)</code> · Connected live to Master Data shifts &amp; <code>/pulse</code> biometric kiosk.</div>
            </div>
            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              <button class="btn700 ${isDec ? 'btn700-blue' : 'btn700-soft'}" onclick="window.setHrFilterV820('attMonth','Dec-26')">📅 Dec-26 Live (${(d.attendanceDec26 || []).length})</button>
              <button class="btn700 ${!isDec ? 'btn700-blue' : 'btn700-soft'}" onclick="window.setHrFilterV820('attMonth','Nov-26')">📅 Nov-26 Full Month (${(d.attendanceNov26 || []).length})</button>
              <button class="btn700 btn700-soft" onclick="window.exportHrCsvV820('ATTENDANCE')">⬇ Monthly Attendance Report CSV</button>
              <a class="btn700 btn700-emerald" href="/pulse" target="_blank" rel="noopener" style="text-decoration:none;">📍 Open /pulse Kiosk ↗</a>
            </div>
          </div>

          <div style="display:grid;grid-template-columns:minmax(220px,2fr) minmax(180px,1fr);gap:8px;margin-bottom:12px;">
            <input class="filter700-input" placeholder="🔍 Filter employee attendance by Name, SMYK code, Branch, Role, or Shift timing..." value="${esc(HR820.attQ)}" oninput="window.handleMin3SearchV793(this,(v)=>{HR820.attQ=v;return window.setHrFilterV820('attQ',v);},'hr_a_q',false)" />
            <select class="filter700-select" onchange="window.setHrFilterV820('attPool',this.value)">
              <option value="ALL" ${HR820.attPool === 'ALL' ? 'selected' : ''}>All Corporate &amp; NCR Pools (${rows.length})</option>
              <option value="SAMYAK_MAIN" ${HR820.attPool === 'SAMYAK_MAIN' ? 'selected' : ''}>Samyak Main Pool Only</option>
              <option value="NCR_PARTNER" ${HR820.attPool === 'NCR_PARTNER' ? 'selected' : ''}>NCR Partner Pool Only</option>
            </select>
          </div>

          <div style="font-size:12px;font-weight:800;color:#334155;margin-bottom:8px;">Displaying all <strong>${rows.length}</strong> shift-attendance rows for <strong>${esc(HR820.attMonth)}</strong>:</div>
          <div class="tbl700-wrap" style="max-height:640px;overflow:auto;">
            <table class="tbl700">
              <thead>
                <tr>
                  <th>Emp Code</th>
                  <th>Employee &amp; Role</th>
                  <th>Branch</th>
                  <th>Shift In-Time → Out-Time</th>
                  <th>Hrs</th>
                  ${showDayCols.map(dn => `<th style="text-align:center;">${isDec ? 'Dec' : 'Nov'} ${dn}</th>`).join('')}
                  <th>Present</th>
                  <th>Paid Off</th>
                  <th>Absent</th>
                  <th>Lates</th>
                  <th>5L Ded</th>
                  <th>Payable</th>
                </tr>
              </thead>
              <tbody>
                ${rows.map(r => `<tr>
                  <td><code>${esc(r.empCode || r.rawCode || 'ASSIGN')}</code></td>
                  <td><strong>${esc(r.fullName)}</strong><div style="font-size:11px;color:#64748b;">${esc(r.role)}</div></td>
                  <td>${esc(r.branch)}<div style="font-size:10.5px;color:#6d28d9;">${esc(r.payrollPool)}</div></td>
                  <td>
                    <strong style="color:#0f172a;">${r.inTime && r.outTime ? `${esc(r.inTime)} → ${esc(r.outTime)}` : (esc(r.workTiming) || '—')}</strong>
                    ${r.inTime && r.outTime && r.workTiming ? `<div style="font-size:10.5px;color:#64748b;">${esc(r.workTiming)}</div>` : ''}
                  </td>
                  <td><strong>${r.dailyHours}h</strong></td>
                  ${showDayCols.map(dn => {
                    const code = (r.days && r.days[dn - 1]) || '';
                    if (isDec && canWrite) {
                      return `<td style="text-align:center;padding:3px;">
                        <select style="padding:2px 3px;font-size:11px;font-weight:800;border-radius:6px;border:1px solid #cbd5e1;background:${code === 'A' || code === 'UP' ? '#fee2e2' : (code === 'L' ? '#fef3c7' : (code ? '#dcfce7' : '#fff'))};" onchange="window.updateDecAttendanceDayV820(${r.slotRow},${dn},this)">
                          ${attCodes.map(c => `<option value="${c}" ${code === c ? 'selected' : ''}>${c || '·'}</option>`).join('')}
                        </select>
                      </td>`;
                    }
                    return `<td style="text-align:center;font-weight:800;font-size:11.5px;color:${code === 'A' || code === 'UP' ? '#dc2626' : (code === 'L' ? '#d97706' : '#059669')};">${esc(code || '·')}</td>`;
                  }).join('')}
                  <td><strong>${r.presentDays}</strong></td>
                  <td>${r.paidOffs}</td>
                  <td style="color:${r.absentDays > 0 ? '#dc2626' : '#475569'};">${r.absentDays}</td>
                  <td>${r.latesCount}</td>
                  <td style="color:${r.latePenaltyDays > 0 ? '#dc2626' : '#059669'};font-weight:800;">-${r.latePenaltyDays}d</td>
                  <td><strong>${r.payableDays}d</strong></td>
                </tr>`).join('')}
              </tbody>
            </table>
          </div>
        </div>
      `;
    }

    // ========================================================================
    // TAB 3: PAYROLL MODULE (Points 2, 4 & 6B — Accurate Salary Sheet Sync & Reports)
    // ========================================================================
    else if (sub === 'PAYROLL') {
      const rows = getFilteredPayrollRows820(d);
      const isNov = HR820.payMonth === 'Nov-26';
      const totalBase = rows.reduce((s, r) => s + Number(r.baseSalaryRs || 0), 0);
      const totalNet = rows.reduce((s, r) => s + Number(r.netPayableRs || 0), 0);
      tabBodyHtml = `
        <div class="card700">
          <div style="display:flex;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;gap:10px;margin-bottom:12px;">
            <div>
              <h3 style="margin:0;font-size:18px;font-weight:900;">💰 HR Payroll Module — Accurate Salary-2026 Records, Attendance-Based Calculations &amp; Mismatch Alerts</h3>
              <div style="font-size:12px;color:#475569;">Zero fake salary defaults · Directly synchronized with <strong>Salary - 2026</strong> &amp; <strong>Centralized Master Data</strong> · ${showSal ? `Filtered Total Base: <strong>${fmtInr(totalBase)}</strong> · Filtered Net Payable: <strong style="color:#059669;">${fmtInr(totalNet)}</strong>` : '🔒 Salary ₹ figures visible only to CMD, Rakesh, Meghna &amp; Shankar'}.</div>
            </div>
            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              <button class="btn700 ${isNov ? 'btn700-blue' : 'btn700-soft'}" onclick="window.setHrFilterV820('payMonth','Nov-26')">💰 Nov-26 Final Payroll (${(d.payrollNov26 || []).length})</button>
              <button class="btn700 ${!isNov ? 'btn700-blue' : 'btn700-soft'}" onclick="window.setHrFilterV820('payMonth','Dec-26')">⚡ Dec-26 Live MTD Accrual (${(d.payrollDec26 || []).length})</button>
              <button class="btn700 btn700-soft" onclick="window.exportHrCsvV820('PAYROLL')">⬇ Export Payroll Report CSV</button>
            </div>
          </div>

          <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px;">
            <button class="btn700 ${HR820.payFilter === 'ALL' ? 'btn700-blue' : 'btn700-soft'}" style="padding:5px 11px;font-size:11.5px;" onclick="window.setHrFilterV820('payFilter','ALL')">All Staff</button>
            <button class="btn700 ${HR820.payFilter === 'SAMYAK_MAIN' ? 'btn700-blue' : 'btn700-soft'}" style="padding:5px 11px;font-size:11.5px;" onclick="window.setHrFilterV820('payFilter','SAMYAK_MAIN')">Samyak Main Pool</button>
            <button class="btn700 ${HR820.payFilter === 'NCR_PARTNER' ? 'btn700-blue' : 'btn700-soft'}" style="padding:5px 11px;font-size:11.5px;" onclick="window.setHrFilterV820('payFilter','NCR_PARTNER')">NCR Partner Pool</button>
            <button class="btn700 ${HR820.payFilter === 'ON_ROLL_R' ? 'btn700-blue' : 'btn700-soft'}" style="padding:5px 11px;font-size:11.5px;" onclick="window.setHrFilterV820('payFilter','ON_ROLL_R')">🏛️ On-Roll (Code R · PF/ESIC)</button>
            <button class="btn700 ${HR820.payFilter === 'MISMATCHES' ? 'btn700-blue' : 'btn700-soft'}" style="padding:5px 11px;font-size:11.5px;" onclick="window.setHrFilterV820('payFilter','MISMATCHES')">⚠️ Rate / Sheet Mismatches</button>
          </div>

          <div style="margin-bottom:12px;">
            <input class="filter700-input" style="width:100%;" placeholder="🔍 Search payroll by Employee Name, SMYK Code, Branch, Role, or Mismatch Code..." value="${esc(HR820.payQ)}" oninput="window.handleMin3SearchV793(this,(v)=>{HR820.payQ=v;return window.setHrFilterV820('payQ',v);},'hr_p_q',false)" />
          </div>

          <div class="tbl700-wrap" style="max-height:640px;overflow:auto;">
            <table class="tbl700">
              <thead>
                <tr>
                  <th>Emp Code</th>
                  <th>Employee &amp; Role</th>
                  <th>Branch &amp; Pool</th>
                  <th>Shift &amp; Hrs</th>
                  <th>Present</th>
                  <th>Paid Offs</th>
                  <th>Lates (-5L)</th>
                  <th>Payable Days</th>
                  ${showSal ? '<th>Monthly Base ₹</th><th>PF/ESIC &amp; Adv ₹</th><th>Net Payable ₹</th>' : ''}
                  <th>Verification / Mismatch</th>
                </tr>
              </thead>
              <tbody>
                ${rows.map(r => {
                  const mmCodes = r.mismatchCodes || [];
                  const isMissingRate = r.payStatus === 'RATE_MISSING' || (showSal && (!r.baseSalaryRs || r.baseSalaryRs <= 0));
                  return `<tr style="${(mmCodes.length || isMissingRate) ? 'background:#fffbeb;' : ''}">
                    <td><code>${esc(r.displayEmpCode || r.empCode || 'ASSIGN')}</code></td>
                    <td>
                      <strong>${esc(r.name)}</strong>
                      <div style="font-size:11px;color:#64748b;">${esc(r.role)} · Roll <strong>${esc(r.onRolls)}</strong></div>
                    </td>
                    <td>${esc(r.branch)}<div style="font-size:10.5px;color:#6d28d9;">${esc(r.payrollPool)}</div></td>
                    <td><div style="font-size:11.5px;">${esc(r.inTime && r.outTime ? `${r.inTime}–${r.outTime}` : (r.workTiming || '—'))}</div><strong>${r.dailyHours}h</strong></td>
                    <td><strong>${r.presentDays}</strong></td>
                    <td>${r.paidOffs}</td>
                    <td>${r.latesCount} <span style="color:${r.latePenaltyDays > 0 ? '#dc2626' : '#64748b'};font-weight:800;">(-${r.latePenaltyDays}d)</span></td>
                    <td><strong>${r.payableDays}/${r.monthDays || 30}d</strong></td>
                    ${showSal ? `
                      <td style="font-weight:800;color:${isMissingRate ? '#dc2626' : '#0f172a'};">${isMissingRate ? '⚠️ ₹0 (Rate Missing)' : fmtInr(r.baseSalaryRs)}</td>
                      <td style="font-size:11.5px;color:#475569;">${(Number(r.pfEsiDedRs || 0) + Number(r.advanceDedRs || 0)) > 0 ? ('-' + fmtInr(Number(r.pfEsiDedRs || 0) + Number(r.advanceDedRs || 0))) : '₹0'}</td>
                      <td style="font-weight:900;color:#059669;">${fmtInr(r.netPayableRs)}</td>
                    ` : ''}
                    <td>
                      ${mmCodes.length
                        ? mmCodes.map(c => `<span class="sev710-pill sev710-warn" style="display:inline-block;margin:1px;">⚠️ ${esc(c)}</span>`).join('')
                        : `<span class="sev710-pill ${isMissingRate ? 'sev710-warn' : 'sev710-ok'}">${esc(r.payStatus || 'Verified')}</span>`}
                    </td>
                  </tr>`;
                }).join('')}
              </tbody>
            </table>
          </div>
        </div>
      `;
    }

    // ========================================================================
    // TAB 4: ONBOARDING FORM DATA (Points 3 & 6D — Fixed Form + 3-Way Match + Zero-Dup Merge)
    // v12.1.43 Gate 158: Monika / Priyanka → scoped zero-salary console (no Salary Sheet column / text).
    // ========================================================================
    else if (sub === 'ONBOARDING_QUEUE' && onbConsoleV12143) {
      tabBodyHtml = '<div id="smyk12143OnbConsoleHost" data-smyk12143-onb-host="1"></div>';
    }
    else if (sub === 'ONBOARDING_QUEUE') {
      const rows = getFilteredOnboardingRows820(d);
      const roleOpts = ['Faculty', 'Counselor', 'Faculty + Counselor', 'Support', 'Accounts', 'Audit', 'Due', 'Feedback', 'Branch Manager', 'Telecaller', 'DM', 'HR', 'External Faculty', 'Peon'];
      tabBodyHtml = `
        <div class="card700" style="margin-bottom:14px;">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:10px;">
            <div>
              <h3 style="margin:0;font-size:18px;font-weight:900;">🆕 Onboarding Form — Live Verification &amp; Zero-Duplicate Master Integration</h3>
              <div style="font-size:12px;color:#475569;">Connected live to <code>/?form=onboarding</code> PostgreSQL table · Automatically cross-verifies Name, Mobile, Email, Hours &amp; Salary against <strong>Main Data</strong> and <strong>Salary - 2026</strong> without creating duplicates.</div>
            </div>
            <a class="btn700 btn700-blue" href="/?form=onboarding" target="_blank" rel="noopener" style="text-decoration:none;">🔗 Open Public Onboarding Form (/?form=onboarding) ↗</a>
          </div>

          ${canWrite ? `
            <div style="background:#f8fafc;border:1px solid #cbd5e1;border-radius:14px;padding:12px;margin-top:8px;">
              <div style="font-size:12px;font-weight:900;color:#0f172a;margin-bottom:8px;">⚡ Direct HR Onboarding Entry (Matches Existing Staff or Adds New Joinee Without Duplicates)</div>
              <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(155px,1fr));gap:8px;">
                <input id="hr820OnbCode" class="filter700-input" placeholder="SMYK Code (if existing)" />
                <input id="hr820OnbFirst" class="filter700-input" placeholder="First Name *" />
                <input id="hr820OnbLast" class="filter700-input" placeholder="Last Name" />
                <input id="hr820OnbEmail" type="email" class="filter700-input" placeholder="Personal @gmail.com *" />
                <input id="hr820OnbMob" maxlength="10" class="filter700-input" placeholder="10-Digit Mobile *" />
                <select id="hr820OnbRole" class="filter700-select">${roleOpts.map(r => `<option value="${esc(r)}">${esc(r)}</option>`).join('')}</select>
                <select id="hr820OnbBranch" class="filter700-select">${allBranches.map(b => `<option value="${esc(b)}">${esc(b)}</option>`).join('')}</select>
                <input id="hr820OnbIn" class="filter700-input" placeholder="In-Time (e.g. 9:00 AM)" value="9:30 AM" />
                <input id="hr820OnbOut" class="filter700-input" placeholder="Out-Time (e.g. 6:30 PM)" value="6:30 PM" />
                <input id="hr820OnbHrs" type="number" step="0.5" class="filter700-input" placeholder="Daily Hours" value="9" />
                <input id="hr820OnbSal" type="number" class="filter700-input" placeholder="Monthly Salary ₹" />
                <input id="hr820OnbDate" type="date" class="filter700-input" value="${new Date().toISOString().slice(0, 10)}" />
              </div>
              <div style="display:flex;gap:8px;margin-top:10px;">
                <button class="btn700 btn700-soft" onclick="window.submitHrInPortalOnboardingV820(false)">📥 Save to Verification Queue</button>
                <button class="btn700 btn700-emerald" onclick="window.submitHrInPortalOnboardingV820(true)">✅ Verify, Approve &amp; Merge Into Master Data</button>
              </div>
            </div>
          ` : `<div style="padding:10px 12px;border-radius:10px;background:#eff6ff;color:#1e40af;font-size:12px;font-weight:700;">👁️ ${esc(perms.tierLabel)} — Viewing live Onboarding Form submissions &amp; verification status.</div>`}
        </div>

        <div class="card700">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px;">
            <div style="display:flex;gap:6px;flex-wrap:wrap;">
              <button class="btn700 ${HR820.onbFilter === 'ALL' ? 'btn700-blue' : 'btn700-soft'}" style="padding:5px 11px;font-size:11.5px;" onclick="window.setHrFilterV820('onbFilter','ALL')">All Submitted Forms (${(d.onboardingQueue || []).length})</button>
              <button class="btn700 ${HR820.onbFilter === 'PENDING' ? 'btn700-blue' : 'btn700-soft'}" style="padding:5px 11px;font-size:11.5px;" onclick="window.setHrFilterV820('onbFilter','PENDING')">⏳ Pending Verification (${kp.pendingOnboardingCount || 0})</button>
              <button class="btn700 ${HR820.onbFilter === 'DISCREPANCY' ? 'btn700-blue' : 'btn700-soft'}" style="padding:5px 11px;font-size:11.5px;" onclick="window.setHrFilterV820('onbFilter','DISCREPANCY')">⚠️ Sheet Discrepancy Flagged</button>
              <button class="btn700 ${HR820.onbFilter === 'APPROVED' ? 'btn700-blue' : 'btn700-soft'}" style="padding:5px 11px;font-size:11.5px;" onclick="window.setHrFilterV820('onbFilter','APPROVED')">✅ Approved</button>
            </div>
            <input class="filter700-input" style="min-width:260px;" placeholder="🔍 Search onboarding by name, email, branch, ID..." value="${esc(HR820.onbQ)}" oninput="window.handleMin3SearchV793(this,(v)=>{HR820.onbQ=v;return window.setHrFilterV820('onbQ',v);},'hr_o_q',false)" />
          </div>

          <div class="tbl700-wrap" style="max-height:580px;overflow:auto;">
            <table class="tbl700">
              <thead>
                <tr>
                  <th>Form ID &amp; Date</th>
                  <th>Submitted Employee Details</th>
                  <th>Branch, Role &amp; Shift</th>
                  <th>Master Data Match (Dedup Check)</th>
                  <th>Main Data &amp; Salary Sheet Check</th>
                  <th>Status &amp; Approval</th>
                </tr>
              </thead>
              <tbody>
                ${rows.map(o => {
                  const isPend = o.status === 'PENDING_VERIFICATION';
                  const isExisting = o.matchStatus === 'MATCHED_EXISTING_MASTER';
                  return `<tr style="${isPend ? 'background:#eff6ff;' : (o.hasDiscrepancy ? 'background:#fffbeb;' : '')}">
                    <td><code>${esc(o.onboardingId)}</code><div style="font-size:11px;color:#64748b;">${esc(o.submittedAt)}</div></td>
                    <td>
                      <strong>${esc(o.fullName)}</strong>
                      <div style="font-size:11px;color:#475569;">${esc(o.email)} · ${esc(o.mobileMasked)}</div>
                    </td>
                    <td>
                      <strong>${esc(o.homeBranch)}</strong>
                      <div style="font-size:11px;color:#059669;font-weight:700;">${esc(o.role)} · ${esc(o.shiftTiming || 'Standard Shift')}${o.dailyHours ? ` (${o.dailyHours}h)` : ''}</div>
                    </td>
                    <td>
                      <span class="sev710-pill ${isExisting ? 'sev710-info' : 'sev710-warn'}">${isExisting ? `🔗 Existing (${esc(o.matchedEmpCode)}) — Updates In-Place` : '🆕 New Employee Record'}</span>
                      <div style="font-size:10.5px;color:#475569;margin-top:2px;">Main Data: <strong>${o.inMainData ? 'YES' : 'NO'}</strong> · Salary Sheet: <strong>${o.inSalarySheet ? 'YES' : 'NO'}</strong></div>
                    </td>
                    <td>
                      <div style="font-size:11.5px;font-weight:800;color:${/MISMATCH|MISSING/i.test(o.salaryVerification) ? '#dc2626' : '#059669'};">${esc(o.salaryVerification)}</div>
                      ${showSal && (o.enteredSalaryRs || o.masterSalaryRs) ? `<div style="font-size:11px;color:#475569;">Form: ${fmtInr(o.enteredSalaryRs)} | Sheet: ${fmtInr(o.masterSalaryRs)}</div>` : ''}
                      ${o.hoursVerification && o.hoursVerification !== 'OK' ? `<div style="font-size:11px;color:#b45309;font-weight:700;">⚠️ ${esc(o.hoursVerification)}</div>` : ''}
                    </td>
                    <td>
                      <span class="sev710-pill ${o.status === 'APPROVED' ? 'sev710-ok' : 'sev710-warn'}">${esc(o.status)}</span>
                      ${(isPend && canWrite) ? `
                        <div style="margin-top:5px;display:flex;gap:4px;align-items:center;">
                          <input id="hr820AssignCode_${esc(o.onboardingId)}" class="filter700-input" style="width:98px;padding:3px 6px;font-size:11px;" placeholder="SMYK Code" value="${/^SMYK/i.test(o.matchedEmpCode || '') ? esc(o.matchedEmpCode) : ''}" />
                          <button class="btn700 btn700-emerald" style="padding:4px 8px;font-size:11px;" onclick="window.approveOnboardingRecordV820('${esc(o.onboardingId)}')">✓ Approve &amp; Merge</button>
                        </div>
                      ` : ''}
                    </td>
                  </tr>`;
                }).join('')}
              </tbody>
            </table>
          </div>
        </div>
      `;
    }

    // ========================================================================
    // TAB 5: EMPLOYEE UPDATE REQUEST FORM & APPROVAL WORKFLOW (Point 5)
    // ========================================================================
    else if (sub === 'CHANGE_REQUESTS') {
      const allowedTypes = perms.allowedChangeRequestTypes || ['SHIFT_TIMING_CHANGE', 'WORKING_HOURS_CHANGE'];
      if (!allowedTypes.includes(HR820.chgType)) HR820.chgType = allowedTypes[0];
      const isNewJoin = HR820.chgType === 'NEW_JOINING';
      const isSalRev = HR820.chgType === 'SALARY_REVISION';
      const selectedEmp = (d.masterEmployees || []).find(e => e.masterKey === HR820.chgSelectedMasterKey) || (d.masterEmployees || [])[0] || null;
      const canSubmitForm = canWrite || !canSeeAll; // CMD, Rakesh, or regular staff (for own shift/hours); Read-Only Meghna/Shankar see view-only banner

      tabBodyHtml = `
        <div class="card700" style="margin-bottom:14px;">
          <h3 style="margin:0 0 6px;font-size:18px;font-weight:900;">📝 Employee Changes / Update Request Form &amp; Verification Workflow</h3>
          <div style="font-size:12px;color:#475569;margin-bottom:12px;">
            <strong>Governance Workflow:</strong> 1. Submit Request → 2. Queued in Portal → 3. Rakesh (HR) Verifies &amp; Approves Shift / Hours / Onboarding (<strong>CMD Final-Approves all Salary +/-</strong>) → 4. Atomically updates Centralized Master Data → 5. Logged permanently in Approved Data.
          </div>

          ${canSubmitForm ? `
            <div style="background:#f8fafc;border:1px solid #cbd5e1;border-radius:14px;padding:14px;">
              <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:10px;margin-bottom:10px;">
                <div>
                  <label style="font-size:11px;font-weight:800;color:#334155;">1. Update Type *</label>
                  <select id="hr820ChgType" class="filter700-select" style="width:100%;" onchange="HR820.chgType=this.value;window.setHrFilterV820('chgType',this.value)">
                    ${allowedTypes.includes('SHIFT_TIMING_CHANGE') ? `<option value="SHIFT_TIMING_CHANGE" ${HR820.chgType === 'SHIFT_TIMING_CHANGE' ? 'selected' : ''}>⏱️ Shift Timing Change (In-Time &amp; Out-Time)</option>` : ''}
                    ${allowedTypes.includes('WORKING_HOURS_CHANGE') ? `<option value="WORKING_HOURS_CHANGE" ${HR820.chgType === 'WORKING_HOURS_CHANGE' ? 'selected' : ''}>⌛ Working Hours Change</option>` : ''}
                    ${allowedTypes.includes('SALARY_REVISION') ? `<option value="SALARY_REVISION" ${HR820.chgType === 'SALARY_REVISION' ? 'selected' : ''}>💰 Salary Increase / Decrease (CMD Final Sign-Off)</option>` : ''}
                    ${allowedTypes.includes('NEW_JOINING') ? `<option value="NEW_JOINING" ${HR820.chgType === 'NEW_JOINING' ? 'selected' : ''}>🆕 New Employee Joining</option>` : ''}
                  </select>
                </div>

                ${!isNewJoin ? `
                  <div style="grid-column:span 2;">
                    <label style="font-size:11px;font-weight:800;color:#334155;">2. Select Employee from Master Data *</label>
                    <select id="hr820ChgEmp" class="filter700-select" style="width:100%;" onchange="HR820.chgSelectedMasterKey=this.value;window.setHrFilterV820('chgSelectedMasterKey',this.value)">
                      ${(d.masterEmployees || []).map(e => `<option value="${esc(e.masterKey)}" ${(selectedEmp && selectedEmp.masterKey === e.masterKey) ? 'selected' : ''}>${esc(e.displayEmpCode)} — ${esc(e.fullName)} (${esc(e.homeBranch)} · ${esc(e.workTiming || e.dailyHours + 'h')}${showSal && e.monthlyBaseSalaryRs ? ' · ' + fmtInr(e.monthlyBaseSalaryRs) : ''})</option>`).join('')}
                    </select>
                  </div>
                ` : `
                  <div>
                    <label style="font-size:11px;font-weight:800;color:#334155;">Full Name *</label>
                    <input id="hr820ChgNewName" class="filter700-input" style="width:100%;" placeholder="e.g. Rahul Verma (Auto CITY - Name)" />
                  </div>
                  <div>
                    <label style="font-size:11px;font-weight:800;color:#334155;">Personal @gmail.com</label>
                    <input id="hr820ChgNewEmail" type="email" class="filter700-input" style="width:100%;" placeholder="employee@gmail.com" />
                  </div>
                  <div>
                    <label style="font-size:11px;font-weight:800;color:#334155;">10-Digit Mobile</label>
                    <input id="hr820ChgNewMob" maxlength="10" class="filter700-input" style="width:100%;" placeholder="98XXXXXXXX" />
                  </div>
                  <div>
                    <label style="font-size:11px;font-weight:800;color:#334155;">Role *</label>
                    <input id="hr820ChgNewRole" class="filter700-input" style="width:100%;" value="Faculty" placeholder="Faculty / Counselor / Support" />
                  </div>
                  <div>
                    <label style="font-size:11px;font-weight:800;color:#334155;">Assigned Branch *</label>
                    <select id="hr820ChgNewBranch" class="filter700-select" style="width:100%;">${allBranches.map(b => `<option value="${esc(b)}">${esc(b)}</option>`).join('')}</select>
                  </div>
                  <div>
                    <label style="font-size:11px;font-weight:800;color:#334155;">Roll Type</label>
                    <select id="hr820ChgOnRolls" class="filter700-select" style="width:100%;"><option value="A">Code A (Standard)</option><option value="R">Code R (On-Roll Pvt Ltd PF/ESIC)</option></select>
                  </div>
                `}

                ${!isSalRev ? `
                  <div>
                    <label style="font-size:11px;font-weight:800;color:#334155;">New Shift In-Time ${HR820.chgType === 'WORKING_HOURS_CHANGE' ? '' : '*'}</label>
                    <input id="hr820ChgIn" class="filter700-input" style="width:100%;" placeholder="e.g. 9:00 AM" value="${esc(!isNewJoin && selectedEmp ? (selectedEmp.inTime || '9:00 AM') : '9:30 AM')}" />
                  </div>
                  <div>
                    <label style="font-size:11px;font-weight:800;color:#334155;">New Shift Out-Time ${HR820.chgType === 'WORKING_HOURS_CHANGE' ? '' : '*'}</label>
                    <input id="hr820ChgOut" class="filter700-input" style="width:100%;" placeholder="e.g. 7:30 PM" value="${esc(!isNewJoin && selectedEmp ? (selectedEmp.outTime || '7:30 PM') : '6:30 PM')}" />
                  </div>
                  <div>
                    <label style="font-size:11px;font-weight:800;color:#334155;">New Daily Working Hours *</label>
                    <input id="hr820ChgHrs" type="number" step="0.5" class="filter700-input" style="width:100%;" value="${!isNewJoin && selectedEmp ? (selectedEmp.dailyHours || 9) : 9}" />
                  </div>
                ` : ''}

                ${(isSalRev || isNewJoin) ? `
                  <div>
                    <label style="font-size:11px;font-weight:800;color:#059669;">Proposed Monthly Salary (₹) ${isSalRev ? '*' : ''}</label>
                    <input id="hr820ChgSal" type="number" class="filter700-input" style="width:100%;font-weight:800;border-color:#86efac;background:#f0fdf4;" placeholder="Enter Monthly Salary in ₹" value="${(isSalRev && selectedEmp && selectedEmp.monthlyBaseSalaryRs) ? selectedEmp.monthlyBaseSalaryRs : ''}" />
                  </div>
                ` : ''}

                <div>
                  <label style="font-size:11px;font-weight:800;color:#334155;">Effective Date *</label>
                  <input id="hr820ChgEffDate" type="date" class="filter700-input" style="width:100%;" value="${new Date().toISOString().slice(0, 10)}" />
                </div>

                <div style="grid-column:span 2;">
                  <label style="font-size:11px;font-weight:800;color:#334155;">Reason / Approval Justification *</label>
                  <input id="hr820ChgReason" class="filter700-input" style="width:100%;" placeholder="Enter reason, batch coverage details, or increment approval note..." />
                </div>
              </div>

              <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;">
                <div style="font-size:11.5px;color:#475569;">
                  ${!isNewJoin && selectedEmp ? `Current Master Record: <strong>${esc(selectedEmp.fullName)}</strong> · Shift: <strong>${esc(selectedEmp.workTiming || '—')} (${selectedEmp.dailyHours}h)</strong>${showSal ? ` · Base Salary: <strong>${fmtInr(selectedEmp.monthlyBaseSalaryRs)}</strong>` : ''}` : 'New employee will be standardized to CITY - First Name Last Name automatically.'}
                </div>
                <button class="btn700 btn700-blue" onclick="window.submitEmployeeChangeReqV820()">📨 Submit Employee Update Request</button>
              </div>
            </div>
          ` : `<div style="padding:10px 12px;border-radius:10px;background:#eff6ff;color:#1e40af;font-size:12px;font-weight:700;">👁️ ${esc(perms.tierLabel)} — Viewing all Employee Change Requests &amp; approval statuses (Read-Only).</div>`}
        </div>

        <div class="card700">
          <h3 style="margin:0 0 10px;font-size:17px;font-weight:900;">📋 Employee Update Verification &amp; Approval Queue (${(d.changeRequests || []).length})</h3>
          <div class="tbl700-wrap">
            <table class="tbl700 smyk-stu360-table" data-smyk-stu360-table="1">
              <thead>
                <tr>
                  <th>Request ID</th>
                  <th>Update Category</th>
                  <th>Employee &amp; Branch</th>
                  <th>Current → Proposed Change</th>
                  <th>Effective Date &amp; Reason</th>
                  <th>Status</th>
                  <th>Authorized Action</th>
                </tr>
              </thead>
              <tbody>
                ${(d.changeRequests || []).map(c => {
                  const isPendHr = c.status === 'PENDING_HR_APPROVAL';
                  const isPendCmd = c.status === 'PENDING_CMD_SALARY_APPROVAL';
                  const isSal = c.requestType === 'SALARY_REVISION';
                  return `<tr style="${isPendCmd ? 'background:#fef2f2;' : (isPendHr ? 'background:#eff6ff;' : '')}">
                    <td><code>${esc(c.requestId)}</code><div style="font-size:10.5px;color:#64748b;">${esc(c.createdAtIst)}</div></td>
                    <td><span class="sev710-pill ${isSal ? 'sev710-warn' : 'sev710-info'}">${esc(c.requestType)}</span></td>
                    <td><strong>${esc(c.fullName)}</strong><div style="font-size:11px;color:#64748b;">${esc(c.empCode || 'NEW')} · ${esc(c.branch)}</div></td>
                    <td>
                      <div style="font-size:11px;color:#64748b;">From: ${esc(c.oldValueSummary)}</div>
                      <div style="font-size:12px;font-weight:800;color:#0f172a;">To: ${esc(c.newValueSummary)}</div>
                    </td>
                    <td>
                      <strong>Eff: ${esc(c.effectiveDate)}</strong>
                      <div style="font-size:11px;color:#475569;">${esc(c.reason)}</div>
                      <div style="font-size:10.5px;color:#64748b;">By: ${esc(c.submittedBy)}${c.verifiedBy ? ` · Verified: ${esc(c.verifiedBy)}` : ''}</div>
                    </td>
                    <td><span class="sev710-pill ${c.status === 'APPROVED' ? 'sev710-ok' : (c.status === 'REJECTED' ? 'sev710-err' : 'sev710-warn')}">${esc(c.status)}</span></td>
                    <td style="white-space:nowrap;">
                      ${(isSal && (isPendHr || isPendCmd)) ? (
                        canFinalSal
                          ? `<button class="btn700 btn700-emerald" style="padding:4px 9px;font-size:11px;" onclick="window.decideEmployeeChangeReqV820('${esc(c.requestId)}','APPROVE')">✓ CMD Final Approve ₹</button>
                             <button class="btn700 btn700-soft" style="padding:4px 8px;font-size:11px;color:#dc2626;" onclick="window.decideEmployeeChangeReqV820('${esc(c.requestId)}','REJECT')">✕</button>`
                          : (canWrite && isPendHr
                              ? `<button class="btn700 btn700-blue" style="padding:4px 9px;font-size:11px;" onclick="window.decideEmployeeChangeReqV820('${esc(c.requestId)}','VERIFY_FORWARD_CMD')">✓ Verify → CMD</button>`
                              : '<span style="font-size:11px;font-weight:800;color:#b91c1c;">⏳ Awaiting CMD Sign-Off</span>')
                      ) : (!isSal && isPendHr && canWrite) ? `
                        <button class="btn700 btn700-emerald" style="padding:4px 9px;font-size:11px;" onclick="window.decideEmployeeChangeReqV820('${esc(c.requestId)}','APPROVE')">✓ Approve → Master</button>
                        <button class="btn700 btn700-soft" style="padding:4px 8px;font-size:11px;color:#dc2626;" onclick="window.decideEmployeeChangeReqV820('${esc(c.requestId)}','REJECT')">✕</button>
                      ` : (c.approvedBy ? `<span style="font-size:11px;color:#059669;font-weight:700;">✓ ${esc(c.approvedBy)}</span>` : '—')}
                    </td>
                  </tr>`;
                }).join('')}
              </tbody>
            </table>
          </div>
        </div>
      `;
    }

    // ========================================================================
    // TAB 6: APPROVED DATA LEDGER (Points 5.5, 6F & 7 — Permanent Audit Trail)
    // ========================================================================
    else if (sub === 'APPROVED_LEDGER') {
      const rows = getFilteredApprovedRows820(d);
      const cats = ['ALL', 'ONBOARDING_APPROVED', 'SALARY_REVISION', 'SHIFT_TIMING_CHANGE', 'WORKING_HOURS_CHANGE', 'NEW_JOINING', 'MASTER_MISMATCH_RESOLVED'];
      tabBodyHtml = `
        <div class="card700">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:12px;">
            <div>
              <h3 style="margin:0;font-size:18px;font-weight:900;">✅ Approved Data — Permanent Audit Trail of Onboarding, Salary, Shift &amp; Master Updates</h3>
              <div style="font-size:12px;color:#475569;">Every approved change automatically updates Centralized Master Data, Attendance &amp; Payroll and records the Approver &amp; Date/Time below.</div>
            </div>
            <button class="btn700 btn700-soft" onclick="window.exportHrCsvV820('APPROVED')">⬇ Export Approved Data CSV (${rows.length})</button>
          </div>

          <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px;">
            ${cats.map(c => `<button class="btn700 ${HR820.aprFilter === c ? 'btn700-blue' : 'btn700-soft'}" style="padding:5px 10px;font-size:11px;" onclick="window.setHrFilterV820('aprFilter','${c}')">${c === 'ALL' ? 'All Approved' : esc(c.replace(/_/g, ' '))}</button>`).join('')}
          </div>

          <div style="margin-bottom:12px;">
            <input class="filter700-input" style="width:100%;" placeholder="🔍 Search approved records by Employee Name, SMYK Code, Branch, Category, or Approver..." value="${esc(HR820.aprQ)}" oninput="window.handleMin3SearchV793(this,(v)=>{HR820.aprQ=v;return window.setHrFilterV820('aprQ',v);},'hr_ap_q',false)" />
          </div>

          <div class="tbl700-wrap" style="max-height:600px;overflow:auto;">
            <table class="tbl700">
              <thead>
                <tr>
                  <th>Approval ID</th>
                  <th>Category</th>
                  <th>Emp Code &amp; Employee</th>
                  <th>Branch</th>
                  <th>Previous → Approved New Details</th>
                  <th>Effective Date</th>
                  <th>Verified &amp; Approved By</th>
                </tr>
              </thead>
              <tbody>
                ${rows.map(a => `<tr>
                  <td><code>${esc(a.approvalId)}</code></td>
                  <td><span class="sev710-pill sev710-ok">${esc(a.category)}</span></td>
                  <td><strong>${esc(a.fullName)}</strong><div style="font-size:11px;color:#64748b;">${esc(a.empCode)}</div></td>
                  <td>${esc(a.branch)}</td>
                  <td>
                    <div style="font-size:11px;color:#64748b;">Before: ${esc(a.oldValue)}</div>
                    <div style="font-size:12px;font-weight:800;color:#059669;">Approved: ${esc(a.newValue)}</div>
                  </td>
                  <td><strong>${esc(a.effectiveDate)}</strong></td>
                  <td>
                    <strong style="color:#0f172a;">${esc(a.approvedBy)}</strong>
                    <div style="font-size:10.5px;color:#64748b;">${esc(a.approvedAtIst)}${a.verifiedBy && a.verifiedBy !== a.approvedBy ? ` · Ver: ${esc(a.verifiedBy)}` : ''}</div>
                  </td>
                </tr>`).join('')}
              </tbody>
            </table>
          </div>
        </div>
      `;
    }

    stage.innerHTML = `
      <div class="smyk700-subtab-tray" style="margin-bottom:12px;">
        ${canSeeAll ? `<button class="smyk700-subtab-btn ${sub === 'MASTER_DATA' ? 'active' : ''}" onclick="window.switchHrTabV820('MASTER_DATA')">🗂️ Master Data (${kp.activeMainDataEmployees || 194} Active / ${kp.totalMasterEmployees || 251})</button>` : ''}
        <button class="smyk700-subtab-btn ${sub === 'ATTENDANCE' ? 'active' : ''}" onclick="window.switchHrTabV820('ATTENDANCE')">⏱️ Attendance (${kp.dec26AttendanceRowsCount || 0})</button>
        <button class="smyk700-subtab-btn ${sub === 'PAYROLL' ? 'active' : ''}" onclick="window.switchHrTabV820('PAYROLL')">💰 Payroll (${kp.nov26PayrollRowsCount || 0})</button>
        ${canSeeAll ? `<button class="smyk700-subtab-btn ${sub === 'ONBOARDING_QUEUE' ? 'active' : ''}" onclick="window.switchHrTabV820('ONBOARDING_QUEUE')">🆕 Onboarding Data (${kp.pendingOnboardingCount || 0} Pending)</button>` : (onbConsoleV12143 ? `<button class="smyk700-subtab-btn ${sub === 'ONBOARDING_QUEUE' ? 'active' : ''}" onclick="window.switchHrTabV820('ONBOARDING_QUEUE')">🪪 Onboarding Approvals</button>` : '')}
        <button class="smyk700-subtab-btn ${sub === 'CHANGE_REQUESTS' ? 'active' : ''}" onclick="window.switchHrTabV820('CHANGE_REQUESTS')">📝 Update Requests (${(kp.pendingHrChangeRequestsCount || 0) + (kp.pendingCmdSalaryApprovalsCount || 0)})</button>
        ${canSeeAll ? `<button class="smyk700-subtab-btn ${sub === 'APPROVED_LEDGER' ? 'active' : ''}" onclick="window.switchHrTabV820('APPROVED_LEDGER')">✅ Approved Data (${kp.approvedLedgerCount || 0})</button>` : ''}
      </div>

      ${canSeeAll ? `
      <div class="bento700-grid" style="margin-bottom:14px;">
        <div class="bento700-card" style="border-top-color:#2563eb;cursor:pointer;" onclick="window.switchHrTabV820('MASTER_DATA','ACTIVE_MAIN')">
          <div style="font-size:11px;font-weight:800;">🗂️ CENTRALIZED MASTER DATA</div>
          <div style="font-size:23px;font-weight:900;margin:5px 0;color:#1d4ed8;">${kp.activeMainDataEmployees || 194} Active · ${kp.activeMainDataSlots || 282} Slots</div>
          <div style="font-size:11.5px;color:#059669;font-weight:700;">✓ ${kp.onboardedEmployeesCount || 192} Onboarded · 0 Truncated Rows</div>
        </div>
        <div class="bento700-card" style="border-top-color:#d97706;cursor:pointer;" onclick="window.switchHrTabV820('MASTER_DATA','MISMATCHES')">
          <div style="font-size:11px;font-weight:800;">⚠️ MAIN DATA vs SALARY SHEET</div>
          <div style="font-size:23px;font-weight:900;margin:5px 0;color:#b45309;">${kp.totalMismatchFlagsCount || 0} Flags (${kp.mismatchEmployeesCount || 0} Staff)</div>
          <div style="font-size:11.5px;color:#475569;">Click to review Hours, Rate &amp; SMYK Code diffs</div>
        </div>
        <div class="bento700-card" style="border-top-color:#e11d48;cursor:pointer;" onclick="window.switchHrTabV820('PAYROLL')">
          <div style="font-size:11px;font-weight:800;">💰 PAYROLL (5 LATES = 1 ABSENT)</div>
          <div style="font-size:22px;font-weight:900;margin:5px 0;color:#be123c;">${showSal && kp.nov26TotalNetPayableRs != null ? fmtInr(kp.nov26TotalNetPayableRs) : '5 Lates = 1 Absent'}</div>
          <div style="font-size:11.5px;color:#475569;">Nov-26 Net${showSal && kp.dec26MtdAccruedNetRs != null ? ` · Dec MTD: ${fmtInr(kp.dec26MtdAccruedNetRs)}` : ''}</div>
        </div>
        <div class="bento700-card" style="border-top-color:#7c3aed;cursor:pointer;" onclick="window.switchHrTabV820('CHANGE_REQUESTS')">
          <div style="font-size:11px;font-weight:800;">🔐 GOVERNANCE &amp; APPROVALS</div>
          <div style="font-size:20px;font-weight:900;margin:5px 0;color:#6d28d9;">${canFinalSal ? '✓ CMD Full Authority' : (canWrite ? '✓ Rakesh HR Write' : '👁️ Read-Only View')}</div>
          <div style="font-size:11.5px;color:#475569;">${pendingTotal} Pending Queue · ${kp.approvedLedgerCount || 0} Approved Logs</div>
        </div>
      </div>
      ` : ''}

      ${tabBodyHtml}
    `;
    if (onbConsoleV12143 && sub === 'ONBOARDING_QUEUE' && typeof window.renderOnboardingConsoleV12143 === 'function') {
      const onbHost = stage.querySelector('#smyk12143OnbConsoleHost');
      if (onbHost) window.renderOnboardingConsoleV12143(onbHost);
    }
  }

  window.loadV12128HubModule = function () {
    if (window.renderPartnersVerticalV12128) return Promise.resolve();
    if (window.__smykV12128HubLoadPromise) return window.__smykV12128HubLoadPromise;
    window.__smykV12128HubLoadPromise = new Promise(function (resolve) {
      var meta12128 = document.querySelector('meta[name="samyak-lazy-module"][data-module="v12128-hub"]');
      var s = document.createElement('script');
      s.src = (meta12128 && meta12128.getAttribute('content')) || '/portal-cdn/v260/samyak-v12128-partners-expenses-sitemap.js?v=12140&t=12150';
      s.onload = function () { resolve(); };
      s.onerror = function () { resolve(); };
      document.head.appendChild(s);
    });
    return window.__smykV12128HubLoadPromise;
  };

  // v12.1.28: Persistent Collapsible Portal Sitemap Footer (100% Role-Accessible Module Links Grouped by Vertical)
  window.renderPortalSitemapFooterV12128 = function (viewerObj) {
    if (typeof document === 'undefined' || !document.body) return;
    var v = viewerObj || (STATE.bootstrap && STATE.bootstrap.viewer) || STATE.viewer || {};
    var em = String(STATE.previewEmail || v.email || STATE.email || '').trim().toLowerCase();
    var isCmd = Boolean(v.isEffectiveCmd || v.isCmd);
    var isAdmin = Boolean(isCmd || v.isSubAdmin || ['monikasain223@gmail.com', 'smilewithmahak@gmail.com', 'meghnagupta@samyakinfotech.com'].includes(em));
    var isPartner = Boolean(v.isPartner);
    var isPartnerSup = ['priyankajoshi.samyak@gmail.com', 'priyanka@samyakinfotech.com', 'pkg70431@gmail.com', 'jpriyanka8561@gmail.com', 'ggoyal75top@gmail.com', 'girish.goyal@samyakinfotech.com'].includes(em);
    var isFranSales = Boolean(!isPartner && !isPartnerSup && (isAdmin || v.isFranchiseTeam || v.isFranchiseTeamMember));
    var isAcc = Boolean(!isPartner && (isAdmin || v.isAccounts || v.isAudit));
    var isHr = Boolean(!isPartner && (isAdmin || v.isHr || ['rklodi95@gmail.com', 'hr@samyakinfotech.com'].includes(em)));
    var isHiring = Boolean(!isPartner && (isAdmin || v.isHiringTeam || isHr));

    var groups = [
      {
        title: 'Core Operations',
        links: [
          ['🔥 Leads', "window.navV700('LEADS')"],
          ['🎓 Students & Admissions', "window.navV700('STUDENTS','DIRECTORY')"],
          ['📅 Attendance & Batches', "window.navV700('STUDENTS','ATTENDANCE_QA')"],
          ['🎓 Academic QA', "window.navV700('STUDENTS','ACADEMIC_QA')"],
          ['🏅 Certificates & Placements', "window.navV700('STUDENTS','CERTIFICATES')"],
          ['📚 Courses & Fees (399)', "window.navV700('STUDENTS','COURSES_FEES')"]
        ]
      },
      {
        title: 'Franchise & Partners',
        links: [
          ...(isFranSales ? [['🏢 Franchise (B2B CRM)', "window.navV700('FRANCHISE')"]] : []),
          ...((isAdmin || isPartnerSup || isPartner || isAcc) ? [['🤝 Partners Hub', "window.navV700('PARTNERS')"]] : []),
          ...((isAdmin || isPartnerSup || isAcc) ? [['🏛️ Monthly Royalty Calc (R85)', "window.launchFranchiseRoyaltyCalcV12127&&window.launchFranchiseRoyaltyCalcV12127()"]] : [])
        ]
      },
      {
        title: 'People, Hiring & Accounts',
        links: [
          ...(isHiring ? [['💼 Hiring & Ready Bench', "window.navV700('HIRING')"]] : []),
          ...(isHr ? [['🪪 HR & Samyak Pulse', "window.navV700('HR')"]] : []),
          ...(isAcc ? [['🏦 Accounts & Expenses', "window.navV700('ACCOUNTS')"], ['💸 Recurring Expenses (Brand-Owned)', "window.navV700('ACCOUNTS','RECURRING_EXPENSES')"]] : []),
          ...(!isPartner ? [['📈 Digital Marketing & SEO', "window.navV700('DM')"]] : [])
        ]
      },
      {
        title: 'Governance, Help & Executive',
        links: [
          ...(isAdmin ? [['🛡️ Rules Control Center', "window.selectMenuTileV732('RULES_CONTROL',event)"], ['🌅 Automation & Sheet-Read Sunset', "window.openAutomationSheetSunsetV12130()"]] : []),
          ['❓ Help & 24-Day Training', "window.selectMenuTileV732('HELP_UNIFIED',event)"],
          ...(isCmd ? [['👑 MM Executive Hub', "window.selectMenuTileV732('MM_PERSONAL',event)"]] : [])
        ]
      }
    ].filter(g => g.links.length > 0);

    window.openAutomationSheetSunsetV12130 = async function () {
      if (typeof window.openCentralAutomationTabV1049 === 'function') {
        return window.openCentralAutomationTabV1049('SHEET_SUNSET');
      }
      var meta1049 = document.querySelector('meta[name="samyak-v1049-automation-help-bundle"]');
      if (meta1049 && meta1049.getAttribute('content')) {
        await new Promise(function (resolve) {
          var s = document.createElement('script');
          s.src = meta1049.getAttribute('content');
          s.onload = resolve;
          s.onerror = resolve;
          document.head.appendChild(s);
        });
      }
      if (typeof window.openCentralAutomationTabV1049 === 'function') {
        return window.openCentralAutomationTabV1049('SHEET_SUNSET');
      }
    };

    var footer = document.getElementById('smyk12128SitemapFooter');
    if (!footer) {
      footer = document.createElement('footer');
      footer.id = 'smyk12128SitemapFooter';
      footer.setAttribute('data-v12128-sitemap', '1');
      footer.style.cssText = 'margin:24px auto 72px;max-width:1360px;padding:12px 16px;border-radius:14px;background:var(--bg-card,#f8fafc);border:1px solid var(--border-subtle,#e2e8f0);font-family:system-ui,-apple-system,sans-serif;font-size:12px;color:var(--text-secondary,#475569);';
      document.body.appendChild(footer);
    }
    var collapsed = (typeof window.__SMYK_SITEMAP_COLLAPSED_V12128 === 'boolean') ? window.__SMYK_SITEMAP_COLLAPSED_V12128 : (function(){ try { return localStorage.getItem('smyk_sitemap_collapsed_v12128') !== '0'; } catch(_e){ return true; } })(); // v12.1.40: collapsed by default
    footer.innerHTML =
      '<div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;">' +
        '<div style="font-weight:900;color:var(--text-primary,#0f172a);">🗺️ Samyak One Portal Sitemap — Quick Jump to All Role-Accessible Modules</div>' +
        '<button type="button" id="smyk12128SitemapToggleBtn" style="padding:4px 10px;border-radius:999px;border:1px solid #cbd5e1;background:#fff;color:#0f172a;font-size:11px;font-weight:800;cursor:pointer;">' + (collapsed ? '▾ Expand Sitemap' : '▴ Collapse') + '</button>' +
      '</div>' +
      (collapsed ? '' : (
        '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:12px;margin-top:10px;padding-top:10px;border-top:1px solid #e2e8f0;">' +
          groups.map(function (g) {
            return '<div><div style="font-size:11px;font-weight:900;text-transform:uppercase;color:#64748b;margin-bottom:5px;">' + esc(g.title) + '</div>' +
              '<div style="display:flex;flex-direction:column;gap:4px;">' +
              g.links.map(function (lk) {
                return '<a href="#" onclick="event.preventDefault();' + lk[1] + ';" style="color:var(--text-primary,#1e293b);text-decoration:none;font-weight:700;font-size:12px;">' + lk[0] + '</a>';
              }).join('') + '</div></div>';
          }).join('') +
        '</div>'
      ));
    var tBtn = footer.querySelector('#smyk12128SitemapToggleBtn');
    if (tBtn) tBtn.onclick = function () {
      window.__SMYK_SITEMAP_COLLAPSED_V12128 = !collapsed; try { localStorage.setItem('smyk_sitemap_collapsed_v12128', collapsed ? '0' : '1'); } catch (_e) {} // v12.1.40
      window.renderPortalSitemapFooterV12128(v);
    };
  };

  window.loadPulseHrmsModuleV12127 = function () {
    if (window.mountSamyakPulseCockpitV12127) return Promise.resolve();
    if (window.__smykPulseHrmsLoadPromise) return window.__smykPulseHrmsLoadPromise;
    window.__smykPulseHrmsLoadPromise = new Promise(function (resolve) {
      var s = document.createElement('script');
      s.src = '/portal-cdn/v260/samyak-v12127-pulse-hrms-cockpit.js?v=12127';
      s.onload = function () { resolve(); };
      s.onerror = function () { resolve(); };
      document.head.appendChild(s);
    });
    return window.__smykPulseHrmsLoadPromise;
  };
  window.launchRakeshPulseVideoGuideV12127 = function (ev) {
    window.loadPulseHrmsModuleV12127().then(function () {
      if (typeof window.openRakeshPulseVideoGuideV12127 === 'function') {
        window.openRakeshPulseVideoGuideV12127(ev);
      }
    });
  };
  window.launchFranchiseRoyaltyCalcV12127 = function (targetEl) {
    window.loadPulseHrmsModuleV12127().then(function () {
      if (typeof window.openFranchiseRoyaltyCalculatorV12127 === 'function') {
        window.openFranchiseRoyaltyCalculatorV12127(targetEl);
      }
    });
  };

  window.renderHrStageV820 = async function (stage) {
    const vHr = (window.STATE && window.STATE.bootstrap && window.STATE.bootstrap.viewer) || {};
    const hrEm = String(vHr.email || '').trim().toLowerCase();
    const canSeeHr4 = Boolean(vHr.isEffectiveCmd || ['mmittal2000@gmail.com', 'rklodi95@gmail.com', 'hr@samyakinfotech.com', 'monikasain223@gmail.com', 'smilewithmahak@gmail.com', 'slsharma365@gmail.com'].includes(hrEm));
    if (!canSeeHr4) {
      stage.innerHTML = `<div class="card700"><h3>HR &amp; Payroll Restricted</h3><p>Corporate HR &amp; Payroll is strictly restricted to authorized HR &amp; Executive leadership.</p></div>`;
      return;
    }
    const d = await apiGet820('/api/v82/hr-master-suite');
    if (!d || d.ok === false) {
      stage.innerHTML = `<div id="smyk12127HrPulseCockpitHost" style="margin-bottom:14px;"></div><div class="card700"><h3>HR &amp; Payroll Notice</h3><p>${esc((d && d.error) || 'Corporate HR & Payroll is isolated from external Partner accounts.')}</p></div>`;
      window.loadPulseHrmsModuleV12127().then(() => window.mountSamyakPulseCockpitV12127 && window.mountSamyakPulseCockpitV12127('smyk12127HrPulseCockpitHost'));
      return;
    }
    HR820.data = d;
    paintHrWorkspaceV820(stage, d);
    // v12.1.27: Mount Unified Samyak Pulse HRMS & Attendance Cockpit cleanly at the top of HR & Payroll!
    const pulseHost = document.createElement('div');
    pulseHost.id = 'smyk12127HrPulseCockpitHost';
    pulseHost.style.marginBottom = '16px';
    stage.insertBefore(pulseHost, stage.firstChild);
    window.loadPulseHrmsModuleV12127().then(() => window.mountSamyakPulseCockpitV12127 && window.mountSamyakPulseCockpitV12127(pulseHost));
  };

  // Seamless hook into Samyak Apple OS stage router (preserves symbol renderHrStageV780 for Gate 26.10!)
  window.renderHrStageV780 = window.renderHrStageV820;
})();
