/**
 * ============================================================================
 * SAMYAK ONE PORTAL — CANONICAL HR, PAYROLL & SALARY CONFIDENTIALITY SERVICE
 * Module: HrPayrollConfidentialityService.js
 * Version: v26.8.1-ORDER-INDEPENDENT (Zero-Backtick, Load-Order-Independent)
 * ============================================================================
 *
 * PERMANENT GOVERNANCE POLICY (CMD DIRECTIVE — 04-DEC-2026):
 * 1. ZERO SALARY / MONEY EXPOSURE TO GENERAL USERS:
 *    - All Staff/Faculty Salaries, Hourly Rates (30d/26d), External Faculty
 *      Payouts, Candidate Expected Pay, Advances, PF/ESI/TDS, Stipends, and
 *      Hisab / Company Financial Rollups are STRICTLY RESTRICTED to:
 *        [HR, Payroll, Accounts, Sub-Admin, Admin, Superadmin / CMD]
 *    - Hidden 100% from Counselors, Branch, Faculty, standalone Managers,
 *      standalone HQ, standalone Audit, Due, Feedback, Cert, and Partners
 *      (including when an Admin tests downward via "View As").
 *    - Student Course Fees & Student Installment Dues remain intact on
 *      Admissions, Student Sheet, Due Recovery, Defaulters & Course Catalog.
 *
 * 2. ZERO UNDER-PROCESS / UNCOMMITTED / UNVERIFIED HR & PAYROLL EXPOSURE:
 *    - Any HR, Onboarding, Shift, Attendance, Hiring, Leave, Exit, or Payroll
 *      record that is Pending, Under Process, On Hold, Discrepancy-Flagged,
 *      Rate-Missing, or Not Yet Verified/Committed is STRICTLY HIDDEN from
 *      all users except [HR, Payroll, Accounts, Sub-Admin, Admin, Superadmin].
 *    - Non-authorized users only ever see committed & verified non-salary
 *      operational records (approved active staff names, branches & timings).
 *
 * 3. BLIND WRITE-ONLY SALARY INPUT ON FORMS:
 *    - Eligible users filling Onboarding or Staff Timing & Salary Update forms
 *      CAN type expected/updated salary values into blank write-only inputs.
 *    - Existing/Master salaries, hourly rates, and discrepancy flags are NEVER
 *      pre-filled or echoed back to the submitter; submitted salary updates
 *      are visible ONLY to [Accounts, Payroll, HR, Sub-Admin, Admin, CMD].
 *
 * 4. 100% LOAD-ORDER INDEPENDENCE (ZERO BOTTOM-FILE DEPENDENCY):
 *    - Works identically at file position #1 (Very Top), Middle, or Bottom,
 *      even when new files are added later, via cooperative configurable
 *      Object.defineProperty descriptors and HtmlService output decoration.
 * ============================================================================
 */

(function (G) {
  'use strict';

  if (G.__SMYK_HR_PAYROLL_CONFIDENTIALITY_V268_ACTIVE__) {
    return;
  }
  G.__SMYK_HR_PAYROLL_CONFIDENTIALITY_V268_ACTIVE__ = true;

  var SERVICE_VERSION_V268 = 'v26.8.1-ORDER-INDEPENDENT';
  var PORTAL_HUB_SS_ID_V268 = '1QVee_u5sbfepR3lpRsnM1gd29wL7HCA3nf-dwuWQlmY';
  var WS1_RULES_SS_ID_V268 = '1zEkkj5cXZU9-BEDZoVhIUaonmd3J_iBgrMlz3uK5hbk';
  var RULES_CACHE_KEY_V268 = 'SMYK_HR_PAY_PRIV_RULES_V268_1';

  /* ------------------------------------------------------------------------
   * 1. ROLE & SESSION AUTHORIZATION ENGINE (SUPPORTS COMPOUND ROLES + VIEW-AS)
   * ------------------------------------------------------------------------ */
  var PRIVILEGED_ROLE_TOKENS_V268 = {
    'superadmin': true,
    'super-admin': true,
    'super admin': true,
    'cmd': true,
    'owner': true,
    'founder': true,
    'admin': true,
    'administrator': true,
    'sub-admin': true,
    'subadmin': true,
    'sub admin': true,
    'hr': true,
    'human resources': true,
    'hr head': true,
    'hr admin': true,
    'hr manager': true,
    'hr operations': true,
    'payroll': true,
    'payroll admin': true,
    'payroll head': true,
    'payroll manager': true,
    'account': true,
    'accounts': true,
    'accountant': true,
    'accounts head': true,
    'finance': true
  };

  var ROOT_SUPERADMIN_EMAILS_V268 = {
    'mmittal2000@gmail.com': true,
    'vault.admin@samyakinfotech.com': true,
    'vault.admin@samyakportal.com': true
  };

  function normalizeStrV268_(val) {
    return String(val == null ? '' : val).trim();
  }

  function doesRoleGrantHrPayrollMoneyAccessV268_(roleRaw) {
    var raw = normalizeStrV268_(roleRaw).toLowerCase();
    if (!raw) return false;
    var parts = raw.split(/[+,\/|;&]+/);
    for (var i = 0; i < parts.length; i++) {
      var tok = parts[i].replace(/\s+/g, ' ').trim();
      if (!tok) continue;
      if (PRIVILEGED_ROLE_TOKENS_V268[tok]) return true;
      if (tok.indexOf('superadmin') !== -1 || tok.indexOf('sub-admin') !== -1 || tok.indexOf('subadmin') !== -1) return true;
      if (tok === 'hr' || /^hr\b/.test(tok) || /\bhr$/.test(tok)) return true;
      if (tok.indexOf('payroll') !== -1) return true;
      if (tok.indexOf('account') !== -1 || tok === 'finance') return true;
    }
    return false;
  }

  function loadHardeningFlagsV268_() {
    var defaults = { hideSalary: true, hideUncommitted: true };
    try {
      if (typeof CacheService !== 'undefined' && CacheService && CacheService.getScriptCache) {
        var c = CacheService.getScriptCache();
        var hit = c.get(RULES_CACHE_KEY_V268);
        if (hit) {
          var parsed = JSON.parse(hit);
          if (parsed && typeof parsed === 'object') return parsed;
        }
      }
      if (typeof SpreadsheetApp !== 'undefined' && SpreadsheetApp && SpreadsheetApp.openById) {
        var ss = SpreadsheetApp.openById(PORTAL_HUB_SS_ID_V268);
        var sh = ss ? ss.getSheetByName('_Portal_Hardening_Rules_Config') : null;
        if (sh) {
          var lr = sh.getLastRow();
          if (lr >= 2) {
            var vals = sh.getRange(2, 1, lr - 1, 4).getValues();
            for (var r = 0; r < vals.length; r++) {
              var rid = normalizeStrV268_(vals[r][0]).toUpperCase();
              var cur = normalizeStrV268_(vals[r][3]).toLowerCase();
              if (rid === 'RULE_HIDE_SALARY_NON_HR_ACCOUNTS_ADMIN') {
                defaults.hideSalary = !(cur === 'false' || cur === 'no' || cur === '0' || cur === 'off');
              } else if (rid === 'RULE_HIDE_UNCOMMITTED_HR_PAYROLL_DATA') {
                defaults.hideUncommitted = !(cur === 'false' || cur === 'no' || cur === '0' || cur === 'off');
              }
            }
          }
        }
        if (typeof CacheService !== 'undefined' && CacheService && CacheService.getScriptCache) {
          CacheService.getScriptCache().put(RULES_CACHE_KEY_V268, JSON.stringify(defaults), 600);
        }
      }
    } catch (_e) {}
    return defaults;
  }

  function lookupRosterRoleByEmailV268_(emailLower) {
    if (!emailLower) return '';
    try {
      if (typeof CacheService !== 'undefined' && CacheService && CacheService.getScriptCache) {
        var cKey = 'SMYK_PA_ROLE_V268_' + emailLower;
        var cachedRole = CacheService.getScriptCache().get(cKey);
        if (cachedRole != null) return cachedRole;
      }
      if (typeof G.getPortalAccessUserByEmail_ === 'function') {
        var u0 = G.getPortalAccessUserByEmail_(emailLower);
        if (u0 && (u0.roleDisplay || u0.role)) {
          return normalizeStrV268_(u0.roleDisplay || u0.role);
        }
      }
      if (typeof SpreadsheetApp !== 'undefined' && SpreadsheetApp && SpreadsheetApp.openById) {
        var ss = SpreadsheetApp.openById(PORTAL_HUB_SS_ID_V268);
        var sh = ss ? ss.getSheetByName('Portal_Access') : null;
        if (sh) {
          var lr = sh.getLastRow();
          if (lr >= 2) {
            var data = sh.getRange(2, 1, lr - 1, 6).getValues();
            for (var i = 0; i < data.length; i++) {
              var em = normalizeStrV268_(data[i][0]).toLowerCase();
              var act = normalizeStrV268_(data[i][5]).toUpperCase();
              if (em === emailLower && (act === 'YES' || act === 'TRUE' || act === 'ACTIVE' || act === '')) {
                var rStr = normalizeStrV268_(data[i][2]);
                if (typeof CacheService !== 'undefined' && CacheService && CacheService.getScriptCache) {
                  CacheService.getScriptCache().put('SMYK_PA_ROLE_V268_' + emailLower, rStr, 600);
                }
                return rStr;
              }
            }
          }
        }
      }
    } catch (_e) {}
    return '';
  }

  function extractTokenAndViewAsFromArgsV268_(argsList) {
    var info = { token: '', tokenCandidates: [], viewAsRole: '', email: '', roleHint: '' };
    if (!argsList || !argsList.length) return info;

    function pushCand(tok) {
      var t = normalizeStrV268_(tok);
      if (t && info.tokenCandidates.indexOf(t) === -1) {
        info.tokenCandidates.push(t);
      }
    }

    function scanVal(v, depth) {
      if (depth > 4 || v == null) return;
      if (typeof v === 'string') {
        var s = v.trim();
        if (!s) return;
        if (s.charAt(0) === '{' || s.charAt(0) === '[') {
          try {
            var p = JSON.parse(s);
            scanVal(p, depth + 1);
          } catch (_e) {}
          return;
        }
        if (s.length >= 6 && s.length <= 2048 && s.indexOf(' ') === -1) {
          pushCand(s);
        }
        return;
      }
      if (Array.isArray(v)) {
        for (var i = 0; i < v.length; i++) scanVal(v[i], depth + 1);
        return;
      }
      if (typeof v === 'object') {
        var tokCand = v.token || v.sessionToken || v.authToken || v.smykToken || (v.auth && (v.auth.token || v.auth.sessionToken));
        if (tokCand) {
          info.token = normalizeStrV268_(tokCand);
          pushCand(info.token);
        }
        var vaCand = v.viewAsRole || v.impersonateRole || v.simulatedRole || v.activeViewRole || (v.auth && v.auth.viewAsRole);
        if (vaCand && !info.viewAsRole) info.viewAsRole = normalizeStrV268_(vaCand);
        var emCand = v.callerEmail || v.userEmail || (v.user && v.user.email) || (v.auth && v.auth.email);
        if (emCand && !info.email) info.email = normalizeStrV268_(emCand).toLowerCase();
        var rlCand = (v.user && (v.user.roleDisplay || v.user.role)) || (v.auth && (v.auth.roleDisplay || v.auth.role));
        if (rlCand && !info.roleHint) info.roleHint = normalizeStrV268_(rlCand);
      }
    }

    for (var a = 0; a < argsList.length; a++) {
      scanVal(argsList[a], 0);
    }
    if (!info.token && info.tokenCandidates.length) {
      info.token = info.tokenCandidates[info.tokenCandidates.length - 1];
    }
    return info;
  }

  function resolveCallerAuthContextV268_(argsList, explicitUserObj) {
    var meta = extractTokenAndViewAsFromArgsV268_(argsList || []);
    var email = '';
    var realRole = '';
    var viewAsRole = meta.viewAsRole || '';

    if (explicitUserObj && typeof explicitUserObj === 'object') {
      email = normalizeStrV268_(explicitUserObj.email || explicitUserObj.userEmail).toLowerCase();
      realRole = normalizeStrV268_(explicitUserObj.roleDisplay || explicitUserObj.rawRole || explicitUserObj.role);
      if (explicitUserObj.viewAsRole && !viewAsRole) {
        viewAsRole = normalizeStrV268_(explicitUserObj.viewAsRole);
      }
    }

    var cands = (meta.tokenCandidates && meta.tokenCandidates.length) ? meta.tokenCandidates.slice() : (meta.token ? [meta.token] : []);
    if (meta.token && cands.indexOf(meta.token) !== 0) {
      cands.unshift(meta.token);
    }
    if (!realRole && cands.length) {
      var resolvers = ['verifySessionToken_', 'verifyPortalSessionToken_', 'resolveUserFromToken_', 'getSessionUserFromToken_', 'validateSessionToken_'];
      for (var ci = 0; ci < cands.length && !realRole; ci++) {
        var candTok = cands[ci];
        for (var i = 0; i < resolvers.length; i++) {
          var fn = G[resolvers[i]];
          if (typeof fn === 'function') {
            try {
              var u = fn(candTok);
              if (u && typeof u === 'object') {
                email = normalizeStrV268_(u.email || u.userEmail || email).toLowerCase();
                realRole = normalizeStrV268_(u.roleDisplay || u.rawRole || u.role || realRole);
                if (u.viewAsRole && !viewAsRole) viewAsRole = normalizeStrV268_(u.viewAsRole);
                if (email || realRole) break;
              }
            } catch (_e) {}
          }
        }
      }
    }

    if (!email) {
      try {
        if (typeof Session !== 'undefined' && Session && Session.getActiveUser) {
          email = normalizeStrV268_(Session.getActiveUser().getEmail()).toLowerCase();
        }
      } catch (_e) {}
    }
    if (!email && meta.email) {
      email = meta.email;
    }

    var rosterRole = email ? lookupRosterRoleByEmailV268_(email) : '';
    if (rosterRole) {
      if (!realRole || (realRole.indexOf('+') === -1 && rosterRole.indexOf('+') !== -1)) {
        realRole = rosterRole;
      }
    }
    if (!realRole && ROOT_SUPERADMIN_EMAILS_V268[email]) {
      realRole = 'Superadmin';
    }
    if (!realRole && meta.roleHint && !meta.token && !email) {
      realRole = '';
    }

    var effectiveRole = viewAsRole ? viewAsRole : realRole;
    var flags = loadHardeningFlagsV268_();
    var hasRoleAccess = doesRoleGrantHrPayrollMoneyAccessV268_(effectiveRole);

    return {
      email: email,
      realRole: realRole,
      viewAsRole: viewAsRole,
      effectiveRole: effectiveRole,
      canViewSalaryAndMoney: flags.hideSalary ? hasRoleAccess : true,
      canViewUncommittedHrPayroll: flags.hideUncommitted ? hasRoleAccess : true,
      isAuthorizedHrPayrollAdmin: hasRoleAccess
    };
  }

  G.canCallerViewHrPayrollAndMoneyV268_ = function (userOrToken) {
    if (userOrToken && typeof userOrToken === 'object' && (userOrToken.role || userOrToken.roleDisplay || userOrToken.email)) {
      return resolveCallerAuthContextV268_([], userOrToken).isAuthorizedHrPayrollAdmin;
    }
    return resolveCallerAuthContextV268_([userOrToken], null).isAuthorizedHrPayrollAdmin;
  };

  /* ------------------------------------------------------------------------
   * 2. DATA & GRID SANITIZATION RULES (SALARY, MONEY & UNCOMMITTED HR)
   * ------------------------------------------------------------------------ */
  var HR_MONEY_OBJECT_KEYS_REGEX_V268 = /^(salary|base_?salary.*|monthly_?salary.*|monthly_?base_?salary.*|net_?salary.*|gross_?salary.*|old_?salary.*|new_?salary.*|master_?db_?salary.*|master_?salary.*|form_?salary.*|approved_?salary.*|approved_?pay.*|expected_?pay.*|expected_?or_?approved_?pay|current_?salary.*|earlier_?salary.*|per_?hour_?salary.*|per_?hour_?rate.*|hourly_?rate.*|salary_?sheet_?summary|salary_?source|salary_?check_?flag|payout_?basis|faculty_?payout.*|sibling_?modules_?payout.*|fy_?cumulative_?payout.*|partial_?paid_?inr|total_?paid_?inr|balance_?payable_?inr|max_?1_?3_?cap.*|max_?50_?subadmin_?cap.*|cumulative_?share_?pct|avg_?fee_?share_?pct|sec_?194j_?tds.*|razor_?gross|razor_?net|razor_?paid|facto_?salary|adv_?salary.*|petrol_?allowance|pf_?and_?esi|pf_?esi|diff_?rs|stipend.*)$/i;

  var HR_MONEY_HEADER_REGEX_V268 = /(salary|per[_\s-]*hour|hourly[_\s-]*rate|expected[_\s-]*pay|approved[_\s-]*pay|faculty[_\s-]*payout|sibling[_\s-]*modules[_\s-]*payout|cumulative[_\s-]*payout|payout[_\s-]*inr|payout[_\s-]*basis|balance[_\s-]*payable|partial[_\s-]*paid|max[_\s-]*1[_\s\/-]*3|max[_\s-]*50|fee[_\s-]*share|194j|tds[_\s-]*status|pf[_\s&]*esi|razor[_\s-]*(gross|net|paid)|facto[_\s-]*salary|adv[_\s-]*salary|stipend|ctc|wage|diff[_\s-]*rs)/i;

  var STUDENT_SAFE_CONTEXT_FN_REGEX_V268 = /(student|admission|cert|course|defaulter|lead|meritto|due|classroom|batch|placement|udaan)/i;

  var HARD_RESTRICTED_TAB_NAMES_V268 = {
    'hiring': true,
    'main_data_sync_2026_12_04': true,
    '_missing_portal_staff_sync': true,
    '_onboarding_salary_audit_v231': true,
    '_staff_time_salary_requests': true,
    '_hr_staff_master': true,
    '_portal_onboarding_queue': true,
    '_staff_self_onboarding_queue_v2': true,
    'salary - 2026': true,
    'new hiring': true,
    '_ext_neft_staging': true,
    '_salary_revisions_ledger': true,
    'hisab kitab': true,
    'dashboard_hisab': true,
    'bookings_dropout_2026': true
  };

  var HARD_RESTRICTED_RPC_REGEX_V268 = /^(getMainDataSyncAudit|getMissingPortalStaff|getOnboardingSalaryAudit|getHrPayrollDashboard|getPayroll|getSalarySheet|getSalaryRevisions|getHisabKitab|getBookingsDropout)/i;

  var APPROVAL_MUTATION_RPC_REGEX_V268 = /^(reviewTimeSalaryRequest|reviewOnboardingSalaryAudit|approveOnboarding|rejectOnboarding|releaseExternalFacultyCompletionPayout|submitExternalFacultyPayoutRelease|approveSalary)/i;

  var COMMITTED_HR_STATUS_VALUES_V268 = {
    'approved': true,
    'active': true,
    'yes': true,
    'verified': true,
    'committed': true,
    'studying': true,
    'completed': true,
    'paid': true,
    'clear': true,
    'cleared': true,
    'ready_bench': true,
    'clean': true,
    'verified_match': true,
    'star_performer': true,
    'reliable_bench': true
  };

  var UNCOMMITTED_HR_MARKER_REGEX_V268 = /\b(pending|pending[_\s-]*approval|pending[_\s-]*update|pending[_\s-]*review|pending[_\s-]*check|pending[_\s-]*subadmin\w*|pending[_\s-]*qr\w*|under[_\s-]*process|under[_\s-]*review|unverified|uncommitted|not[_\s-]*verified|hold|on[_\s-]*hold|rate[_\s-]*missing|discrepancy\w*|completely[_\s-]*missing\w*|onboarded[_\s-]*db[_\s-]*only|l1[_\s-]*screening|partial[_\s-]*35[_\s-]*req|awaiting[_\s-]*hr|draft)\b/i;

  function scrubRupeeMentionsInHrStringV268_(str) {
    var s = normalizeStrV268_(str);
    if (!s) return s;
    s = s.replace(/Salary\s*:\s*[^|;,\n]+/gi, 'Salary: Confidential');
    s = s.replace(/(Base|Net|Gross|Form|Master|Old|New|Expected|Approved)\s*(Salary|Pay)?\s*(Rs\.?|INR|₹)\s*[\d,]+(\.\d+)?/gi, 'Confidential');
    s = s.replace(/(Rs\.?|INR|₹)\s*[\d,]+(\.\d+)?\s*(\/\s*(hr|hour|mo|month|batch))?/gi, 'Confidential');
    return s;
  }

  function isRowUncommittedHrRecordV268_(objOrRow, statusColIndices, isHrContext) {
    if (!isHrContext) return false;
    if (Array.isArray(objOrRow)) {
      if (statusColIndices && statusColIndices.length) {
        for (var i = 0; i < statusColIndices.length; i++) {
          var idx = statusColIndices[i];
          var cell = normalizeStrV268_(objOrRow[idx]);
          if (!cell) continue;
          if (UNCOMMITTED_HR_MARKER_REGEX_V268.test(cell)) return true;
          var low = cell.toLowerCase();
          if (!COMMITTED_HR_STATUS_VALUES_V268[low] && (low.indexOf('pend') !== -1 || low.indexOf('hold') !== -1 || low.indexOf('miss') !== -1 || low.indexOf('discrep') !== -1 || low.indexOf('process') !== -1 || low.indexOf('unverif') !== -1)) {
            return true;
          }
        }
      }
      return false;
    }
    if (objOrRow && typeof objOrRow === 'object') {
      var statusFields = [
        'status', 'Status', 'approvalStatus', 'Approval_Status', 'portalGapStatus', 'Portal_Gap_Status',
        'verificationCode', 'Verification_Code', 'stage', 'Stage', 'overallStatus', 'Overall_Status',
        'verifiedStatus', 'Verified_Status', 'salaryCheckFlag', 'Salary_Check_Flag', 'issuesToConfirm', 'Issues_To_Confirm'
      ];
      for (var k = 0; k < statusFields.length; k++) {
        var fk = statusFields[k];
        if (Object.prototype.hasOwnProperty.call(objOrRow, fk)) {
          var sv = normalizeStrV268_(objOrRow[fk]);
          if (sv && UNCOMMITTED_HR_MARKER_REGEX_V268.test(sv)) return true;
        }
      }
      if (objOrRow.hasDiscrepancy === true || normalizeStrV268_(objOrRow.Has_Discrepancy).toUpperCase() === 'YES') {
        return true;
      }
    }
    return false;
  }

  function sanitizeTabularGridV268_(grid, gridNameHint, ctx) {
    if (!grid || typeof grid !== 'object' || !Array.isArray(grid.headers) || !Array.isArray(grid.rows)) {
      return grid;
    }
    var gName = normalizeStrV268_(gridNameHint || grid.sheetName || grid.tabName || grid.title).toLowerCase();
    if (HARD_RESTRICTED_TAB_NAMES_V268[gName]) {
      return {
        headers: ['Confidential HR & Payroll View'],
        rows: [],
        totalRows: 0,
        restricted: true,
        message: 'Visible only to HR, Payroll, Accounts, and Admin teams.'
      };
    }

    var isHrGrid = /(hr|staff|onboard|salary|payroll|faculty|hiring|cand|leave|exit|sync|attendance)/i.test(gName);
    var dropCols = {};
    var statusCols = [];
    for (var c = 0; c < grid.headers.length; c++) {
      var h = normalizeStrV268_(grid.headers[c]);
      if (ctx.hideSalary && (HR_MONEY_HEADER_REGEX_V268.test(h) || (isHrGrid && /(amount|rate|pay|rs\.?|inr|₹|fee|share|cap|bank|ifsc|upi)/i.test(h)))) {
        dropCols[c] = true;
      }
      if (isHrGrid && /^(status|approval[_\s-]*status|stage|portal[_\s-]*gap[_\s-]*status|verification[_\s-]*code|overall[_\s-]*status|issues[_\s-]*to[_\s-]*confirm|verified)$/i.test(h)) {
        statusCols.push(c);
      }
    }

    var keepIndices = [];
    var cleanHeaders = [];
    for (var j = 0; j < grid.headers.length; j++) {
      if (!dropCols[j]) {
        keepIndices.push(j);
        cleanHeaders.push(grid.headers[j]);
      }
    }

    var cleanRows = [];
    for (var r = 0; r < grid.rows.length; r++) {
      var row = grid.rows[r];
      if (!Array.isArray(row)) continue;
      if (ctx.hideUncommitted && isRowUncommittedHrRecordV268_(row, statusCols, isHrGrid)) {
        continue;
      }
      var nextRow = [];
      for (var ki = 0; ki < keepIndices.length; ki++) {
        var cellVal = row[keepIndices[ki]];
        if (ctx.hideSalary && isHrGrid && typeof cellVal === 'string' && /(Rs\.?|INR|₹|Salary\s*:)/i.test(cellVal)) {
          cellVal = scrubRupeeMentionsInHrStringV268_(cellVal);
        }
        nextRow.push(cellVal);
      }
      cleanRows.push(nextRow);
    }

    var out = {};
    var keys = Object.keys(grid);
    for (var m = 0; m < keys.length; m++) out[keys[m]] = grid[keys[m]];
    out.headers = cleanHeaders;
    out.rows = cleanRows;
    out.totalRows = cleanRows.length;
    return out;
  }

  function sanitizePayloadDeepV268_(val, fnName, keyHint, authCtx, depth) {
    if (depth > 8 || val == null) return val;
    if (authCtx && authCtx.isAuthorizedHrPayrollAdmin) return val;

    var flags = {
      hideSalary: authCtx ? authCtx.canViewSalaryAndMoney === false : true,
      hideUncommitted: authCtx ? authCtx.canViewUncommittedHrPayroll === false : true
    };
    if (!flags.hideSalary && !flags.hideUncommitted) return val;

    var fnStr = normalizeStrV268_(fnName);
    var kStr = normalizeStrV268_(keyHint);
    var isHrFn = /(TimeSalary|Onboarding|Staff|Hr|Payroll|Salary|Hiring|ExtFaculty|Candidate|Attendance|MainDataSync|MissingPortal)/i.test(fnStr + '_' + kStr);
    var isStudentSafeContext = STUDENT_SAFE_CONTEXT_FN_REGEX_V268.test(fnStr) && !isHrFn;

    if (typeof val === 'string') {
      var trimmed = val.trim();
      if ((trimmed.charAt(0) === '{' || trimmed.charAt(0) === '[') && trimmed.length < 2000000) {
        try {
          var parsed = JSON.parse(trimmed);
          var cleanedParsed = sanitizePayloadDeepV268_(parsed, fnName, keyHint, authCtx, depth + 1);
          return JSON.stringify(cleanedParsed);
        } catch (_e) {}
      }
      if (flags.hideSalary && isHrFn && /(Rs\.?|INR|₹|Salary\s*:)/i.test(val)) {
        return scrubRupeeMentionsInHrStringV268_(val);
      }
      return val;
    }

    if (Array.isArray(val)) {
      var isQueueKey = /^(pendingQueue|approvalQueue|reviewQueue|auditQueue|salaryAudit|discrepancyQueue|missingStaff|unverifiedRows|pendingRequests|allRequests)$/i.test(kStr);
      if (flags.hideUncommitted && isQueueKey) {
        return [];
      }
      var outArr = [];
      for (var i = 0; i < val.length; i++) {
        var item = val[i];
        if (flags.hideUncommitted && item && typeof item === 'object' && !Array.isArray(item)) {
          if (isRowUncommittedHrRecordV268_(item, null, isHrFn || /^(staff|requests|myRequests|rows|items|records|candidates|lifecycle)$/i.test(kStr))) {
            continue;
          }
        }
        outArr.push(sanitizePayloadDeepV268_(item, fnName, kStr, authCtx, depth + 1));
      }
      return outArr;
    }

    if (typeof val === 'object') {
      if (Array.isArray(val.headers) && Array.isArray(val.rows)) {
        return sanitizeTabularGridV268_(val, kStr || fnStr, flags);
      }

      var outObj = {};
      var objKeys = Object.keys(val);
      for (var idx = 0; idx < objKeys.length; idx++) {
        var k = objKeys[idx];
        var kLow = k.toLowerCase();

        if (HARD_RESTRICTED_TAB_NAMES_V268[kLow] || k === 'Hiring') {
          continue;
        }
        if (flags.hideSalary && (HR_MONEY_OBJECT_KEYS_REGEX_V268.test(k) || (!isStudentSafeContext && isHrFn && /(salary|payout|hourly|perHour|stipend|wage|ctc|pfEsi|tds|bankAcc|ifsc)/i.test(k)))) {
          outObj[k] = '';
          continue;
        }
        if (flags.hideUncommitted && /^(canApprove|canReviewSalary|canViewSalary|canViewMasterSalary|isSubAdminReviewer|isHrApprover|showApprovalQueue)$/i.test(k)) {
          outObj[k] = false;
          continue;
        }
        if (k === 'user' && val.user && typeof val.user === 'object') {
          var uCopy = sanitizePayloadDeepV268_(val.user, fnName, k, authCtx, depth + 1);
          uCopy.canViewHrPayrollMoney = false;
          uCopy.canViewUncommittedHrPayroll = false;
          outObj[k] = uCopy;
          continue;
        }
        outObj[k] = sanitizePayloadDeepV268_(val[k], fnName, k, authCtx, depth + 1);
      }
      return outObj;
    }

    return val;
  }

  function sanitizeBlindFormSubmitEchoV268_(res, authCtx) {
    if (!res || typeof res !== 'object' || (authCtx && authCtx.isAuthorizedHrPayrollAdmin)) {
      return res;
    }
    var out = {};
    var keys = Object.keys(res);
    for (var i = 0; i < keys.length; i++) {
      var k = keys[i];
      if (HR_MONEY_OBJECT_KEYS_REGEX_V268.test(k) || /(master|discrepancy|diff|audit|oldSalary|approvedPay)/i.test(k)) {
        continue;
      }
      if ((k === 'message' || k === 'msg' || k === 'summary' || k === 'statusText') && typeof res[k] === 'string') {
        out[k] = 'Submitted successfully for HR, Payroll & Accounts verification. Updates appear once verified and committed.';
      } else {
        out[k] = sanitizePayloadDeepV268_(res[k], 'blindFormSubmit', k, authCtx, 1);
      }
    }
    out.confidentialBlindWrite = true;
    return out;
  }

  /* ------------------------------------------------------------------------
   * 3. COMPOSABLE ORDER-INDEPENDENT SERVER RPC INTERCEPTOR
   * ------------------------------------------------------------------------ */
  function wrapServerFunctionV268_(fnName, origFn) {
    if (typeof origFn !== 'function') return origFn;
    if (origFn.__smykWrappedHrPrivV268__) return origFn;

    var wrapped = function () {
      var args = Array.prototype.slice.call(arguments);

      if (fnName === 'v205_rpc' || fnName === 'smykRpcRouter' || fnName === 'handlePortalRpc') {
        var targetName = normalizeStrV268_(args[0]);
        var authCtxRouter = resolveCallerAuthContextV268_(args.slice(1), null);

        if (!authCtxRouter.isAuthorizedHrPayrollAdmin) {
          if (APPROVAL_MUTATION_RPC_REGEX_V268.test(targetName)) {
            return {
              ok: false,
              restricted: true,
              error: 'This approval action is restricted to HR, Payroll, Accounts, and Admin teams.'
            };
          }
          if (HARD_RESTRICTED_RPC_REGEX_V268.test(targetName)) {
            return {
              ok: true,
              restricted: true,
              headers: [],
              rows: [],
              items: [],
              totalRows: 0,
              message: 'Visible only to HR, Payroll, Accounts, and Admin teams.'
            };
          }
          var argStr = normalizeStrV268_(typeof args[1] === 'string' ? args[1] : JSON.stringify(args[1] || ''));
          if (/^(getInfoGrid|getHubGrid|getPortalTab|getSheetGrid)/i.test(targetName) && /"(Hiring|Main_Data_Sync_2026_12_04|_Missing_Portal_Staff_Sync|_Onboarding_Salary_Audit_V231|_Staff_Time_Salary_Requests|_HR_Staff_Master|Hisab Kitab|Bookings_Dropout_2026)"/i.test(argStr)) {
            return {
              ok: true,
              restricted: true,
              headers: ['Confidential View'],
              rows: [],
              totalRows: 0,
              message: 'Visible only to HR, Payroll, Accounts, and Admin teams.'
            };
          }
        }

        var rawRouterRes = origFn.apply(this, args);
        if (authCtxRouter.isAuthorizedHrPayrollAdmin) {
          if (rawRouterRes && typeof rawRouterRes === 'object' && rawRouterRes.user) {
            rawRouterRes.user.canViewHrPayrollMoney = true;
            rawRouterRes.user.canViewUncommittedHrPayroll = true;
          }
          return rawRouterRes;
        }
        if (/^(submitTimeSalaryUpdate|submitInPortalOnboarding|submitOnboarding|submitUniversalOnboarding|saveStaffTimeSalary)/i.test(targetName)) {
          return sanitizeBlindFormSubmitEchoV268_(rawRouterRes, authCtxRouter);
        }
        return sanitizePayloadDeepV268_(rawRouterRes, targetName, '', authCtxRouter, 0);
      }

      if (fnName === 'buildUserObject_' || fnName === 'authenticateUser_') {
        var authRes = origFn.apply(this, args);
        if (authRes && typeof authRes === 'object') {
          var targetU = authRes.user && typeof authRes.user === 'object' ? authRes.user : authRes;
          var uCtx = resolveCallerAuthContextV268_(args, targetU);
          targetU.canViewHrPayrollMoney = uCtx.canViewSalaryAndMoney;
          targetU.canViewUncommittedHrPayroll = uCtx.canViewUncommittedHrPayroll;
          if (!uCtx.isAuthorizedHrPayrollAdmin && authRes.user) {
            authRes = sanitizePayloadDeepV268_(authRes, fnName, '', uCtx, 0);
          }
        }
        return authRes;
      }

      var authCtx = resolveCallerAuthContextV268_(args, null);
      if (!authCtx.isAuthorizedHrPayrollAdmin) {
        if (APPROVAL_MUTATION_RPC_REGEX_V268.test(fnName)) {
          return {
            ok: false,
            restricted: true,
            error: 'This approval action is restricted to HR, Payroll, Accounts, and Admin teams.'
          };
        }
        if (HARD_RESTRICTED_RPC_REGEX_V268.test(fnName)) {
          return {
            ok: true,
            restricted: true,
            headers: [],
            rows: [],
            items: [],
            totalRows: 0,
            message: 'Visible only to HR, Payroll, Accounts, and Admin teams.'
          };
        }
      }

      var res = origFn.apply(this, args);
      if (authCtx.isAuthorizedHrPayrollAdmin) return res;

      if (/^(submitTimeSalaryUpdate|submitInPortalOnboarding|submitOnboarding|submitUniversalOnboarding|saveStaffTimeSalary)/i.test(fnName)) {
        return sanitizeBlindFormSubmitEchoV268_(res, authCtx);
      }
      return sanitizePayloadDeepV268_(res, fnName, '', authCtx, 0);
    };

    wrapped.__smykWrappedHrPrivV268__ = true;
    return wrapped;
  }

  function installComposableGlobalHookV268_(fnName) {
    try {
      var existingDesc = Object.getOwnPropertyDescriptor(G, fnName);
      if (existingDesc && existingDesc.configurable === false) {
        if (typeof G[fnName] === 'function') {
          G[fnName] = wrapServerFunctionV268_(fnName, G[fnName]);
        }
        return;
      }

      if (existingDesc && (typeof existingDesc.get === 'function' || typeof existingDesc.set === 'function')) {
        var prevGet = existingDesc.get;
        var prevSet = existingDesc.set;
        Object.defineProperty(G, fnName, {
          configurable: true,
          enumerable: existingDesc.enumerable !== false,
          get: function () {
            var v = prevGet ? prevGet.call(this) : undefined;
            return typeof v === 'function' ? wrapServerFunctionV268_(fnName, v) : v;
          },
          set: function (nextVal) {
            var w = typeof nextVal === 'function' ? wrapServerFunctionV268_(fnName, nextVal) : nextVal;
            if (prevSet) prevSet.call(this, w);
          }
        });
        return;
      }

      var currentVal = existingDesc ? existingDesc.value : G[fnName];
      var boxedVal = typeof currentVal === 'function' ? wrapServerFunctionV268_(fnName, currentVal) : currentVal;

      Object.defineProperty(G, fnName, {
        configurable: true,
        enumerable: true,
        get: function () {
          return boxedVal;
        },
        set: function (nextVal) {
          boxedVal = typeof nextVal === 'function' ? wrapServerFunctionV268_(fnName, nextVal) : nextVal;
        }
      });
    } catch (_e) {
      if (typeof G[fnName] === 'function') {
        G[fnName] = wrapServerFunctionV268_(fnName, G[fnName]);
      }
    }
  }

  var TARGET_SERVER_FUNCTIONS_V268 = [
    'v205_rpc',
    'smykRpcRouter',
    'handlePortalRpc',
    'buildUserObject_',
    'authenticateUser_',
    'getBootstrapPayload',
    'getPortalBootstrap',
    'getTimeSalaryPortalBootV231',
    'submitTimeSalaryUpdateV231',
    'reviewTimeSalaryRequestV231',
    'getOnboardingSalaryAuditV231',
    'reviewOnboardingSalaryAuditV231',
    'submitInPortalOnboardingV231',
    'getMainDataSyncAuditV264',
    'getMissingPortalStaffV264',
    'getUniversalOnboardingBootV232',
    'lookupOnboardingStaffPrefillV232',
    'getOnboardingQueueDataV232',
    'getOnboardingApprovedMasterV232',
    'submitUniversalOnboardingV232',
    'approveOnboardingSubmissionV232',
    'getHrOpsBootV237',
    'getHrPayrollDashboardV237',
    'getHrStaffMasterListV237',
    'getHrExitNoDuesQueueV237',
    'getHrLeaveRequestsV237',
    'getHiringCandidateBankV237',
    'getExtFacultyOsBootV218',
    'getExtFacultyLifecycleV218',
    'getExtFacultyLeaderboardV218',
    'releaseExternalFacultyCompletionPayoutV84',
    'submitExternalFacultyPayoutReleaseV128',
    'getInstantVaultPackV266',
    'getInstantAllPagesVaultV266',
    'getInfoGridDataV266',
    'getHubGridDataV266',
    'getPortalTabData',
    'getSheetGridData'
  ];

  for (var fIdx = 0; fIdx < TARGET_SERVER_FUNCTIONS_V268.length; fIdx++) {
    installComposableGlobalHookV268_(TARGET_SERVER_FUNCTIONS_V268[fIdx]);
  }

  G.getHrPayrollPrivacyPolicyV268 = function (tokenOrPayload) {
    var ctx = resolveCallerAuthContextV268_([tokenOrPayload], null);
    return {
      ok: true,
      version: SERVICE_VERSION_V268,
      effectiveRole: ctx.effectiveRole,
      canViewHrPayrollMoney: ctx.canViewSalaryAndMoney,
      canViewUncommittedHrPayroll: ctx.canViewUncommittedHrPayroll,
      allowBlindSalaryFormInput: true
    };
  };

  /* ------------------------------------------------------------------------
   * 4. ORDER-INDEPENDENT HTML OUTPUT DECORATOR (CLIENT ZERO-LEAK UI SHIELD)
   * ------------------------------------------------------------------------ */
  function buildClientShieldHtmlV268_() {
    var css = [
      '<style id="smykHrPayPrivV268Css">',
      'body.smyk-hr-money-locked-v268 [data-hr-money-only="1"],',
      'body.smyk-hr-money-locked-v268 [data-tab-key="Main_Data_Sync_2026_12_04"],',
      'body.smyk-hr-money-locked-v268 [data-tab-key="_Missing_Portal_Staff_Sync"],',
      'body.smyk-hr-money-locked-v268 [data-tab-key="_Onboarding_Salary_Audit_V231"],',
      'body.smyk-hr-money-locked-v268 [data-subtab="Hiring"],',
      'body.smyk-hr-money-locked-v268 [data-worksheet="Hiring"],',
      'body.smyk-hr-money-locked-v268 .smyk-v268-hidden-col,',
      'body.smyk-hr-money-locked-v268 .smyk-v268-hidden-row,',
      'body.smyk-hr-money-locked-v268 .smyk-v268-hidden-pill {',
      '  display: none !important;',
      '}',
      '.smyk-v268-blind-note {',
      '  font-size: 12px;',
      '  color: #475569;',
      '  margin-top: 4px;',
      '  line-height: 1.35;',
      '}',
      '</style>'
    ].join('\n');

    var js = [
      '<script id="smykHrPayPrivV268Js">',
      'window.__SMYK_KEEP_INLINE_V268_HRPRIV__ = 1;',
      '(function(){',
      '  if (window.__SMYK_HR_PRIV_CLIENT_V268__) return;',
      '  window.__SMYK_HR_PRIV_CLIENT_V268__ = true;',
      '  var CACHE_EPOCH_KEY = "SMYK_HR_PRIV_PURGE_V268_1";',
      '  var PRIV_TOKENS = {',
      '    "superadmin":1,"super-admin":1,"super admin":1,"cmd":1,"owner":1,"founder":1,',
      '    "admin":1,"administrator":1,"sub-admin":1,"subadmin":1,"sub admin":1,',
      '    "hr":1,"human resources":1,"hr head":1,"hr admin":1,"hr manager":1,"hr operations":1,',
      '    "payroll":1,"payroll admin":1,"payroll head":1,"payroll manager":1,',
      '    "account":1,"accounts":1,"accountant":1,"accounts head":1,"finance":1',
      '  };',
      '  function hasPrivRole(rRaw) {',
      '    var s = String(rRaw || "").toLowerCase().trim();',
      '    if (!s) return false;',
      '    var parts = s.split(/[+,\\/|;&]+/);',
      '    for (var i = 0; i < parts.length; i++) {',
      '      var t = parts[i].replace(/\\s+/g, " ").trim();',
      '      if (!t) continue;',
      '      if (PRIV_TOKENS[t]) return true;',
      '      if (t.indexOf("superadmin") !== -1 || t.indexOf("sub-admin") !== -1 || t.indexOf("subadmin") !== -1) return true;',
      '      if (t === "hr" || /^hr\\b/.test(t) || /\\bhr$/.test(t)) return true;',
      '      if (t.indexOf("payroll") !== -1 || t.indexOf("account") !== -1 || t === "finance") return true;',
      '    }',
      '    return false;',
      '  }',
      '  function getActiveEffectiveRole() {',
      '    try {',
      '      var va = window.viewAsRole || window.__viewAsRole || (window.state && window.state.viewAsRole) || (window.appState && window.appState.viewAsRole);',
      '      if (va) return String(va);',
      '      var vaSel = document.getElementById("viewAsSelect") || document.getElementById("adminViewAsRole");',
      '      if (vaSel && vaSel.value && vaSel.value !== "SELF" && vaSel.value !== "") return String(vaSel.value);',
      '      var u = window.currentUser || (window.state && window.state.user) || (window.appState && window.appState.user) || window.__SMYK_USER__;',
      '      if (u) {',
      '        if (u.canViewHrPayrollMoney === true && !va) return String(u.roleDisplay || u.role || "HR");',
      '        if (u.canViewHrPayrollMoney === false) return String(u.viewAsRole || u.roleDisplay || u.role || "Branch");',
      '        return String(u.viewAsRole || u.roleDisplay || u.rawRole || u.role || "");',
      '      }',
      '      var lsU = localStorage.getItem("smyk_user") || localStorage.getItem("SMYK_USER_SESSION");',
      '      if (lsU) {',
      '        var pu = JSON.parse(lsU);',
      '        if (pu) return String(pu.viewAsRole || pu.roleDisplay || pu.role || "");',
      '      }',
      '    } catch (_e) {}',
      '    return "";',
      '  }',
      '  function isViewerAuthorized() {',
      '    return hasPrivRole(getActiveEffectiveRole());',
      '  }',
      '  function purgeStaleClientCachesOnce() {',
      '    try {',
      '      if (localStorage.getItem(CACHE_EPOCH_KEY) === "1") return;',
      '      var rm = [];',
      '      for (var i = 0; i < localStorage.length; i++) {',
      '        var k = localStorage.key(i) || "";',
      '        if (/(Hiring|Main_Data_Sync|Missing_Portal|TimeSalary|Onboarding|HrOps|ExtFaculty|INFO_GRIDS|HUB_GRIDS|SMYK_TURBO)/i.test(k)) {',
      '          rm.push(k);',
      '        }',
      '      }',
      '      for (var j = 0; j < rm.length; j++) localStorage.removeItem(rm[j]);',
      '      if (window.indexedDB && indexedDB.deleteDatabase) {',
      '        try { indexedDB.deleteDatabase("SMYK_TURBO_IDB_V245"); } catch (_e2) {}',
      '      }',
      '      localStorage.setItem(CACHE_EPOCH_KEY, "1");',
      '    } catch (_e) {}',
      '  }',
      '  var RESTRICTED_PILL_TEXT_RE = /^(Hiring|Main Data Sync.*|Missing on Portal.*|Salary Audit.*|Payroll.*|Salary Revisions.*|NEFT Staging.*|Hisab Kitab.*)$/i;',
      '  var HR_CONTAINER_HINT_RE = /(Time & Salary|Staff Onboarding|Onboarding HQ|HR & Payroll|Attendance & Pay|External Faculty|Smart Hiring|Candidate Bank|Samyak Information)/i;',
      '  var MONEY_COL_HDR_RE = /^(Salary|Monthly Salary.*|Base Salary.*|Net Salary.*|Old Salary.*|Master Salary.*|Current Salary.*|Approved Pay.*|Expected Pay.*|Hourly Rate.*|Per[- ]Hour.*|Faculty Payout.*|Payout.*|Fee Share.*|TDS.*|PF & ESI.*|Diff \\(Rs\\.?\\))$/i;',
      '  var UNCOMMITTED_CELL_RE = /\\b(Pending Approval|Pending Update|Under Process|Under Review|Unverified|Discrepancy|RATE_MISSING|COMPLETELY_MISSING_FROM_PORTAL|ONBOARDED_DB_ONLY|PENDING_SUBADMIN|PENDING_QR_ADVANCE|On Hold)\\b/i;',
      '  function enforceBlindSalaryForms(root) {',
      '    var inputs = (root || document).querySelectorAll("input, select, textarea");',
      '    for (var i = 0; i < inputs.length; i++) {',
      '      var el = inputs[i];',
      '      var idNm = String((el.id || "") + " " + (el.name || "") + " " + (el.getAttribute("data-field") || ""));',
      '      if (/(oldSalary|currentSalary|masterSalary|existingSalary|perHourSalary|hourlyRate)/i.test(idNm)) {',
      '        el.value = "";',
      '        var wrapOld = el.closest(".form-group, .field-wrap, .ts231-field, label, div");',
      '        if (wrapOld && wrapOld.querySelectorAll("input,select,textarea").length === 1) {',
      '          wrapOld.classList.add("smyk-v268-hidden-pill");',
      '        } else {',
      '          el.classList.add("smyk-v268-hidden-pill");',
      '        }',
      '        continue;',
      '      }',
      '      if (/(salary|expectedPay|newSalary|monthlyPay)/i.test(idNm) && el.tagName === "INPUT" && el.type !== "hidden" && el.type !== "checkbox" && el.type !== "radio") {',
      '        if (el.readOnly || el.disabled) {',
      '          el.value = "";',
      '        }',
      '        if (!el.getAttribute("data-v268-blind-bound")) {',
      '          el.setAttribute("data-v268-blind-bound", "1");',
      '          if (el.value && !el.matches(":focus")) el.value = "";',
      '          el.setAttribute("autocomplete", "off");',
      '          el.setAttribute("placeholder", "Enter monthly amount for HR / Accounts verification");',
      '          var noteId = (el.id || "sal") + "_v268Note";',
      '          if (!document.getElementById(noteId) && el.parentNode) {',
      '            var note = document.createElement("div");',
      '            note.id = noteId;',
      '            note.className = "smyk-v268-blind-note";',
      '            note.textContent = "Confidential — visible only to HR, Payroll, Accounts, and Admins.";',
      '            el.parentNode.appendChild(note);',
      '          }',
      '        }',
      '      }',
      '    }',
      '  }',
      '  function scrubLockedDom() {',
      '    if (!document.body) return;',
      '    var auth = isViewerAuthorized();',
      '    if (auth) {',
      '      document.body.classList.remove("smyk-hr-money-locked-v268");',
      '      var prevHidden = document.querySelectorAll(".smyk-v268-hidden-col, .smyk-v268-hidden-row, .smyk-v268-hidden-pill");',
      '      for (var p = 0; p < prevHidden.length; p++) {',
      '        prevHidden[p].classList.remove("smyk-v268-hidden-col", "smyk-v268-hidden-row", "smyk-v268-hidden-pill");',
      '      }',
      '      return;',
      '    }',
      '    document.body.classList.add("smyk-hr-money-locked-v268");',
      '    var pills = document.querySelectorAll("#subTabsBar button, #subTabsBar .sub-tab, #smykMegaMenuPopV231 button, #smykMegaMenuPopV231 a, .nav-pill, .tab-pill, [role=tab]");',
      '    for (var b = 0; b < pills.length; b++) {',
      '      var txt = String(pills[b].textContent || "").replace(/\\s+/g, " ").trim();',
      '      if (RESTRICTED_PILL_TEXT_RE.test(txt)) {',
      '        pills[b].classList.add("smyk-v268-hidden-pill");',
      '      }',
      '    }',
      '    enforceBlindSalaryForms(document);',
      '    var tables = document.querySelectorAll("#portalApp table, .modal table, .drawer table");',
      '    for (var t = 0; t < tables.length; t++) {',
      '      var tbl = tables[t];',
      '      var ctxNode = tbl.closest("section, .card, .panel, .modal-content, #portalApp") || tbl.parentElement;',
      '      var ctxHead = ctxNode ? String((ctxNode.querySelector("h1,h2,h3,h4,.card-title,.section-title") || {}).textContent || "") : "";',
      '      var ths = tbl.querySelectorAll("thead th, tr:first-child th");',
      '      if (!ths.length) continue;',
      '      var hdrJoined = "";',
      '      for (var h0 = 0; h0 < ths.length; h0++) hdrJoined += " " + String(ths[h0].textContent || "");',
      '      var isHrTable = HR_CONTAINER_HINT_RE.test(ctxHead) || /(Emp[ _-]*Code|Shift[ _-]*Timing|Payroll|Base[ _-]*Salary|Per[ _-]*Hour|Faculty[ _-]*Payout|Portal[ _-]*Gap|Master[ _-]*Salary)/i.test(hdrJoined);',
      '      if (!isHrTable) continue;',
      '      var hideIdx = {};',
      '      for (var h = 0; h < ths.length; h++) {',
      '        var hTxt = String(ths[h].textContent || "").replace(/\\s+/g, " ").trim();',
      '        if (MONEY_COL_HDR_RE.test(hTxt) || /(Salary|Per[- ]Hour|Hourly Rate|Payout|Expected Pay|Approved Pay|PF & ESI|194J|TDS)/i.test(hTxt)) {',
      '          hideIdx[h] = true;',
      '          ths[h].classList.add("smyk-v268-hidden-col");',
      '        }',
      '      }',
      '      var rows = tbl.querySelectorAll("tbody tr");',
      '      for (var r = 0; r < rows.length; r++) {',
      '        var tr = rows[r];',
      '        var rTxt = String(tr.textContent || "");',
      '        if (UNCOMMITTED_CELL_RE.test(rTxt)) {',
      '          tr.classList.add("smyk-v268-hidden-row");',
      '          continue;',
      '        }',
      '        var tds = tr.children;',
      '        for (var cIdx in hideIdx) {',
      '          if (tds[cIdx]) tds[cIdx].classList.add("smyk-v268-hidden-col");',
      '        }',
      '      }',
      '    }',
      '  }',
      '  var rafId = 0;',
      '  function scheduleScrub() {',
      '    if (document.hidden || rafId) return;',
      '    rafId = (window.requestAnimationFrame || setTimeout)(function(){',
      '      rafId = 0;',
      '      scrubLockedDom();',
      '    }, 16);',
      '  }',
      '  purgeStaleClientCachesOnce();',
      '  if (document.readyState === "loading") {',
      '    document.addEventListener("DOMContentLoaded", function(){ scrubLockedDom(); });',
      '  } else {',
      '    scrubLockedDom();',
      '  }',
      '  if (typeof MutationObserver !== "undefined") {',
      '    var mo = new MutationObserver(function(){ scheduleScrub(); });',
      '    var attachMo = function(){',
      '      if (document.body) mo.observe(document.body, { childList: true, subtree: true });',
      '    };',
      '    if (document.body) attachMo(); else document.addEventListener("DOMContentLoaded", attachMo);',
      '  }',
      '  document.addEventListener("change", function(ev){',
      '    var t = ev && ev.target;',
      '    if (t && (t.id === "viewAsSelect" || t.id === "adminViewAsRole")) scrubLockedDom();',
      '  }, true);',
      '})();',
      '</script>'
    ].join('\n');

    return css + '\n' + js;
  }

  function injectClientShieldIntoHtmlStringV268_(htmlRaw) {
    var html = String(htmlRaw == null ? '' : htmlRaw);
    if (!html || html.indexOf('smykHrPayPrivV268Js') !== -1) return html;
    if (html.indexOf('<html') === -1 && html.indexOf('<!doctype') === -1 && html.indexOf('<!DOCTYPE') === -1 && html.indexOf('portalApp') === -1 && html.indexOf('form') === -1) {
      return html;
    }
    var snippet = buildClientShieldHtmlV268_();
    if (html.indexOf('</body>') !== -1) {
      return html.replace('</body>', snippet + '\n</body>');
    }
    if (html.indexOf('</html>') !== -1) {
      return html.replace('</html>', snippet + '\n</html>');
    }
    return html + '\n' + snippet;
  }

  function decorateHtmlOutputObjectV268_(htmlOut) {
    if (!htmlOut || typeof htmlOut.getContent !== 'function' || typeof htmlOut.setContent !== 'function') {
      return htmlOut;
    }
    try {
      var cur = htmlOut.getContent();
      var updated = injectClientShieldIntoHtmlStringV268_(cur);
      if (updated !== cur) {
        htmlOut.setContent(updated);
      }
      if (!htmlOut.__smykSetContentV268Hooked__) {
        var origSetContent = htmlOut.setContent;
        htmlOut.setContent = function (nextHtml) {
          return origSetContent.call(this, injectClientShieldIntoHtmlStringV268_(nextHtml));
        };
        htmlOut.__smykSetContentV268Hooked__ = true;
      }
    } catch (_e) {}
    return htmlOut;
  }

  function installHtmlServiceDecoratorV268_() {
    try {
      if (typeof HtmlService === 'undefined' || !HtmlService) return;
      if (HtmlService.__smykHrPrivDecoratorV268__) return;
      HtmlService.__smykHrPrivDecoratorV268__ = true;

      if (typeof HtmlService.createHtmlOutput === 'function') {
        var origCreate = HtmlService.createHtmlOutput;
        HtmlService.createHtmlOutput = function (arg) {
          var out = arguments.length ? origCreate.call(HtmlService, injectClientShieldIntoHtmlStringV268_(arg)) : origCreate.call(HtmlService);
          return decorateHtmlOutputObjectV268_(out);
        };
      }
      if (typeof HtmlService.createHtmlOutputFromFile === 'function') {
        var origFromFile = HtmlService.createHtmlOutputFromFile;
        HtmlService.createHtmlOutputFromFile = function (filename) {
          var out = origFromFile.call(HtmlService, filename);
          return decorateHtmlOutputObjectV268_(out);
        };
      }
    } catch (_e) {}
  }

  installHtmlServiceDecoratorV268_();
  installComposableGlobalHookV268_('doGet');
  var _origDoGetDesc = Object.getOwnPropertyDescriptor(G, 'doGet');
  if (_origDoGetDesc && typeof _origDoGetDesc.get === 'function') {
    var innerGet = _origDoGetDesc.get;
    var innerSet = _origDoGetDesc.set;
    Object.defineProperty(G, 'doGet', {
      configurable: true,
      enumerable: true,
      get: function () {
        var fn = innerGet.call(this);
        if (typeof fn !== 'function') return fn;
        if (fn.__smykDoGetHtmlDecoratedV268__) return fn;
        var dFn = function () {
          installHtmlServiceDecoratorV268_();
          var out = fn.apply(this, arguments);
          return decorateHtmlOutputObjectV268_(out);
        };
        dFn.__smykDoGetHtmlDecoratedV268__ = true;
        return dFn;
      },
      set: function (nextFn) {
        if (innerSet) innerSet.call(this, nextFn);
      }
    });
  }

  /* ------------------------------------------------------------------------
   * 5. ONE-CLICK LIVE ACTIVATION, VAULT SANITIZER & CACHE PURGER
   * ------------------------------------------------------------------------ */
  function syncWorkbookPrivacyConfigV268_(ssId) {
    var ss = SpreadsheetApp.openById(ssId);
    var summary = { ssId: ssId, tabsUpdated: 0, rulesUpdated: 0, vaultCleaned: false };

    var shTabs = ss.getSheetByName('Portal_Tabs_Config');
    if (shTabs && shTabs.getLastRow() >= 2) {
      var lr = shTabs.getLastRow();
      var rng = shTabs.getRange(2, 1, lr - 1, 7);
      var vals = rng.getValues();
      var dirty = false;
      for (var i = 0; i < vals.length; i++) {
        var modKey = normalizeStrV268_(vals[i][1]);
        var subTab = normalizeStrV268_(vals[i][3]);
        if (modKey === 'INFO' && subTab === 'Hiring') {
          vals[i][5] = 'HR, Payroll, Accounts, Sub-Admin, Admin';
          vals[i][6] = 'Restricted to HR, Payroll, Accounts & Admins — hides candidate salary & under-process hiring from general users';
          dirty = true;
          summary.tabsUpdated++;
        } else if (modKey === 'HISAB' || modKey === 'BOOKINGS_DROPOUT_HQ') {
          vals[i][5] = 'HR, Payroll, Accounts, Sub-Admin, Admin';
          dirty = true;
          summary.tabsUpdated++;
        } else if (modKey === 'audit_loan_clarity_v248') {
          vals[i][5] = 'HR, Payroll, Accounts, Audit, Sub-Admin, Admin';
          dirty = true;
          summary.tabsUpdated++;
        }
      }
      if (dirty) rng.setValues(vals);
    }

    var shRules = ss.getSheetByName('_Portal_Hardening_Rules_Config');
    if (shRules) {
      var rLr = shRules.getLastRow();
      var existing = {};
      if (rLr >= 2) {
        var rVals = shRules.getRange(2, 1, rLr - 1, 1).getValues();
        for (var j = 0; j < rVals.length; j++) {
          existing[normalizeStrV268_(rVals[j][0]).toUpperCase()] = j + 2;
        }
      }
      var nowIst = Utilities.formatDate(new Date(), 'Asia/Kolkata', 'yyyy-MM-dd HH:mm:ss');
      var requiredRules = [
        [
          'RULE_HIDE_SALARY_NON_HR_ACCOUNTS_ADMIN',
          'Privacy & Payroll Confidentiality',
          'Hide All Salary, Hourly Rates & Payouts Except HR, Payroll, Accounts & Admins',
          'TRUE',
          'TRUE',
          'Signed-in user does NOT hold HR, Payroll, Accounts, Sub-Admin, Admin, or Superadmin role',
          'Hide all salary, hourly rate, payout, and company money figures everywhere while keeping form salary inputs strictly blind write-only',
          'Display verified salary, payout, and payroll figures to HR, Payroll, Accounts & Admins',
          'mmittal2000@gmail.com',
          nowIst
        ],
        [
          'RULE_HIDE_UNCOMMITTED_HR_PAYROLL_DATA',
          'Privacy & Payroll Confidentiality',
          'Hide Under-Process & Uncommitted HR / Payroll Data Except HR, Payroll, Accounts & Admins',
          'TRUE',
          'TRUE',
          'Any HR, Onboarding, Shift, Attendance, Hiring, or Payroll record is pending, under process, on hold, or not yet committed/verified',
          'Hide uncommitted and under-process HR/Payroll records from all users except HR, Payroll, Accounts & Admins',
          'Show committed and verified non-salary operational records',
          'mmittal2000@gmail.com',
          nowIst
        ]
      ];
      for (var k = 0; k < requiredRules.length; k++) {
        var ruleRow = requiredRules[k];
        var hitRow = existing[ruleRow[0]];
        if (hitRow) {
          shRules.getRange(hitRow, 1, 1, ruleRow.length).setValues([ruleRow]);
        } else {
          shRules.appendRow(ruleRow);
        }
        summary.rulesUpdated++;
      }
    }

    var shVault = ss.getSheetByName('_Instant_AllPages_Vault_V266');
    if (shVault && shVault.getLastRow() >= 2 && typeof Utilities !== 'undefined' && Utilities.ungzip) {
      var vLr = shVault.getLastRow();
      var vLc = shVault.getLastColumn();
      var vData = shVault.getRange(2, 1, vLr - 1, vLc).getValues();
      for (var vr = 0; vr < vData.length; vr++) {
        if (normalizeStrV268_(vData[vr][0]) === 'INFO_GRIDS_PACK') {
          var b64 = '';
          for (var vc = 4; vc < vLc; vc++) b64 += normalizeStrV268_(vData[vr][vc]);
          if (b64) {
            var rawJson = Utilities.ungzip(Utilities.newBlob(Utilities.base64Decode(b64), 'application/x-gzip')).getDataAsString();
            var pack = JSON.parse(rawJson);
            if (pack && pack.Hiring) {
              delete pack.Hiring;
              var cleanJson = JSON.stringify(pack);
              var gzBytes = Utilities.gzip(Utilities.newBlob(cleanJson, 'application/json', 'pack.json')).getBytes();
              var cleanB64 = Utilities.base64Encode(gzBytes);
              var chunkSize = 45000;
              var rowOut = new Array(vLc);
              rowOut[0] = 'INFO_GRIDS_PACK';
              rowOut[1] = 'v268_' + new Date().getTime();
              rowOut[2] = Utilities.formatDate(new Date(), 'Asia/Kolkata', 'yyyy-MM-dd HH:mm:ss');
              rowOut[3] = cleanJson.length;
              for (var ci = 4; ci < vLc; ci++) {
                var offset = (ci - 4) * chunkSize;
                rowOut[ci] = offset < cleanB64.length ? cleanB64.substring(offset, offset + chunkSize) : '';
              }
              shVault.getRange(vr + 2, 1, 1, vLc).setValues([rowOut]);
              summary.vaultCleaned = true;
            }
          }
        }
      }
    }

    return summary;
  }

  G.RUN_ONCE_ENFORCE_HR_PAYROLL_PRIVACY_V268 = function () {
    var results = [];
    results.push(syncWorkbookPrivacyConfigV268_(PORTAL_HUB_SS_ID_V268));
    try {
      results.push(syncWorkbookPrivacyConfigV268_(WS1_RULES_SS_ID_V268));
    } catch (_eWs1) {}

    try {
      if (typeof CacheService !== 'undefined' && CacheService && CacheService.getScriptCache) {
        var sc = CacheService.getScriptCache();
        var purgeKeys = [
          RULES_CACHE_KEY_V268,
          'SMYK_WARM_Portal_Tabs_Config',
          'SMYK_SHELL_CANON_V234_2',
          'SMYK_SHELL_CANON_V245_TURBO',
          'SMYK_SHELL_CANON_V246_ACC_AUDIT',
          'SMYK_SAFE_NATIVE_SHELL_GZ_V256',
          'SMYK_SAFE_NATIVE_SHELL_META_V256',
          'SMYK_V266_VAULT_INFO_GRIDS_PACK',
          'SMYK_V266_VAULT_HUB_GRIDS_PACK'
        ];
        for (var s = 0; s < 16; s++) {
          purgeKeys.push('SMYK_SAFE_NATIVE_SHELL_GZ_V256_' + s);
          purgeKeys.push('SMYK_SHELL_CANON_V246_ACC_AUDIT_' + s);
        }
        sc.removeAll(purgeKeys);
      }
    } catch (_eCache) {}

    return {
      ok: true,
      version: SERVICE_VERSION_V268,
      enforcedAtIST: typeof Utilities !== 'undefined' ? Utilities.formatDate(new Date(), 'Asia/Kolkata', 'dd-MMM-yyyy hh:mm:ss a') : '',
      workbooks: results
    };
  };

  G.__SMYK_HR_PAY_PRIV_API_V268__ = {
    runOnce: G.RUN_ONCE_ENFORCE_HR_PAYROLL_PRIVACY_V268,
    getPolicy: G.getHrPayrollPrivacyPolicyV268,
    canView: G.canCallerViewHrPayrollAndMoneyV268_
  };

})(typeof globalThis !== 'undefined' ? globalThis : this);

/**
 * Top-level Apps Script entry points (required by Google Apps Script IDE
 * static parser so the toolbar Run dropdown & google.script.run see them).
 */
function RUN_ONCE_ENFORCE_HR_PAYROLL_PRIVACY_V268() {
  var g = typeof globalThis !== 'undefined' ? globalThis : this;
  return g.__SMYK_HR_PAY_PRIV_API_V268__.runOnce();
}

function getHrPayrollPrivacyPolicyV268(tokenOrPayload) {
  var g = typeof globalThis !== 'undefined' ? globalThis : this;
  return g.__SMYK_HR_PAY_PRIV_API_V268__.getPolicy(tokenOrPayload);
}

function canCallerViewHrPayrollAndMoneyV268_(userOrToken) {
  var g = typeof globalThis !== 'undefined' ? globalThis : this;
  return g.__SMYK_HR_PAY_PRIV_API_V268__.canView(userOrToken);
}