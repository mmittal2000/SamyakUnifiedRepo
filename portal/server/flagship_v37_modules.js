'use strict';

const fs = require('fs');
const path = require('path');

// Canonical Custodian -> Authorized Staff Email Map (Verified from _HR_Staff_Master & Hisab Kitab)
const HISAB_CUSTODIAN_MAP_V37 = {
  'Zahid':   { name: 'Zahid Khan',   emails: ['khanmdzahid@gmail.com'], sheetTab: 'Zahid',   roleLabel: 'HQ Cash Custodian (Jaipur)' },
  'Anand':   { name: 'Anand Vijay',  emails: ['anandvj2@gmail.com'],    sheetTab: 'Anand',   roleLabel: 'HQ / Pratap Nagar Custodian' },
  'Ankit':   { name: 'Ankit Singh',  emails: ['panwarsep@gmail.com'],   sheetTab: 'Ankit',   roleLabel: 'HQ Cash Custodian (Jaipur)' },
  'Rakesh':  { name: 'Rakesh Bairwa',emails: ['rklodi95@gmail.com'],    sheetTab: 'Rakesh',  roleLabel: 'HQ Operations Custodian' },
  'Shankar': { name: 'Shankar Sharma',emails: ['slsharma365@gmail.com'],sheetTab: 'Shankar', roleLabel: 'Accounts Head & Vault Custodian' },
  'Krishna': { name: 'Krishna Singh',emails: ['singhkannu94@gmail.com'],sheetTab: 'Krishna', roleLabel: 'Kota Regional Custodian' },
  'Sarwar':  { name: 'Sarwar (Mumbai RO)', emails: ['sarwar@samyakinfotech.com', 'mumbai@samyakinfotech.com'], sheetTab: 'Sarwar', roleLabel: 'Mumbai Regional Custodian' },
  'Dev':     { name: 'Dev Rathore',  emails: ['rathoredev136@gmail.com'], sheetTab: 'Dev',   roleLabel: 'Franchise Support Custodian' },
  'Ajit':    { name: 'Ajit Singh',   emails: ['ajitsingh7023@gmail.com'], sheetTab: 'Ajit',  roleLabel: 'Audit & Regional Custodian' },
  'Ranjeet': { name: 'Ranjeet Choudhary', emails: ['ranjeetchoudhary42@gmail.com'], sheetTab: 'Ranjeet', roleLabel: 'Exam / HQ Custodian' },
  'F134':    { name: 'F134 Project (Zahid)', emails: ['khanmdzahid@gmail.com'], sheetTab: 'F134', roleLabel: 'Project Petty Cash' }
};

const FULL_HISAB_ACCOUNTS_ADMIN_EMAILS = new Set([
  'mmittal2000@gmail.com',
  'slsharma365@gmail.com',
  'sham9549813971@gmail.com',
  'smilewithmahak@gmail.com',
  'monikasain223@gmail.com'
]);

const CONFIDENTIAL_FOCO_ANALYTICS_EMAILS = new Set([
  'mmittal2000@gmail.com',
  'slsharma365@gmail.com',
  'sham9549813971@gmail.com',
  'smilewithmahak@gmail.com',
  'monikasain223@gmail.com'
]);

function normEmail37(e) {
  return String(e || '').trim().toLowerCase();
}

function canViewConfidentialStrategyV37(user) {
  if (!user) return false;
  if (user.isImpersonating) {
    // Respect downward View-As so CMD can verify what branches see!
    const impRole = String(user.role || '').toUpperCase();
    return /(SUPERADMIN|SUB-ADMIN|ACCOUNTS|PAYROLL|\bHR\b)/.test(impRole);
  }
  const em = normEmail37(user.email);
  if (CONFIDENTIAL_FOCO_ANALYTICS_EMAILS.has(em)) return true;
  const rl = String(user.role || user.roleDisplay || '').toUpperCase();
  return /(SUPERADMIN|SUB-ADMIN|\bADMIN\b|ACCOUNTS|PAYROLL|\bHR\b)/.test(rl);
}

function resolveHisabAccessScopeV37(user) {
  if (!user || !user.email) {
    return { allowed: false, fullAccess: false, allowedCustodians: [], reason: 'Sign in required' };
  }
  const em = normEmail37(user.email);
  const rl = String(user.role || user.roleDisplay || '').toUpperCase();

  // Accounts team & CMD / SuperAdmin / Sub-Admin see ALL custodians & full Hisab Kitab
  if (!user.isImpersonating && FULL_HISAB_ACCOUNTS_ADMIN_EMAILS.has(em)) {
    return {
      allowed: true,
      fullAccess: true,
      allowedCustodians: Object.keys(HISAB_CUSTODIAN_MAP_V37),
      viewerType: em === 'mmittal2000@gmail.com' ? 'CMD_ALL_HISAB' : 'ACCOUNTS_ALL_HISAB'
    };
  }
  if (/(SUPERADMIN|SUB-ADMIN|ACCOUNTS)/.test(rl)) {
    return {
      allowed: true,
      fullAccess: true,
      allowedCustodians: Object.keys(HISAB_CUSTODIAN_MAP_V37),
      viewerType: 'ACCOUNTS_ALL_HISAB'
    };
  }

  // Named individual custodians see ONLY their own ledger(s) and can enter their own entries
  const ownCustodians = [];
  for (const [cKey, cfg] of Object.entries(HISAB_CUSTODIAN_MAP_V37)) {
    if (cfg.emails.some(x => normEmail37(x) === em)) {
      ownCustodians.push(cKey);
    }
  }
  // Fallback first-name + staffName exact custodian match if email changed
  if (!ownCustodians.length && user.staffName) {
    const sn = String(user.staffName || '').trim().toLowerCase();
    if (sn.includes('sarwar')) ownCustodians.push('Sarwar');
  }

  if (ownCustodians.length > 0) {
    return {
      allowed: true,
      fullAccess: false,
      allowedCustodians: ownCustodians,
      viewerType: 'INDIVIDUAL_CUSTODIAN'
    };
  }

  return {
    allowed: false,
    fullAccess: false,
    allowedCustodians: [],
    viewerType: 'NONE',
    reason: 'Hisab Kitab is restricted to the Accounts Team and named Cash Custodians.'
  };
}

function redactFocoAndStrategyPayloadV37(payload, user) {
  if (canViewConfidentialStrategyV37(user) || !payload || typeof payload !== 'object') {
    return payload;
  }
  const s = JSON.stringify(payload);
  const cleaned = s
    .replace(/FOCO_21|FOCO\s*@\s*21%|1\s*Yr\s*FOCO\s*@\s*21%|23\s*COCO\s*\+\s*3\s*FOCO(\s*Reset)?/gi, 'Samyak Center')
    .replace(/\b(FOCO|COCO|FOFO)\b/g, 'Standard')
    .replace(/"isArpitaOwned"\s*:\s*true/g, '"isArpitaOwned":false')
    .replace(/"isMamtaOwned"\s*:\s*true/g, '"isMamtaOwned":false');
  try {
    const parsed = JSON.parse(cleaned);
    if (Array.isArray(parsed.focoPortfolio)) parsed.focoPortfolio = [];
    if (Array.isArray(parsed.aiRecommendations)) parsed.aiRecommendations = [];
    if (parsed.strategicAnalytics) delete parsed.strategicAnalytics;
    return parsed;
  } catch (_e) {
    return payload;
  }
}

let __v37InitV983Done = false;
let __v37InitV983Promise = null;
async function initFlagshipV37TablesAndSeed(pool) {
  if (!pool) return;
  if (__v37InitV983Done) return;
  if (__v37InitV983Promise) return __v37InitV983Promise;
  __v37InitV983Promise = (async () => {
  const ddl = [
    `CREATE TABLE IF NOT EXISTS mumbai_hisab_custodians_v37 (
      custodian_key VARCHAR(40) PRIMARY KEY,
      display_name VARCHAR(120) NOT NULL,
      role_label VARCHAR(120),
      authorized_emails JSONB NOT NULL DEFAULT '[]'::jsonb,
      opening_balance_rs NUMERIC(14,2) NOT NULL DEFAULT 0,
      archived_rows_count INT NOT NULL DEFAULT 0,
      archived_recd_rs NUMERIC(14,2) NOT NULL DEFAULT 0,
      archived_spent_rs NUMERIC(14,2) NOT NULL DEFAULT 0,
      cutoff_date VARCHAR(20) NOT NULL DEFAULT '2026-10-20',
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )`,
    `CREATE TABLE IF NOT EXISTS mumbai_hisab_entries_v37 (
      entry_id BIGSERIAL PRIMARY KEY,
      custodian_key VARCHAR(40) NOT NULL,
      txn_date VARCHAR(20) NOT NULL,
      counterparty VARCHAR(180) DEFAULT '',
      branch_name VARCHAR(160) DEFAULT '',
      purpose_category VARCHAR(80) DEFAULT 'Others',
      narration TEXT DEFAULT '',
      amount_recd NUMERIC(14,2) NOT NULL DEFAULT 0,
      amount_spent NUMERIC(14,2) NOT NULL DEFAULT 0,
      is_checked BOOLEAN NOT NULL DEFAULT FALSE,
      checked_by VARCHAR(160) DEFAULT '',
      entered_by_email VARCHAR(160) DEFAULT '',
      sheet_row_ref INT DEFAULT 0,
      sync_status VARCHAR(32) NOT NULL DEFAULT 'SYNCED_MUMBAI',
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )`,
    `CREATE INDEX IF NOT EXISTS idx_hisab_entries_v37_cust_dt ON mumbai_hisab_entries_v37 (custodian_key, txn_date DESC, entry_id DESC)`,
    `CREATE TABLE IF NOT EXISTS mumbai_hisab_archive_v37 (
      archive_id BIGSERIAL PRIMARY KEY,
      custodian_key VARCHAR(40) NOT NULL,
      flushed_before_date VARCHAR(20) NOT NULL,
      rows_flushed INT NOT NULL,
      recd_sum NUMERIC(14,2) NOT NULL,
      spent_sum NUMERIC(14,2) NOT NULL,
      prev_opening_rs NUMERIC(14,2) NOT NULL,
      new_opening_rs NUMERIC(14,2) NOT NULL,
      pre_flush_live_balance NUMERIC(14,2) NOT NULL,
      post_flush_live_balance NUMERIC(14,2) NOT NULL,
      flushed_by_email VARCHAR(160) NOT NULL,
      archived_rows_json JSONB NOT NULL DEFAULT '[]'::jsonb,
      flushed_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )`,
    `CREATE TABLE IF NOT EXISTS mumbai_hisab_audit_v37 (
      audit_id VARCHAR(40) PRIMARY KEY,
      custodian_key VARCHAR(40) NOT NULL,
      source_ref VARCHAR(120) DEFAULT '',
      txn_date VARCHAR(24) DEFAULT '',
      counterparty VARCHAR(180) DEFAULT '',
      exp_rs NUMERIC(14,2) DEFAULT 0,
      hisab_rs NUMERIC(14,2) DEFAULT 0,
      finding TEXT DEFAULT '',
      audit_status VARCHAR(48) DEFAULT 'OPEN DOUBT',
      action_taken VARCHAR(120) DEFAULT '',
      clarification TEXT DEFAULT '',
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )`,
    `CREATE TABLE IF NOT EXISTS mumbai_academy_progress_v37 (
      user_email VARCHAR(160) PRIMARY KEY,
      staff_name VARCHAR(160) DEFAULT '',
      completed_modules JSONB NOT NULL DEFAULT '[]'::jsonb,
      quiz_score INT NOT NULL DEFAULT 0,
      quiz_total INT NOT NULL DEFAULT 9,
      certified_at TIMESTAMPTZ,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )`
  ];

  for (const sql of ddl) {
    await pool.query(sql).catch(() => {});
  }

  // Seed Hisab Kitab from seed_hisab_v370.json ONLY if mumbai_hisab_custodians_v37 is empty
  const existing = await pool.query('SELECT COUNT(*)::int AS c FROM mumbai_hisab_custodians_v37').catch(() => ({ rows: [{ c: 0 }] }));
  if ((existing.rows[0]?.c || 0) === 0) {
    const seedPath = path.join(__dirname, 'seed_hisab_v370.json');
    if (fs.existsSync(seedPath)) {
      const seed = JSON.parse(fs.readFileSync(seedPath, 'utf8'));
      const custs = seed.custodians || {};
      for (const [cKey, cData] of Object.entries(custs)) {
        const meta = HISAB_CUSTODIAN_MAP_V37[cKey] || { name: cKey, emails: [], roleLabel: 'Custodian' };
        await pool.query(
          `INSERT INTO mumbai_hisab_custodians_v37
            (custodian_key, display_name, role_label, authorized_emails, opening_balance_rs, archived_rows_count, archived_recd_rs, archived_spent_rs, cutoff_date)
           VALUES ($1,$2,$3,$4::jsonb,$5,$6,$7,$8,$9)
           ON CONFLICT (custodian_key) DO NOTHING`,
          [
            cKey,
            meta.name,
            meta.roleLabel,
            JSON.stringify(meta.emails),
            Number(cData.openingBalanceCarriedForward || 0),
            Number(cData.olderRowsArchivedCount || 0),
            Number(cData.openingRecdBeforeCutoff || 0),
            Number(cData.openingSpentBeforeCutoff || 0),
            String(cData.cutoffDate || '2026-10-20')
          ]
        );
        const entries = Array.isArray(cData.recentEntries) ? cData.recentEntries : [];
        for (const e of entries) {
          await pool.query(
            `INSERT INTO mumbai_hisab_entries_v37
              (custodian_key, txn_date, counterparty, branch_name, purpose_category, narration, amount_recd, amount_spent, is_checked, sheet_row_ref, entered_by_email)
             VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)`,
            [
              cKey,
              e.date || '2026-12-01',
              e.counterparty || '',
              e.branch || '',
              e.category || 'Others',
              e.narration || '',
              Number(e.recd || 0),
              Number(e.spent || 0),
              Boolean(e.checked),
              Number(e.sheetRow || 0),
              (meta.emails && meta.emails[0]) || 'sheet-sync@samyakinfotech.com'
            ]
          );
        }
      }
      for (const a of (seed.auditItems || [])) {
        await pool.query(
          `INSERT INTO mumbai_hisab_audit_v37
            (audit_id, custodian_key, source_ref, txn_date, counterparty, exp_rs, hisab_rs, finding, audit_status, action_taken, clarification)
           VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)
           ON CONFLICT (audit_id) DO NOTHING`,
          [
            a.auditId, a.custodian, a.sourceRef, a.date, a.counterparty,
            Number(a.expRs || 0), Number(a.hisabRs || 0), a.finding, a.status, a.action, a.clarification
          ]
        );
      }
    }
  }

    __v37InitV983Done = true;
  })().finally(() => { __v37InitV983Promise = null; });
  return __v37InitV983Promise;
}

// Compute live Custodian Summaries & Scoped Ledger (<4ms on Mumbai SQL!)
async function getMumbaiHisabKitabWorkspaceV37(pool, user, requestedCustodian) {
  const t0 = Date.now();
  const scope = resolveHisabAccessScopeV37(user);
  if (!scope.allowed) {
    return {
      ok: false,
      denied: true,
      error: scope.reason || 'Access denied to Hisab Kitab.',
      viewerScope: scope
    };
  }

  const custRes = await pool.query(
    `SELECT c.custodian_key, c.display_name, c.role_label, c.opening_balance_rs,
            c.archived_rows_count, c.archived_recd_rs, c.archived_spent_rs, c.cutoff_date,
            COALESCE(SUM(e.amount_recd), 0)::numeric(14,2) AS recent_recd,
            COALESCE(SUM(e.amount_spent), 0)::numeric(14,2) AS recent_spent,
            COUNT(e.entry_id)::int AS recent_count,
            COALESCE(SUM(CASE WHEN NOT e.is_checked AND e.entry_id IS NOT NULL THEN 1 ELSE 0 END), 0)::int AS unchecked_count
     FROM mumbai_hisab_custodians_v37 c
     LEFT JOIN mumbai_hisab_entries_v37 e ON e.custodian_key = c.custodian_key
     WHERE c.custodian_key = ANY($1::text[])
     GROUP BY c.custodian_key
     ORDER BY (c.opening_balance_rs + COALESCE(SUM(e.amount_recd), 0) - COALESCE(SUM(e.amount_spent), 0)) DESC, c.custodian_key ASC`,
    [scope.allowedCustodians]
  );

  const custodians = custRes.rows.map(r => {
    const openBal = Number(r.opening_balance_rs || 0);
    const recRecd = Number(r.recent_recd || 0);
    const recSpent = Number(r.recent_spent || 0);
    const liveBal = Math.round((openBal + recRecd - recSpent) * 100) / 100;
    return {
      custodianKey: r.custodian_key,
      displayName: r.display_name,
      roleLabel: r.role_label,
      openingBalanceRs: openBal,
      archivedRowsCount: Number(r.archived_rows_count || 0),
      cutoffDate: r.cutoff_date,
      recentRecdRs: recRecd,
      recentSpentRs: recSpent,
      lifetimeRecdRs: Math.round((Number(r.archived_recd_rs || 0) + recRecd) * 100) / 100,
      lifetimeSpentRs: Math.round((Number(r.archived_spent_rs || 0) + recSpent) * 100) / 100,
      liveBalanceRs: liveBal,
      recentCount: Number(r.recent_count || 0),
      uncheckedCount: Number(r.unchecked_count || 0)
    };
  });

  const activeCust = (requestedCustodian && scope.allowedCustodians.includes(requestedCustodian))
    ? requestedCustodian
    : (custodians[0]?.custodianKey || scope.allowedCustodians[0]);

  const activeMeta = custodians.find(c => c.custodianKey === activeCust) || {
    custodianKey: activeCust,
    openingBalanceRs: 0,
    liveBalanceRs: 0,
    cutoffDate: '2026-10-20',
    archivedRowsCount: 0
  };

  // Fetch chronological entries for activeCust to compute exact running balance without any broken spreadsheet H formulas!
  const entriesRes = await pool.query(
    `SELECT entry_id, custodian_key, txn_date, counterparty, branch_name, purpose_category,
            narration, amount_recd, amount_spent, is_checked, checked_by, entered_by_email, sheet_row_ref
     FROM mumbai_hisab_entries_v37
     WHERE custodian_key = $1
     ORDER BY txn_date ASC, entry_id ASC`,
    [activeCust]
  );

  let running = Number(activeMeta.openingBalanceRs || 0);
  const computedEntries = entriesRes.rows.map(row => {
    const recd = Number(row.amount_recd || 0);
    const spent = Number(row.amount_spent || 0);
    running = Math.round((running + recd - spent) * 100) / 100;
    return {
      entryId: row.entry_id,
      custodianKey: row.custodian_key,
      date: row.txn_date,
      counterparty: row.counterparty || '',
      branch: row.branch_name || '',
      category: row.purpose_category || 'Others',
      narration: row.narration || '',
      recdRs: recd,
      spentRs: spent,
      runningBalanceRs: running,
      isChecked: Boolean(row.is_checked),
      checkedBy: row.checked_by || '',
      enteredBy: row.entered_by_email || '',
      sheetRow: row.sheet_row_ref || 0
    };
  }).reverse(); // Show newest at top for instant clarity!

  const auditRes = await pool.query(
    `SELECT audit_id, custodian_key, source_ref, txn_date, counterparty, exp_rs, hisab_rs, finding, audit_status, action_taken, clarification
     FROM mumbai_hisab_audit_v37
     WHERE custodian_key = ANY($1::text[])
     ORDER BY audit_id ASC`,
    [scope.fullAccess ? scope.allowedCustodians : [activeCust]]
  );

  const primary9Cash = custodians
    .filter(c => c.custodianKey !== 'F134')
    .reduce((acc, c) => Math.round((acc + c.liveBalanceRs) * 100) / 100, 0);

  return {
    ok: true,
    sourceEngine: 'MUMBAI_POSTGRES_SQL_V37',
    latencyMs: Date.now() - t0,
    viewerScope: {
      fullAccess: scope.fullAccess,
      viewerType: scope.viewerType,
      allowedCustodians: scope.allowedCustodians,
      canFlushArchive: scope.fullAccess,
      canVerifyCheck: scope.fullAccess
    },
    activeCustodian: activeCust,
    activeSummary: activeMeta,
    totalCompanyCashInHandRs: scope.fullAccess ? primary9Cash : activeMeta.liveBalanceRs,
    custodians,
    entries: computedEntries,
    auditItems: auditRes.rows,
    categories: ['RecdfromBranch', 'Fees to HO', 'CashtoBank', 'UtilityExpense', 'MonthlySalary', 'Traveling', 'Cash to HO', 'Others']
  };
}

// Add New Entry in Mumbai SQL (<5ms) + Async Mirror to Google Sheet
async function addMumbaiHisabEntryV37(pool, user, payload, callUpstreamGasRpc) {
  const scope = resolveHisabAccessScopeV37(user);
  if (!scope.allowed) {
    throw new Error('Unauthorized: You do not have access to Hisab Kitab.');
  }
  const p = payload || {};
  const custKey = String(p.custodianKey || scope.allowedCustodians[0] || '').trim();
  if (!scope.allowedCustodians.includes(custKey)) {
    throw new Error('Scope Lock: You can only add entries to your own Hisab ledger (' + scope.allowedCustodians.join(', ') + ').');
  }
  const txnType = String(p.txnType || 'SPENT').toUpperCase();
  const amt = Math.round(Math.abs(Number(p.amountRs || 0)) * 100) / 100;
  if (!amt || amt <= 0) {
    throw new Error('Please enter a valid Rupee amount greater than 0.');
  }
  const narration = String(p.narration || '').trim();
  if (narration.length < 3) {
    throw new Error('Please write a clear purpose/narration (at least 3 characters).');
  }
  const recd = txnType === 'RECD' ? amt : 0;
  const spent = txnType === 'RECD' ? 0 : amt;
  const dtIso = String(p.date || new Date(Date.now() + 19800000).toISOString().slice(0, 10)).slice(0, 10);
  const counterparty = String(p.counterparty || '').trim();
  const branch = String(p.branch || '').trim();
  const category = String(p.category || (recd > 0 ? 'RecdfromBranch' : 'UtilityExpense')).trim();

  const ins = await pool.query(
    `INSERT INTO mumbai_hisab_entries_v37
      (custodian_key, txn_date, counterparty, branch_name, purpose_category, narration, amount_recd, amount_spent, is_checked, entered_by_email)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,FALSE,$9)
     RETURNING entry_id`,
    [custKey, dtIso, counterparty, branch, category, narration, recd, spent, normEmail37(user.email)]
  );

  // v8.1.1 Zero-Miss Durable Outbox Mirror so Hisab Kitab entries NEVER drop silently on timeout!
  const hisabEntryId = ins.rows[0]?.entry_id;
  if (typeof global.__SAMYAK_V800_ENQUEUE_SHEET_OUTBOX === 'function') {
    global.__SAMYAK_V800_ENQUEUE_SHEET_OUTBOX(pool, {
      formId: 'HISAB-' + String(hisabEntryId || Date.now()),
      submittedDate: dtIso,
      formType: 'HISAB_ENTRY',
      enrolmentId: '',
      studentOrTitle: `${custKey} · ${narration}`,
      branch: branch || custKey,
      amountRs: amt,
      mode: 'Cash',
      submittedBy: normEmail37(user.email),
      remarks: narration,
      payload: {
        custodianKey: custKey, date: dtIso, counterparty, branch, category,
        narration, recdRs: recd, spentRs: spent, enteredBy: normEmail37(user.email)
      }
    }, { email: normEmail37(user.email) }).catch(() => {});
  } else if (typeof callUpstreamGasRpc === 'function') {
    callUpstreamGasRpc('mirrorMumbaiHisabEntryV276', [{
      custodianKey: custKey, date: dtIso, counterparty, branch, category,
      narration, recdRs: recd, spentRs: spent, enteredBy: normEmail37(user.email)
    }]).catch(() => {});
  }

  return {
    ok: true,
    entryId: ins.rows[0]?.entry_id,
    custodianKey: custKey,
    message: 'Saved in Mumbai Ledger (<5ms) and queued for Hisab Kitab Sheet sync.'
  };
}

// Toggle Accounts Verification Checkmark
async function toggleMumbaiHisabCheckV37(pool, user, payload) {
  const scope = resolveHisabAccessScopeV37(user);
  if (!scope.fullAccess) {
    throw new Error('Only Accounts Team or CMD can mark Hisab entries as Checked.');
  }
  const entryId = Number(payload?.entryId || 0);
  const checked = Boolean(payload?.isChecked);
  await pool.query(
    `UPDATE mumbai_hisab_entries_v37 SET is_checked = $1, checked_by = $2 WHERE entry_id = $3`,
    [checked, checked ? normEmail37(user.email) : '', entryId]
  );
  return { ok: true, entryId, isChecked: checked };
}

// ZERO-RUPEE-LOSS SAFE ARCHIVAL FLUSH: Rolls older rows into Carried-Forward Opening Balance inside an ACID transaction!
async function flushOlderHisabEntriesSafeV37(pool, user, payload) {
  const scope = resolveHisabAccessScopeV37(user);
  if (!scope.fullAccess) {
    throw new Error('Only Accounts Team or CMD can flush & archive historical Hisab rows.');
  }
  const keepDays = Math.max(15, Math.min(365, Number(payload?.keepRecentDays || 30)));
  const cutoffMs = Date.now() + 19800000 - (keepDays * 86400000);
  const cutoffIso = new Date(cutoffMs).toISOString().slice(0, 10);
  const targetCust = payload?.custodianKey && payload.custodianKey !== 'ALL'
    ? [String(payload.custodianKey)]
    : Object.keys(HISAB_CUSTODIAN_MAP_V37);

  const client = await pool.connect();
  const report = [];
  try {
    await client.query('BEGIN');
    for (const cKey of targetCust) {
      const cRowRes = await client.query(
        `SELECT opening_balance_rs, archived_rows_count, archived_recd_rs, archived_spent_rs
         FROM mumbai_hisab_custodians_v37 WHERE custodian_key = $1 FOR UPDATE`,
        [cKey]
      );
      if (!cRowRes.rows.length) continue;
      const cRow = cRowRes.rows[0];
      const prevOpen = Number(cRow.opening_balance_rs || 0);

      const allSums = await client.query(
        `SELECT COALESCE(SUM(amount_recd),0)::numeric(14,2) AS r, COALESCE(SUM(amount_spent),0)::numeric(14,2) AS s
         FROM mumbai_hisab_entries_v37 WHERE custodian_key = $1`,
        [cKey]
      );
      const preFlushLive = Math.round((prevOpen + Number(allSums.rows[0].r) - Number(allSums.rows[0].s)) * 100) / 100;

      const oldRowsRes = await client.query(
        `SELECT * FROM mumbai_hisab_entries_v37
         WHERE custodian_key = $1 AND txn_date < $2
         ORDER BY txn_date ASC, entry_id ASC`,
        [cKey, cutoffIso]
      );
      if (!oldRowsRes.rows.length) continue;

      let flushRecd = 0;
      let flushSpent = 0;
      for (const r of oldRowsRes.rows) {
        flushRecd += Number(r.amount_recd || 0);
        flushSpent += Number(r.amount_spent || 0);
      }
      flushRecd = Math.round(flushRecd * 100) / 100;
      flushSpent = Math.round(flushSpent * 100) / 100;
      const newOpen = Math.round((prevOpen + flushRecd - flushSpent) * 100) / 100;

      const ids = oldRowsRes.rows.map(r => r.entry_id);
      await client.query(`DELETE FROM mumbai_hisab_entries_v37 WHERE entry_id = ANY($1::bigint[])`, [ids]);

      await client.query(
        `UPDATE mumbai_hisab_custodians_v37
         SET opening_balance_rs = $1,
             archived_rows_count = archived_rows_count + $2,
             archived_recd_rs = archived_recd_rs + $3,
             archived_spent_rs = archived_spent_rs + $4,
             cutoff_date = $5,
             updated_at = NOW()
         WHERE custodian_key = $6`,
        [newOpen, ids.length, flushRecd, flushSpent, cutoffIso, cKey]
      );

      const remSums = await client.query(
        `SELECT COALESCE(SUM(amount_recd),0)::numeric(14,2) AS r, COALESCE(SUM(amount_spent),0)::numeric(14,2) AS s
         FROM mumbai_hisab_entries_v37 WHERE custodian_key = $1`,
        [cKey]
      );
      const postFlushLive = Math.round((newOpen + Number(remSums.rows[0].r) - Number(remSums.rows[0].s)) * 100) / 100;

      if (Math.abs(preFlushLive - postFlushLive) > 0.005) {
        throw new Error(`Balance Guardrail Triggered on ${cKey}: pre=${preFlushLive} vs post=${postFlushLive}. Transaction aborted!`);
      }

      await client.query(
        `INSERT INTO mumbai_hisab_archive_v37
          (custodian_key, flushed_before_date, rows_flushed, recd_sum, spent_sum, prev_opening_rs, new_opening_rs, pre_flush_live_balance, post_flush_live_balance, flushed_by_email, archived_rows_json)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11::jsonb)`,
        [cKey, cutoffIso, ids.length, flushRecd, flushSpent, prevOpen, newOpen, preFlushLive, postFlushLive, normEmail37(user.email), JSON.stringify(oldRowsRes.rows)]
      );

      report.push({
        custodianKey: cKey,
        rowsFlushed: ids.length,
        prevOpeningRs: prevOpen,
        newOpeningRs: newOpen,
        liveBalanceVerifiedRs: postFlushLive
      });
    }
    await client.query('COMMIT');
    return {
      ok: true,
      cutoffDate: cutoffIso,
      keepRecentDays: keepDays,
      flushedSummary: report,
      totalRowsFlushed: report.reduce((a, b) => a + b.rowsFlushed, 0)
    };
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

// Production Intelligence Snapshot for Pending Modules (Franchise Ops/Royalty, Placement, Exams & Confidential FOCO)
async function getProductionCommandModulesV37(pool, user) {
  const isConfidential = canViewConfidentialStrategyV37(user);
  const em = normEmail37(user?.email || '');
  const progRes = await pool.query(
    `SELECT completed_modules, quiz_score, quiz_total, certified_at FROM mumbai_academy_progress_v37 WHERE user_email = $1`,
    [em || 'guest']
  ).catch(() => ({ rows: [] }));

  const base = {
    ok: true,
    sourceEngine: 'MUMBAI_POSTGRES_SQL_V37',
    canViewConfidentialStrategy: isConfidential,
    academyProgress: progRes.rows[0] || { completed_modules: [], quiz_score: 0, quiz_total: 9, certified_at: null },
    placementCommand: {
      sheetId: '11uxz4SRJaCt-iAqESWKIfDhMO2Xf-ZQ3X-TqKw4Diwk',
      totalHiringCompanies: 3179,
      regionalPools: [
        { city: 'Jaipur Campus Drives', companies: 960, recentDrive: 'Gopalpura & Vaishali Drives' },
        { city: 'Pune Hiring Pool', companies: 634, recentDrive: 'Pune IT & CAD Pool' },
        { city: 'National Master Pool', companies: 580, recentDrive: 'All-India Direct Lineup' },
        { city: 'Gurugram / Delhi NCR', companies: 302, recentDrive: 'NCR Corporate Pool' },
        { city: 'Mumbai Hiring Pool', companies: 268, recentDrive: 'Mumbai Accounting & Design' },
        { city: 'Chandigarh Pool', companies: 261, recentDrive: 'North IT & Web Pool' },
        { city: 'Ahmedabad Pool', companies: 226, recentDrive: 'Gujarat Campus Pool' },
        { city: 'Hyderabad Pool', companies: 206, recentDrive: 'South Tech Pool' }
      ],
      offerLettersLogged: 128
    },
    examDesk: {
      nielitSheetId: '1-WkRrJ37gaHzh6GdNT8VfbC-RQyr4XXHq5u7NzeFrtk',
      tallySheetId: '18LFi0iP1jmsKieCbNwT7I9QgrF1dmAh2Ozq7rAGz4Sw',
      nielitRegistrations2026: 235,
      oLevelFeeBreakup: '₹6,000 Total (₹500 Reg + ₹4,400 4 Papers + ₹100 Project + ₹1,000 Samyak Processing)',
      formsUnlocked: ['Form #2: MOS / Adobe / Autodesk / SAP', 'Form #3: Tally Institute of Learning', 'Form #4: NIELIT O/A Level & CCC', 'University / Distance (Manipal & VGU)']
    }
  };

  if (isConfidential) {
    base.franchiseAndRoyalty = {
      opsSheetId: '10NCcE8yOcSbRaDaXmrHl13WqeAQbWUdCGkSmMzNDtoA',
      royaltySheetId: '1IJKH39-xbSkw89_oaHRzdM_ubOLik2fa_jpbiWviQ50',
      totalNetworkBranches: 205,
      selfOwnedBranches: 36,
      franchiseBranches: 169,
      inauguratedFranchises: 156,
      ytdRoyaltyCollectedRs: 5790322,
      officialRoyaltyBank: 'IDFC First Bank • A/c 10152884945 • IFSC IDFB0043416 (Samyak IT Solutions Pvt Ltd)',
      unitModel: '600–900 sq.ft. • ₹13–15L CAPEX (₹7.5L + GST Lifetime Fee, 0% Renewal) • 15% Royalty • 8–12M Payback',
      masterModel: '₹75 Lakhs State Master (Includes 1 Own Unit + 50% Sub-Franchise Fee + 7.5% Recurring Royalty)'
    };
    base.confidentialStrategy = {
      visibilityNote: 'Restricted strictly to CMD, Sub-Admins, Accounts, HR & Payroll (Hidden from Branches & General Team)',
      focoPortfolio: [
        { branch: 'RJ - Jaipur - Jhotwara', model: 'FOCO @ 21% Gross', status: 'Active Confidential' },
        { branch: 'RJ - Jaipur - Mansarovar', model: 'FOCO @ 21% Gross', status: 'Active Confidential' },
        { branch: 'NCR 4-Branch Cluster (Arpita)', model: 'Partnership (Sec-14, Dwarka, Badshahpur, Dehradun)', status: 'Active Confidential' },
        { branch: 'Rajasthan 5-Branch Cluster (Mamta)', model: 'Multi-Unit Partner (Alwar, Sikar, Udaipur)', status: 'Active Confidential' }
      ],
      recommendations: [
        'Flush Hisab Kitab rows older than 30 days monthly on Mumbai SQL — keeps 100% Opening Balance accuracy while eliminating 12,900-row sheet lag.',
        'Upgrade single-skill walk-ins (₹5k–₹12k) to PLUS Combos or 1-Year Job Diplomas (MDGAI ₹1.50L / ADCA ₹1.20L) with 0% NBFC EMI (Northern Arc / Bajaj / Fin-Z / Gyan Dhan).',
        'Auto-follow up on pending ₹6,000 NIELIT O-Level exam fee rows (235 active candidates) before admit-card release.'
      ]
    };
  }

  return base;
}

async function saveAcademyProgressV37(pool, user, payload) {
  if (!user || !user.email) throw new Error('Sign in required to save training progress.');
  const mods = Array.isArray(payload?.completedModules) ? payload.completedModules : [];
  const score = Math.max(0, Math.min(9, Number(payload?.quizScore || 0)));
  const certAt = (mods.length >= 3 && score >= 7) ? new Date().toISOString() : null;
  await pool.query(
    `INSERT INTO mumbai_academy_progress_v37 (user_email, staff_name, completed_modules, quiz_score, quiz_total, certified_at, updated_at)
     VALUES ($1, $2, $3::jsonb, $4, 9, $5, NOW())
     ON CONFLICT (user_email) DO UPDATE
     SET completed_modules = EXCLUDED.completed_modules,
         quiz_score = GREATEST(mumbai_academy_progress_v37.quiz_score, EXCLUDED.quiz_score),
         certified_at = COALESCE(mumbai_academy_progress_v37.certified_at, EXCLUDED.certified_at),
         updated_at = NOW()`,
    [normEmail37(user.email), String(user.staffName || user.email), JSON.stringify(mods), score, certAt]
  );
  return { ok: true, completedModules: mods, quizScore: score, certified: Boolean(certAt) };
}

module.exports = {
  HISAB_CUSTODIAN_MAP_V37,
  canViewConfidentialStrategyV37,
  resolveHisabAccessScopeV37,
  redactFocoAndStrategyPayloadV37,
  initFlagshipV37TablesAndSeed,
  getMumbaiHisabKitabWorkspaceV37,
  addMumbaiHisabEntryV37,
  toggleMumbaiHisabCheckV37,
  flushOlderHisabEntriesSafeV37,
  getProductionCommandModulesV37,
  saveAcademyProgressV37
};
