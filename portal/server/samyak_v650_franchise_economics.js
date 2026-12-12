'use strict';

/**
 * ============================================================================
 * SAMYAK ONE PORTAL — v6.5.0 UNIFIED FRANCHISE & PARTNERS SUITE
 * + STRICT CMD-ONLY FRANCHISE SALES vs SUPPORT COST & REVENUE P&L ENGINE
 * ============================================================================
 * Security Contract:
 *  - Unified Franchise & Partners Operational Workspace (`getUnifiedFranchisePartnersWorkspaceV650`):
 *      * CMD, Girish, Mahip PM, Priyanka, Dev, Shilpa, Gautam, Komal -> Sales + Support Network (LOCK-13 respected on Royalty!)
 *      * External Partners -> Strictly own center(s) only; ZERO Sales pipeline & ZERO other partner data!
 *  - CMD-Only Sales vs Support Cost & Revenue P&L (`cmdUnitEconomics` / `getCmdFranchiseEconomicsV650` / `saveCmdFranchiseCostLineV650`):
 *      * STRICTLY `mmittal2000@gmail.com` when `!user.isImpersonating`!
 *      * Returns `null` / HTTP 403 for EVERY other user (Accounts, PM, Placements, Franchise Team, Counselors, Partners).
 */

const fs = require('fs');
const path = require('path');

const econSeed = (() => {
  try {
    return JSON.parse(fs.readFileSync(path.join(__dirname, 'seed_franchise_economics_v650.json'), 'utf8'));
  } catch (_e) {
    return { salesTotals: {}, supportTotals: {}, defaultMonthlyCostLedger: [], bySource: [], byCloser: [], recentClosures: [] };
  }
})();

const onbSeed = (() => {
  try {
    return JSON.parse(fs.readFileSync(path.join(__dirname, 'seed_franchise_onboarding_v48.json'), 'utf8'));
  } catch (_e) {
    return { deals: [], checklistSchema: [] };
  }
})();

function cleanStr(v) {
  return String(v == null ? '' : v).trim();
}

function isStrictRealCmdOnlyV650(user, creds) {
  if (!user || user.isImpersonating) return false;
  if (creds && cleanStr(creds.impersonateEmail || creds.viewAsEmail)) return false;
  const em = cleanStr(user.realEmail || user.email).toLowerCase();
  return em === 'mmittal2000@gmail.com';
}

let v650TableReady = false;
async function ensureV650EconomicsTable(pool) {
  if (!pool || v650TableReady) return;
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS mumbai_cmd_franchise_economics_v650 (
        cost_id VARCHAR(64) PRIMARY KEY,
        track VARCHAR(24) NOT NULL,
        category VARCHAR(80) NOT NULL,
        title TEXT NOT NULL,
        monthly_rs NUMERIC(14,2) NOT NULL DEFAULT 0,
        notes TEXT DEFAULT '',
        updated_by VARCHAR(160) DEFAULT 'mmittal2000@gmail.com',
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )
    `);
    const cntRes = await pool.query('SELECT COUNT(*)::int AS c FROM mumbai_cmd_franchise_economics_v650');
    if ((cntRes.rows[0]?.c || 0) === 0) {
      for (const item of (econSeed.defaultMonthlyCostLedger || [])) {
        await pool.query(
          `INSERT INTO mumbai_cmd_franchise_economics_v650 (cost_id, track, category, title, monthly_rs, notes)
           VALUES ($1, $2, $3, $4, $5, $6)
           ON CONFLICT (cost_id) DO NOTHING`,
          [item.costId, item.track, item.category, item.title, Number(item.monthlyRs || 0), item.notes || '']
        );
      }
    }
    v650TableReady = true;
  } catch (_e) {}
}

async function buildCmdOnlyUnitEconomicsV650(pool) {
  await ensureV650EconomicsTable(pool);
  let costRows = (econSeed.defaultMonthlyCostLedger || []).map(x => ({ ...x }));
  if (pool) {
    try {
      const q = await pool.query('SELECT cost_id, track, category, title, monthly_rs, notes, updated_at FROM mumbai_cmd_franchise_economics_v650 ORDER BY track ASC, monthly_rs DESC');
      if (q.rows && q.rows.length > 0) {
        costRows = q.rows.map(r => ({
          costId: r.cost_id,
          track: cleanStr(r.track).toUpperCase(),
          category: r.category,
          title: r.title,
          monthlyRs: Math.round(Number(r.monthly_rs || 0)),
          notes: r.notes || ''
        }));
      }
    } catch (_eQ) {}
  }

  const salesCosts = costRows.filter(c => c.track === 'SALES');
  const supportCosts = costRows.filter(c => c.track === 'SUPPORT');
  const monthlySalesCostRs = salesCosts.reduce((s, x) => s + Number(x.monthlyRs || 0), 0);
  const monthlySupportCostRs = supportCosts.reduce((s, x) => s + Number(x.monthlyRs || 0), 0);

  const st = econSeed.salesTotals || {};
  const sp = econSeed.supportTotals || {};

  const monthlySalesRevCashRs = Number(st.avgMonthlySignUpCashRunRateRs || 613875);
  const annualSalesCostRs = monthlySalesCostRs * 12;
  const annualSalesRevCashRs = Number(st.active2026CollectedRs || 7366500);
  const monthlySalesNetRs = monthlySalesRevCashRs - monthlySalesCostRs;
  const salesMarginPct = monthlySalesRevCashRs > 0 ? Math.round((monthlySalesNetRs / monthlySalesRevCashRs) * 1000) / 10 : 0;
  const salesRoasMultiple = monthlySalesCostRs > 0 ? Math.round((monthlySalesRevCashRs / monthlySalesCostRs) * 100) / 100 : 0;
  const avgDealsPerMonth = 1.5; // 18 active 2026 onboarding deals / 12 months
  const cacPerSignedFranchiseRs = Math.round(monthlySalesCostRs / avgDealsPerMonth);
  const avgCashPerDealRs = Math.round(Number(st.cashSignUpReceivedTotalRs || 58811500) / Math.max(1, Number(st.totalHistoricalClosures || 165)));

  const monthlySupportRevBilledRs = Number(sp.avgMonthlyRoyaltyBilledRs || 686688);
  const monthlySupportRevCashRs = Number(sp.avgMonthlyRoyaltyCashCollectedRs || 489975);
  const monthlySupportNetBilledRs = monthlySupportRevBilledRs - monthlySupportCostRs;
  const monthlySupportNetCashRs = monthlySupportRevCashRs - monthlySupportCostRs;
  const supportMarginCashPct = monthlySupportRevCashRs > 0 ? Math.round((monthlySupportNetCashRs / monthlySupportRevCashRs) * 1000) / 10 : 0;
  const supportMarginBilledPct = monthlySupportRevBilledRs > 0 ? Math.round((monthlySupportNetBilledRs / monthlySupportRevBilledRs) * 1000) / 10 : 0;

  const activeCenters = Math.max(1, Number(sp.activeOperatingCenters || 52));
  const operatingCenters74 = Math.max(1, Number(sp.activeOperatingCenters || 52) + Number(sp.holdCenters || 22));
  const supportCostPerActiveCenterRs = Math.round(monthlySupportCostRs / activeCenters);
  const supportCostPerOperating74Rs = Math.round(monthlySupportCostRs / operatingCenters74);
  const royaltyCashPerActiveCenterRs = Math.round(monthlySupportRevCashRs / activeCenters);
  const royaltyBilledPerActiveCenterRs = Math.round(monthlySupportRevBilledRs / activeCenters);

  const combinedMonthlyRevCashRs = monthlySalesRevCashRs + monthlySupportRevCashRs;
  const combinedMonthlyCostRs = monthlySalesCostRs + monthlySupportCostRs;
  const combinedMonthlyNetCashRs = combinedMonthlyRevCashRs - combinedMonthlyCostRs;

  return {
    cmdStrictlyPrivate: true,
    verifiedSources: econSeed.verifiedFrom || {},
    combinedHeadline: {
      monthlyTotalRevCashRs: combinedMonthlyRevCashRs,
      monthlyTotalCostRs: combinedMonthlyCostRs,
      monthlyNetContributionCashRs: combinedMonthlyNetCashRs,
      combinedMarginPct: combinedMonthlyRevCashRs > 0 ? Math.round((combinedMonthlyNetCashRs / combinedMonthlyRevCashRs) * 1000) / 10 : 0,
      totalReceivableUnlockPoolRs: Number(st.signUpReceivableActiveLedgersRs || 0) + Number(sp.royaltyNetReceivableRs || 0)
    },
    salesEngine: {
      monthlyRevCashRs: monthlySalesRevCashRs,
      annualRevCashRs: annualSalesRevCashRs,
      historical165CashRs: Number(st.cashSignUpReceivedTotalRs || 58811500),
      historical165ContractedRs: Number(st.contractedSignUpTotalRs || 85182000),
      signUpReceivableRs: Number(st.signUpReceivableActiveLedgersRs || 7529510),
      activePipeline18MilestoneDueRs: Number(st.active2026MilestoneDueRs || 5973500),
      monthlyCostRs: monthlySalesCostRs,
      annualCostRs: annualSalesCostRs,
      monthlyNetProfitRs: monthlySalesNetRs,
      marginPct: salesMarginPct,
      roasMultiple: salesRoasMultiple,
      cacPerFranchiseRs: cacPerSignedFranchiseRs,
      avgRealizedSignUpFeeRs: avgCashPerDealRs,
      costLines: salesCosts
    },
    supportEngine: {
      activeCenters,
      operatingCenters74,
      totalAgreements116: Number(sp.totalPartnerAgreements || 116),
      monthlyRevBilledRs: monthlySupportRevBilledRs,
      monthlyRevCashRs: monthlySupportRevCashRs,
      fyBilled12MRs: Number(sp.royaltyBilled12MRs || 8240256),
      fyVerifiedPaidRs: Number(sp.royaltyVerifiedPaidRs || 5879705),
      netRoyaltyReceivableRs: Number(sp.royaltyNetReceivableRs || 3828728),
      dec26MtdPartnerFeeGrossRs: Number(sp.dec26MtdPartnerGrossCollectionsRs || 753549),
      dec26MtdRoyaltyAccrualRs: Number(sp.dec26MtdRoyaltyAccrualRs || 99660),
      collectionEfficiencyPct: Number(sp.royaltyCollectionEfficiencyPct || 71.4),
      monthlyCostRs: monthlySupportCostRs,
      annualCostRs: monthlySupportCostRs * 12,
      monthlyNetCashRs: monthlySupportNetCashRs,
      monthlyNetBilledRs: monthlySupportNetBilledRs,
      marginCashPct: supportMarginCashPct,
      marginBilledPct: supportMarginBilledPct,
      supportCostPerActiveCenterRs,
      supportCostPerOperating74Rs,
      royaltyCashPerActiveCenterRs,
      royaltyBilledPerActiveCenterRs,
      costLines: supportCosts
    }
  };
}

async function tryHandleV650FranchiseRpc({ fnName, args, pool, resolveVerifiedUser, unifiedMasterV44, callUpstreamGasRpc }) {
  if (
    fnName !== 'getUnifiedFranchisePartnersWorkspaceV650' &&
    fnName !== 'getCmdFranchiseEconomicsV650' &&
    fnName !== 'saveCmdFranchiseCostLineV650'
  ) {
    return undefined;
  }

  const creds = (args && args[0]) || {};
  const user = typeof resolveVerifiedUser === 'function' ? await resolveVerifiedUser(creds).catch(() => null) : null;
  if (!user || !cleanStr(user.email)) {
    throw new Error('Please sign in to access Franchise & Partners.');
  }

  const isCmdOnly = isStrictRealCmdOnlyV650(user, creds);

  if (fnName === 'getCmdFranchiseEconomicsV650') {
    if (!isCmdOnly) {
      return { ok: false, forbidden: true, error: 'Restricted strictly to Founder & CMD (Manish Mittal) direct login.' };
    }
    const econ = await buildCmdOnlyUnitEconomicsV650(pool);
    return { ok: true, version: 'v6.5.0-CMD-FRANCHISE-UNIT-ECONOMICS', cmdUnitEconomics: econ };
  }

  if (fnName === 'saveCmdFranchiseCostLineV650') {
    if (!isCmdOnly) {
      return { ok: false, forbidden: true, error: 'Restricted strictly to Founder & CMD (Manish Mittal) direct login.' };
    }
    await ensureV650EconomicsTable(pool);
    const p = (args && args[1]) || {};
    const costId = cleanStr(p.costId || ('COST_' + Date.now())).toUpperCase().replace(/[^A-Z0-9_]/g, '_');
    const track = cleanStr(p.track).toUpperCase() === 'SUPPORT' ? 'SUPPORT' : 'SALES';
    const category = cleanStr(p.category || (track === 'SUPPORT' ? 'Partner Support' : 'Franchise Sales'));
    const title = cleanStr(p.title);
    const monthlyRs = Math.max(0, Math.round(Number(String(p.monthlyRs || 0).replace(/[₹,\s]/g, '')) || 0));
    const notes = cleanStr(p.notes || '');
    if (!title) {
      throw new Error('Please enter a cost line title.');
    }
    if (p.deleteLine && pool) {
      await pool.query('DELETE FROM mumbai_cmd_franchise_economics_v650 WHERE cost_id = $1', [costId]);
    } else if (pool) {
      await pool.query(
        `INSERT INTO mumbai_cmd_franchise_economics_v650 (cost_id, track, category, title, monthly_rs, notes, updated_by, updated_at)
         VALUES ($1, $2, $3, $4, $5, $6, 'mmittal2000@gmail.com', NOW())
         ON CONFLICT (cost_id) DO UPDATE SET
           track = EXCLUDED.track,
           category = EXCLUDED.category,
           title = EXCLUDED.title,
           monthly_rs = EXCLUDED.monthly_rs,
           notes = EXCLUDED.notes,
           updated_at = NOW()`,
        [costId, track, category, title, monthlyRs, notes]
      );
    }
    const econ = await buildCmdOnlyUnitEconomicsV650(pool);
    return { ok: true, message: 'CMD Franchise Cost & P&L updated live!', cmdUnitEconomics: econ };
  }

  // fnName === 'getUnifiedFranchisePartnersWorkspaceV650'
  const opts = (args && args[1]) || {};
  const partnerData = await unifiedMasterV44.tryHandleV44Rpc({
    fnName: 'getPartnerCompleteWorkspaceV490',
    args: [creds, { branch: opts.branch || '' }],
    pool,
    resolveVerifiedUser,
    callUpstreamGasRpc
  });

  const rl = cleanStr((user.role || '') + ' ' + (user.roleDisplay || '')).toUpperCase();
  const em = cleanStr(user.email).toLowerCase();
  const isExternalPartnerOnly = /\bPARTNER\b/.test(rl) && !user.canViewAllBranches && em !== 'mmittal2000@gmail.com';
  const canSeeSalesDashboard = !isExternalPartnerOnly && Boolean(
    isCmdOnly ||
    user.canViewAllBranches ||
    /\b(SUPERADMIN|ADMIN|PLACEMENTS|PROJECT-MANAGER|FRANCHISE)\b/.test(rl) ||
    ['mmittal2000@gmail.com', 'ggoyal75top@gmail.com', 'mahiprathore444@gmail.com', 'pkg70431@gmail.com', 'rathoredev136@gmail.com', 'shilpagoyal511@gmail.com', 'speedwapen@gmail.com', 'kanishkakanwar1122@gmail.com'].includes(em)
  );

  let salesDashboard = null;
  if (canSeeSalesDashboard) {
    const deals = (onbSeed.deals || []).map(d => {
      const checksObj = (d.checks && typeof d.checks === 'object') ? d.checks : {};
      const doneSteps = Object.values(checksObj).filter(Boolean).length;
      return {
        id: d.id,
        branchCode: d.branchCode,
        city: d.city,
        state: d.state,
        feeTier: d.feeTier || 'Non-Metro',
        partnerName: d.partnerName,
        gmail: d.gmail || '',
        totalContractedRs: Math.round(Number(d.totalContracted || 0)),
        paidAmtRs: Math.round(Number(d.paidAmt || 0)),
        balanceRs: Math.max(0, Math.round(Number(d.totalContracted || 0) - Number(d.paidAmt || 0))),
        doneSteps,
        totalSteps: 38,
        isLiveInStudentPortal: Boolean(d.isLiveInStudentPortal),
        stage: d.stage || (d.isLiveInStudentPortal ? 'LIVE_IN_PORTAL' : 'ONBOARDING')
      };
    });
    salesDashboard = {
      helpline: '74138.50777 & 74138.10777',
      email: 'partner@samyakinfotech.com',
      kpis: econSeed.salesTotals || {},
      bySource: econSeed.bySource || [],
      byCloser: econSeed.byCloser || [],
      onboardingDeals: deals,
      recentClosures: (econSeed.recentClosures || []).slice(0, 20)
    };
  }

  const cmdUnitEconomics = isCmdOnly ? await buildCmdOnlyUnitEconomicsV650(pool) : null;

  return {
    ok: true,
    version: 'v6.5.0-UNIFIED-FRANCHISE-PARTNERS-SUITE',
    viewer: {
      email: em,
      role: user.role || '',
      isCmdOnly,
      canSeeSalesDashboard,
      canSeeAllPartners: Boolean(partnerData && partnerData.canSeeAllPartners),
      canSeeConfRoyalty: Boolean(partnerData && partnerData.partnerDirectory && partnerData.partnerDirectory[0] && partnerData.partnerDirectory[0].canSeeFinancials)
    },
    salesDashboard,
    supportWorkspace: partnerData,
    cmdUnitEconomics
  };
}

module.exports = {
  isStrictRealCmdOnlyV650,
  ensureV650EconomicsTable,
  buildCmdOnlyUnitEconomicsV650,
  tryHandleV650FranchiseRpc
};
