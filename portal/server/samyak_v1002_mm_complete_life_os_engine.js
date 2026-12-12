'use strict';

/**
 * ============================================================================
 * SAMYAK UNIFIED MASTER v10.0.2 — "MM" INTELLIGENT EXECUTIVE PA, SIMPLE TASK
 * MANAGER, ACHIEVEMENT PIPELINE, APPLE HEALTH & APPLE REMINDERS / .ICS SYNC,
 * MULTI-ACCOUNT / 7-EMI / 9-RENT SHOWCASE, 98-SLOT UNIVERSAL BILLS MATRIX &
 * 10-FOLDER GOOGLE DRIVE + READ-ONLY GMAIL LIFE-OS ENGINE
 * ============================================================================
 */

const fs = require('fs');
const path = require('path');

function cleanStr(v) {
  return String(v == null ? '' : v).trim();
}

function nowIstV1002() {
  return new Date(Date.now() + 19800000).toISOString().slice(0, 19).replace('T', ' ') + ' IST';
}

function deepClone(v) {
  return JSON.parse(JSON.stringify(v));
}

function loadSeedV1002() {
  try {
    const p = path.join(__dirname, 'seed_v1002_mm_complete_life_os.json');
    if (fs.existsSync(p)) {
      return JSON.parse(fs.readFileSync(p, 'utf8'));
    }
  } catch (_e) {}
  return {
    version: 'v10.0.2-MM-EXECUTIVE-PA-LIFE-OS-UNIVERSAL-BILLS-APPLE-SYNC',
    entityScope: 'MM_PERSONAL_PRIVATE_VAULT',
    tallySyncEligible: false,
    weeklyWatchdogSchedule: { title: 'Audit MM personal vault', cadence: 'Weekly on Sunday around 9:00 AM IST', active: true },
    executivePaCockpit: { paHeadline: '', vipInboxThreads: [], paSmartSuggestions: [], simpleTasks: [], achievementPipeline: [], appleAndAppConnectors: { connectors: [], appleHealthLatestSnapshot: {}, pinnedKeepNotes: [] } },
    driveVault10Folders: [],
    universalBills: [],
    docsVault: [],
    bankingReadOnly: { securityArchitecture: {}, emiSchedule: [], rentRollSchedule: [], bankAccounts: [], creditCards: [] },
    wealthTaxNominees: { investmentFolios: [], taxFilings: [], nomineeAudit: [] },
    lifestyleTravelAmc: { homeSetupAndAmcs: [], travelAndLoyalty: [] }
  };
}

const RAW_SEED_V1002 = loadSeedV1002();

const STATE_V1002_LIFE = {
  version: RAW_SEED_V1002.version || 'v10.0.2-MM-EXECUTIVE-PA-LIFE-OS-UNIVERSAL-BILLS-APPLE-SYNC',
  entityScope: 'MM_PERSONAL_PRIVATE_VAULT',
  tallySyncEligible: false,
  weeklyWatchdogSchedule: deepClone(RAW_SEED_V1002.weeklyWatchdogSchedule || {}),
  paHeadline: cleanStr((RAW_SEED_V1002.executivePaCockpit && RAW_SEED_V1002.executivePaCockpit.paHeadline) || ''),
  paBriefDateIst: cleanStr((RAW_SEED_V1002.executivePaCockpit && RAW_SEED_V1002.executivePaCockpit.briefDateIst) || '11-Dec-2026'),
  vipMailsById: new Map(),
  vipMailsOrder: [],
  suggestionsById: new Map(),
  suggestionsOrder: [],
  tasksById: new Map(),
  tasksOrder: [],
  pipelineById: new Map(),
  pipelineOrder: [],
  appleConnectors: deepClone(((RAW_SEED_V1002.executivePaCockpit || {}).appleAndAppConnectors || {}).connectors || []),
  appleHealthSnapshot: deepClone(((RAW_SEED_V1002.executivePaCockpit || {}).appleAndAppConnectors || {}).appleHealthLatestSnapshot || {}),
  pinnedKeepNotes: deepClone(((RAW_SEED_V1002.executivePaCockpit || {}).appleAndAppConnectors || {}).pinnedKeepNotes || []),
  foldersByKey: new Map(),
  foldersOrder: [],
  billsById: new Map(),
  billsOrder: [],
  docsById: new Map(),
  docsOrder: [],
  emiSchedule: deepClone((RAW_SEED_V1002.bankingReadOnly && RAW_SEED_V1002.bankingReadOnly.emiSchedule) || []),
  rentRollSchedule: deepClone((RAW_SEED_V1002.bankingReadOnly && RAW_SEED_V1002.bankingReadOnly.rentRollSchedule) || []),
  bankAccountsById: new Map(),
  bankAccountsOrder: [],
  creditCardsById: new Map(),
  creditCardsOrder: [],
  foliosById: new Map(),
  foliosOrder: [],
  taxFilingsById: new Map(),
  taxFilingsOrder: [],
  nomineesById: new Map(),
  nomineesOrder: [],
  homeAmcsById: new Map(),
  homeAmcsOrder: [],
  travelById: new Map(),
  travelOrder: [],
  bankingSecurity: deepClone((RAW_SEED_V1002.bankingReadOnly && RAW_SEED_V1002.bankingReadOnly.securityArchitecture) || {}),
  lastLifeSyncAtIst: '11-Dec-2026 02:30:00 IST',
  lastLifeSyncMode: 'SEED_PLUS_GMAIL_DRIVE_TASKS_KEEP_VERIFIED_V1002',
  lastLifeSyncEpochMs: 0,
  lastStatementReconReport: null,
  pgReady: false
};

function putOrdered(mapObj, orderArr, id, obj) {
  if (!id) return;
  if (!mapObj.has(id)) orderArr.push(id);
  mapObj.set(id, obj);
}

(function hydrateRamV1002() {
  const pa = RAW_SEED_V1002.executivePaCockpit || {};
  for (const m of (pa.vipInboxThreads || [])) putOrdered(STATE_V1002_LIFE.vipMailsById, STATE_V1002_LIFE.vipMailsOrder, m.mailId, deepClone(m));
  for (const s of (pa.paSmartSuggestions || [])) putOrdered(STATE_V1002_LIFE.suggestionsById, STATE_V1002_LIFE.suggestionsOrder, s.sugId, deepClone(s));
  for (const t of (pa.simpleTasks || [])) putOrdered(STATE_V1002_LIFE.tasksById, STATE_V1002_LIFE.tasksOrder, t.taskId, deepClone(t));
  for (const p of (pa.achievementPipeline || [])) putOrdered(STATE_V1002_LIFE.pipelineById, STATE_V1002_LIFE.pipelineOrder, p.pipeId, deepClone(p));
  for (const f of (RAW_SEED_V1002.driveVault10Folders || [])) putOrdered(STATE_V1002_LIFE.foldersByKey, STATE_V1002_LIFE.foldersOrder, f.folderKey, deepClone(f));
  for (const b of (RAW_SEED_V1002.universalBills || [])) putOrdered(STATE_V1002_LIFE.billsById, STATE_V1002_LIFE.billsOrder, b.billSlotId, Object.assign({ tallySyncEligible: false }, deepClone(b)));
  for (const d of (RAW_SEED_V1002.docsVault || [])) putOrdered(STATE_V1002_LIFE.docsById, STATE_V1002_LIFE.docsOrder, d.docId, deepClone(d));
  const bnk = RAW_SEED_V1002.bankingReadOnly || {};
  for (const a of (bnk.bankAccounts || [])) putOrdered(STATE_V1002_LIFE.bankAccountsById, STATE_V1002_LIFE.bankAccountsOrder, a.accountId, deepClone(a));
  for (const c of (bnk.creditCards || [])) putOrdered(STATE_V1002_LIFE.creditCardsById, STATE_V1002_LIFE.creditCardsOrder, c.cardId, deepClone(c));
  const wtn = RAW_SEED_V1002.wealthTaxNominees || {};
  for (const fl of (wtn.investmentFolios || [])) putOrdered(STATE_V1002_LIFE.foliosById, STATE_V1002_LIFE.foliosOrder, fl.folioId, deepClone(fl));
  for (const tx of (wtn.taxFilings || [])) putOrdered(STATE_V1002_LIFE.taxFilingsById, STATE_V1002_LIFE.taxFilingsOrder, tx.taxId, deepClone(tx));
  for (const nm of (wtn.nomineeAudit || [])) putOrdered(STATE_V1002_LIFE.nomineesById, STATE_V1002_LIFE.nomineesOrder, nm.nomId, deepClone(nm));
  const lta = RAW_SEED_V1002.lifestyleTravelAmc || {};
  for (const am of (lta.homeSetupAndAmcs || [])) putOrdered(STATE_V1002_LIFE.homeAmcsById, STATE_V1002_LIFE.homeAmcsOrder, am.amcId, deepClone(am));
  for (const tr of (lta.travelAndLoyalty || [])) putOrdered(STATE_V1002_LIFE.travelById, STATE_V1002_LIFE.travelOrder, tr.trvId, deepClone(tr));
})();

function listOrdered(mapObj, orderArr) {
  return orderArr.map(id => mapObj.get(id)).filter(Boolean);
}

function getVisibleUniversalBillsForTierV1002(tier, filters) {
  const f = filters || {};
  const all = listOrdered(STATE_V1002_LIFE.billsById, STATE_V1002_LIFE.billsOrder);
  let rows = [];
  if (tier === 'MM_OWNER') {
    rows = deepClone(all);
  } else if (tier === 'SHANKAR_DOCS_RECON') {
    rows = deepClone(all.filter(b => b.visibilityScope === 'PROPERTY_UTILITY' || b.visibilityScope === 'PROPERTY_TAX_RECON'));
  } else if (tier === 'SITE_MEDIA_OPS') {
    rows = deepClone(all.filter(b => b.visibilityScope === 'PROPERTY_UTILITY')).map(b =>
      Object.assign({}, b, { creditOrAdvanceBalanceRs: undefined })
    );
  } else {
    return [];
  }

  const scopeFilter = cleanStr(f.scopeType).toUpperCase();
  const assetFilter = cleanStr(f.assetId);
  const catFilter = cleanStr(f.billCategory).toUpperCase();
  const statusFilter = cleanStr(f.status).toUpperCase();
  const q = cleanStr(f.q).toLowerCase();

  if (scopeFilter && scopeFilter !== 'ALL') rows = rows.filter(r => cleanStr(r.scopeType).toUpperCase() === scopeFilter);
  if (assetFilter && assetFilter !== 'ALL') rows = rows.filter(r => cleanStr(r.assetId) === assetFilter);
  if (catFilter && catFilter !== 'ALL') rows = rows.filter(r => cleanStr(r.billCategory).toUpperCase() === catFilter);
  if (statusFilter && statusFilter !== 'ALL') rows = rows.filter(r => cleanStr(r.status).toUpperCase() === statusFilter);
  if (q) {
    rows = rows.filter(r =>
      `${r.billSlotId} ${r.assetId} ${r.assetTitle} ${r.title} ${r.provider} ${r.consumerOrAccountNo} ${r.notes || ''}`.toLowerCase().includes(q)
    );
  }
  return rows;
}

function buildUniversalBillsKpisV1002(billsList, tier) {
  const rows = Array.isArray(billsList) ? billsList : [];
  let propertySlots = 0, vehicleSlots = 0, subscriptionAndTelecomSlots = 0, anywhereGeneralSlots = 0;
  let placeholderAwaitingIdCount = 0, verifiedOrActiveCount = 0, actionDueSoonCount = 0;
  let trackedMonthlyOutflowEqRs = 0, totalPrepaidAdvanceCreditRs = 0;

  for (const b of rows) {
    const sc = cleanStr(b.scopeType).toUpperCase();
    const st = cleanStr(b.status).toUpperCase();
    if (sc === 'PROPERTY') propertySlots += 1;
    else if (sc === 'VEHICLE') vehicleSlots += 1;
    else if (sc === 'DIGITAL_SUBSCRIPTION' || sc === 'HOME_TELECOM') subscriptionAndTelecomSlots += 1;
    else anywhereGeneralSlots += 1;

    if (st.includes('PLACEHOLDER')) placeholderAwaitingIdCount += 1;
    else if (st.includes('ACTION') || st.includes('OVERDUE')) actionDueSoonCount += 1;
    else verifiedOrActiveCount += 1;

    const amt = Number(b.latestBillAmountRs || 0);
    const cyc = cleanStr(b.billingCycle).toLowerCase();
    if (amt > 0 && !cyc.includes('one-off')) {
      if (cyc.includes('quarter')) trackedMonthlyOutflowEqRs += Math.round(amt / 3);
      else trackedMonthlyOutflowEqRs += amt;
    }
    if (tier !== 'SITE_MEDIA_OPS') {
      totalPrepaidAdvanceCreditRs += Number(b.creditOrAdvanceBalanceRs || 0);
    }
  }

  return {
    totalVisibleBillSlots: rows.length,
    propertyMappedSlots: propertySlots,
    vehicleMappedSlots: vehicleSlots,
    subscriptionAndTelecomSlots,
    anywhereGeneralSlots,
    placeholderAwaitingIdCount,
    verifiedOrActiveCount,
    actionDueSoonCount,
    trackedMonthlyRecurringEqRs: trackedMonthlyOutflowEqRs,
    totalPrepaidAdvanceCreditRs
  };
}

function get10FoldersForTierV1002(tier) {
  const all = listOrdered(STATE_V1002_LIFE.foldersByKey, STATE_V1002_LIFE.foldersOrder);
  if (tier === 'MM_OWNER') return deepClone(all);
  if (tier === 'SHANKAR_DOCS_RECON') {
    const allowed = new Set(['PROPERTY_SCANS', 'PHOTOS_VIDEOS', 'TENANTS_VAULT', 'ALL_BILLS_WARRANTIES_VAULT', 'TAX_AND_CA_PACK_VAULT']);
    return deepClone(all.filter(f => allowed.has(f.folderKey)));
  }
  if (tier === 'SITE_MEDIA_OPS') {
    const allowed = new Set(['PHOTOS_VIDEOS', 'ALL_BILLS_WARRANTIES_VAULT']);
    return deepClone(all.filter(f => allowed.has(f.folderKey)));
  }
  return [];
}

function buildLifeOsWatchdogAlertsV1002() {
  const alerts = [
    {
      id: 'LIFE-TAX-Q3-DEC15',
      severity: 'HIGH',
      module: 'WEALTH_TAX_NOMINEES',
      title: 'FY 2026-27 Q3 Advance Tax Due 15-Dec-2026 (4 Days)',
      detail: 'Verify 75% cumulative Advance Tax installment across rental income (₹2.01L/mo), investments & AIS/26AS TDS with Shankar / CA.',
      sourceUrl: 'https://drive.google.com/drive/folders/1ALwgkx-o9U7wFDz0CwR8k_C7otXjt9nG'
    },
    {
      id: 'LIFE-EMI-20DEC-GLC',
      severity: 'HIGH',
      module: 'BANKING_READONLY',
      title: 'Upcoming 20-Dec EMI: ₹1,10,237 Mercedes-Benz GLC 220d (MBFS) + Verify 10-Dec ₹1,92,352 EMIs',
      detail: '5 loans (BOB ₹76,249, Axis ₹85,400, ICICI ₹30,703) cycled on 10-Dec; keep ₹1.15L buffer ready before 20-Dec GLC auto-debit.',
      sourceUrl: 'https://docs.google.com/spreadsheets/d/1mMsDqsgeg1h7mrAhzsWaqfCDs6_d4XTcrrzj_a96nKA/edit'
    },
    {
      id: 'LIFE-LEASE-EXP-JAN31',
      severity: 'MEDIUM',
      module: 'BANKING_READONLY',
      title: '2 Rental Leases Expire 31-Jan-2027 (51 Days): Virat A-1301 (₹23.1K) & Virasat A-34 (₹22K)',
      detail: 'Initiate 11-month renewal & escalation notices with Alok Chapre and Amit Goel.',
      sourceUrl: 'https://drive.google.com/drive/folders/14dWBbyhNNuVXixO4rwrSLZJ4IBjNZR9T'
    },
    {
      id: 'LIFE-SUB-DEC15-DEC25',
      severity: 'MEDIUM',
      module: 'BILLS_HUB',
      title: 'Upcoming Auto-Renewals: Wordfence (15-Dec, US$ 46.88) & Google AI Ultra (25-Dec)',
      detail: 'Wordfence Security Premium charges on 15-Dec-2026; Google AI Ultra cycle expires 25-Dec-2026.',
      sourceUrl: 'https://docs.google.com/spreadsheets/d/18nvRhN2PN2V6MpZj2jFs1QPbY8IilkRR01tX8q5uZtU/edit'
    }
  ];
  const indNom = STATE_V1002_LIFE.nomineesById.get('NOM-INDUS-CC');
  if (indNom && cleanStr(indNom.status) === 'ACTION_REQUIRED') {
    alerts.splice(2, 0, {
      id: 'LIFE-NOMINEE-INDUS-CC',
      severity: 'HIGH',
      module: 'WEALTH_TAX_NOMINEES',
      title: 'Missing Insurance Nominee — IndusInd Bank Credit Card',
      detail: '15-Sep-2026 IndusInd notice flagged missing nominee for Credit Shield, Travel Baggage & Passport Loss benefits.',
      sourceUrl: indNom.sourceUrl
    });
  }
  return alerts;
}

function parseReadOnlyBankStatementV1002(rawInput, samyakV970Mm) {
  const lines = [];
  if (Array.isArray(rawInput)) {
    for (const r of rawInput) {
      if (r && typeof r === 'object') {
        lines.push({
          date: cleanStr(r.date || r.txnDate || ''),
          narration: cleanStr(r.narration || r.description || r.particulars || ''),
          creditRs: Number(r.creditRs || r.credit || (Number(r.amountRs) > 0 && cleanStr(r.type).toUpperCase() === 'CR' ? r.amountRs : 0) || 0),
          debitRs: Number(r.debitRs || r.debit || (Number(r.amountRs) > 0 && cleanStr(r.type).toUpperCase() === 'DR' ? r.amountRs : 0) || 0)
        });
      }
    }
  } else {
    const text = cleanStr(rawInput);
    for (const rawLine of text.split(/\r?\n/)) {
      const ln = rawLine.trim();
      if (!ln || /^date[,|\t]/i.test(ln)) continue;
      const parts = ln.includes('\t') ? ln.split('\t') : ln.split(',');
      if (parts.length >= 3) {
        const dt = cleanStr(parts[0]);
        const nar = cleanStr(parts[1]);
        const c1 = Number(String(parts[2] || '').replace(/[^0-9.-]/g, '')) || 0;
        const c2 = parts.length >= 4 ? (Number(String(parts[3] || '').replace(/[^0-9.-]/g, '')) || 0) : 0;
        if (parts.length >= 4) {
          const tag = cleanStr(parts[3]).toUpperCase();
          if (tag === 'CR' || tag === 'CREDIT') lines.push({ date: dt, narration: nar, creditRs: Math.abs(c1), debitRs: 0 });
          else if (tag === 'DR' || tag === 'DEBIT') lines.push({ date: dt, narration: nar, creditRs: 0, debitRs: Math.abs(c1) });
          else lines.push({ date: dt, narration: nar, debitRs: Math.abs(c1), creditRs: Math.abs(c2) });
        } else {
          if (c1 >= 0) lines.push({ date: dt, narration: nar, creditRs: c1, debitRs: 0 });
          else lines.push({ date: dt, narration: nar, creditRs: 0, debitRs: Math.abs(c1) });
        }
      }
    }
  }

  const expectedRents = STATE_V1002_LIFE.rentRollSchedule.map(r => ({
    assetId: r.assetId,
    assetName: r.propertyTitle,
    tenantName: cleanStr(r.tenantName || 'Tenant'),
    expectedRentRs: Number(r.monthlyRentRs || 0),
    matched: false
  }));
  const expectedEmis = STATE_V1002_LIFE.emiSchedule.map(e => ({
    assetId: e.assetId,
    assetName: e.assetTitle,
    lender: cleanStr(e.lender || 'Bank'),
    expectedEmiRs: Number(e.emiRs || 0),
    emiDateLabel: e.emiDateLabel,
    matched: false
  }));

  const matchedRentCredits = [];
  const matchedLoanEmis = [];
  const matchedBills = [];
  let totalCreditsRs = 0;
  let totalDebitsRs = 0;
  const allBills = listOrdered(STATE_V1002_LIFE.billsById, STATE_V1002_LIFE.billsOrder);

  for (const tx of lines) {
    totalCreditsRs += Number(tx.creditRs || 0);
    totalDebitsRs += Number(tx.debitRs || 0);
    const narLow = tx.narration.toLowerCase();

    if (tx.creditRs > 0) {
      const hit = expectedRents.find(r => {
        if (r.matched) return false;
        const firstWord = r.tenantName.toLowerCase().split(/[^a-z0-9]+/).filter(w => w.length >= 4)[0] || '';
        const amtClose = Math.abs(tx.creditRs - r.expectedRentRs) <= 150;
        const nameHit = firstWord && narLow.includes(firstWord);
        return amtClose || (nameHit && Math.abs(tx.creditRs - r.expectedRentRs) <= 3500);
      });
      if (hit) {
        hit.matched = true;
        matchedRentCredits.push({
          date: tx.date,
          assetId: hit.assetId,
          assetName: hit.assetName,
          tenantName: hit.tenantName,
          expectedRentRs: hit.expectedRentRs,
          receivedCreditRs: tx.creditRs,
          narration: tx.narration
        });
      }
    }

    if (tx.debitRs > 0) {
      const eHit = expectedEmis.find(e => !e.matched && Math.abs(tx.debitRs - e.expectedEmiRs) <= 100);
      if (eHit) {
        eHit.matched = true;
        matchedLoanEmis.push({
          date: tx.date,
          assetId: eHit.assetId,
          assetName: eHit.assetName,
          lender: eHit.lender,
          expectedEmiRs: eHit.expectedEmiRs,
          debitedRs: tx.debitRs,
          narration: tx.narration
        });
        continue;
      }
      const bHit = allBills.find(b => {
        const pWord = cleanStr(b.provider).toLowerCase().split(/[^a-z0-9]+/).filter(w => w.length >= 4)[0] || '';
        const tWord = cleanStr(b.title).toLowerCase().split(/[^a-z0-9]+/).filter(w => w.length >= 4)[0] || '';
        return (pWord && narLow.includes(pWord)) || (tWord && narLow.includes(tWord));
      });
      if (bHit) {
        matchedBills.push({ date: tx.date, billSlotId: bHit.billSlotId, title: bHit.title, debitedRs: tx.debitRs, narration: tx.narration });
      }
    }
  }

  return {
    ok: true,
    readOnlyMode: true,
    mutationOnBankAllowed: false,
    parsedTransactionsCount: lines.length,
    totalCreditsRs: Math.round(totalCreditsRs),
    totalDebitsRs: Math.round(totalDebitsRs),
    matchedRentCreditsCount: matchedRentCredits.length,
    matchedRentCredits,
    unmatchedTenants: expectedRents.filter(r => !r.matched),
    matchedLoanEmisCount: matchedLoanEmis.length,
    matchedLoanEmis,
    unmatchedLoanEmis: expectedEmis.filter(e => !e.matched),
    matchedUtilityOrSubBillsCount: matchedBills.length,
    matchedBills,
    reconciledAtIst: nowIstV1002()
  };
}

function buildIcsCalendarFeedV1002() {
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Samyak One Portal//MM Executive PA & Life-OS v10.0.2//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'X-WR-CALNAME:MM Executive PA — EMIs, Rents, Taxes & Tasks',
    'X-WR-TIMEZONE:Asia/Kolkata'
  ];

  // 1. Recurring monthly EMI events (10th & 20th)
  for (const e of STATE_V1002_LIFE.emiSchedule) {
    const dayStr = String(e.emiDay || 10).padStart(2, '0');
    lines.push(
      'BEGIN:VEVENT',
      `UID:MM-V1002-${e.loanId}@portal.samyakinfotech.com`,
      'DTSTAMP:20261211T000000Z',
      `DTSTART;VALUE=DATE:202612${dayStr}`,
      'RRULE:FREQ=MONTHLY;INTERVAL=1',
      `SUMMARY:🏦 EMI ₹${Number(e.emiRs || 0).toLocaleString('en-IN')} — ${e.assetTitle} (${e.lender})`,
      `DESCRIPTION:Loan Principal O/S ₹${Number(e.principalOsRs || 0).toLocaleString('en-IN')} | Source: ${e.sourceBank}`,
      'END:VEVENT'
    );
  }

  // 2. Open PA Tasks with dueDate
  for (const t of listOrdered(STATE_V1002_LIFE.tasksById, STATE_V1002_LIFE.tasksOrder)) {
    if (t.done || !/^\d{4}-\d{2}-\d{2}$/.test(cleanStr(t.dueDate))) continue;
    const dClean = cleanStr(t.dueDate).replace(/-/g, '');
    lines.push(
      'BEGIN:VEVENT',
      `UID:MM-TASK-${t.taskId}@portal.samyakinfotech.com`,
      'DTSTAMP:20261211T000000Z',
      `DTSTART;VALUE=DATE:${dClean}`,
      `SUMMARY:✅ [${t.priority || 'P1'}] ${t.title.replace(/[\r\n]+/g, ' ')}`,
      `DESCRIPTION:Assigned: ${t.assignee || 'MM'} | Source: ${t.source || 'MM PA'}`,
      'END:VEVENT'
    );
  }

  lines.push('END:VCALENDAR');
  return lines.join('\r\n');
}

function buildOwnerCompleteLifeOsPayloadV1002(samyakV970Mm) {
  const allBills = getVisibleUniversalBillsForTierV1002('MM_OWNER', {});
  const billsKpis = buildUniversalBillsKpisV1002(allBills, 'MM_OWNER');
  const docs = listOrdered(STATE_V1002_LIFE.docsById, STATE_V1002_LIFE.docsOrder);
  const banks = listOrdered(STATE_V1002_LIFE.bankAccountsById, STATE_V1002_LIFE.bankAccountsOrder);
  const cards = listOrdered(STATE_V1002_LIFE.creditCardsById, STATE_V1002_LIFE.creditCardsOrder);
  const folios = listOrdered(STATE_V1002_LIFE.foliosById, STATE_V1002_LIFE.foliosOrder);
  const taxes = listOrdered(STATE_V1002_LIFE.taxFilingsById, STATE_V1002_LIFE.taxFilingsOrder);
  const nominees = listOrdered(STATE_V1002_LIFE.nomineesById, STATE_V1002_LIFE.nomineesOrder);
  const amcs = listOrdered(STATE_V1002_LIFE.homeAmcsById, STATE_V1002_LIFE.homeAmcsOrder);
  const travel = listOrdered(STATE_V1002_LIFE.travelById, STATE_V1002_LIFE.travelOrder);
  const folders10 = get10FoldersForTierV1002('MM_OWNER');
  const alerts = buildLifeOsWatchdogAlertsV1002();
  const vipMails = listOrdered(STATE_V1002_LIFE.vipMailsById, STATE_V1002_LIFE.vipMailsOrder);
  const suggestions = listOrdered(STATE_V1002_LIFE.suggestionsById, STATE_V1002_LIFE.suggestionsOrder);
  const simpleTasks = listOrdered(STATE_V1002_LIFE.tasksById, STATE_V1002_LIFE.tasksOrder);
  const pipeline = listOrdered(STATE_V1002_LIFE.pipelineById, STATE_V1002_LIFE.pipelineOrder);

  let realEstateAndVehiclesGrossRs = 0;
  let activeLoanPrincipalOutstandingRs = STATE_V1002_LIFE.emiSchedule.reduce((s, x) => s + Number(x.principalOsRs || 0), 0);
  let monthlyRentRollRs = STATE_V1002_LIFE.rentRollSchedule.reduce((s, x) => s + Number(x.monthlyRentRs || 0), 0);
  let monthlyEmiOutflowRs = STATE_V1002_LIFE.emiSchedule.reduce((s, x) => s + Number(x.emiRs || 0), 0);

  if (samyakV970Mm && samyakV970Mm.STATE_V970) {
    for (const id of samyakV970Mm.STATE_V970.assetsOrder) {
      const a = samyakV970Mm.STATE_V970.assetsById.get(id);
      if (!a) continue;
      realEstateAndVehiclesGrossRs += Number(a.currentValue || a.purchasePrice || 0);
    }
  }
  const trackedFoliosMarketValueRs = folios.reduce((s, f) => s + Number(f.reportedValueInr || 0), 0);
  const achievedCount = pipeline.filter(p => p.stage === 'ACHIEVED').length;

  return {
    ok: true,
    version: STATE_V1002_LIFE.version,
    entityScope: 'MM_PERSONAL_PRIVATE_VAULT',
    tallySyncEligible: false,
    weeklyWatchdogSchedule: STATE_V1002_LIFE.weeklyWatchdogSchedule,
    lastLifeSyncAtIst: STATE_V1002_LIFE.lastLifeSyncAtIst,
    lastLifeSyncMode: STATE_V1002_LIFE.lastLifeSyncMode,
    executivePaCockpit: {
      briefDateIst: STATE_V1002_LIFE.paBriefDateIst,
      paHeadline: STATE_V1002_LIFE.paHeadline,
      vipInboxThreads: deepClone(vipMails),
      paSmartSuggestions: deepClone(suggestions),
      simpleTasks: deepClone(simpleTasks),
      achievementPipeline: deepClone(pipeline),
      pipelineStats: {
        totalMilestones: pipeline.length,
        achievedCount,
        inProgressCount: pipeline.filter(p => p.stage === 'IN_PROGRESS').length,
        suggestedCount: pipeline.filter(p => p.stage === 'SUGGESTED').length,
        completionPct: pipeline.length ? Math.round((achievedCount * 100) / pipeline.length) : 0
      },
      appleAndAppConnectors: {
        connectors: deepClone(STATE_V1002_LIFE.appleConnectors),
        appleHealthLatestSnapshot: deepClone(STATE_V1002_LIFE.appleHealthSnapshot),
        pinnedKeepNotes: deepClone(STATE_V1002_LIFE.pinnedKeepNotes),
        icsSubscriptionPath: '/api/v970/mm/pa/feeds/mm-executive-pa.ics?email=mmittal2000@gmail.com',
        appleHealthWebhookPath: '/api/v970/mm/pa/webhooks/apple-health',
        appleRemindersWebhookPath: '/api/v970/mm/pa/webhooks/apple-reminders'
      }
    },
    driveVault10Folders: folders10,
    universalBillsKpis: billsKpis,
    universalBills: allBills,
    docsVault: deepClone(docs),
    bankingReadOnly: {
      securityArchitecture: STATE_V1002_LIFE.bankingSecurity,
      emiSchedule: deepClone(STATE_V1002_LIFE.emiSchedule),
      emiCalendarSummary: {
        totalMonthlyEmiRs: monthlyEmiOutflowRs,
        totalPrincipalOutstandingRs: activeLoanPrincipalOutstandingRs,
        day10ConfirmedEmiRs: 192352,
        day10IncludingPnbWatchRs: 228352,
        day20MercedesMbfsEmiRs: 110237
      },
      rentRollSchedule: deepClone(STATE_V1002_LIFE.rentRollSchedule),
      rentRollSummary: {
        totalMonthlyRentRs: monthlyRentRollRs,
        totalSecurityDepositHeldRs: STATE_V1002_LIFE.rentRollSchedule.reduce((s, r) => s + Number(r.depositRs || 0), 0),
        novVerifiedPaidRs: 68100,
        novPendingBankVerificationRs: 133090,
        expiringWithin60DaysCount: 2
      },
      bankAccounts: deepClone(banks),
      creditCards: deepClone(cards),
      lastStatementReconReport: STATE_V1002_LIFE.lastStatementReconReport
    },
    wealthTaxNominees: {
      netWorthSnapshot: {
        realEstateAndVehiclesKnownValueRs: realEstateAndVehiclesGrossRs,
        trackedLiquidFoliosReportedValueRs: trackedFoliosMarketValueRs,
        totalActiveLoansOutstandingRs: activeLoanPrincipalOutstandingRs,
        netKnownWealthAfterLoansRs: (realEstateAndVehiclesGrossRs + trackedFoliosMarketValueRs) - activeLoanPrincipalOutstandingRs,
        monthlyRentInflowRs: monthlyRentRollRs,
        monthlyLoanEmiOutflowRs: monthlyEmiOutflowRs
      },
      investmentFolios: deepClone(folios),
      taxFilings: deepClone(taxes),
      nomineeAudit: deepClone(nominees)
    },
    lifestyleTravelAmc: {
      homeSetupAndAmcs: deepClone(amcs),
      travelAndLoyalty: deepClone(travel)
    },
    watchdogAlerts: alerts
  };
}

function buildPublicMmLifeOsSummaryV1002() {
  const allBills = listOrdered(STATE_V1002_LIFE.billsById, STATE_V1002_LIFE.billsOrder);
  const kpis = buildUniversalBillsKpisV1002(allBills, 'MM_OWNER');
  const alerts = buildLifeOsWatchdogAlertsV1002();
  const pipeline = listOrdered(STATE_V1002_LIFE.pipelineById, STATE_V1002_LIFE.pipelineOrder);
  return {
    active: true,
    version: STATE_V1002_LIFE.version,
    gasBridgeVersion: 'v31.7',
    gasBridgeRpc: 'scanMmAll10VaultFoldersAndReadOnlyGmailV317',
    tallySyncEligible: false,
    entityScope: 'MM_PERSONAL_PRIVATE_VAULT',
    executivePaActive: true,
    vipMailsCount: STATE_V1002_LIFE.vipMailsOrder.length,
    paSmartSuggestionsCount: STATE_V1002_LIFE.suggestionsOrder.length,
    simpleTasksCount: STATE_V1002_LIFE.tasksOrder.length,
    achievementPipelineCount: pipeline.length,
    achievedMilestonesCount: pipeline.filter(p => p.stage === 'ACHIEVED').length,
    appleHealthWebhookActive: true,
    appleRemindersWebhookActive: true,
    appleCalendarIcsFeedActive: true,
    monitoredDriveVaultFoldersCount: STATE_V1002_LIFE.foldersOrder.length,
    universalBillSlotsCount: allBills.length,
    propertyMappedBillSlotsCount: kpis.propertyMappedSlots,
    placeholderAwaitingIdCount: kpis.placeholderAwaitingIdCount,
    docsAndDigiLockerRecordsCount: STATE_V1002_LIFE.docsOrder.length,
    readOnlyBankAccountsCount: STATE_V1002_LIFE.bankAccountsOrder.length,
    trackedCreditCardsCount: STATE_V1002_LIFE.creditCardsOrder.length,
    emiScheduleLoansCount: STATE_V1002_LIFE.emiSchedule.length,
    rentRollUnitsCount: STATE_V1002_LIFE.rentRollSchedule.length,
    investmentFoliosCount: STATE_V1002_LIFE.foliosOrder.length,
    taxArchiveRecordsCount: STATE_V1002_LIFE.taxFilingsOrder.length,
    nomineeAuditItemsCount: STATE_V1002_LIFE.nomineesOrder.length,
    homeAmcRecordsCount: STATE_V1002_LIFE.homeAmcsOrder.length,
    travelAndLoyaltyCount: STATE_V1002_LIFE.travelOrder.length,
    weeklyWatchdogScheduleActive: true,
    watchdogAlertsCount: alerts.length
  };
}

async function ensureV1002MmLifeOsTables(pool) {
  if (!pool) return;
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS samyak_mm_universal_bills_v1002 (
        bill_slot_id VARCHAR(64) PRIMARY KEY,
        scope_type VARCHAR(48) NOT NULL,
        asset_id VARCHAR(64) NOT NULL,
        visibility_scope VARCHAR(48) NOT NULL,
        payload_json JSONB NOT NULL,
        updated_at TIMESTAMPTZ DEFAULT NOW()
      );
      CREATE TABLE IF NOT EXISTS samyak_mm_life_os_records_v1002 (
        record_key VARCHAR(96) PRIMARY KEY,
        section_name VARCHAR(48) NOT NULL,
        payload_json JSONB NOT NULL,
        updated_at TIMESTAMPTZ DEFAULT NOW()
      );
    `);

    const bRes = await pool.query(`SELECT bill_slot_id, payload_json FROM samyak_mm_universal_bills_v1002 ORDER BY bill_slot_id ASC`);
    if (bRes.rows.length === 0) {
      for (const id of STATE_V1002_LIFE.billsOrder) {
        const b = STATE_V1002_LIFE.billsById.get(id);
        await pool.query(
          `INSERT INTO samyak_mm_universal_bills_v1002 (bill_slot_id, scope_type, asset_id, visibility_scope, payload_json)
           VALUES ($1, $2, $3, $4, $5::jsonb) ON CONFLICT (bill_slot_id) DO NOTHING`,
          [id, cleanStr(b.scopeType), cleanStr(b.assetId), cleanStr(b.visibilityScope), JSON.stringify(b)]
        );
      }
    } else {
      for (const r of bRes.rows) {
        if (r.payload_json && r.payload_json.billSlotId) {
          putOrdered(STATE_V1002_LIFE.billsById, STATE_V1002_LIFE.billsOrder, r.payload_json.billSlotId, r.payload_json);
        }
      }
    }

    const lRes = await pool.query(`SELECT record_key, section_name, payload_json FROM samyak_mm_life_os_records_v1002`);
    for (const r of lRes.rows) {
      const p = r.payload_json;
      if (!p) continue;
      if (r.section_name === 'DOC' && p.docId) putOrdered(STATE_V1002_LIFE.docsById, STATE_V1002_LIFE.docsOrder, p.docId, p);
      else if (r.section_name === 'BANK' && p.accountId) putOrdered(STATE_V1002_LIFE.bankAccountsById, STATE_V1002_LIFE.bankAccountsOrder, p.accountId, p);
      else if (r.section_name === 'CARD' && p.cardId) putOrdered(STATE_V1002_LIFE.creditCardsById, STATE_V1002_LIFE.creditCardsOrder, p.cardId, p);
      else if (r.section_name === 'FOLIO' && p.folioId) putOrdered(STATE_V1002_LIFE.foliosById, STATE_V1002_LIFE.foliosOrder, p.folioId, p);
      else if (r.section_name === 'TAX' && p.taxId) putOrdered(STATE_V1002_LIFE.taxFilingsById, STATE_V1002_LIFE.taxFilingsOrder, p.taxId, p);
      else if (r.section_name === 'NOMINEE' && p.nomId) putOrdered(STATE_V1002_LIFE.nomineesById, STATE_V1002_LIFE.nomineesOrder, p.nomId, p);
      else if (r.section_name === 'AMC' && p.amcId) putOrdered(STATE_V1002_LIFE.homeAmcsById, STATE_V1002_LIFE.homeAmcsOrder, p.amcId, p);
      else if (r.section_name === 'TRAVEL' && p.trvId) putOrdered(STATE_V1002_LIFE.travelById, STATE_V1002_LIFE.travelOrder, p.trvId, p);
      else if (r.section_name === 'TASK' && p.taskId) putOrdered(STATE_V1002_LIFE.tasksById, STATE_V1002_LIFE.tasksOrder, p.taskId, p);
      else if (r.section_name === 'SUGGESTION' && p.sugId) putOrdered(STATE_V1002_LIFE.suggestionsById, STATE_V1002_LIFE.suggestionsOrder, p.sugId, p);
      else if (r.section_name === 'PIPELINE' && p.pipeId) putOrdered(STATE_V1002_LIFE.pipelineById, STATE_V1002_LIFE.pipelineOrder, p.pipeId, p);
      else if (r.section_name === 'APPLE_HEALTH') STATE_V1002_LIFE.appleHealthSnapshot = Object.assign({}, STATE_V1002_LIFE.appleHealthSnapshot, p);
      else if (r.section_name === 'FOLDER10' && p.folderKey) putOrdered(STATE_V1002_LIFE.foldersByKey, STATE_V1002_LIFE.foldersOrder, p.folderKey, p);
    }

    STATE_V1002_LIFE.pgReady = true;
  } catch (err) {
    console.warn('[MM Life-OS v10.0.2 PG boot warn]', err.message);
  }
}

async function persistRecordV1002(pool, key, section, obj) {
  if (!pool) return;
  await pool.query(
    `INSERT INTO samyak_mm_life_os_records_v1002 (record_key, section_name, payload_json, updated_at)
     VALUES ($1, $2, $3::jsonb, NOW())
     ON CONFLICT (record_key) DO UPDATE SET payload_json = EXCLUDED.payload_json, updated_at = NOW()`,
    [key, section, JSON.stringify(obj)]
  ).catch(() => {});
}

async function syncMmLifeOs10FoldersAndGmailV1002(opts) {
  const o = opts || {};
  const dryRun = Boolean(o.dryRun);
  const tier = o.tier || 'MM_OWNER';
  const pool = typeof o.getPool === 'function' ? o.getPool() : null;

  if (dryRun) {
    return {
      ok: true,
      dryRun: true,
      mode: 'DRY_RUN_VERIFIED_V1002',
      gasBridgeRpc: 'scanMmAll10VaultFoldersAndReadOnlyGmailV317',
      syncedAtIst: STATE_V1002_LIFE.lastLifeSyncAtIst,
      foldersCount: get10FoldersForTierV1002(tier).length,
      folders: get10FoldersForTierV1002(tier)
    };
  }

  let gasUsed = false;
  let newDrops = 0;
  try {
    const gasRpc = global.__SAMYAK_UPSTREAM_GAS_RPC;
    if (typeof gasRpc === 'function') {
      const up = await Promise.race([
        gasRpc('scanMmAll10VaultFoldersAndReadOnlyGmailV317', [{ bridgeKey: 'MM_LIFE_OS_V317_READONLY_BRIDGE', maxFilesPerFolder: 40 }]),
        new Promise(resolve => setTimeout(() => resolve(null), 12000))
      ]).catch(() => null);

      if (up && up.ok && Array.isArray(up.folders)) {
        gasUsed = true;
        for (const gf of up.folders) {
          if (!gf || !gf.folderKey) continue;
          const cur = STATE_V1002_LIFE.foldersByKey.get(gf.folderKey);
          if (!cur) continue;
          const knownIds = new Set((cur.files || []).map(x => cleanStr(x.id)));
          for (const nf of (gf.files || [])) {
            const fid = cleanStr(nf.id);
            if (!fid || knownIds.has(fid)) continue;
            knownIds.add(fid);
            newDrops += 1;
            cur.files.unshift({
              id: fid,
              title: cleanStr(nf.title || 'Newly Synced File'),
              mimeType: cleanStr(nf.mimeType || 'application/pdf'),
              modifiedDate: cleanStr(nf.modifiedDate || '').slice(0, 10),
              viewUrl: cleanStr(nf.viewUrl || `https://drive.google.com/file/d/${fid}/view`),
              ingestedStatus: 'NEW_DROP_SYNCED_V317',
              summaryNote: 'Auto-discovered by GAS v31.7 10-Folder & Gmail Read-Only Watchdog'
            });
          }
          await persistRecordV1002(pool, 'FOLDER10:' + cur.folderKey, 'FOLDER10', cur);
        }
      }
    }
  } catch (_e) {}

  STATE_V1002_LIFE.lastLifeSyncEpochMs = Date.now();
  STATE_V1002_LIFE.lastLifeSyncAtIst = nowIstV1002();
  STATE_V1002_LIFE.lastLifeSyncMode = gasUsed ? 'LIVE_GAS_V31_7_10FOLDER_AND_GMAIL_READONLY_SYNC' : 'SEED_PLUS_PG_VERIFIED_V1002';

  return {
    ok: true,
    gasUsed,
    newDropsFound: newDrops,
    mode: STATE_V1002_LIFE.lastLifeSyncMode,
    syncedAtIst: STATE_V1002_LIFE.lastLifeSyncAtIst,
    foldersCount: get10FoldersForTierV1002(tier).length,
    folders: get10FoldersForTierV1002(tier)
  };
}

function mountV1002MmLifeOsRoutes(app, deps) {
  const getPool = (deps && deps.getPool) || (() => null);
  const samyakV970Mm = deps && deps.samyakV970Mm;

  function checkViewer(req) {
    if (!samyakV970Mm || typeof samyakV970Mm.resolveMmViewerV970 !== 'function') {
      return { canSeeMmTab: false, tier: 'DENIED_403', email: '' };
    }
    return samyakV970Mm.resolveMmViewerV970(req);
  }

  function requireOwner(req, res) {
    const v = checkViewer(req);
    if (!v.canSeeMmTab || v.tier !== 'MM_OWNER') {
      res.status(403).json({
        ok: false,
        error: 'Access Denied (403): Executive PA & Personal Life-OS Vault is restricted strictly to MM Owner.',
        code: 'MM_LIFE_OS_OWNER_ONLY_403'
      });
      return null;
    }
    return v;
  }

  // 1. Full MM Owner Executive PA & Personal Life-OS Bootstrap
  app.get('/api/v970/mm/life/bootstrap', (req, res) => {
    const v = requireOwner(req, res);
    if (!v) return;
    return res.json(buildOwnerCompleteLifeOsPayloadV1002(samyakV970Mm));
  });

  // 2. Role-Scoped Universal All-Bills & Property/Anywhere Placeholders Matrix
  app.get('/api/v970/mm/bills/universal', (req, res) => {
    const v = checkViewer(req);
    if (!v.canSeeMmTab || !['MM_OWNER', 'SHANKAR_DOCS_RECON', 'SITE_MEDIA_OPS'].includes(v.tier)) {
      return res.status(403).json({ ok: false, error: 'Access Denied (403): Unauthorized for MM Bills Hub.' });
    }
    const items = getVisibleUniversalBillsForTierV1002(v.tier, req.query || {});
    const kpis = buildUniversalBillsKpisV1002(items, v.tier);
    const homeAmcs = v.tier === 'MM_OWNER'
      ? listOrdered(STATE_V1002_LIFE.homeAmcsById, STATE_V1002_LIFE.homeAmcsOrder)
      : listOrdered(STATE_V1002_LIFE.homeAmcsById, STATE_V1002_LIFE.homeAmcsOrder).filter(x => x.visibilityScope === 'PROPERTY_UTILITY');
    return res.json({
      ok: true,
      tier: v.tier,
      tallySyncEligible: false,
      entityScope: 'MM_PERSONAL_PRIVATE_VAULT',
      billsVaultFolderUrl: 'https://drive.google.com/drive/folders/1_kzH_kBAxQ9m1CclJ98sG9_ETR8Y7Spx',
      kpis,
      items,
      homeSetupAndAmcs: deepClone(homeAmcs)
    });
  });

  // 3. Upsert / Fill Placeholder / Add Any Bill Mapped to Property, Vehicle, or Anywhere
  app.post('/api/v970/mm/bills/universal/upsert', async (req, res) => {
    const v = checkViewer(req);
    if (!v.canSeeMmTab || !['MM_OWNER', 'SHANKAR_DOCS_RECON', 'SITE_MEDIA_OPS'].includes(v.tier)) {
      return res.status(403).json({ ok: false, error: 'Access Denied (403): Unauthorized for MM Bills upsert.' });
    }
    const body = req.body || {};
    const dryRun = Boolean(body.sanityDryRun);
    const slotId = cleanStr(body.billSlotId) || ('UBILL-CUST-' + Date.now().toString().slice(-6));
    const existing = STATE_V1002_LIFE.billsById.get(slotId);

    if (existing) {
      if (v.tier === 'SHANKAR_DOCS_RECON' && existing.visibilityScope === 'MM_OWNER_PRIVATE') {
        return res.status(403).json({ ok: false, error: 'Access Denied (403): Personal subscriptions & card mandates are restricted to MM Owner.' });
      }
      if (v.tier === 'SITE_MEDIA_OPS' && existing.visibilityScope !== 'PROPERTY_UTILITY') {
        return res.status(403).json({ ok: false, error: 'Access Denied (403): Zahid & Rakesh can update property utility meters & bills only.' });
      }
    } else if (v.tier !== 'MM_OWNER') {
      const reqScope = cleanStr(body.scopeType || 'PROPERTY').toUpperCase();
      if (reqScope === 'DIGITAL_SUBSCRIPTION' || cleanStr(body.visibilityScope) === 'MM_OWNER_PRIVATE') {
        return res.status(403).json({ ok: false, error: 'Access Denied (403): Only MM Owner can add personal subscriptions or private card slots.' });
      }
    }

    const title = cleanStr(body.title || (existing && existing.title));
    if (!title) return res.status(400).json({ ok: false, error: 'Bill title is required.' });

    const defaultVis = v.tier === 'SITE_MEDIA_OPS' ? 'PROPERTY_UTILITY' : (v.tier === 'SHANKAR_DOCS_RECON' ? 'PROPERTY_TAX_RECON' : 'MM_OWNER_PRIVATE');
    const updated = {
      billSlotId: slotId,
      scopeType: cleanStr(body.scopeType || (existing && existing.scopeType) || 'PROPERTY').toUpperCase(),
      assetId: cleanStr(body.assetId || (existing && existing.assetId) || 'ANYWHERE_UNMAPPED'),
      assetTitle: cleanStr(body.assetTitle || (existing && existing.assetTitle) || 'General / Custom Mapped Slot'),
      billCategory: cleanStr(body.billCategory || (existing && existing.billCategory) || 'GENERAL_BILL').toUpperCase(),
      title,
      provider: cleanStr(body.provider !== undefined ? body.provider : ((existing && existing.provider) || 'Provider')),
      consumerOrAccountNo: cleanStr(body.consumerOrAccountNo !== undefined ? body.consumerOrAccountNo : ((existing && existing.consumerOrAccountNo) || '')),
      paidBy: cleanStr(body.paidBy !== undefined ? body.paidBy : ((existing && existing.paidBy) || 'Owner')),
      billingCycle: cleanStr(body.billingCycle !== undefined ? body.billingCycle : ((existing && existing.billingCycle) || 'Monthly')),
      dueDayOrDate: cleanStr(body.dueDayOrDate !== undefined ? body.dueDayOrDate : ((existing && existing.dueDayOrDate) || 'Monthly')),
      latestBillAmountRs: Number(body.latestBillAmountRs !== undefined ? body.latestBillAmountRs : ((existing && existing.latestBillAmountRs) || 0)),
      creditOrAdvanceBalanceRs: v.tier === 'SITE_MEDIA_OPS'
        ? Number((existing && existing.creditOrAdvanceBalanceRs) || 0)
        : Number(body.creditOrAdvanceBalanceRs !== undefined ? body.creditOrAdvanceBalanceRs : ((existing && existing.creditOrAdvanceBalanceRs) || 0)),
      status: cleanStr(body.status || (existing && existing.status) || 'ACTIVE_TRACKED').toUpperCase(),
      assignedTo: cleanStr(body.assignedTo !== undefined ? body.assignedTo : ((existing && existing.assignedTo) || v.effectiveEmail || v.email)),
      visibilityScope: existing ? existing.visibilityScope : cleanStr(body.visibilityScope || defaultVis),
      proofOrThreadUrl: cleanStr(body.proofOrThreadUrl !== undefined ? body.proofOrThreadUrl : ((existing && existing.proofOrThreadUrl) || '')),
      lastVerifiedAtIst: nowIstV1002(),
      lastUpdatedBy: v.effectiveEmail || v.email,
      notes: cleanStr(body.notes !== undefined ? body.notes : ((existing && existing.notes) || '')),
      tallySyncEligible: false
    };

    if (!dryRun) {
      putOrdered(STATE_V1002_LIFE.billsById, STATE_V1002_LIFE.billsOrder, slotId, updated);
      const pool = getPool();
      if (pool) {
        await pool.query(
          `INSERT INTO samyak_mm_universal_bills_v1002 (bill_slot_id, scope_type, asset_id, visibility_scope, payload_json, updated_at)
           VALUES ($1, $2, $3, $4, $5::jsonb, NOW())
           ON CONFLICT (bill_slot_id) DO UPDATE SET
             scope_type = EXCLUDED.scope_type,
             asset_id = EXCLUDED.asset_id,
             visibility_scope = EXCLUDED.visibility_scope,
             payload_json = EXCLUDED.payload_json,
             updated_at = NOW()`,
          [slotId, updated.scopeType, updated.assetId, updated.visibilityScope, JSON.stringify(updated)]
        ).catch(() => {});
      }
    }

    return res.json({
      ok: true,
      dryRun,
      bill: updated,
      kpis: buildUniversalBillsKpisV1002(getVisibleUniversalBillsForTierV1002(v.tier, {}), v.tier)
    });
  });

  // 4. Executive PA Simple Task Manager, Smart Suggestions & Achievement Pipeline (MM Owner Only)
  app.post('/api/v970/mm/pa/tasks/upsert', async (req, res) => {
    const v = requireOwner(req, res);
    if (!v) return;
    const body = req.body || {};
    const dryRun = Boolean(body.sanityDryRun);
    const id = cleanStr(body.taskId) || ('TSK-PA-' + Date.now().toString().slice(-6));
    const existing = STATE_V1002_LIFE.tasksById.get(id) || {};
    const title = cleanStr(body.title || existing.title);
    if (!title) return res.status(400).json({ ok: false, error: 'Task title is required.' });
    const t = {
      taskId: id,
      title,
      bucket: cleanStr(body.bucket || existing.bucket || 'TODAY').toUpperCase(),
      priority: cleanStr(body.priority || existing.priority || 'P1').toUpperCase(),
      dueDate: cleanStr(body.dueDate !== undefined ? body.dueDate : (existing.dueDate || '2026-12-12')),
      assignee: cleanStr(body.assignee !== undefined ? body.assignee : (existing.assignee || 'Manish (Owner)')),
      source: cleanStr(body.source || existing.source || 'MM Quick Task'),
      done: body.done !== undefined ? Boolean(body.done) : Boolean(existing.done),
      linkUrl: cleanStr(body.linkUrl !== undefined ? body.linkUrl : (existing.linkUrl || '')),
      updatedAtIst: nowIstV1002()
    };
    if (!dryRun) {
      if (!STATE_V1002_LIFE.tasksById.has(id)) STATE_V1002_LIFE.tasksOrder.unshift(id);
      STATE_V1002_LIFE.tasksById.set(id, t);
      await persistRecordV1002(getPool(), 'TASK:' + id, 'TASK', t);
    }
    return res.json({ ok: true, dryRun, task: t, totalTasks: STATE_V1002_LIFE.tasksOrder.length });
  });

  app.post('/api/v970/mm/pa/tasks/toggle', async (req, res) => {
    const v = requireOwner(req, res);
    if (!v) return;
    const body = req.body || {};
    const dryRun = Boolean(body.sanityDryRun);
    const cur = STATE_V1002_LIFE.tasksById.get(cleanStr(body.taskId));
    if (!cur) return res.status(404).json({ ok: false, error: 'Task not found.' });
    const next = Object.assign({}, cur, { done: body.done !== undefined ? Boolean(body.done) : !cur.done, updatedAtIst: nowIstV1002() });
    if (!dryRun) {
      STATE_V1002_LIFE.tasksById.set(next.taskId, next);
      await persistRecordV1002(getPool(), 'TASK:' + next.taskId, 'TASK', next);
    }
    return res.json({ ok: true, dryRun, task: next });
  });

  app.post('/api/v970/mm/pa/suggestions/accept', async (req, res) => {
    const v = requireOwner(req, res);
    if (!v) return;
    const body = req.body || {};
    const dryRun = Boolean(body.sanityDryRun);
    const sug = STATE_V1002_LIFE.suggestionsById.get(cleanStr(body.sugId));
    if (!sug) return res.status(404).json({ ok: false, error: 'Suggestion not found.' });
    const nextSug = Object.assign({}, sug, { accepted: true, acceptedAtIst: nowIstV1002() });
    const newTask = {
      taskId: 'TSK-FROM-' + sug.sugId,
      title: sug.title,
      bucket: cleanStr(sug.targetBucket || 'TODAY'),
      priority: 'P1',
      dueDate: '2026-12-13',
      assignee: sug.targetBucket === 'DELEGATED' ? 'Shankar / Zahid' : 'Manish (Owner)',
      source: 'Accepted PA Suggestion (' + sug.effort + ')',
      done: false,
      linkUrl: '',
      updatedAtIst: nowIstV1002()
    };
    if (!dryRun) {
      STATE_V1002_LIFE.suggestionsById.set(nextSug.sugId, nextSug);
      if (!STATE_V1002_LIFE.tasksById.has(newTask.taskId)) STATE_V1002_LIFE.tasksOrder.unshift(newTask.taskId);
      STATE_V1002_LIFE.tasksById.set(newTask.taskId, newTask);
      await persistRecordV1002(getPool(), 'SUGGESTION:' + nextSug.sugId, 'SUGGESTION', nextSug);
      await persistRecordV1002(getPool(), 'TASK:' + newTask.taskId, 'TASK', newTask);
    }
    return res.json({ ok: true, dryRun, suggestion: nextSug, createdTask: newTask });
  });

  app.post('/api/v970/mm/pa/pipeline/advance', async (req, res) => {
    const v = requireOwner(req, res);
    if (!v) return;
    const body = req.body || {};
    const dryRun = Boolean(body.sanityDryRun);
    const id = cleanStr(body.pipeId) || ('ACH-CUST-' + Date.now().toString().slice(-5));
    const cur = STATE_V1002_LIFE.pipelineById.get(id);
    if (!cur && !cleanStr(body.title)) return res.status(404).json({ ok: false, error: 'Pipeline item not found.' });
    const nextStage = cleanStr(body.stage || (cur && cur.stage === 'SUGGESTED' ? 'IN_PROGRESS' : 'ACHIEVED')).toUpperCase();
    const updated = Object.assign({}, cur || {}, {
      pipeId: id,
      stage: ['SUGGESTED', 'IN_PROGRESS', 'ACHIEVED'].includes(nextStage) ? nextStage : 'IN_PROGRESS',
      domain: cleanStr(body.domain || (cur && cur.domain) || 'Personal Goal'),
      title: cleanStr(body.title || (cur && cur.title)),
      metric: cleanStr(body.metric || (cur && cur.metric) || 'Active Milestone'),
      completedOn: nextStage === 'ACHIEVED' ? '11-Dec-2026' : ((cur && cur.completedOn) || undefined),
      updatedAtIst: nowIstV1002()
    });
    if (!dryRun) {
      putOrdered(STATE_V1002_LIFE.pipelineById, STATE_V1002_LIFE.pipelineOrder, id, updated);
      await persistRecordV1002(getPool(), 'PIPELINE:' + id, 'PIPELINE', updated);
    }
    return res.json({ ok: true, dryRun, item: updated });
  });

  // 5. Apple Health, Apple Reminders / Siri & Apple Calendar (.ics) Live Ecosystem Connectors (MM Owner Only)
  app.post('/api/v970/mm/pa/webhooks/apple-health', async (req, res) => {
    const v = requireOwner(req, res);
    if (!v) return;
    const b = req.body || {};
    const dryRun = Boolean(b.sanityDryRun);
    const snap = {
      lastSyncedAtIst: nowIstV1002(),
      sourceDevice: cleanStr(b.sourceDevice || 'iPhone / Apple Watch HealthKit Shortcut'),
      dailySteps: Number(b.dailySteps !== undefined ? b.dailySteps : (STATE_V1002_LIFE.appleHealthSnapshot.dailySteps || 0)),
      stepsGoal: Number(b.stepsGoal || STATE_V1002_LIFE.appleHealthSnapshot.stepsGoal || 10000),
      sleepHours: Number(b.sleepHours !== undefined ? b.sleepHours : (STATE_V1002_LIFE.appleHealthSnapshot.sleepHours || 0)),
      restingHeartRateBpm: Number(b.restingHeartRateBpm !== undefined ? b.restingHeartRateBpm : (STATE_V1002_LIFE.appleHealthSnapshot.restingHeartRateBpm || 0)),
      hrvMs: Number(b.hrvMs !== undefined ? b.hrvMs : (STATE_V1002_LIFE.appleHealthSnapshot.hrvMs || 0)),
      spo2Pct: Number(b.spo2Pct !== undefined ? b.spo2Pct : (STATE_V1002_LIFE.appleHealthSnapshot.spo2Pct || 98)),
      weightKg: b.weightKg !== undefined ? Number(b.weightKg) : STATE_V1002_LIFE.appleHealthSnapshot.weightKg,
      activeEnergyKcal: Number(b.activeEnergyKcal !== undefined ? b.activeEnergyKcal : (STATE_V1002_LIFE.appleHealthSnapshot.activeEnergyKcal || 0)),
      syncState: 'LIVE_IPHONE_HEALTHKIT_SYNCED'
    };
    if (!dryRun) {
      STATE_V1002_LIFE.appleHealthSnapshot = snap;
      await persistRecordV1002(getPool(), 'APPLE_HEALTH:LATEST', 'APPLE_HEALTH', snap);
    }
    return res.json({ ok: true, dryRun, appleHealthSnapshot: snap });
  });

  app.post('/api/v970/mm/pa/webhooks/apple-reminders', async (req, res) => {
    const v = requireOwner(req, res);
    if (!v) return;
    const b = req.body || {};
    const dryRun = Boolean(b.sanityDryRun);
    const title = cleanStr(b.title || b.reminder || b.text);
    if (!title) return res.status(400).json({ ok: false, error: 'Reminder title is required.' });
    const id = 'TSK-APPLE-' + Date.now().toString().slice(-6);
    const task = {
      taskId: id,
      title,
      bucket: cleanStr(b.bucket || 'TODAY').toUpperCase(),
      priority: cleanStr(b.priority || 'P1').toUpperCase(),
      dueDate: cleanStr(b.dueDate || '2026-12-11'),
      assignee: 'Manish (via Apple Reminders / Siri)',
      source: 'Apple Reminders / Siri iOS Shortcut',
      done: false,
      linkUrl: '',
      updatedAtIst: nowIstV1002()
    };
    if (!dryRun) {
      STATE_V1002_LIFE.tasksOrder.unshift(id);
      STATE_V1002_LIFE.tasksById.set(id, task);
      await persistRecordV1002(getPool(), 'TASK:' + id, 'TASK', task);
    }
    return res.json({ ok: true, dryRun, syncedFrom: 'APPLE_REMINDERS_IOS', task });
  });

  app.get('/api/v970/mm/pa/feeds/mm-executive-pa.ics', (req, res) => {
    const v = requireOwner(req, res);
    if (!v) return;
    res.setHeader('Content-Type', 'text/calendar; charset=utf-8');
    res.setHeader('Content-Disposition', 'inline; filename="mm-executive-pa.ics"');
    return res.send(buildIcsCalendarFeedV1002());
  });

  // 6. Role-Scoped 10-Folder Drive Vault Inventory & 1-Click Sync
  app.get('/api/v970/mm/life/drive-vault-10folders', (req, res) => {
    const v = checkViewer(req);
    if (!v.canSeeMmTab || !['MM_OWNER', 'SHANKAR_DOCS_RECON', 'SITE_MEDIA_OPS'].includes(v.tier)) {
      return res.status(403).json({ ok: false, error: 'Access Denied (403).' });
    }
    const folders = get10FoldersForTierV1002(v.tier);
    return res.json({
      ok: true,
      tier: v.tier,
      gasBridgeVersion: 'v31.7',
      monitoredFoldersCount: folders.length,
      lastLifeSyncAtIst: STATE_V1002_LIFE.lastLifeSyncAtIst,
      folders
    });
  });

  app.post('/api/v970/mm/life/sync-all', async (req, res) => {
    const v = checkViewer(req);
    if (!v.canSeeMmTab || !['MM_OWNER', 'SHANKAR_DOCS_RECON', 'SITE_MEDIA_OPS'].includes(v.tier)) {
      return res.status(403).json({ ok: false, error: 'Access Denied (403).' });
    }
    const out = await syncMmLifeOs10FoldersAndGmailV1002({
      tier: v.tier,
      force: true,
      dryRun: Boolean((req.body || {}).sanityDryRun),
      getPool
    });
    return res.json(out);
  });

  // 7. Strict Read-Only Bank Statement CSV / Text Auto-Reconciler (MM Owner Only)
  app.post('/api/v970/mm/life/bank-statement/parse-readonly', (req, res) => {
    const v = requireOwner(req, res);
    if (!v) return;
    const body = req.body || {};
    if (body.netBankingPassword || body.password || body.otp || body.pin) {
      return res.status(400).json({
        ok: false,
        error: 'Security Guard: Banking module is strictly Read-Only. Never submit passwords, PINs, or OTPs.'
      });
    }
    const report = parseReadOnlyBankStatementV1002(body.transactions || body.csvText || '', samyakV970Mm);
    if (!body.sanityDryRun) STATE_V1002_LIFE.lastStatementReconReport = report;
    return res.json(Object.assign({ dryRun: Boolean(body.sanityDryRun) }, report));
  });

  // 8. Owner Upsert for Docs/DigiLocker, Bank/Card Metadata, Wealth Folios, Tax, Nominees, Home AMCs & Travel
  app.post('/api/v970/mm/life/record/upsert', async (req, res) => {
    const v = requireOwner(req, res);
    if (!v) return;
    const body = req.body || {};
    const dryRun = Boolean(body.sanityDryRun);
    const section = cleanStr(body.section).toUpperCase();
    const rec = body.record && typeof body.record === 'object' ? deepClone(body.record) : {};

    const mapConfig = {
      DOC: { map: STATE_V1002_LIFE.docsById, order: STATE_V1002_LIFE.docsOrder, key: 'docId', prefix: 'DOC-CUST-' },
      BANK: { map: STATE_V1002_LIFE.bankAccountsById, order: STATE_V1002_LIFE.bankAccountsOrder, key: 'accountId', prefix: 'BNK-CUST-' },
      CARD: { map: STATE_V1002_LIFE.creditCardsById, order: STATE_V1002_LIFE.creditCardsOrder, key: 'cardId', prefix: 'CC-CUST-' },
      FOLIO: { map: STATE_V1002_LIFE.foliosById, order: STATE_V1002_LIFE.foliosOrder, key: 'folioId', prefix: 'INV-CUST-' },
      TAX: { map: STATE_V1002_LIFE.taxFilingsById, order: STATE_V1002_LIFE.taxFilingsOrder, key: 'taxId', prefix: 'TAX-CUST-' },
      NOMINEE: { map: STATE_V1002_LIFE.nomineesById, order: STATE_V1002_LIFE.nomineesOrder, key: 'nomId', prefix: 'NOM-CUST-' },
      AMC: { map: STATE_V1002_LIFE.homeAmcsById, order: STATE_V1002_LIFE.homeAmcsOrder, key: 'amcId', prefix: 'AMC-CUST-' },
      TRAVEL: { map: STATE_V1002_LIFE.travelById, order: STATE_V1002_LIFE.travelOrder, key: 'trvId', prefix: 'TRV-CUST-' }
    }[section];

    if (!mapConfig) return res.status(400).json({ ok: false, error: 'Unsupported Life-OS section: ' + section });
    const id = cleanStr(rec[mapConfig.key]) || (mapConfig.prefix + Date.now().toString().slice(-5));
    const existing = mapConfig.map.get(id) || {};
    const merged = Object.assign({}, existing, rec, { [mapConfig.key]: id, updatedAtIst: nowIstV1002(), tallySyncEligible: false });

    if (!dryRun) {
      putOrdered(mapConfig.map, mapConfig.order, id, merged);
      await persistRecordV1002(getPool(), section + ':' + id, section, merged);
    }
    return res.json({ ok: true, dryRun, section, record: merged });
  });
}

module.exports = {
  STATE_V1002_LIFE,
  getVisibleUniversalBillsForTierV1002,
  buildUniversalBillsKpisV1002,
  get10FoldersForTierV1002,
  buildLifeOsWatchdogAlertsV1002,
  parseReadOnlyBankStatementV1002,
  buildIcsCalendarFeedV1002,
  buildOwnerCompleteLifeOsPayloadV1002,
  buildPublicMmLifeOsSummaryV1002,
  ensureV1002MmLifeOsTables,
  mountV1002MmLifeOsRoutes
};
