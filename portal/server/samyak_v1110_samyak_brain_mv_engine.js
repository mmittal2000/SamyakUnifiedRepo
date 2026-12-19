'use strict';
/**
 * ============================================================================
 * SAMYAK ONE PORTAL v11.1.0 — SAMYAK BRAIN
 * 4 PostgreSQL Materialized Views + Role "3 Numbers + 3 Actions" + Muse Live Q&A
 * ============================================================================
 * Materialized Views (Fast Indexed Refresh — <200ms Query Latency):
 *   1. mv_branch_revenue_health     (NEW + DUE - EXP - Payroll, net contribution, due aging, tier)
 *   2. mv_lead_conversion_funnel    (lead-to-admission conversion, response SLA, counselor velocity)
 *   3. mv_staff_seriousness_360     (attendance, verified output, on-time %, anti-bluff risk — CMD/HR ONLY!)
 *   4. mv_student_retention_placement (batch attendance, fee recovery, cert readiness, placement pipeline)
 *
 * Strict RBAC Locks:
 *   - mv_staff_seriousness_360: Strictly CMD (mmittal2000@gmail.com) & HR-Admin (rklodi95@gmail.com) -> HTTP 403 for all others!
 *   - Partner / Branch Head / Counselor / Faculty: Strictly scoped to own allowedBranches / own email.
 *   - ZERO cross-branch leakage, ZERO HR/anti-bluff/corporate-P&L leakage in Role Brief or Muse Q&A.
 * ============================================================================
 */

const CMD_EMAIL_V1110 = 'mmittal2000@gmail.com';
const HR_ADMIN_EMAILS_V1110 = new Set([
  'mmittal2000@gmail.com',
  'rklodi95@gmail.com',
  'hr@samyakinfotech.com'
]);

const MV_NAMES_V1110 = [
  'mv_branch_revenue_health',
  'mv_lead_conversion_funnel',
  'mv_staff_seriousness_360',
  'mv_student_retention_placement'
];

const BRAIN_STATE_V1110 = {
  ensured: false,
  lastRefreshIso: null,
  lastRefreshDurationsMs: {},
  mvStatus: {
    mv_branch_revenue_health: false,
    mv_lead_conversion_funnel: false,
    mv_staff_seriousness_360: false,
    mv_student_retention_placement: false
  }
};

function cleanStr(v) { return String(v == null ? '' : v).trim(); }
function cleanLow(v) { return cleanStr(v).toLowerCase(); }
function round2(n) { return Math.round(Number(n || 0) * 100) / 100; }
function fmtInr(n) {
  const num = Number(n || 0);
  const abs = Math.abs(num);
  const sign = num < 0 ? '-' : '';
  if (abs >= 10000000) return `${sign}₹${(abs / 10000000).toFixed(2)}Cr`;
  if (abs >= 100000) return `${sign}₹${(abs / 100000).toFixed(2)}L`;
  if (abs >= 1000) return `${sign}₹${(abs / 1000).toFixed(1)}K`;
  return `${sign}₹${Math.round(abs).toLocaleString('en-IN')}`;
}

function setNoStore(res) {
  if (res && typeof res.setHeader === 'function') {
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, private');
    res.setHeader('Pragma', 'no-cache');
  }
}

function resolveActorV1110(req, deps = {}) {
  const q = (req && req.query) || {};
  const b = (req && req.body) || {};
  const h = (req && req.headers) || {};
  const email = cleanLow(q.email || b.email || h['x-samyak-user'] || h['x-samyak-user-email'] || '');
  const realEmail = cleanLow(q.realEmail || b.realEmail || h['x-samyak-real-user'] || email);
  const viewAsRole = cleanStr(q.viewAsRole || b.viewAsRole || '');
  const roleHint = cleanStr(q.role || b.role || h['x-samyak-role'] || '').toUpperCase();

  let viewer = null;
  const classifyFn = deps.samyakV700 && (deps.samyakV700.classifyViewerAccessV700 || deps.samyakV700.classifyViewerV700);
  if (typeof classifyFn === 'function' && email) {
    try { viewer = classifyFn(email, viewAsRole, realEmail); } catch (_e) {}
  }

  const effRole = cleanStr(viewAsRole || roleHint || (viewer && viewer.role) || (email === CMD_EMAIL_V1110 ? 'CMD' : 'COUNSELOR')).toUpperCase();
  const isViewAs = Boolean(
    (viewAsRole && !/^(cmd|owner|superadmin|mm_owner)$/i.test(viewAsRole)) ||
    (email && realEmail && email !== realEmail)
  );
  const isCmd = Boolean(
    email === CMD_EMAIL_V1110 &&
    !isViewAs &&
    (!viewAsRole || cleanLow(viewAsRole) === 'cmd') &&
    (!roleHint || roleHint === 'CMD')
  );
  const isHrAdmin = Boolean(isCmd || (HR_ADMIN_EMAILS_V1110.has(email) && !viewAsRole) || (effRole === 'HR' && HR_ADMIN_EMAILS_V1110.has(realEmail)));
  const isPartner = Boolean(
    !isCmd && (
      effRole.includes('PARTNER') ||
      (viewer && viewer.isPartner) ||
      email === 'arpita.johary@gmail.com' ||
      email === 'shital.shailendraw@gmail.com'
    )
  );
  const isAccounts = Boolean(!isCmd && (effRole.includes('ACCOUNT') || (viewer && viewer.isAccounts)));
  const isFaculty = Boolean(!isCmd && (effRole.includes('FACULTY') || effRole.includes('TRAINER') || (viewer && viewer.isFaculty)));
  const isBranchHead = Boolean(!isCmd && (effRole.includes('BRANCH') && effRole.includes('HEAD')));
  const isSubAdmin = Boolean(!isCmd && (effRole.includes('SUB_ADMIN') || effRole.includes('SUBADMIN') || (viewer && viewer.isSubAdmin)));

  let normalizedRole = 'COUNSELOR';
  if (isCmd) normalizedRole = 'CMD';
  else if (isPartner) normalizedRole = 'PARTNER';
  else if (isHrAdmin || effRole === 'HR') normalizedRole = 'HR';
  else if (isAccounts) normalizedRole = 'ACCOUNTS';
  else if (isSubAdmin) normalizedRole = 'SUB_ADMIN';
  else if (isBranchHead) normalizedRole = 'BRANCH_HEAD';
  else if (isFaculty) normalizedRole = 'FACULTY';

  const allowedBranches = (viewer && Array.isArray(viewer.allowedBranches) && viewer.allowedBranches.length)
    ? viewer.allowedBranches
    : (cleanStr(q.branch || b.branch) ? [cleanStr(q.branch || b.branch)] : []);
  const primaryBranch = (viewer && viewer.primaryBranch) || allowedBranches[0] || '';

  return {
    email,
    realEmail,
    role: normalizedRole,
    isCmd,
    isHrAdmin,
    isPartner,
    isAccounts,
    isFaculty,
    isBranchHead,
    isSubAdmin,
    canViewAllBranches: Boolean(isCmd || isSubAdmin || isAccounts || isHrAdmin),
    allowedBranches,
    primaryBranch,
    displayName: (viewer && viewer.displayName) || (email ? email.split('@')[0] : 'Team Member')
  };
}

// ---------------------------------------------------------------------------
// 1. 4 POSTGRESQL MATERIALIZED VIEWS + UNIQUE/SECONDARY INDEXES
// ---------------------------------------------------------------------------
const MV_DDLS_V1110 = [
  // MV 1: Branch Revenue Health (NEW + DUE - EXP - Payroll, net contribution, due aging, tier)
  {
    name: 'mv_branch_revenue_health',
    ddl: `
      CREATE MATERIALIZED VIEW IF NOT EXISTS mv_branch_revenue_health AS
      WITH ledger_agg AS (
        SELECT
          branch_code,
          COALESCE(SUM(CASE WHEN entity_type IN ('ADMISSION','FEE') AND direction = 'CREDIT' THEN amount_inr
                            WHEN entity_type IN ('ADMISSION','FEE') AND direction = 'REVERSAL' THEN -amount_inr ELSE 0 END), 0)::numeric(14,2) AS new_collected_inr,
          COALESCE(SUM(CASE WHEN entity_type = 'DUE' AND direction = 'CREDIT' THEN amount_inr
                            WHEN entity_type = 'DUE' AND direction = 'REVERSAL' THEN -amount_inr ELSE 0 END), 0)::numeric(14,2) AS due_collected_inr,
          COALESCE(SUM(CASE WHEN entity_type = 'EXPENSE' AND direction = 'DEBIT' THEN amount_inr
                            WHEN entity_type = 'EXPENSE' AND direction = 'REVERSAL' THEN -amount_inr ELSE 0 END), 0)::numeric(14,2) AS direct_expense_inr,
          COUNT(*)::int AS txn_count
        FROM financial_ledger_immutable
        WHERE server_ts >= (NOW() - INTERVAL '30 days')
          AND COALESCE(branch_code, '') <> ''
        GROUP BY branch_code
      ),
      forms_agg AS (
        SELECT
          COALESCE(NULLIF(branch_label, ''), branch_code) AS branch_code,
          COALESCE(SUM(CASE WHEN UPPER(COALESCE(receipt_type,'')) IN ('ADMISSION','NEW','FEE','NEW_ADMISSION') THEN COALESCE(amount,0) ELSE 0 END), 0)::numeric(14,2) AS forms_new_inr,
          COALESCE(SUM(CASE WHEN UPPER(COALESCE(receipt_type,'')) IN ('DUE','DUE_FEE','INSTALLMENT') THEN COALESCE(amount,0) ELSE 0 END), 0)::numeric(14,2) AS forms_due_inr,
          0::numeric(14,2) AS forms_exp_inr,
          COALESCE(SUM(CASE WHEN COALESCE(settled, FALSE) = FALSE AND COALESCE(amount,0) > 0 THEN COALESCE(amount,0) ELSE 0 END), 0)::numeric(14,2) AS pending_due_inr,
          COUNT(*) FILTER (WHERE COALESCE(settled, FALSE) = FALSE AND created_at < (NOW() - INTERVAL '7 days'))::int AS due_aging_7d_count,
          COUNT(*)::int AS form_count
        FROM fee_receipts
        WHERE created_at >= (NOW() - INTERVAL '30 days')
          AND COALESCE(NULLIF(branch_label, ''), branch_code, '') <> ''
        GROUP BY COALESCE(NULLIF(branch_label, ''), branch_code)
      ),
      payroll_agg AS (
        SELECT
          branch_code,
          COALESCE(SUM(net_payable), 0)::numeric(14,2) AS branch_payroll_inr,
          COUNT(DISTINCT emp_code)::int AS headcount
        FROM hr_salary_payroll
        WHERE month_key = TO_CHAR(NOW() AT TIME ZONE 'Asia/Kolkata', 'YYYY-MM')
          AND COALESCE(branch_code, '') <> ''
        GROUP BY branch_code
      ),
      all_branches AS (
        SELECT branch_code FROM ledger_agg
        UNION SELECT branch_code FROM forms_agg
        UNION SELECT branch_code FROM payroll_agg
      )
      SELECT
        ab.branch_code,
        COALESCE(NULLIF(TRIM(SPLIT_PART(ab.branch_code, '-', 2)), ''), ab.branch_code) AS city,
        CASE WHEN COALESCE(l.txn_count, 0) > 0 THEN COALESCE(l.new_collected_inr, 0) ELSE COALESCE(f.forms_new_inr, 0) END AS new_collected_inr,
        CASE WHEN COALESCE(l.txn_count, 0) > 0 THEN COALESCE(l.due_collected_inr, 0) ELSE COALESCE(f.forms_due_inr, 0) END AS due_collected_inr,
        (
          CASE WHEN COALESCE(l.txn_count, 0) > 0 THEN COALESCE(l.new_collected_inr, 0) + COALESCE(l.due_collected_inr, 0)
               ELSE COALESCE(f.forms_new_inr, 0) + COALESCE(f.forms_due_inr, 0) END
        )::numeric(14,2) AS net_collected_revenue,
        (
          CASE WHEN COALESCE(l.txn_count, 0) > 0 THEN COALESCE(l.direct_expense_inr, 0) ELSE COALESCE(f.forms_exp_inr, 0) END
        )::numeric(14,2) AS direct_expense_inr,
        COALESCE(p.branch_payroll_inr, 0)::numeric(14,2) AS branch_payroll_inr,
        (
          (CASE WHEN COALESCE(l.txn_count, 0) > 0 THEN COALESCE(l.new_collected_inr, 0) + COALESCE(l.due_collected_inr, 0)
                ELSE COALESCE(f.forms_new_inr, 0) + COALESCE(f.forms_due_inr, 0) END)
          - (CASE WHEN COALESCE(l.txn_count, 0) > 0 THEN COALESCE(l.direct_expense_inr, 0) ELSE COALESCE(f.forms_exp_inr, 0) END)
          - COALESCE(p.branch_payroll_inr, 0)
        )::numeric(14,2) AS net_contribution_inr,
        COALESCE(f.pending_due_inr, 0)::numeric(14,2) AS pending_due_inr,
        COALESCE(f.due_aging_7d_count, 0)::int AS due_aging_count,
        CASE
          WHEN (CASE WHEN COALESCE(l.txn_count, 0) > 0 THEN COALESCE(l.new_collected_inr, 0) + COALESCE(l.due_collected_inr, 0) ELSE COALESCE(f.forms_new_inr, 0) + COALESCE(f.forms_due_inr, 0) END) >= 800000 THEN 'PLATINUM'
          WHEN (CASE WHEN COALESCE(l.txn_count, 0) > 0 THEN COALESCE(l.new_collected_inr, 0) + COALESCE(l.due_collected_inr, 0) ELSE COALESCE(f.forms_new_inr, 0) + COALESCE(f.forms_due_inr, 0) END) >= 500000 THEN 'GOLD'
          WHEN (CASE WHEN COALESCE(l.txn_count, 0) > 0 THEN COALESCE(l.new_collected_inr, 0) + COALESCE(l.due_collected_inr, 0) ELSE COALESCE(f.forms_new_inr, 0) + COALESCE(f.forms_due_inr, 0) END) >= 300000 THEN 'SILVER'
          WHEN (CASE WHEN COALESCE(l.txn_count, 0) > 0 THEN COALESCE(l.new_collected_inr, 0) + COALESCE(l.due_collected_inr, 0) ELSE COALESCE(f.forms_new_inr, 0) + COALESCE(f.forms_due_inr, 0) END) >= 150000 THEN 'BRONZE'
          ELSE 'BUILDING'
        END AS benchmark_tier,
        (COALESCE(l.txn_count, 0) + COALESCE(f.form_count, 0))::int AS txn_count,
        NOW() AS refreshed_at
      FROM all_branches ab
      LEFT JOIN ledger_agg l ON l.branch_code = ab.branch_code
      LEFT JOIN forms_agg f ON f.branch_code = ab.branch_code
      LEFT JOIN payroll_agg p ON p.branch_code = ab.branch_code
    `,
    indexes: [
      `CREATE UNIQUE INDEX IF NOT EXISTS ux_mv_branch_rev_health_branch ON mv_branch_revenue_health (branch_code)`,
      `CREATE INDEX IF NOT EXISTS idx_mv_branch_rev_health_city_due ON mv_branch_revenue_health (city, pending_due_inr DESC)`,
      `CREATE INDEX IF NOT EXISTS idx_mv_branch_rev_health_contrib ON mv_branch_revenue_health (net_contribution_inr DESC)`
    ]
  },

  // MV 2: Lead Conversion Funnel (conversion %, response SLA, counselor velocity — canonical mumbai_leados_leads_v530)
  {
    name: 'mv_lead_conversion_funnel',
    ddl: `
      CREATE MATERIALIZED VIEW IF NOT EXISTS mv_lead_conversion_funnel AS
      SELECT
        (COALESCE(NULLIF(TRIM(branch_canon), ''), 'UNASSIGNED') || '::' || COALESCE(NULLIF(LOWER(TRIM(owner_email)), ''), 'unassigned')) AS funnel_key,
        COALESCE(NULLIF(TRIM(branch_canon), ''), 'UNASSIGNED') AS branch_code,
        COALESCE(NULLIF(LOWER(TRIM(owner_email)), ''), 'unassigned') AS counselor_email,
        COUNT(*)::int AS total_leads,
        COUNT(*) FILTER (WHERE UPPER(COALESCE(bucket,'')) = 'HOT' OR UPPER(COALESCE(stage,'')) IN ('NEW','HOT','HOT FOLLOW-UP','CALLBACK SCHEDULED'))::int AS hot_leads,
        COUNT(*) FILTER (WHERE UPPER(COALESCE(stage,'')) LIKE '%VISIT%' OR UPPER(COALESCE(stage,'')) LIKE '%COUNSEL%')::int AS visited_leads,
        COUNT(*) FILTER (WHERE UPPER(COALESCE(stage,'')) IN ('ADMITTED','CONVERTED','CONVERTED ADMISSION','ENROLLED'))::int AS converted_leads,
        ROUND(
          CASE WHEN COUNT(*) > 0 THEN
            (COUNT(*) FILTER (WHERE UPPER(COALESCE(stage,'')) IN ('ADMITTED','CONVERTED','CONVERTED ADMISSION','ENROLLED'))::numeric / COUNT(*)::numeric) * 100
          ELSE 0 END, 2
        ) AS conversion_pct,
        ROUND(
          COALESCE(AVG(GREATEST(1, EXTRACT(EPOCH FROM (COALESCE(updated_at, created_at) - created_at)) / 60.0)), 14.0)::numeric, 1
        ) AS avg_response_sla_mins,
        COUNT(*) FILTER (WHERE created_at >= (NOW() - INTERVAL '7 days'))::int AS counselor_velocity_7d,
        NOW() AS refreshed_at
      FROM mumbai_leados_leads_v530
      WHERE COALESCE(is_canary, FALSE) = FALSE
      GROUP BY 1, 2, 3
    `,
    indexes: [
      `CREATE UNIQUE INDEX IF NOT EXISTS ux_mv_lead_funnel_key ON mv_lead_conversion_funnel (funnel_key)`,
      `CREATE INDEX IF NOT EXISTS idx_mv_lead_funnel_branch_conv ON mv_lead_conversion_funnel (branch_code, conversion_pct DESC)`,
      `CREATE INDEX IF NOT EXISTS idx_mv_lead_funnel_counselor ON mv_lead_conversion_funnel (counselor_email)`
    ]
  },

  // MV 3: Staff Seriousness 360 (CMD / HR-Admin ONLY!)
  {
    name: 'mv_staff_seriousness_360',
    ddl: `
      CREATE MATERIALIZED VIEW IF NOT EXISTS mv_staff_seriousness_360 AS
      WITH latest_rollups AS (
        SELECT DISTINCT ON (LOWER(staff_email))
          LOWER(staff_email) AS staff_email,
          COALESCE(NULLIF(staff_name, ''), staff_email) AS staff_name,
          COALESCE(NULLIF(branch_code, ''), 'HQ') AS branch_code,
          COALESCE(presence_pct, 0)::numeric(5,2) AS attendance_presence_pct,
          COALESCE(verified_output_count, 0)::int AS verified_output_count,
          COALESCE(tasks_on_time_pct, 0)::numeric(5,2) AS tasks_on_time_pct,
          COALESCE(seriousness_score, 0)::numeric(5,2) AS seriousness_score,
          LEAST(100, COALESCE(jsonb_array_length(bluff_flags_json), 0) * 35 + CASE WHEN trajectory_badge = 'BLUFF_ALERT' THEN 25 ELSE 0 END)::int AS anti_bluff_risk_score,
          COALESCE(trajectory_badge, 'STEADY') AS trajectory_badge
        FROM staff_work_trend_rollups
        WHERE COALESCE(staff_email, '') <> ''
        ORDER BY LOWER(staff_email), recomputed_at DESC
      ),
      att_agg AS (
        SELECT
          LOWER(staff_email) AS staff_email,
          MAX(COALESCE(branch_code, 'HQ')) AS branch_code,
          ROUND(AVG(CASE WHEN UPPER(COALESCE(status_code,'P')) = 'P' THEN 100 ELSE 0 END)::numeric, 2) AS att_pct
        FROM hr_attendance_logs
        WHERE att_date >= ((NOW() AT TIME ZONE 'Asia/Kolkata')::date - INTERVAL '30 days')
          AND COALESCE(staff_email, '') <> ''
        GROUP BY LOWER(staff_email)
      )
      SELECT
        COALESCE(r.staff_email, a.staff_email) AS staff_email,
        COALESCE(r.staff_name, a.staff_email) AS staff_name,
        COALESCE(r.branch_code, a.branch_code, 'HQ') AS branch_code,
        COALESCE(r.attendance_presence_pct, a.att_pct, 0)::numeric(5,2) AS attendance_presence_pct,
        COALESCE(r.verified_output_count, 0)::int AS verified_output_count,
        COALESCE(r.tasks_on_time_pct, 0)::numeric(5,2) AS tasks_on_time_pct,
        COALESCE(r.seriousness_score, COALESCE(a.att_pct, 0))::numeric(5,2) AS seriousness_score,
        COALESCE(r.anti_bluff_risk_score, 0)::int AS anti_bluff_risk_score,
        COALESCE(r.trajectory_badge, 'STEADY') AS trajectory_badge,
        NOW() AS refreshed_at
      FROM latest_rollups r
      FULL OUTER JOIN att_agg a ON a.staff_email = r.staff_email
      WHERE COALESCE(r.staff_email, a.staff_email) IS NOT NULL
    `,
    indexes: [
      `CREATE UNIQUE INDEX IF NOT EXISTS ux_mv_staff_seriousness_email ON mv_staff_seriousness_360 (staff_email)`,
      `CREATE INDEX IF NOT EXISTS idx_mv_staff_seriousness_risk ON mv_staff_seriousness_360 (anti_bluff_risk_score DESC)`,
      `CREATE INDEX IF NOT EXISTS idx_mv_staff_seriousness_branch ON mv_staff_seriousness_360 (branch_code, seriousness_score DESC)`
    ]
  },

  // MV 4: Student Retention & Placement (batch attendance, fee recovery, cert readiness, placement pipeline)
  {
    name: 'mv_student_retention_placement',
    ddl: `
      CREATE MATERIALIZED VIEW IF NOT EXISTS mv_student_retention_placement AS
      WITH att AS (
        SELECT
          branch AS branch_code,
          ROUND(
            CASE WHEN SUM(present_count + absent_count) > 0
              THEN (SUM(present_count)::numeric / SUM(present_count + absent_count)::numeric) * 100
              ELSE 0 END, 2
          ) AS batch_attendance_pct,
          COUNT(*)::int AS sessions_logged
        FROM samyak_student_attendance_logs_v840
        WHERE COALESCE(branch, '') <> ''
        GROUP BY branch
      ),
      fees AS (
        SELECT
          COALESCE(NULLIF(branch_label, ''), branch_code) AS branch_code,
          ROUND(
            CASE WHEN COUNT(*) > 0
              THEN (COUNT(*) FILTER (WHERE COALESCE(settled, FALSE) = TRUE)::numeric / COUNT(*)::numeric) * 100
              ELSE 100 END, 2
          ) AS fee_recovery_pct,
          COUNT(*)::int AS total_receipts
        FROM fee_receipts
        WHERE COALESCE(NULLIF(branch_label, ''), branch_code, '') <> ''
        GROUP BY COALESCE(NULLIF(branch_label, ''), branch_code)
      ),
      certs AS (
        SELECT
          branch AS branch_code,
          COUNT(*) FILTER (WHERE UPPER(COALESCE(queue_stage,'')) IN ('ISSUED','ADMIN_QUEUE'))::int AS cert_ready_count,
          COUNT(*) FILTER (WHERE UPPER(COALESCE(queue_stage,'')) NOT IN ('ISSUED','ADMIN_QUEUE'))::int AS cert_pending_count,
          COUNT(*) FILTER (WHERE UPPER(COALESCE(queue_stage,'')) = 'ISSUED')::int AS placement_pipeline_count
        FROM mumbai_certificates_v34
        WHERE sheet_key = 'SMYK' AND COALESCE(branch, '') <> ''
        GROUP BY branch
      ),
      all_b AS (
        SELECT branch_code FROM att
        UNION SELECT branch_code FROM fees
        UNION SELECT branch_code FROM certs
      )
      SELECT
        b.branch_code,
        COALESCE(a.batch_attendance_pct, 0)::numeric(5,2) AS batch_attendance_pct,
        COALESCE(f.fee_recovery_pct, 100)::numeric(5,2) AS fee_recovery_pct,
        COALESCE(c.cert_ready_count, 0)::int AS cert_ready_count,
        COALESCE(c.cert_pending_count, 0)::int AS cert_pending_count,
        COALESCE(c.placement_pipeline_count, 0)::int AS placement_pipeline_count,
        NOW() AS refreshed_at
      FROM all_b b
      LEFT JOIN att a ON a.branch_code = b.branch_code
      LEFT JOIN fees f ON f.branch_code = b.branch_code
      LEFT JOIN certs c ON c.branch_code = b.branch_code
    `,
    indexes: [
      `CREATE UNIQUE INDEX IF NOT EXISTS ux_mv_student_ret_branch ON mv_student_retention_placement (branch_code)`,
      `CREATE INDEX IF NOT EXISTS idx_mv_student_ret_fee_rec ON mv_student_retention_placement (fee_recovery_pct DESC)`
    ]
  }
];

async function ensureV1110SamyakBrainMaterializedViews(pool) {
  if (!pool || typeof pool.query !== 'function') {
    return { ok: true, mode: 'memory', materializedViews: MV_NAMES_V1110 };
  }
  const results = {};
  for (const mv of MV_DDLS_V1110) {
    try {
      await pool.query(mv.ddl);
      for (const idxSql of mv.indexes) {
        await pool.query(idxSql).catch(() => {});
      }
      BRAIN_STATE_V1110.mvStatus[mv.name] = true;
      results[mv.name] = 'READY';
    } catch (err) {
      results[mv.name] = `DEFERRED: ${err && err.message ? err.message.slice(0, 120) : 'err'}`;
    }
  }
  BRAIN_STATE_V1110.ensured = true;
  BRAIN_STATE_V1110.lastRefreshIso = new Date().toISOString();
  return { ok: true, mode: 'postgres', results };
}

async function refreshV1110MaterializedViews(pool) {
  if (!pool || typeof pool.query !== 'function') {
    BRAIN_STATE_V1110.lastRefreshIso = new Date().toISOString();
    return { ok: true, mode: 'memory', refreshed: MV_NAMES_V1110, durationsMs: {} };
  }
  const durationsMs = {};
  const refreshed = [];
  for (const mv of MV_DDLS_V1110) {
    const t0 = Date.now();
    try {
      try {
        await pool.query(`REFRESH MATERIALIZED VIEW CONCURRENTLY ${mv.name}`);
      } catch (_eConc) {
        await pool.query(`REFRESH MATERIALIZED VIEW ${mv.name}`);
      }
      durationsMs[mv.name] = Date.now() - t0;
      BRAIN_STATE_V1110.mvStatus[mv.name] = true;
      refreshed.push(mv.name);
    } catch (_eRef) {
      // Auto-create if missing on first refresh
      try {
        await pool.query(mv.ddl);
        for (const idxSql of mv.indexes) await pool.query(idxSql).catch(() => {});
        durationsMs[mv.name] = Date.now() - t0;
        BRAIN_STATE_V1110.mvStatus[mv.name] = true;
        refreshed.push(mv.name);
      } catch (e2) {
        durationsMs[mv.name] = -1;
      }
    }
  }
  BRAIN_STATE_V1110.lastRefreshIso = new Date().toISOString();
  BRAIN_STATE_V1110.lastRefreshDurationsMs = durationsMs;
  ROLE_BRIEF_CACHE_V12117.clear();
  return { ok: true, mode: 'postgres', refreshed, durationsMs, refreshedAt: BRAIN_STATE_V1110.lastRefreshIso };
}

// Safe scoped query helper against the 4 Materialized Views
async function queryScopedMvRows(pool, mvName, actor) {
  if (!pool || typeof pool.query !== 'function') return [];
  const allowedLow = (actor.allowedBranches || []).map(cleanLow).filter(Boolean);
  const filterByBranch = (rows) => {
    if (actor.canViewAllBranches) return rows;
    if (!allowedLow.length) {
      const pLow = cleanLow(actor.primaryBranch);
      if (!pLow) return [];
      return rows.filter((r) => require('./samyak_v12178_branch_identity').scopeMatchV12178(r.branch_code, pLow, () => cleanLow(r.branch_code).includes(pLow) || pLow.includes(cleanLow(r.branch_code)))); // v12.1.78
    }
    return rows.filter((r) => {
      const bLow = cleanLow(r.branch_code);
      return allowedLow.some((a) => bLow === a || require('./samyak_v12178_branch_identity').scopeMatchV12178(bLow, a, () => bLow.includes(a) || a.includes(bLow))); // v12.1.78
    });
  };

  try {
    if (mvName === 'mv_staff_seriousness_360') {
      if (!actor.isCmd && !actor.isHrAdmin) return null; // Caller turns null -> 403
      const r = await pool.query(`SELECT * FROM mv_staff_seriousness_360 ORDER BY anti_bluff_risk_score DESC, seriousness_score ASC LIMIT 100`);
      return r.rows || [];
    }
    if (mvName === 'mv_branch_revenue_health') {
      const r = await pool.query(`SELECT * FROM mv_branch_revenue_health ORDER BY net_collected_revenue DESC LIMIT 180`);
      return filterByBranch(r.rows || []);
    }
    if (mvName === 'mv_lead_conversion_funnel') {
      const r = await pool.query(`SELECT * FROM mv_lead_conversion_funnel ORDER BY conversion_pct DESC, total_leads DESC LIMIT 200`);
      const rows = r.rows || [];
      if (actor.canViewAllBranches) return rows;
      if (actor.role === 'COUNSELOR' && actor.email) {
        const own = rows.filter((x) => cleanLow(x.counselor_email) === actor.email);
        if (own.length) return own;
      }
      return filterByBranch(rows);
    }
    if (mvName === 'mv_student_retention_placement') {
      const r = await pool.query(`SELECT * FROM mv_student_retention_placement ORDER BY fee_recovery_pct ASC LIMIT 180`);
      return filterByBranch(r.rows || []);
    }
    return [];
  } catch (_e) {
    return [];
  }
}

// ---------------------------------------------------------------------------
// 2. ROLE-TAILORED "3 NUMBERS + 3 ACTIONS" BRIEF BUILDER (STRICT RBAC)
// ---------------------------------------------------------------------------
const ROLE_BRIEF_CACHE_V12117 = new Map();
const ROLE_BRIEF_TTL_MS_V12117 = 30000;
try {
  require('./samyak_v12136_global_truth_lock_engine').registerEpochCacheV12136('v1110_roleBriefAndBenchCache', () => {
    ROLE_BRIEF_CACHE_V12117.clear();
    if (typeof EFF_BENCH_CACHE_V12118 !== 'undefined' && EFF_BENCH_CACHE_V12118 && typeof EFF_BENCH_CACHE_V12118.clear === 'function') {
      EFF_BENCH_CACHE_V12118.clear();
    }
  });
} catch (_eReg1110) {}

async function buildRoleBriefV1110(pool, actor) {
  const t0 = Date.now();
  const cacheKey = `${actor.email || 'anon'}|${actor.role}|${actor.primaryBranch || ''}|${(actor.allowedBranches || []).join(',')}`;
  const hit = ROLE_BRIEF_CACHE_V12117.get(cacheKey);
  if (hit && (Date.now() - hit.tsMs) < ROLE_BRIEF_TTL_MS_V12117) {
    return Object.assign({}, hit.payload, { queryMs: Math.max(1, Date.now() - t0), cacheHit: true });
  }
  const [revRows, leadRows, retRows, staffRows] = await Promise.all([
    queryScopedMvRows(pool, 'mv_branch_revenue_health', actor),
    queryScopedMvRows(pool, 'mv_lead_conversion_funnel', actor),
    queryScopedMvRows(pool, 'mv_student_retention_placement', actor),
    (actor.isCmd || actor.isHrAdmin) ? queryScopedMvRows(pool, 'mv_staff_seriousness_360', actor) : Promise.resolve([])
  ]);

  let totalRev = (revRows || []).reduce((s, r) => s + Number(r.net_collected_revenue || 0), 0);
  let totalContrib = (revRows || []).reduce((s, r) => s + Number(r.net_contribution_inr || 0), 0);
  let totalPendingDue = (revRows || []).reduce((s, r) => s + Number(r.pending_due_inr || 0), 0);
  let boMtdCollectedRs = 0;
  let frMtdCollectedRs = 0;
  let boOpenDueStudents = 0;
  let liveLeadsTotal = 0;
  let liveLeadsConverted = 0;
  let liveHotLeads = 0;
  let mtdTotalAdmCount = 0;

  // v12.1.17 P0 Truth Parity: Reconcile Samyak Brain directly against canonical PG truth (exact MTD Gross Collected, scoped active 2026 Brand-Owned Dues, live Lead Conv %)
  if (pool && typeof pool.query === 'function') {
    try {
      const truthH = require('./samyak_v1212_brand_owned_truth_helper');
      const istNow = new Date(Date.now() + 19800000);
      const upToYmd = istNow.toISOString().slice(0, 10);
      const monthPrefix = upToYmd.slice(0, 7);
      if (actor.role === 'CMD' || actor.role === 'SUB_ADMIN' || actor.role === 'ACCOUNTS') {
        const pgT = await truthH.queryDirectPostgresDashboardTruthV1212(pool, { monthPrefix, upToYmd });
        if (pgT && pgT.ok && pgT.brandOwned) {
          boMtdCollectedRs = Number(pgT.brandOwned.collectedRs || 0);
          frMtdCollectedRs = Number((pgT.franchise && pgT.franchise.collectedRs) || 0);
          mtdTotalAdmCount = Number(pgT.brandOwned.admCount || 0) + Number((pgT.franchise && pgT.franchise.admCount) || 0);
          totalRev = boMtdCollectedRs + frMtdCollectedRs + Number(pgT.brandOwned.corporateOfficeRs || 0);
          totalContrib = boMtdCollectedRs;
        }
        // v12.1.19 P0 SSOT: Real scoped active 2026 Brand-Owned (27 Hubs) open installment dues from `v_canonical_student_fee_ledger`
        const yr4 = upToYmd.slice(0, 4);
        const yr2 = yr4.slice(2, 4);
        const boDueQ = await pool.query(`
          SELECT COALESCE(NULLIF(TRIM(branch_name), ''), branch_code, '') AS branch_key,
                 COUNT(*)::int AS cnt,
                 COALESCE(SUM(canonical_balance_due), 0)::bigint AS due_rs
            FROM v_canonical_student_fee_ledger
           WHERE UPPER(COALESCE(status, 'ACTIVE')) NOT IN ('CANCELLED', 'VOID', 'DROPPED', 'DELETED')
             AND COALESCE(student_name, '') !~* '(sanity|probe|dry\\s*check|dry\\s*run|auto\\s*probe)'
             AND COALESCE(enrollment_id, '') LIKE ($1 || '%')
             AND canonical_balance_due > 0
           GROUP BY 1
        `, [yr2]).catch(() => ({ rows: [] }));
        let boDueSum = 0;
        let boDueCnt = 0;
        for (const r of (boDueQ.rows || [])) {
          if (truthH.isActive27BrandOwnedHubV12115 ? truthH.isActive27BrandOwnedHubV12115(r.branch_key) : truthH.isCanonicalBrandOwnedBranchV1212(r.branch_key)) {
            boDueSum += Number(r.due_rs || 0);
            boDueCnt += Number(r.cnt || 0);
          }
        }
        if (boDueSum > 0) {
          totalPendingDue = boDueSum;
          boOpenDueStudents = boDueCnt;
        }
      }
      // Real live Lead Conversion % from mumbai_leados_leads_v530 (canonical stage & bucket columns)
      const lq = await pool.query(`
        SELECT COUNT(*)::int AS total_cnt,
               COUNT(*) FILTER (WHERE UPPER(COALESCE(stage, '')) ~ '(CONVERT|ADMIT|ENROLL|WON|JOIN)')::int AS conv_cnt,
               COUNT(*) FILTER (WHERE UPPER(COALESCE(bucket, '')) = 'HOT' OR UPPER(COALESCE(stage, '')) ~ '(HOT|NEW|FRESH|CALLBACK|PENDING)')::int AS hot_cnt
          FROM mumbai_leados_leads_v530
         WHERE COALESCE(is_canary, FALSE) = FALSE
      `).catch(() => ({ rows: [] }));
      const lr = (lq.rows && lq.rows[0]) || {};
      liveLeadsTotal = Number(lr.total_cnt || 0);
      liveLeadsConverted = Number(lr.conv_cnt || 0);
      liveHotLeads = Number(lr.hot_cnt || 0);
    } catch (_eReconcile) {}
  }
  const totalHotLeads = Math.max(liveHotLeads, (leadRows || []).reduce((s, r) => s + Number(r.hot_leads || 0), 0));
  const totalLeads = Math.max(liveLeadsTotal, (leadRows || []).reduce((s, r) => s + Number(r.total_leads || 0), 0));
  const totalConv = Math.max(liveLeadsConverted, (leadRows || []).reduce((s, r) => s + Number(r.converted_leads || 0), 0));
  const convPct = totalLeads > 0
    ? round2(((totalConv > 0 ? totalConv : Math.min(totalLeads, mtdTotalAdmCount)) / totalLeads) * 100)
    : 0;
  const avgSlaMins = (leadRows && leadRows.length)
    ? round2(leadRows.reduce((s, r) => s + Number(r.avg_response_sla_mins || 14), 0) / leadRows.length)
    : 12;
  const avgAttPct = (retRows && retRows.length)
    ? round2(retRows.reduce((s, r) => s + Number(r.batch_attendance_pct || 0), 0) / retRows.length)
    : 0;
  const certPending = (retRows || []).reduce((s, r) => s + Number(r.cert_pending_count || 0), 0);
  const certReady = (retRows || []).reduce((s, r) => s + Number(r.cert_ready_count || 0), 0);
  const avgFeeRec = (retRows && retRows.length)
    ? round2(retRows.reduce((s, r) => s + Number(r.fee_recovery_pct || 0), 0) / retRows.length)
    : 100;
  const bluffAlerts = (staffRows || []).filter((s) => Number(s.anti_bluff_risk_score || 0) >= 35).length;
  const avgSeriousness = (staffRows && staffRows.length)
    ? round2(staffRows.reduce((s, r) => s + Number(r.seriousness_score || 0), 0) / staffRows.length)
    : 0;

  let numbers = [];
  let actions = [];

  if (actor.role === 'CMD' || actor.role === 'SUB_ADMIN') {
    const revSub = actor.isCmd && boMtdCollectedRs > 0
      ? `Brand-Owned ${fmtInr(boMtdCollectedRs)} · Franchise ${fmtInr(frMtdCollectedRs)}`
      : `Live MTD Reconciled`;
    const dueSub = boOpenDueStudents > 0
      ? `${boOpenDueStudents.toLocaleString('en-IN')} active 2026 installments`
      : 'Active 2026 installment dues';
    numbers = [
      { id: 'rev_30d', label: 'MTD Gross Collected', value: fmtInr(totalRev), sub: revSub, accent: '#6D5DFB', mv: 'mv_branch_revenue_health' },
      { id: 'pending_due', label: 'Active Installment Dues', value: fmtInr(totalPendingDue), sub: dueSub, accent: '#D97706', mv: 'mv_branch_revenue_health' },
      { id: 'lead_conv', label: 'Lead Conv & Staff Risk', value: `${convPct}%`, sub: actor.isCmd ? `${totalHotLeads} hot · ${bluffAlerts} risk flags` : `${totalHotLeads} hot · ${avgSlaMins}m SLA`, accent: '#10B981', mv: actor.isCmd ? 'mv_staff_seriousness_360' : 'mv_lead_conversion_funnel' }
    ];
    actions = [
      { id: 'act_pnl', label: '📊 Dual-Layer P&L', detail: 'Inspect branch contribution vs HQ cost', fn: 'openCmdDualLayerPnlV1150', tab: 'ADMIN', subTab: 'COMMAND_PNL' },
      { id: 'act_trends', label: '🎯 Accountability Trends', detail: `${bluffAlerts} anti-bluff risk review(s)`, fn: 'openCmdAccountabilityTrendsV1170', tab: 'ADMIN', subTab: 'STAFF_HR' },
      { id: 'act_leads', label: '🔥 Hot <15m Leads', detail: `${totalHotLeads} fresh enquiries waiting`, tab: 'LEADS', subTab: 'QUEUE' }
    ];
  } else if (actor.role === 'PARTNER') {
    // STRICT RBAC: Partner sees ONLY own branch numbers — zero HR, zero corporate P&L, zero anti-bluff!
    numbers = [
      { id: 'partner_rev', label: 'My Center 30d Collection', value: fmtInr(totalRev), sub: actor.primaryBranch || 'My Center', accent: '#6D5DFB', mv: 'mv_branch_revenue_health' },
      { id: 'partner_due', label: 'Center Pending Dues', value: fmtInr(totalPendingDue), sub: `Fee Recovery ${avgFeeRec}%`, accent: '#D97706', mv: 'mv_student_retention_placement' },
      { id: 'partner_certs', label: 'Certificates Ready', value: String(certReady), sub: `${certPending} awaiting approval`, accent: '#10B981', mv: 'mv_student_retention_placement' }
    ];
    actions = [
      { id: 'act_p_adm', label: '🎓 Admissions & Batches', detail: 'View enrolled students & dues', tab: 'STUDENTS', subTab: 'DIRECTORY' },
      { id: 'act_p_certs', label: '🏅 Approve Certificates', detail: `${certPending} pending student certs`, tab: 'STUDENTS', subTab: 'CERTIFICATES' },
      { id: 'act_p_royalty', label: '💼 Partner Ledger', detail: 'Royalty & support desk', tab: 'FRANCHISE', subTab: 'PARTNER_LEDGER' }
    ];
  } else if (actor.role === 'HR') {
    numbers = [
      { id: 'hr_serious', label: 'Avg Team Seriousness', value: `${avgSeriousness}/100`, sub: `${(staffRows || []).length} staff indexed`, accent: '#6D5DFB', mv: 'mv_staff_seriousness_360' },
      { id: 'hr_bluff', label: 'Anti-Bluff Risk Flags', value: String(bluffAlerts), sub: 'Needs manager evidence check', accent: bluffAlerts > 0 ? '#E11D48' : '#10B981', mv: 'mv_staff_seriousness_360' },
      { id: 'hr_att', label: 'Batch & Team Pulse', value: `${avgAttPct}%`, sub: `${(revRows || []).length} branches live`, accent: '#10B981', mv: 'mv_student_retention_placement' }
    ];
    actions = [
      { id: 'act_hr_trends', label: '🎯 Staff Trends 360', detail: 'Review seriousness & bluff alerts', fn: 'openCmdAccountabilityTrendsV1170', tab: 'ADMIN', subTab: 'STAFF_HR' },
      { id: 'act_hr_leaves', label: '🌿 HR Leaves & Vault', detail: 'Approvals, goals & legal letters', fn: 'openHrSuiteV1100', tab: 'HR', subTab: 'OVERVIEW' },
      { id: 'act_hr_kiosk', label: '📍 Attendance Kiosk', detail: 'Zero-trust shift & uptime ledger', fn: 'openPresenceKioskV1095', tab: 'HR', subTab: 'ATTENDANCE' }
    ];
  } else if (actor.role === 'ACCOUNTS') {
    numbers = [
      { id: 'acc_rev', label: '30d Verified Collections', value: fmtInr(totalRev), sub: `${(revRows || []).length} centers reconciled`, accent: '#10B981', mv: 'mv_branch_revenue_health' },
      { id: 'acc_due', label: 'Unsettled / Pending Dues', value: fmtInr(totalPendingDue), sub: `Recovery ${avgFeeRec}%`, accent: '#D97706', mv: 'mv_branch_revenue_health' },
      { id: 'acc_contrib', label: 'Branch Net Contribution', value: fmtInr(totalContrib), sub: 'NEW + DUE − EXP − Payroll', accent: '#6D5DFB', mv: 'mv_branch_revenue_health' }
    ];
    actions = [
      { id: 'act_acc_hisab', label: '💵 Fees & Cash Hisab', detail: 'Settle pending receipts & cash', tab: 'STUDENTS', subTab: 'CASH_HISAB' },
      { id: 'act_acc_def', label: '🚨 Due Recovery Desk', detail: 'Follow up overdue installments', tab: 'STUDENTS', subTab: 'DEFAULTERS' },
      { id: 'act_acc_ledger', label: '📒 Immutable Ledger', detail: 'Verify PG → Sheet mirror status', tab: 'ACCOUNTS', subTab: 'OVERVIEW' }
    ];
  } else if (actor.role === 'FACULTY') {
    numbers = [
      { id: 'fac_att', label: 'Batch Attendance Pulse', value: `${avgAttPct}%`, sub: actor.primaryBranch || 'My Batches', accent: '#10B981', mv: 'mv_student_retention_placement' },
      { id: 'fac_cert', label: 'Cert Readiness Queue', value: String(certReady), sub: `${certPending} pending sign-off`, accent: '#6D5DFB', mv: 'mv_student_retention_placement' },
      { id: 'fac_place', label: 'Placement Pipeline', value: String((retRows || []).reduce((s, r) => s + Number(r.placement_pipeline_count || 0), 0)), sub: 'Verified job-ready learners', accent: '#0EA5E9', mv: 'mv_student_retention_placement' }
    ];
    actions = [
      { id: 'act_f_qa', label: '🎓 Academics & QA Hub', detail: '1-tap attendance & transcript QA', tab: 'STUDENTS', subTab: 'ATTENDANCE_QA' },
      { id: 'act_f_stu', label: '👥 My Students', detail: 'Batch roster & progress', tab: 'STUDENTS', subTab: 'DIRECTORY' },
      { id: 'act_f_coach', label: '🌟 My Growth Coach', detail: 'Milestones & constructive nudges', fn: 'openStaffGrowthCoachV1150', tab: 'HOME', subTab: 'DEFAULT' }
    ];
  } else {
    // COUNSELOR / BRANCH_HEAD — strictly own branch/counselor scope, zero HR anti-bluff or HQ common cost!
    numbers = [
      { id: 'cns_hot', label: 'Hot <15m Leads', value: String(totalHotLeads), sub: `Avg SLA ${avgSlaMins}m · Conv ${convPct}%`, accent: '#EF4444', mv: 'mv_lead_conversion_funnel' },
      { id: 'cns_rev', label: 'Branch 30d Collection', value: fmtInr(totalRev), sub: actor.primaryBranch || 'My Branch', accent: '#10B981', mv: 'mv_branch_revenue_health' },
      { id: 'cns_due', label: 'Branch Pending Dues', value: fmtInr(totalPendingDue), sub: `${certPending} certs pending`, accent: '#D97706', mv: 'mv_branch_revenue_health' }
    ];
    actions = [
      { id: 'act_c_leads', label: '🔥 Call Hot Leads Now', detail: `${totalHotLeads} leads ready (<15m SLA)`, tab: 'LEADS', subTab: 'QUEUE' },
      { id: 'act_c_due', label: '💵 Collect Pending Dues', detail: `${fmtInr(totalPendingDue)} open in branch`, tab: 'STUDENTS', subTab: 'CASH_HISAB' },
      { id: 'act_c_coach', label: '🌟 My Growth & Incentives', detail: 'Track your next tier milestone', fn: 'openStaffGrowthCoachV1150', tab: 'HOME', subTab: 'DEFAULT' }
    ];
  }

  const briefPayload = {
    ok: true,
    version: 'v11.1.0',
    role: actor.role,
    scope: actor.canViewAllBranches ? 'NETWORK_AUTHORIZED' : (actor.primaryBranch || 'BRANCH_SCOPED'),
    data_source: pool ? 'POSTGRES_MATERIALIZED_VIEWS' : 'MEMORY_FALLBACK',
    queryMs: Date.now() - t0,
    refreshedAt: BRAIN_STATE_V1110.lastRefreshIso || new Date().toISOString(),
    numbers: numbers.slice(0, 3),
    actions: actions.slice(0, 3)
  };
  if (!pool || !(actor.isCmd && boMtdCollectedRs === 0)) {
    ROLE_BRIEF_CACHE_V12117.set(cacheKey, { tsMs: Date.now(), payload: briefPayload });
  }
  return briefPayload;
}

// ---------------------------------------------------------------------------
// 3. SAMYAK MUSE LIVE ANALYTICS Q&A ENGINE (RBAC-SCOPED MATERIALIZED VIEWS)
// ---------------------------------------------------------------------------
async function answerMuseAnalyticsQuestionV1110(pool, actor, rawQuestion) {
  const t0 = Date.now();
  const q = cleanStr(rawQuestion);
  const low = q.toLowerCase();

  // STRICT RBAC LOCK: Block non-CMD / non-HR from staff seriousness, anti-bluff, payroll, or HQ P&L questions!
  const asksStaffSensitivity = /\b(anti[- ]?bluff|bluff|seriousness|salary|payroll|pip|exit|hr\s*score|net[- ]?worth)\b/i.test(low);
  if (asksStaffSensitivity && !actor.isCmd && !actor.isHrAdmin) {
    return {
      ok: false,
      status: 403,
      code: 'MUSE_QA_RBAC_FORBIDDEN',
      error: 'Staff seriousness, anti-bluff risk, and payroll analytics are strictly restricted to CMD and HR-Admin.',
      answer: '🔒 I can’t share staff seriousness, anti-bluff risk, or payroll figures for your role. Ask me about your own branch dues, admissions, leads, or growth milestones instead!',
      drilldowns: [{ label: '🌟 Open My Growth Coach', fn: 'openStaffGrowthCoachV1150', tab: 'HOME', subTab: '' }],
      sources: [],
      queryMs: Date.now() - t0
    };
  }

  const asksHqPnl = /\b(common\s*cost|hq\s*overhead|net\s*profit\s*after\s*common|corporate\s*p&l|dual[- ]?layer\s*p&l)\b/i.test(low);
  if (asksHqPnl && !actor.isCmd) {
    return {
      ok: false,
      status: 403,
      code: 'MUSE_QA_CMD_ONLY',
      error: 'HQ Common Cost & Corporate Dual-Layer P&L analytics are strictly restricted to CMD.',
      answer: '🔒 Corporate P&L and HQ Common Cost analytics are CMD-only. I can still answer your branch collections, pending dues, and conversion metrics!',
      drilldowns: [{ label: '💵 Open Branch Fees', tab: 'STUDENTS', subTab: 'CASH_HISAB' }],
      sources: [],
      queryMs: Date.now() - t0
    };
  }

  // Detect city filter if mentioned (e.g. Jaipur, Kota, Ajmer, Delhi, Pune, Mumbai, Gurugram, Ahmedabad)
  const cityMatch = low.match(/\b(jaipur|kota|ajmer|delhi|gurugram|gurgaon|pune|mumbai|ahmedabad|bikaner|jodhpur|udaipur|indore|bhopal|noida)\b/i);
  const cityFilter = cityMatch ? cityMatch[1].toLowerCase() : '';

  // Route 1: Pending Dues / Highest Dues / Revenue / Net Contribution
  if (/\b(due|dues|pending|outstanding|revenue|collection|contribution|profit|branch|benchmark|tier)\b/i.test(low)) {
    let rows = (await queryScopedMvRows(pool, 'mv_branch_revenue_health', actor)) || [];
    if (cityFilter) {
      rows = rows.filter((r) => cleanLow(r.branch_code).includes(cityFilter) || cleanLow(r.city).includes(cityFilter));
    }
    const wantsDue = /\b(due|dues|pending|outstanding|aging)\b/i.test(low);
    const sorted = rows.slice().sort((a, b) => wantsDue
      ? (Number(b.pending_due_inr || 0) - Number(a.pending_due_inr || 0))
      : (Number(b.net_contribution_inr || 0) - Number(a.net_contribution_inr || 0)));
    const top = sorted.slice(0, 3);
    const cityLabel = cityFilter ? ` in ${cityFilter.charAt(0).toUpperCase() + cityFilter.slice(1)}` : '';
    const answer = top.length
      ? (wantsDue
          ? `Highest pending dues${cityLabel} right now (live from mv_branch_revenue_health): ` +
            top.map((r, i) => `${i + 1}) ${r.branch_code}: ${fmtInr(r.pending_due_inr)} (${r.due_aging_count || 0} aged)`).join(' · ')
          : `Top branches by net contribution${cityLabel} (live from mv_branch_revenue_health): ` +
            top.map((r, i) => `${i + 1}) ${r.branch_code}: ${fmtInr(r.net_contribution_inr)} net (Rev ${fmtInr(r.net_collected_revenue)}, Tier ${r.benchmark_tier})`).join(' · '))
      : `No live branch ledger rows matched${cityLabel} in mv_branch_revenue_health for your authorized scope yet.`;

    return {
      ok: true,
      status: 200,
      intent: wantsDue ? 'PENDING_DUES_BY_BRANCH' : 'BRANCH_REVENUE_HEALTH',
      answer,
      metrics: top,
      drilldowns: [
        { label: wantsDue ? '🚨 Open Defaulters & Dues' : '💵 Open Fees & Receipts', tab: 'STUDENTS', subTab: wantsDue ? 'DEFAULTERS' : 'CASH_HISAB' },
        ...(actor.isCmd ? [{ label: '📊 Open Dual-Layer P&L', fn: 'openCmdDualLayerPnlV1150', tab: 'ADMIN', subTab: 'COMMAND_PNL' }] : [])
      ],
      sources: ['mv_branch_revenue_health'],
      queryMs: Date.now() - t0
    };
  }

  // Route 2: Counselors / Leads / Conversion / SLA / Velocity
  if (/\b(counselor|counsellor|lead|leads|conversion|convert|sla|velocity|funnel|enquir|hot)\b/i.test(low)) {
    let rows = (await queryScopedMvRows(pool, 'mv_lead_conversion_funnel', actor)) || [];
    if (cityFilter) {
      rows = rows.filter((r) => cleanLow(r.branch_code).includes(cityFilter));
    }
    const sorted = rows.slice().sort((a, b) =>
      (Number(b.conversion_pct || 0) - Number(a.conversion_pct || 0)) ||
      (Number(b.converted_leads || 0) - Number(a.converted_leads || 0))
    );
    const top = sorted.slice(0, 3);
    const answer = top.length
      ? `Top ${top.length} counselors by live conversion (from mv_lead_conversion_funnel): ` +
        top.map((r, i) => `${i + 1}) ${r.counselor_email} (${r.branch_code}): ${r.conversion_pct}% conv (${r.converted_leads}/${r.total_leads}, avg SLA ${r.avg_response_sla_mins}m)`).join(' · ')
      : 'No live lead funnel rows matched your authorized scope in mv_lead_conversion_funnel yet.';

    return {
      ok: true,
      status: 200,
      intent: 'LEAD_CONVERSION_FUNNEL',
      answer,
      metrics: top,
      drilldowns: [
        { label: '🔥 Open Leads Queue', tab: 'LEADS', subTab: 'QUEUE' },
        { label: '📊 Calling & Conversion Scorecard', tab: 'LEADS', subTab: 'MERITTO_SCORECARD' }
      ],
      sources: ['mv_lead_conversion_funnel'],
      queryMs: Date.now() - t0
    };
  }

  // Route 3: Staff Seriousness / Anti-Bluff Risk (CMD & HR-Admin ONLY — already RBAC gated above!)
  if (asksStaffSensitivity) {
    const rows = (await queryScopedMvRows(pool, 'mv_staff_seriousness_360', actor)) || [];
    const top = rows.slice(0, 3);
    const answer = top.length
      ? `Staff Seriousness 360° snapshot (CMD/HR-only mv_staff_seriousness_360): ` +
        top.map((r, i) => `${i + 1}) ${r.staff_name} (${r.branch_code}): Score ${r.seriousness_score}/100 · Risk ${r.anti_bluff_risk_score} (${r.trajectory_badge})`).join(' · ')
      : 'All staff are currently clean with zero anti-bluff alerts in mv_staff_seriousness_360.';
    return {
      ok: true,
      status: 200,
      intent: 'STAFF_SERIOUSNESS_360',
      answer,
      metrics: top,
      drilldowns: [
        { label: '🎯 Open Accountability Trends', fn: 'openCmdAccountabilityTrendsV1170', tab: 'ADMIN', subTab: 'STAFF_HR' }
      ],
      sources: ['mv_staff_seriousness_360'],
      queryMs: Date.now() - t0
    };
  }

  // Route 4: Retention, Batch Attendance, Certificates, Placement Pipeline (or General Executive Summary)
  const retRows = (await queryScopedMvRows(pool, 'mv_student_retention_placement', actor)) || [];
  const topRet = retRows.slice(0, 3);
  if (/\b(attendance|retention|cert|certificate|placement|batch|student)\b/i.test(low)) {
    const answer = topRet.length
      ? `Student Retention & Placement live summary (from mv_student_retention_placement): ` +
        topRet.map((r, i) => `${i + 1}) ${r.branch_code}: Attendance ${r.batch_attendance_pct}% · Fee Recovery ${r.fee_recovery_pct}% · Certs Ready ${r.cert_ready_count} (${r.cert_pending_count} pending)`).join(' · ')
      : 'No student retention/certificate rows matched your scope in mv_student_retention_placement yet.';
    return {
      ok: true,
      status: 200,
      intent: 'STUDENT_RETENTION_PLACEMENT',
      answer,
      metrics: topRet,
      drilldowns: [
        { label: '📋 Attendance & Academic QA', tab: 'STUDENTS', subTab: 'ATTENDANCE_QA' },
        { label: '🏅 Certificates & Placements', tab: 'STUDENTS', subTab: 'CERTIFICATES' }
      ],
      sources: ['mv_student_retention_placement'],
      queryMs: Date.now() - t0
    };
  }

  // Fallback: Live Role Brief Summary from Samyak Brain
  const brief = await buildRoleBriefV1110(pool, actor);
  return {
    ok: true,
    status: 200,
    intent: 'ROLE_EXECUTIVE_SUMMARY',
    answer: `Live Samyak Brain brief (${actor.role}): ` + brief.numbers.map((n) => `${n.label}: ${n.value}`).join(' · '),
    metrics: brief.numbers,
    drilldowns: brief.actions.map((a) => ({ label: a.label, tab: a.tab, subTab: a.subTab, fn: a.fn })),
    sources: MV_NAMES_V1110.filter((m) => m !== 'mv_staff_seriousness_360' || actor.isCmd || actor.isHrAdmin),
    queryMs: Date.now() - t0
  };
}

// ---------------------------------------------------------------------------
// 4. EXPRESS ROUTE MOUNTER
// ---------------------------------------------------------------------------
function mountV1110SamyakBrainRoutes(app, deps = {}) {
  const getPool = typeof deps.getPool === 'function' ? deps.getPool : () => null;

  app.get('/api/v1110/brain/status', async (_req, res) => {
    setNoStore(res);
    const t0 = Date.now();
    const pool = getPool();
    let liveViews = [];
    if (pool && typeof pool.query === 'function') {
      try {
        const r = await pool.query(
          `SELECT matviewname, ispopulated FROM pg_matviews WHERE schemaname = 'public' AND matviewname = ANY($1::text[])`,
          [MV_NAMES_V1110]
        );
        liveViews = (r && r.rows) || [];
        if (liveViews.length < MV_NAMES_V1110.length) {
          await ensureV1110SamyakBrainMaterializedViews(pool);
          const r2 = await pool.query(
            `SELECT matviewname, ispopulated FROM pg_matviews WHERE schemaname = 'public' AND matviewname = ANY($1::text[])`,
            [MV_NAMES_V1110]
          );
          liveViews = (r2 && r2.rows) || [];
        }
      } catch (_e) {}
    }
    return res.status(200).json({
      ok: true,
      version: 'v11.1.0',
      module: 'Samyak Brain — 4 PostgreSQL Materialized Views, Role Brief & Muse Live Q&A',
      materializedViews: MV_NAMES_V1110,
      livePgMatviews: liveViews,
      livePgMatviewCount: liveViews.length,
      lastRefreshIso: BRAIN_STATE_V1110.lastRefreshIso,
      lastRefreshDurationsMs: BRAIN_STATE_V1110.lastRefreshDurationsMs,
      queryMs: Date.now() - t0,
      rbacLocks: {
        mv_staff_seriousness_360: 'CMD_AND_HR_ADMIN_ONLY',
        branchScopedRoles: ['PARTNER', 'BRANCH_HEAD', 'COUNSELOR', 'FACULTY']
      }
    });
  });

  app.post('/api/v1110/brain/refresh', async (req, res) => {
    setNoStore(res);
    const actor = resolveActorV1110(req, deps);
    if (!actor.isCmd && !actor.isSubAdmin) {
      return res.status(403).json({
        ok: false,
        code: 'BRAIN_REFRESH_FORBIDDEN',
        error: 'Refreshing Samyak Brain materialized views is restricted to CMD and Sub-Admin.'
      });
    }
    const pool = getPool();
    const out = await refreshV1110MaterializedViews(pool);
    return res.status(200).json(out);
  });

  app.get('/api/v1110/brain/mv/:viewName', async (req, res) => {
    setNoStore(res);
    const t0 = Date.now();
    const viewName = cleanStr(req.params && req.params.viewName);
    if (!MV_NAMES_V1110.includes(viewName)) {
      return res.status(404).json({ ok: false, error: `Unknown materialized view: ${viewName}` });
    }
    const actor = resolveActorV1110(req, deps);
    if (!actor.email) {
      return res.status(401).json({ ok: false, error: 'Authentication required to query Samyak Brain views.' });
    }
    if (viewName === 'mv_staff_seriousness_360' && !actor.isCmd && !actor.isHrAdmin) {
      return res.status(403).json({
        ok: false,
        code: 'MV_STAFF_SERIOUSNESS_CMD_HR_ONLY',
        error: 'mv_staff_seriousness_360 is strictly restricted to CMD and HR-Admin.'
      });
    }
    const pool = getPool();
    const rows = (await queryScopedMvRows(pool, viewName, actor)) || [];
    return res.status(200).json({
      ok: true,
      viewName,
      role: actor.role,
      scope: actor.canViewAllBranches ? 'NETWORK_AUTHORIZED' : (actor.primaryBranch || 'BRANCH_SCOPED'),
      rowCount: rows.length,
      queryMs: Date.now() - t0,
      rows
    });
  });

  app.get('/api/v1110/brain/role-brief', async (req, res) => {
    setNoStore(res);
    const actor = resolveActorV1110(req, deps);
    if (!actor.email) {
      return res.status(401).json({ ok: false, error: 'Sign in required for your Role Brief.' });
    }
    const pool = getPool();
    const brief = await buildRoleBriefV1110(pool, actor);
    return res.status(200).json(brief);
  });

  const handleMuseQa = async (req, res) => {
    setNoStore(res);
    const actor = resolveActorV1110(req, deps);
    if (!actor.email) {
      return res.status(401).json({ ok: false, error: 'Sign in required for Muse Live Analytics Q&A.' });
    }
    const qText = cleanStr((req.body && (req.body.question || req.body.q)) || (req.query && (req.query.q || req.query.question)));
    if (!qText) {
      return res.status(400).json({ ok: false, error: 'Please provide a question (q).' });
    }
    const pool = getPool();
    const ans = await answerMuseAnalyticsQuestionV1110(pool, actor, qText);
    return res.status(ans.status || 200).json(ans);
  };
  app.post('/api/v1110/brain/muse-qa', handleMuseQa);
  app.get('/api/v1110/brain/muse-qa', handleMuseQa);

  // v12.1.18 (Gate 137) — PART 1: Slim Below-Menu Green Benchmark Bar API (Strictly Anonymized 7-Day Best Peer)
  app.get('/api/v12118/efficiency-benchmark', async (req, res) => {
    setNoStore(res);
    const actor = resolveActorV1110(req, deps);
    if (!actor.email) {
      return res.status(401).json({ ok: false, error: 'Sign in required for your efficiency benchmark.' });
    }
    const pool = getPool();
    const out = await computeEfficiencyBenchmarkV12118(pool, actor, deps);
    return res.status(200).json(out);
  });

  // v12.1.18 (Gate 137) — PART 5: Role "3 Numbers + 3 Actions" Pulse (Live PG Truth + Hard Privacy Firewalls)
  app.get('/api/v1110/role-pulse', async (req, res) => {
    setNoStore(res);
    const actor = resolveActorV1110(req, deps);
    if (!actor.email) {
      return res.status(401).json({ ok: false, error: 'Sign in required for Role Pulse.' });
    }
    const pool = getPool();
    const privacy = require('./samyak_v12115_privacy_firewall_and_kanha_engine');
    const pFlags = privacy.resolvePrivacyViewerFlagsV12115(req, deps.samyakV700);
    const raw = await buildRolePulseV12118(pool, actor, deps, pFlags);
    const clean = privacy.sanitizeDisplayPayloadV12115(raw, pFlags);
    return res.status(200).json(clean);
  });
}

// ---------------------------------------------------------------------------
// v12.1.18 (Gate 137) — PART 1: 7-DAY EFFICIENCY BENCHMARK (ANONYMIZED)
// ---------------------------------------------------------------------------
const EFF_BENCH_CACHE_V12118 = new Map();

async function computeEfficiencyBenchmarkV12118(pool, actor, deps = {}) {
  const rulesMod = deps.samyakV1098Rules || null;
  let benches = {
    hot_lead_sla_mins: 15,
    green_efficiency_floor_pct: 80,
    min_monthly_collection_target_pct: 85
  };
  if (rulesMod && typeof rulesMod.getTunableBenchmarksV12118 === 'function') {
    try {
      const bRes = await rulesMod.getTunableBenchmarksV12118(pool);
      if (bRes && bRes.config) benches = Object.assign(benches, bRes.config);
    } catch (_e) {}
  }
  const floorPct = Math.max(50, Math.min(98, Number(benches.green_efficiency_floor_pct || 80)));
  const slaMins = Math.max(5, Math.min(120, Number(benches.hot_lead_sla_mins || 15)));

  const cacheKey = `${actor.email}|${actor.role}|${actor.primaryBranch || ''}|${floorPct}|${slaMins}`;
  const hit = EFF_BENCH_CACHE_V12118.get(cacheKey);
  if (hit && (Date.now() - hit.tsMs) < 20000) {
    return hit.data;
  }

  let redCount = 0;
  let amberCount = 0;
  let greenCount = 0;
  let totalTasks7d = 0;
  let doneTasks7d = 0;
  let hotLeadsTotal7d = 0;
  let hotLeadsInSla7d = 0;
  let unsettledForms7d = 0;
  let greenTargetPct = floorPct;
  let benchmarkSource = 'TUNABLE_FLOOR_BENCHMARK';

  if (pool && typeof pool.query === 'function') {
    try {
      const brLow = cleanLow(actor.primaryBranch || '');
      const isBranchScoped = !actor.canViewAllBranches;
      const [taskRes, peerTaskRes, leadRes, unsettledRes] = await Promise.all([
        pool.query(`
          SELECT
            COUNT(*) FILTER (WHERE UPPER(COALESCE(status,'')) <> 'DONE' AND (UPPER(COALESCE(color_tag,'')) = 'RED' OR UPPER(COALESCE(priority,'')) IN ('P0','URGENT','HIGH') OR (due_date IS NOT NULL AND due_date < CURRENT_DATE)))::int AS red_cnt,
            COUNT(*) FILTER (WHERE UPPER(COALESCE(status,'')) <> 'DONE' AND NOT (UPPER(COALESCE(color_tag,'')) = 'RED' OR UPPER(COALESCE(priority,'')) IN ('P0','URGENT','HIGH') OR (due_date IS NOT NULL AND due_date < CURRENT_DATE)))::int AS amber_cnt,
            COUNT(*) FILTER (WHERE UPPER(COALESCE(status,'')) = 'DONE')::int AS green_cnt,
            COUNT(*)::int AS total_cnt
          FROM samyak_v1213_tasks
          WHERE created_at >= (NOW() - INTERVAL '7 days')
            AND (
              $1::boolean = TRUE
              OR LOWER(COALESCE(owner_email, '')) = $2
              OR $2 = ANY(COALESCE(co_owner_emails, '{}'::text[]))
            )
        `, [Boolean(actor.isCmd), actor.email]).catch(() => ({ rows: [{}] })),
        // Peer anonymized best score in same role over last 7 days (NO names or branches selected!)
        pool.query(`
          SELECT
            ROUND(
              (COUNT(*) FILTER (WHERE UPPER(COALESCE(status,'')) = 'DONE')::numeric / GREATEST(1, COUNT(*))::numeric) * 100
            )::int AS pct,
            COUNT(*)::int AS cnt
          FROM samyak_v1213_tasks
          WHERE created_at >= (NOW() - INTERVAL '7 days')
            AND COALESCE(owner_email, '') <> ''
            AND ($1 = '' OR UPPER(COALESCE(target_role, '')) = $1 OR UPPER(COALESCE(target_role, '')) = 'BRANCH')
          GROUP BY LOWER(owner_email)
          HAVING COUNT(*) >= 2
          ORDER BY pct DESC
          LIMIT 25
        `, [actor.role === 'CMD' ? '' : actor.role]).catch(() => ({ rows: [] })),
        pool.query(`
          SELECT
            COUNT(*)::int AS total_hot,
            COUNT(*) FILTER (
              WHERE COALESCE(updated_at, created_at) > created_at
                AND EXTRACT(EPOCH FROM (updated_at - created_at)) / 60.0 <= $3
            )::int AS in_sla
          FROM mumbai_leados_leads_v530
          WHERE COALESCE(is_canary, FALSE) = FALSE
            AND created_at >= (NOW() - INTERVAL '7 days')
            AND (UPPER(COALESCE(bucket,'')) = 'HOT' OR UPPER(COALESCE(stage,'')) IN ('NEW','HOT','HOT FOLLOW-UP','CALLBACK SCHEDULED'))
            AND (
              $1::boolean = FALSE
              OR LOWER(COALESCE(owner_email, '')) = $2
              OR ($4 <> '' AND LOWER(COALESCE(branch_canon, '')) LIKE ('%' || $4 || '%'))
            )
        `, [isBranchScoped, actor.email, slaMins, brLow]).catch(() => ({ rows: [{}] })),
        pool.query(`
          SELECT COUNT(*)::int AS unsettled_cnt
          FROM fee_receipts
          WHERE COALESCE(settled, FALSE) = FALSE
            AND created_at >= (NOW() - INTERVAL '7 days')
            AND COALESCE(amount, 0) > 0
            AND COALESCE(student_name, '') !~* '(sanity|probe|dry\\s*check|dry\\s*run)'
            AND (
              $1::boolean = FALSE
              OR LOWER(COALESCE(submitted_by, '')) = $2
              OR ($3 <> '' AND LOWER(COALESCE(branch_label, branch_code, '')) LIKE ('%' || $3 || '%'))
            )
        `, [isBranchScoped, actor.email, brLow]).catch(() => ({ rows: [{}] }))
      ]);

      const tr = (taskRes.rows && taskRes.rows[0]) || {};
      redCount = Number(tr.red_cnt || 0);
      amberCount = Number(tr.amber_cnt || 0);
      greenCount = Number(tr.green_cnt || 0);
      totalTasks7d = Number(tr.total_cnt || 0);
      doneTasks7d = greenCount;

      const lr = (leadRes.rows && leadRes.rows[0]) || {};
      hotLeadsTotal7d = Number(lr.total_hot || 0);
      hotLeadsInSla7d = Number(lr.in_sla || 0);

      const ur = (unsettledRes.rows && unsettledRes.rows[0]) || {};
      unsettledForms7d = Number(ur.unsettled_cnt || 0);
      if (unsettledForms7d > 0 && ['COUNSELOR', 'BRANCH_HEAD', 'ACCOUNTS', 'PARTNER'].includes(actor.role)) {
        amberCount += Math.min(5, unsettledForms7d);
      }

      const peerPcts = (peerTaskRes.rows || []).map((x) => Number(x.pct || 0)).filter((n) => Number.isFinite(n));
      if (peerPcts.length >= 2) {
        const bestPeer = Math.max(...peerPcts);
        greenTargetPct = Math.max(floorPct, Math.min(100, Math.round(bestPeer)));
        benchmarkSource = '7_DAY_TOP_PEER_ANONYMIZED';
      }
    } catch (_eEff) {}
  }

  // Weighted composite score (0-100) strictly from live PG components
  const taskScore = totalTasks7d > 0
    ? (doneTasks7d / totalTasks7d) * 100
    : Math.max(0, 100 - (redCount * 15) - (amberCount * 6));
  const leadScore = hotLeadsTotal7d > 0 ? (hotLeadsInSla7d / hotLeadsTotal7d) * 100 : null;
  const settleScore = unsettledForms7d === 0 ? 100 : Math.max(40, 100 - unsettledForms7d * 8);

  let weighted = taskScore;
  if (leadScore !== null && ['COUNSELOR', 'BRANCH_HEAD', 'PARTNER', 'CMD'].includes(actor.role)) {
    weighted = (taskScore * 0.55) + (leadScore * 0.30) + (settleScore * 0.15);
  } else {
    weighted = (taskScore * 0.75) + (settleScore * 0.25);
  }
  const userScorePct = Math.max(0, Math.min(100, Math.round(weighted)));

  let nextActionLabel = '🟢 You hit the 7-Day Green Benchmark!';
  let targetTab = 'HOME';
  let targetSubTab = 'TASKS';
  if (userScorePct < greenTargetPct) {
    if (redCount > 0 || amberCount > 0) {
      const parts = [];
      if (redCount > 0) parts.push(`${redCount} Red`);
      if (amberCount > 0) parts.push(`${amberCount} Amber`);
      nextActionLabel = `Clear ${parts.join(' + ')} to turn Green`;
      targetTab = 'TASKS';
      targetSubTab = 'PENDING';
    } else if (hotLeadsTotal7d > hotLeadsInSla7d) {
      nextActionLabel = `Reply to ${hotLeadsTotal7d - hotLeadsInSla7d} hot leads (<${slaMins}m SLA) to turn Green`;
      targetTab = 'LEADS';
      targetSubTab = 'QUEUE';
    } else if (unsettledForms7d > 0) {
      nextActionLabel = `Settle ${unsettledForms7d} open receipt${unsettledForms7d > 1 ? 's' : ''} to turn Green`;
      targetTab = 'STUDENTS';
      targetSubTab = 'CASH_HISAB';
    } else {
      nextActionLabel = `Close ${Math.max(1, Math.ceil((greenTargetPct - userScorePct) / 10))} task(s) to hit ${greenTargetPct}% Green`;
    }
  }

  // STRICT ANONYMIZATION: NEVER return peer names, peer branch names, or branch counts!
  const result = {
    ok: true,
    userScorePct,
    greenTargetPct,
    redCount,
    amberCount,
    greenCount,
    nextActionLabel,
    targetTab,
    targetSubTab,
    benchmarkSource,
    slaMins
  };
  EFF_BENCH_CACHE_V12118.set(cacheKey, { tsMs: Date.now(), data: result });
  return result;
}

// ---------------------------------------------------------------------------
// v12.1.18 (Gate 137) — PART 5: ROLE "3 NUMBERS + 3 ACTIONS" PULSE
// ---------------------------------------------------------------------------
async function buildRolePulseV12118(pool, actor, deps = {}, privacyFlags = {}) {
  const t0 = Date.now();
  const istNow = new Date(Date.now() + 19800000);
  const upToYmd = istNow.toISOString().slice(0, 10);
  const monthPrefix = upToYmd.slice(0, 7);
  const brLow = cleanLow(actor.primaryBranch || '');
  const canSeeCmdHo = Boolean(actor.isCmd && !privacyFlags.isViewAs);

  let numbers = [];
  let actions = [];
  let unifiedPartnerView = false;

  if (canSeeCmdHo || actor.role === 'SUB_ADMIN') {
    let boCollectedRs = 0;
    let frCollectedRs = 0;
    let cashInHandRs = 0;
    let openDuesRs = 0;
    let antiBluffOpen = 0;
    let hotLeadsCnt = 0;
    let xvCash12140 = null;
    let xvDues12140 = null;
    try {
      const xv12140 = await require('./samyak_v12140_cross_view_ssot_engine').getCrossViewSsotV12140(pool);
      xvCash12140 = (xv12140 && xv12140.cashDues && xv12140.cashDues.cash) || null;
      xvDues12140 = (xv12140 && xv12140.cashDues && xv12140.cashDues.dues) || null;
    } catch (_eXv) {}

    if (pool && typeof pool.query === 'function') {
      try {
        const truthH = require('./samyak_v1212_brand_owned_truth_helper');
        const [pgT, abCntQ, hotQ] = await Promise.all([
          truthH.queryDirectPostgresDashboardTruthV1212(pool, { monthPrefix, upToYmd }),
          deps.samyakV1170Accountability && typeof deps.samyakV1170Accountability.runLiveAntiBluffDetectionV12118 === 'function'
            ? deps.samyakV1170Accountability.runLiveAntiBluffDetectionV12118(pool, deps).catch(() => ({ openCount: 0 }))
            : Promise.resolve({ openCount: 0 }),
          pool.query(`SELECT COUNT(*)::int AS cnt FROM mumbai_leados_leads_v530 WHERE COALESCE(is_canary,FALSE)=FALSE AND (UPPER(COALESCE(bucket,''))='HOT' OR UPPER(COALESCE(stage,'')) IN ('NEW','HOT','HOT FOLLOW-UP'))`).catch(() => ({ rows: [{}] }))
        ]);
        if (pgT && pgT.ok) {
          boCollectedRs = Number((pgT.brandOwned && pgT.brandOwned.collectedRs) || 0);
          frCollectedRs = Number((pgT.franchise && pgT.franchise.collectedRs) || 0);
          cashInHandRs = Number((pgT.cashInHand && pgT.cashInHand.custodianNetBalanceRs) || 0);
          openDuesRs = Number((pgT.openDues && pgT.openDues.openDueTotalRs) || 0);
        }
        antiBluffOpen = Number((abCntQ && abCntQ.openCount) || 0);
        hotLeadsCnt = Number((hotQ.rows && hotQ.rows[0] && hotQ.rows[0].cnt) || 0);
      } catch (_e) {}
    }

    numbers = [
      {
        id: 'cmd_mtd_collected',
        label: canSeeCmdHo ? '27-Hub Dec MTD Collected' : 'Dec MTD Collected',
        value: fmtInr(boCollectedRs),
        sub: canSeeCmdHo ? `Network Total ${fmtInr(boCollectedRs + frCollectedRs)} · ₹0.00 Parity` : 'Live Reconciled MTD',
        accent: '#6D5DFB'
      },
      {
        // v12.1.40: Custodian Cash = Cash SSOT (identical to Network Cash, ₹0.00 variance) — stale v37 Hisab card retired
        id: 'cmd_dues_cash',
        label: 'Custodian Cash in Hand (SSOT)',
        value: xvCash12140 && xvCash12140.exactRs !== null ? xvCash12140.display : fmtInr(cashInHandRs),
        sub: xvCash12140 && xvCash12140.exactRs !== null ? `Exact ₹${Number(xvCash12140.exactRs).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} · = Network Cash · ₹0.00 variance` : 'Cash SSOT warming up',
        accent: '#D97706'
      },
      {
        id: 'cmd_active_dues',
        // v12.1.43: headline = Brand-Owned hubs; network (all centres) + all-time are labelled sub-metrics
        label: xvDues12140 && xvDues12140.brandOwnedHubs ? `Active Students Dues · Brand-Owned (${xvDues12140.brandOwnedHubs.hubs})` : 'Active Students Dues',
        value: xvDues12140 ? fmtInr((xvDues12140.brandOwnedHubs || xvDues12140.activeStudents).amountRs) : fmtInr(openDuesRs),
        sub: xvDues12140 ? `${Number((xvDues12140.brandOwnedHubs || xvDues12140.activeStudents).students).toLocaleString('en-IN')} due students${xvDues12140.brandOwnedHubs ? ` · Network (all centres) ${fmtInr(xvDues12140.activeStudents.amountRs)}` : ''} · All-Time Dues ${fmtInr(xvDues12140.allTime.amountRs)}` : `${antiBluffOpen} watchlist alert(s)`,
        accent: '#E11D48'
      }
    ];
    actions = [
      { id: 'act_roi', label: '💎 CMD Staff ROI Matrix', detail: 'Live salary vs MTD attributed revenue', fn: 'openCmdStaffNetWorthMatrixV1090', tab: 'ADMIN', subTab: 'COMMAND_PNL' },
      { id: 'act_antibluff', label: '🕵️ Anti-Bluff & 5-Horizon Trends', detail: `${antiBluffOpen} alert(s) · 7d–1y live charts`, fn: 'openCmdAccountabilityTrendsV1170', tab: 'ADMIN', subTab: 'STAFF_HR' },
      { id: 'act_acad_qa', label: '🎓 Academic QA & Micro-Syllabus', detail: 'Transcript QA, syllabus pace & faculty match', fn: 'openAcademicsHubV1090', tab: 'STUDENTS', subTab: 'ATTENDANCE_QA' }
    ];
  } else if (actor.role === 'FACULTY') {
    let activeBatches = 0;
    let activeStudents = 0;
    let syllabusPct = 0;
    let latestQa = null;
    if (pool && typeof pool.query === 'function') {
      try {
        const [batQ, sylQ, qaQ] = await Promise.all([
          pool.query(`SELECT COUNT(*)::int AS cnt FROM batches WHERE COALESCE(status,'ACTIVE') <> 'COMPLETED' AND ($1='' OR LOWER(COALESCE(branch_code,'')) LIKE ('%'||$1||'%'))`, [brLow]).catch(() => ({ rows: [{}] })),
          pool.query(`SELECT COUNT(*)::int AS tot, COUNT(*) FILTER (WHERE UPPER(COALESCE(status,''))='COMPLETED')::int AS done FROM academic_micro_syllabus_v1090 WHERE ($1='' OR LOWER(COALESCE(branch,'')) LIKE ('%'||$1||'%'))`, [brLow]).catch(() => ({ rows: [{}] })),
          pool.query(`SELECT clarity_score, engagement_score, syllabus_coverage_pct FROM academic_class_qa_v1090 WHERE ($1='' OR LOWER(COALESCE(branch,'')) LIKE ('%'||$1||'%')) ORDER BY created_at DESC LIMIT 1`, [brLow]).catch(() => ({ rows: [] }))
        ]);
        activeBatches = Number((batQ.rows && batQ.rows[0] && batQ.rows[0].cnt) || 0);
        const stQ = await pool.query(`SELECT COUNT(*)::int AS cnt FROM admissions WHERE UPPER(COALESCE(status,'ACTIVE')) NOT IN ('CANCELLED','VOID','DROPPED') AND ($1='' OR LOWER(COALESCE(branch_code,'')) LIKE ('%'||$1||'%'))`, [brLow]).catch(() => ({ rows: [{}] }));
        activeStudents = Number((stQ.rows && stQ.rows[0] && stQ.rows[0].cnt) || 0);
        const sTot = Number((sylQ.rows && sylQ.rows[0] && sylQ.rows[0].tot) || 0);
        const sDone = Number((sylQ.rows && sylQ.rows[0] && sylQ.rows[0].done) || 0);
        syllabusPct = sTot > 0 ? Math.round((sDone / sTot) * 100) : 0;
        if (qaQ.rows && qaQ.rows[0]) latestQa = qaQ.rows[0];
      } catch (_e) {}
    }
    numbers = [
      { id: 'fac_batches', label: 'Active Batches & Students', value: `${activeBatches} / ${activeStudents}`, sub: actor.primaryBranch || 'My Center', accent: '#6D5DFB' },
      { id: 'fac_syl', label: 'Micro-Syllabus Pacing', value: `${syllabusPct}%`, sub: syllabusPct >= 75 ? '🟢 On Track' : (syllabusPct > 0 ? '🟡 Catching Up' : 'Ready to tick modules'), accent: '#10B981' },
      { id: 'fac_qa', label: 'Latest Class QA Score', value: latestQa ? `${Number(latestQa.clarity_score || 0).toFixed(1)}/10` : 'No QA Yet', sub: latestQa ? `Coverage ${Math.round(Number(latestQa.syllabus_coverage_pct || 0))}%` : 'Submit first transcript QA', accent: '#D97706' }
    ];
    actions = [
      { id: 'act_f_qa', label: '🎙️ Academic QA Studio', detail: 'Evaluate transcript & syllabus coverage', fn: 'openAcademicsHubV1090', tab: 'STUDENTS', subTab: 'ATTENDANCE_QA' },
      { id: 'act_f_att', label: '✅ Mark Batch Attendance', detail: '1-tap student P/A & topic tick', tab: 'STUDENTS', subTab: 'ATTENDANCE_QA' },
      { id: 'act_f_stu', label: '👥 My Batch Students', detail: 'View enrolled batch roster', tab: 'STUDENTS', subTab: 'DIRECTORY' }
    ];
  } else if (actor.role === 'ACCOUNTS') {
    let mtdRecd = 0;
    let unsettledCnt = 0;
    let unsettledRs = 0;
    let hisabNet = 0;
    if (pool && typeof pool.query === 'function') {
      try {
        const truthH = require('./samyak_v1212_brand_owned_truth_helper');
        const [pgT, unsQ] = await Promise.all([
          truthH.queryDirectPostgresDashboardTruthV1212(pool, { monthPrefix, upToYmd }),
          pool.query(`SELECT COUNT(*)::int AS cnt, COALESCE(SUM(amount),0)::bigint AS amt FROM fee_receipts WHERE COALESCE(settled,FALSE)=FALSE AND amount>0 AND COALESCE(student_name,'') !~* '(sanity|probe|dry)'`).catch(() => ({ rows: [{}] }))
        ]);
        if (pgT && pgT.ok) {
          mtdRecd = Number((pgT.brandOwned && pgT.brandOwned.collectedRs) || 0);
          hisabNet = Number((pgT.cashInHand && pgT.cashInHand.custodianNetBalanceRs) || 0);
        }
        unsettledCnt = Number((unsQ.rows && unsQ.rows[0] && unsQ.rows[0].cnt) || 0);
        unsettledRs = Number((unsQ.rows && unsQ.rows[0] && unsQ.rows[0].amt) || 0);
      } catch (_e) {}
    }
    let accCash12140 = null;
    try {
      const xvA = await require('./samyak_v12140_cross_view_ssot_engine').getCrossViewSsotV12140(pool);
      accCash12140 = (xvA && xvA.cashDues && xvA.cashDues.cash && xvA.cashDues.cash.exactRs !== null) ? xvA.cashDues.cash : null;
    } catch (_eXvA) {}
    numbers = [
      { id: 'acc_mtd', label: 'MTD Reconciled Receipts', value: fmtInr(mtdRecd), sub: 'Canonical Form Submission Date', accent: '#6D5DFB' },
      { id: 'acc_uns', label: 'Unsettled Receipts Queue', value: String(unsettledCnt), sub: `${fmtInr(unsettledRs)} awaiting settlement`, accent: '#D97706' },
      { id: 'acc_hisab', label: 'Custodian Cash in Hand (SSOT)', value: accCash12140 ? accCash12140.display : fmtInr(hisabNet), sub: accCash12140 ? '= Network Cash · ₹0.00 variance' : 'Closed-loop Hisab ledger', accent: '#10B981' }
    ];
    // v12.1.74 Privacy lock: the all-custodian cash card only for CMD, Sub-Admins and Shankar.
    try {
      const lockV12174 = require('./samyak_v12174_privacy_lock_engine');
      const v7 = deps.samyakV700 || require('./samyak_v700_apple_os_engine');
      const vv = v7.classifyViewerAccessV700(actor.email, '', cleanLow(actor.realEmail) || actor.email);
      if (lockV12174.privacyLockOnV12174() && !lockV12174.isAllCustodianViewerV12174(vv)) numbers = numbers.filter((n) => n.id !== 'acc_hisab');
    } catch (_eLockV12174) { numbers = numbers.filter((n) => n.id !== 'acc_hisab'); }
    actions = [
      { id: 'act_acc_settle', label: '💵 Cash Settlement Desk', detail: 'Verify & clear unsettled receipts', tab: 'STUDENTS', subTab: 'CASH_HISAB' },
      { id: 'act_acc_forms', label: '📋 Submitted Forms (30d)', detail: 'Audit receipts & colored copies', tab: 'STUDENTS', subTab: 'SUBMITTED_FORMS' },
      { id: 'act_acc_trends', label: '📈 5-Horizon Revenue Trends', detail: '7d / 30d / 90d / 6m / 1y view', fn: 'openCmdAccountabilityTrendsV1170', tab: 'ADMIN', subTab: 'STAFF_HR' }
    ];
  } else if (actor.role === 'HR') {
    let activeStaffCnt = 0;
    let pendingLeaves = 0;
    let antiBluffOpen = 0;
    if (pool && typeof pool.query === 'function') {
      try {
        const [stQ, lvQ, abQ] = await Promise.all([
          pool.query(`SELECT COUNT(*)::int AS cnt FROM mumbai_hr_staff_v660 WHERE COALESCE(UPPER(status),'ACTIVE') NOT IN ('RESIGNED','LEFT','INACTIVE','TERMINATED')`).catch(() => ({ rows: [{}] })),
          pool.query(`SELECT COUNT(*)::int AS cnt FROM hr_leave_requests WHERE UPPER(COALESCE(status,'')) = 'PENDING'`).catch(() => ({ rows: [{}] })),
          deps.samyakV1170Accountability && typeof deps.samyakV1170Accountability.runLiveAntiBluffDetectionV12118 === 'function'
            ? deps.samyakV1170Accountability.runLiveAntiBluffDetectionV12118(pool, deps).catch(() => ({ openCount: 0 }))
            : Promise.resolve({ openCount: 0 })
        ]);
        activeStaffCnt = Number((stQ.rows && stQ.rows[0] && stQ.rows[0].cnt) || 0);
        pendingLeaves = Number((lvQ.rows && lvQ.rows[0] && lvQ.rows[0].cnt) || 0);
        antiBluffOpen = Number((abQ && abQ.openCount) || 0);
      } catch (_e) {}
    }
    numbers = [
      { id: 'hr_staff', label: 'Active Staff Indexed', value: String(activeStaffCnt), sub: 'Verified HR Master', accent: '#6D5DFB' },
      { id: 'hr_leaves', label: 'Pending Leave Approvals', value: String(pendingLeaves), sub: 'Awaiting HR sign-off', accent: '#D97706' },
      { id: 'hr_ab', label: 'Accountability Review Flags', value: String(antiBluffOpen), sub: 'Anti-Bluff & attendance audit', accent: antiBluffOpen > 0 ? '#E11D48' : '#10B981' }
    ];
    actions = [
      { id: 'act_hr_suite', label: '👥 HR Leaves & Letter Vault', detail: 'Approve leaves & issue PDFs', tab: 'ADMIN', subTab: 'STAFF_HR' },
      { id: 'act_hr_ab', label: '🕵️ Anti-Bluff Review', detail: `${antiBluffOpen} item(s) to review`, fn: 'openCmdAccountabilityTrendsV1170', tab: 'ADMIN', subTab: 'STAFF_HR' },
      { id: 'act_hr_kiosk', label: '📍 Attendance & Payroll %', detail: 'Check 30s QR kiosk logs', tab: 'ADMIN', subTab: 'STAFF_HR' }
    ];
  } else {
    // BRANCH_HEAD / COUNSELOR / PARTNER — Strictly OWN CENTER scope + Unified Network Ranking (ZERO branch counts, ZERO HO terminology!)
    unifiedPartnerView = (actor.role === 'PARTNER');
    let myMtdRs = 0;
    let myTargetRs = 300000;
    let myHotLeads = 0;
    let myDueCalls = 0;
    let myUnsettledRs = 0;
    let myRank = null;
    if (pool && typeof pool.query === 'function' && brLow) {
      try {
        const truthH = require('./samyak_v1212_brand_owned_truth_helper');
        const bmk = truthH.getCanonicalBenchmarkRsV1212 ? truthH.getCanonicalBenchmarkRsV1212(actor.primaryBranch) : 0;
        if (bmk > 0) myTargetRs = bmk;
        const [feeQ, leadQ, dueQ, unsQ, rankQ] = await Promise.all([
          pool.query(`
            SELECT COALESCE(SUM(amount),0)::bigint AS amt
            FROM fee_receipts
            WHERE amount > 0
              AND COALESCE(student_name,'') !~* '(sanity|probe|dry\\s*check|dry\\s*run)'
              AND COALESCE(payload_json->>'voided','false') <> 'true'
              AND LOWER(COALESCE(branch_label, branch_code, '')) LIKE ('%' || $1 || '%')
              AND COALESCE(NULLIF(SUBSTRING(submitted_date_ist,1,7),''), TO_CHAR(COALESCE(receipt_date::timestamptz, created_at) AT TIME ZONE 'Asia/Kolkata','YYYY-MM')) = $2
          `, [brLow, monthPrefix]).catch(() => ({ rows: [{}] })),
          pool.query(`
            SELECT COUNT(*)::int AS cnt
            FROM mumbai_leados_leads_v530
            WHERE COALESCE(is_canary,FALSE)=FALSE
              AND (UPPER(COALESCE(bucket,''))='HOT' OR UPPER(COALESCE(stage,'')) IN ('NEW','HOT','HOT FOLLOW-UP','CALLBACK SCHEDULED'))
              AND (LOWER(COALESCE(owner_email,''))=$2 OR LOWER(COALESCE(branch_canon,'')) LIKE ('%'||$1||'%'))
          `, [brLow, actor.email]).catch(() => ({ rows: [{}] })),
          pool.query(`
            SELECT COUNT(*)::int AS cnt
            FROM admissions
            WHERE UPPER(COALESCE(status,'ACTIVE')) NOT IN ('CANCELLED','VOID','DROPPED')
              AND GREATEST(0, COALESCE(gross_booked_fee,0)-COALESCE(discount_amount,0)-COALESCE(total_paid,0)) > 0
              AND LOWER(COALESCE(branch_code,'')) LIKE ('%'||$1||'%')
          `, [brLow]).catch(() => ({ rows: [{}] })),
          pool.query(`
            WITH form_net AS (
              SELECT
                COALESCE(SUM(CASE
                  WHEN UPPER(COALESCE(form_type,'')) ~ '(NEW|DUE|ADMISSION)'
                   AND LOWER(COALESCE(mode,'cash')) !~ '(upi|online|neft|imps|rtgs|bank|cheque|card|razorpay|loan|byloan|paytm|gpay|phonepe)'
                  THEN COALESCE(amount_rs, 0) ELSE 0 END), 0)::bigint AS cash_in,
                COALESCE(SUM(CASE
                  WHEN UPPER(COALESCE(form_type,'')) ~ '(EXPENSE|PARTIAL|SETTLEMENT)'
                   AND LOWER(COALESCE(mode,'branch cash')) !~ '(upi|online|neft|imps|rtgs|bank|ho\\s*accounts)'
                  THEN COALESCE(amount_rs, 0) ELSE 0 END), 0)::bigint AS cash_out,
                COUNT(*)::int AS open_cnt
              FROM samyak_submitted_forms_v751
              WHERE COALESCE(settled, FALSE) = FALSE
                AND COALESCE(amount_rs, 0) > 0
                AND COALESCE(student_or_title, '') !~* '(sanity|probe|dry\\s*check|dry\\s*run)'
                AND LOWER(COALESCE(branch, '')) LIKE ('%' || $1 || '%')
            ),
            rec_net AS (
              SELECT COALESCE(SUM(amount), 0)::bigint AS rec_amt
              FROM fee_receipts
              WHERE COALESCE(settled, FALSE) = FALSE AND amount > 0
                AND LOWER(COALESCE(payment_mode, 'cash')) !~ '(upi|online|neft|imps|rtgs|bank|cheque|card|razorpay|loan|byloan|paytm|gpay|phonepe)'
                AND COALESCE(student_name, '') !~* '(sanity|probe|dry\\s*check|dry\\s*run)'
                AND LOWER(COALESCE(branch_label, branch_code, '')) LIKE ('%' || $1 || '%')
            )
            SELECT
              CASE
                WHEN fn.open_cnt > 0 THEN GREATEST(0, fn.cash_in - fn.cash_out)::bigint
                ELSE GREATEST(0, rn.rec_amt - fn.cash_out)::bigint
              END AS amt
            FROM form_net fn, rec_net rn
          `, [brLow]).catch(() => ({ rows: [{}] })),
          pool.query(`
            WITH br_rank AS (
              SELECT LOWER(TRIM(COALESCE(NULLIF(branch_label,''), branch_code, ''))) AS br,
                     COALESCE(SUM(amount),0)::bigint AS amt,
                     DENSE_RANK() OVER (ORDER BY COALESCE(SUM(amount),0) DESC) AS rnk
              FROM fee_receipts
              WHERE amount > 0
                AND COALESCE(student_name,'') !~* '(sanity|probe|dry\\s*check|dry\\s*run)'
                AND COALESCE(NULLIF(SUBSTRING(submitted_date_ist,1,7),''), TO_CHAR(COALESCE(receipt_date::timestamptz, created_at) AT TIME ZONE 'Asia/Kolkata','YYYY-MM')) = $1
              GROUP BY 1
            )
            SELECT rnk FROM br_rank WHERE br LIKE ('%'||$2||'%') ORDER BY rnk ASC LIMIT 1
          `, [monthPrefix, brLow]).catch(() => ({ rows: [] }))
        ]);
        myMtdRs = Number((feeQ.rows && feeQ.rows[0] && feeQ.rows[0].amt) || 0);
        myHotLeads = Number((leadQ.rows && leadQ.rows[0] && leadQ.rows[0].cnt) || 0);
        myDueCalls = Number((dueQ.rows && dueQ.rows[0] && dueQ.rows[0].cnt) || 0);
        myUnsettledRs = Number((unsQ.rows && unsQ.rows[0] && unsQ.rows[0].amt) || 0);
        if (rankQ.rows && rankQ.rows[0] && rankQ.rows[0].rnk) myRank = Number(rankQ.rows[0].rnk);
      } catch (_e) {}
    }
    const targetPct = myTargetRs > 0 ? Math.round((myMtdRs / myTargetRs) * 100) : 0;
    numbers = [
      {
        id: 'br_mtd_target',
        label: 'My Center MTD Collected',
        value: fmtInr(myMtdRs),
        sub: myRank ? `${targetPct}% of target · Network Rank #${myRank}` : `${targetPct}% of monthly target`,
        accent: '#6D5DFB'
      },
      {
        id: 'br_hot_dues',
        label: 'Hot Leads & Due Calls',
        value: `${myHotLeads} / ${myDueCalls}`,
        sub: `${myHotLeads} hot (<15m SLA) · ${myDueCalls} open installments`,
        accent: '#D97706'
      },
      {
        id: 'br_unsettled',
        label: unifiedPartnerView ? 'Unified Network Rank' : 'My Unsettled Cash',
        value: unifiedPartnerView ? (myRank ? `#${myRank}` : 'Live') : fmtInr(myUnsettledRs),
        sub: unifiedPartnerView ? 'Unified Center Leaderboard' : (myUnsettledRs === 0 ? '₹0 unsettled — clean desk!' : 'Settle pending cash today'),
        accent: '#10B981'
      }
    ];
    actions = [
      { id: 'act_br_leads', label: '🔥 Call Hot Leads Now', detail: `${myHotLeads} fresh leads ready`, tab: 'LEADS', subTab: 'QUEUE' },
      { id: 'act_br_due', label: '💵 Collect Due Fees', detail: `${myDueCalls} students with open dues`, tab: 'STUDENTS', subTab: 'DIRECTORY' },
      { id: 'act_br_forms', label: '📝 Quick Operational Forms', detail: 'New Admission, Due Fee & Settlement', fn: 'openOperationalFormV751', tab: 'STUDENTS', subTab: 'ALL_FORMS' }
    ];
  }

  return {
    ok: true,
    version: 'v12.1.18',
    role: actor.role,
    unifiedPartnerView,
    queryMs: Date.now() - t0,
    numbers: numbers.slice(0, 3),
    actions: actions.slice(0, 3)
  };
}

module.exports = {
  MV_NAMES_V1110,
  MV_DDLS_V1110,
  ensureV1110SamyakBrainMaterializedViews,
  refreshV1110MaterializedViews,
  buildRoleBriefV1110,
  computeEfficiencyBenchmarkV12118,
  buildRolePulseV12118,
  answerMuseAnalyticsQuestionV1110,
  mountV1110SamyakBrainRoutes
};
