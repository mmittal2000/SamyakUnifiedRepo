'use strict';

const fs = require('fs');
const path = require('path');

function loadJsonSafeV830(fn, fallback) {
  try {
    return JSON.parse(fs.readFileSync(path.join(__dirname, fn), 'utf8'));
  } catch (_e) {
    return fallback;
  }
}

const seedSatV830 = loadJsonSafeV830('seed_v830_saturday_hub_truth.json', {
  waTemplates: [],
  dailyRoleChecklists: [],
  dailyWorkStatusLogs: [],
  bookingsDropoutWaterfall: { kpis: {}, streams: [], topBranches: [], topCourses: [], topCounselors: [], topFaculties: [], cancellationRules: [], cancellableRevivableCases: [] }
});

function cleanStr(v) { return String(v == null ? '' : v).trim(); }
function cleanLow(v) { return cleanStr(v).toLowerCase(); }
function escHtml(v) {
  return cleanStr(v)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function nowIstDateObjV830() {
  return new Date(Date.now() + 330 * 60 * 1000);
}
function todayIstYmdV830() {
  return nowIstDateObjV830().toISOString().slice(0, 10);
}
function nowIstStampV830() {
  return nowIstDateObjV830().toISOString().slice(0, 19).replace('T', ' ') + ' IST';
}

function isSanityDryRunV830(req, body) {
  if (String((req && req.headers && req.headers['x-samyak-sanity-dryrun']) || '') === '1') return true;
  if (body && (body.dryRun === true || body._sanityDryRun === true)) return true;
  return false;
}

const STATE_V830 = {
  inboundSync: {
    ruleId: 'AUTO_17_INBOUND_SHEETS_DELTA_PULL',
    cadenceMinutes: 4,
    busy: false,
    busySinceMs: 0,
    lastPullAtIst: null,
    lastPullOk: true,
    totalPullRuns: 0,
    totalRowsMerged: 0,
    workbooksTracked: [
      { key: 'ADMISSIONS_2026', title: 'Admissions-2026 (Single Student & 4-Desk Intel Master — Samyak / Distance / English / RS-CIT)', lastCheckedAtIst: null, rowsMerged: 0, status: 'READY' },
      { key: 'FEES_RECEIVED_2026', title: '2026 Fees Received Form (NEW / DUE / Exp)', lastCheckedAtIst: null, rowsMerged: 0, status: 'READY' },
      { key: 'HISAB_KITAB', title: 'Hisab Kitab (Cash & 10 Custodian Ledgers)', lastCheckedAtIst: null, rowsMerged: 0, status: 'READY' },
      { key: 'FEES_CATALOG_2026', title: 'Samyak Course Catalog & Fee Schedule (177 Courses & Cert Fees)', lastCheckedAtIst: null, rowsMerged: 0, status: 'READY' },
      { key: 'PORTAL_ACCESS_HUB', title: 'Samyak One Portal Hub (Portal_Access, Waterfall & Checklists)', lastCheckedAtIst: null, rowsMerged: 0, status: 'READY' }
    ]
  },
  studentAddOnLogsByEnrol: new Map(),
  checklistTicksByDateEmail: new Map(),
  revokedCancellationsById: new Map(),
  quickEditsByEnrol: new Map(),
  waDispatches: [],
  timerStarted: false
};

(function seedInitialChecklistProgress() {
  const logs = Array.isArray(seedSatV830.dailyWorkStatusLogs) ? seedSatV830.dailyWorkStatusLogs : [];
  const drcs = Array.isArray(seedSatV830.dailyRoleChecklists) ? seedSatV830.dailyRoleChecklists : [];
  for (const lg of logs) {
    const dt = cleanStr(lg.dateIso) || todayIstYmdV830();
    const em = cleanLow(lg.staffEmail);
    if (!em) continue;
    const key = `${dt}|${em}`;
    const doneCnt = Math.max(0, Number(lg.doneCount || 0));
    const s = new Set();
    for (let i = 0; i < Math.min(doneCnt, drcs.length); i++) {
      s.add(drcs[i].checklistId);
    }
    STATE_V830.checklistTicksByDateEmail.set(key, s);
  }
})();

let __v830InitV983Done = false;
let __v830InitV983Promise = null;
async function ensureV830Tables(pool) {
  if (!pool) return;
  if (__v830InitV983Done) return;
  if (__v830InitV983Promise) return __v830InitV983Promise;
  __v830InitV983Promise = (async () => {
  if (!pool) return;
  const stmts = [
    `CREATE TABLE IF NOT EXISTS samyak_inbound_sheets_delta_v830 (
      delta_id VARCHAR(80) PRIMARY KEY,
      workbook_key VARCHAR(64) NOT NULL,
      record_ref VARCHAR(80) NOT NULL,
      summary TEXT,
      payload_json JSONB,
      pulled_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )`,
    `CREATE TABLE IF NOT EXISTS samyak_student360_actions_v830 (
      action_id VARCHAR(80) PRIMARY KEY,
      enrolment_id VARCHAR(48) NOT NULL,
      action_type VARCHAR(64) NOT NULL,
      actor_email VARCHAR(160) NOT NULL,
      actor_name VARCHAR(160),
      branch VARCHAR(140),
      note TEXT,
      payload_json JSONB,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )`,
    `CREATE TABLE IF NOT EXISTS samyak_daily_checklist_ticks_v830 (
      tick_key VARCHAR(200) PRIMARY KEY,
      log_date VARCHAR(16) NOT NULL,
      checklist_id VARCHAR(32) NOT NULL,
      staff_email VARCHAR(160) NOT NULL,
      staff_name VARCHAR(160),
      role_name VARCHAR(80),
      branch VARCHAR(140),
      done BOOLEAN NOT NULL DEFAULT TRUE,
      note TEXT,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )`,
    `CREATE TABLE IF NOT EXISTS samyak_cancellation_revocations_v830 (
      revoke_id VARCHAR(80) PRIMARY KEY,
      enrolment_id VARCHAR(48) NOT NULL,
      student_name VARCHAR(160),
      branch VARCHAR(140),
      original_fee_rs NUMERIC(12,2) NOT NULL DEFAULT 0,
      revival_addon_rs NUMERIC(12,2) NOT NULL DEFAULT 1000,
      revived_total_fee_rs NUMERIC(12,2) NOT NULL DEFAULT 0,
      payment_now_rs NUMERIC(12,2) NOT NULL DEFAULT 0,
      receipt_or_utr VARCHAR(96),
      approved_by_email VARCHAR(160),
      revoke_mode VARCHAR(48),
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )`,
    `CREATE TABLE IF NOT EXISTS samyak_wa_dispatch_log_v830 (
      dispatch_id VARCHAR(80) PRIMARY KEY,
      template_id VARCHAR(40) NOT NULL,
      enrolment_id VARCHAR(48),
      recipient_name VARCHAR(160),
      branch VARCHAR(140),
      actor_email VARCHAR(160),
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )`
  ];
  for (const sql of stmts) {
    try { await pool.query(sql); } catch (_e) {}
  }

    __v830InitV983Done = true;
  })().finally(() => { __v830InitV983Promise = null; });
  return __v830InitV983Promise;
}

function resolveViewerV830(req, body, samyakV700) {
  const email = cleanLow(
    (req.query && (req.query.email || req.query.userEmail)) ||
    (body && (body.email || body.userEmail)) ||
    (req.headers && (req.headers['x-samyak-user'] || req.headers['x-samyak-user-email'])) ||
    ''
  );
  const realEmail = cleanLow(
    (req.query && req.query.realEmail) ||
    (body && body.realEmail) ||
    (req.headers && req.headers['x-samyak-real-user']) ||
    email
  );
  const viewAs = cleanStr((req.query && req.query.viewAsRole) || (body && body.viewAsRole) || '');
  return samyakV700.classifyViewerAccessV700(email || 'guest@samyak.local', viewAs, realEmail || email);
}

// Lookup normalized student across active 7,180 seed + 46k fee truth
function lookupNormalizedStudentV830(enrolmentId, { samyakV700, samyakV735, v760Engine, samyakV800 }) {
  let eid = cleanStr(enrolmentId).replace(/^(?:ID\s*[:\-]?\s*|[:\-\s·]+)/i, '').replace(/[\s·]+$/, '').trim();
  if (global.__SAMYAK_V860_SPLIT_ID_REMAP && global.__SAMYAK_V860_SPLIT_ID_REMAP[eid.toUpperCase()]) eid = global.__SAMYAK_V860_SPLIT_ID_REMAP[eid.toUpperCase()];
  const mEx830 = eid.match(/(\d{4}-\d{4,6})/);
  if (mEx830) eid = mEx830[1];
  const eidLow = cleanLow(eid);
  if (!eid) return null;

  const list = samyakV700.buildFallbackSeedStudentsV700(true);
  let hit = list.find(s => cleanLow(s.enrolmentId) === eidLow) || null;
  const h46 = (v760Engine && v760Engine.ALL_46K_BY_ID_V760 && v760Engine.ALL_46K_BY_ID_V760.get(eidLow)) || null;
  const rawAct = (samyakV700.ACTIVE_TRUTH_BY_ID_V734 && samyakV700.ACTIVE_TRUTH_BY_ID_V734.get(eidLow)) || null;

  if (!hit && rawAct) {
    const canonB = samyakV700.humanizeBranchV734(rawAct.b);
    const ph = samyakV735 ? samyakV735.resolveRealPhoneForStudentV735(rawAct.id || eid, rawAct.m, rawAct.m4) : { masked: '••••••0000' };
    hit = {
      enrolmentId: rawAct.id || eid,
      studentName: cleanStr(rawAct.n || 'Student'),
      branch: canonB,
      course: cleanStr(rawAct.c || 'Professional Course'),
      totalFeeRs: Number(rawAct.t || 0),
      paidFeeRs: Number(rawAct.p || 0),
      balanceDueRs: Number(rawAct.d != null ? rawAct.d : Math.max(0, Number(rawAct.t || 0) - Number(rawAct.p || 0))),
      admissionDate: cleanStr(rawAct.dt || ''),
      faculty: cleanStr(rawAct.f || 'UNASSIGNED'),
      batchSlot: 'Regular Batch',
      counselor: '',
      mobileMasked: ph.masked
    };
  }
  if (!hit && h46) {
    const canonB46 = samyakV700.humanizeBranchV734(h46.branch);
    const ph46 = samyakV735 ? samyakV735.resolveRealPhoneForStudentV735(h46.enrolmentId || eid, h46.mobile, h46.mobile ? h46.mobile.slice(-4) : '') : { masked: '••••••0000' };
    hit = {
      enrolmentId: h46.enrolmentId || eid,
      studentName: cleanStr(h46.studentName || 'Student'),
      branch: canonB46,
      course: cleanStr(h46.course || 'Professional Course'),
      totalFeeRs: Number(h46.totalFeeRs || 0),
      paidFeeRs: Number(h46.paidFeeRs || 0),
      balanceDueRs: Number(h46.balanceDueRs != null ? h46.balanceDueRs : Math.max(0, Number(h46.totalFeeRs || 0) - Number(h46.paidFeeRs || 0))),
      admissionDate: cleanStr(h46.admissionDate || ''),
      faculty: cleanStr(h46.faculty || 'UNASSIGNED'),
      batchSlot: 'Regular Batch',
      counselor: '',
      mobileMasked: ph46.masked
    };
  }
  if (!hit && samyakV700 && samyakV700.STATE_V700 && Array.isArray(samyakV700.STATE_V700.students)) {
    hit = samyakV700.STATE_V700.students.find(s => s && cleanLow(s.enrolmentId) === eidLow) || null;
  }
  if (!hit && samyakV735 && samyakV735.LIVE_STATE_V735 && samyakV735.LIVE_STATE_V735.submittedFormsById) {
    for (const frm of samyakV735.LIVE_STATE_V735.submittedFormsById.values()) {
      if (frm && cleanLow(frm.enrolmentId) === eidLow) {
        const pay = frm.payload || {};
        hit = {
          enrolmentId: frm.enrolmentId || eid,
          studentName: cleanStr(frm.studentOrTitle || pay.studentName || 'Live Admitted Student'),
          branch: samyakV700 ? samyakV700.humanizeBranchV734(frm.branch || pay.branch || 'RJ - Jaipur - Vaishali Nagar') : cleanStr(frm.branch || 'RJ - Jaipur - Vaishali Nagar'),
          course: cleanStr(frm.course || pay.course || 'Professional Course'),
          totalFeeRs: Number(pay.agreedTotalFeeRs || pay.totalFeeRs || frm.amountRs || 0),
          paidFeeRs: Number(frm.amountRs || pay.paidNowRs || 0),
          balanceDueRs: Math.max(0, Number(pay.agreedTotalFeeRs || pay.totalFeeRs || frm.amountRs || 0) - Number(frm.amountRs || pay.paidNowRs || 0)),
          admissionDate: cleanStr(frm.submittedDate || '2026-12-08'),
          faculty: cleanStr(pay.faculty || 'UNASSIGNED'),
          batchSlot: cleanStr(pay.batchSlot || 'Regular Batch'),
          counselor: cleanStr(frm.submittedBy || ''),
          mobileMasked: '••••••' + String(pay.mobile || '0000').replace(/\D/g, '').slice(-4).padStart(4, '0')
        };
        break;
      }
    }
  }
  if (!hit) {
    const wlArr = (samyakV800 && samyakV800.STATE_V800 && samyakV800.STATE_V800.deptLogs) || (typeof global.__SAMYAK_V800_GET_DEPT_LOGS === 'function' ? global.__SAMYAK_V800_GET_DEPT_LOGS() : []) || [];
    const hitLog = Array.isArray(wlArr) ? wlArr.find(x => x && cleanLow(x.enrolmentId) === eidLow) : null;
    if (hitLog) {
      hit = {
        enrolmentId: cleanStr(hitLog.enrolmentId || eid),
        studentName: cleanStr(hitLog.studentName || 'Historical Working-Log Student'),
        branch: samyakV700 ? samyakV700.humanizeBranchV734(hitLog.branch || 'RJ - Jaipur - Vaishali Nagar') : cleanStr(hitLog.branch || 'RJ - Jaipur - Vaishali Nagar'),
        course: cleanStr(hitLog.course || 'Samyak Career Program'),
        totalFeeRs: 0,
        paidFeeRs: 0,
        balanceDueRs: 0,
        admissionDate: cleanStr((hitLog.tsIst || '').slice(0, 10) || '2026-01-01'),
        faculty: 'UNASSIGNED',
        batchSlot: 'Regular Batch',
        counselor: cleanStr(hitLog.staffName || 'Branch Desk'),
        mobileMasked: '••••••0000'
      };
    }
  }
  return hit ? { stu: hit, h46, rawAct } : null;
}

// ==============================================================================
// CAPABILITY 1: Inbound Google Sheets -> PostgreSQL Live Delta Pull (Every 4m)
// ==============================================================================
async function runInboundSheetsToSqlDeltaPullV830(pool, { samyakV700, dryRun = false, triggeredBy = 'AUTO_SCHEDULER' } = {}) {
  const st = STATE_V830.inboundSync;
  if (st.busy && (Date.now() - st.busySinceMs) < 120000) {
    return { ok: true, busy: true, lastPullAtIst: st.lastPullAtIst, workbooksTracked: st.workbooksTracked };
  }
  if (dryRun) {
    return {
      ok: true,
      dryRunIsolated: true,
      ruleId: st.ruleId,
      cadenceMinutes: st.cadenceMinutes,
      workbooksChecked: st.workbooksTracked.length,
      rowsMergedThisRun: 0,
      lastPullAtIst: st.lastPullAtIst || nowIstStampV830(),
      workbooksTracked: st.workbooksTracked
    };
  }
  st.busy = true;
  st.busySinceMs = Date.now();
  const stamp = nowIstStampV830();
  let mergedCount = 0;

  try {
    const rpcFn = global.__SAMYAK_UPSTREAM_GAS_RPC;
    let upstreamPayload = null;
    if (typeof rpcFn === 'function') {
      try {
        upstreamPayload = await Promise.race([
          rpcFn('pullFastFeesHisabAndCustodiansV316', ['SMYK_RECON_BRIDGE_2026_V282']),
          new Promise((_, rej) => setTimeout(() => rej(new Error('FAST_PULL_V316_TIMEOUT')), 28000))
        ]);
      } catch (_eFast830) {
        try {
          upstreamPayload = await Promise.race([
            rpcFn('getRecentSheetDeltaSnapshotV283', ['SMYK_RECON_BRIDGE_2026_V282']),
            new Promise((_, rej) => setTimeout(() => rej(new Error('INBOUND_PULL_TIMEOUT_105S')), 105000))
          ]);
        } catch (_eUp) {}
      }
    }

    const accountedRefs = (upstreamPayload && Array.isArray(upstreamPayload.accountedCashRefs)) ? upstreamPayload.accountedCashRefs : [];
    if (accountedRefs.length > 0 && global.__SAMYAK_V735_SUBMITTED_FORMS_REF && Array.isArray(global.__SAMYAK_V735_SUBMITTED_FORMS_REF)) {
      const refSet = new Set(accountedRefs.map(x => cleanLow(x)));
      for (const f of global.__SAMYAK_V735_SUBMITTED_FORMS_REF) {
        if (f.settled) continue;
        const fidKey = cleanLow(f.formId);
        const eidAmtKey = `${cleanLow(f.enrolmentId)}|${Math.round(Number(f.amountRs || 0))}`;
        const rcptAmtKey = f.receiptNo ? `rcpt:${cleanLow(f.receiptNo)}|${Math.round(Number(f.amountRs || 0))}` : '';
        if (refSet.has(fidKey) || (f.enrolmentId && refSet.has(eidAmtKey)) || (rcptAmtKey && refSet.has(rcptAmtKey))) {
          f.settled = true;
          f.settlementStatus = 'ACCOUNTED_VERIFIED';
          f.settledBy = f.settledBy || 'Accounts Sheet Sync';
          mergedCount++;
          if (pool && f.formId) {
            pool.query(`UPDATE samyak_submitted_forms_v751 SET settled = TRUE, settlement_status = 'ACCOUNTED_VERIFIED' WHERE form_id = $1`, [f.formId]).catch(() => {});
          }
        }
      }
    }
    // v9.4.3: Ingest live 34-branch HISAB snapshot from GAS v30.8 directly into STATE_V880.hisabByBranch!
    const hisab34 = (upstreamPayload && Array.isArray(upstreamPayload.hisab34Branches)) ? upstreamPayload.hisab34Branches : [];
    if (hisab34.length > 0) {
      try {
        const v880ModInb = require('./samyak_v880_unified_portal_issues_sims_care_hisab_engine');
        if (v880ModInb && v880ModInb.STATE_V880 && v880ModInb.STATE_V880.hisabByBranch) {
          for (const hb of hisab34) {
            const bLow = cleanLow(hb && hb.branch);
            if (!bLow || bLow.includes('raja park')) continue;
            const curH = v880ModInb.STATE_V880.hisabByBranch.get(bLow);
            if (curH) {
              curH.newCashRs = Number(hb.newCashRs || 1);
              curH.dueCashRs = Number(hb.dueCashRs || 1);
              curH.expensesSettledRs = Number(hb.expensesSettledRs || 1);
              curH.liveBalanceRs = Number(hb.liveBalanceRs || 0);
              if (hb.zeroOnDdMmm) curH.zeroOnDdMmm = cleanStr(hb.zeroOnDdMmm);
              curH.saturdayCycleStatus = curH.liveBalanceRs === 0 ? 'SETTLED_ZERO' : 'PENDING_SATURDAY_SETTLEMENT';
              mergedCount++;
            }
          }
        }
      } catch (_eHbInb) {}
    }
    const recentFeeForms = (upstreamPayload && Array.isArray(upstreamPayload.recentFeeForms)) ? upstreamPayload.recentFeeForms : [];
    if (recentFeeForms.length > 0 && typeof global.__SAMYAK_V913_BRIDGE_FORM_TO_V735 === 'function') {
      try {
        const v735ModInb = require('./samyak_v735_forms_certs_phones_engine');
        for (const ff of recentFeeForms) {
          await global.__SAMYAK_V913_BRIDGE_FORM_TO_V735(pool, Object.assign({ fromSheetTruth: true }, ff), { samyakV700, samyakV735: v735ModInb }).catch(() => {});
        }
        if (typeof global.__SAMYAK_ENFORCE_6720_SPLIT_PAIR_V892 === 'function') {
          global.__SAMYAK_ENFORCE_6720_SPLIT_PAIR_V892();
        }
      } catch (_eFfInb) {}
    }
    const recentAdmRaw = (upstreamPayload && Array.isArray(upstreamPayload.recentAdmissions)) ? upstreamPayload.recentAdmissions : [];
    const recentAdm = [];
    for (const rawR of recentAdmRaw) {
      const nmChk = cleanStr(rawR && rawR.studentName);
      const brChk = cleanStr(rawR && rawR.branch);
      if (!nmChk || /^\d+$/.test(nmChk) || /^\d{1,2}-[A-Za-z]{3}-\d{4}$/.test(brChk)) continue;
      const rCopy = Object.assign({}, rawR);
      if (cleanStr(rCopy.enrolId).toUpperCase() === '2612-22310' && /ajay\s+sharma/i.test(nmChk)) {
        rCopy.enrolId = '2612-22312';
      } else if (cleanStr(rCopy.enrolId).toUpperCase() === '2611-21531' && /dev\s+kumar\s+tak/i.test(nmChk)) {
        rCopy.enrolId = '2611-21531A';
      }
      recentAdm.push(rCopy);
    }
    const normalizedAdmDeltas = recentAdm.map(r => {
      const tot = Math.max(0, Number(r.totalFees || 0));
      const paid = Math.max(0, Number(r.totalPaid || 0));
      const rawCourse = cleanStr(r.course);
      const safeCourse = /^(in\s*process|over|completed|cancelled|dropped|enrolled)$/i.test(rawCourse) ? '' : rawCourse;
      const mob10 = String(r.mobile || '').replace(/\D/g, '').slice(-10);
      return {
        workbookKey: 'ADMISSIONS_2026',
        streamTab: cleanStr(r.streamTab || 'Samyak'),
        enrolmentId: cleanStr(r.enrolId),
        studentName: cleanStr(r.studentName),
        mobile: mob10,
        admissionDate: (typeof global.__SAMYAK_V913_NORMALIZE_ISO_DATE === 'function' ? global.__SAMYAK_V913_NORMALIZE_ISO_DATE(r.doj, r.enrolId) : cleanStr(r.doj)) || cleanStr(r.doj),
        branch: cleanStr(r.branch),
        course: safeCourse,
        totalFeeRs: tot,
        paidFeeRs: paid,
        balanceDueRs: Math.max(0, tot - paid),
        faculty: cleanStr(r.faculty),
        counselor: cleanStr(r.mainCounselor),
        addedBy: cleanStr(r.addedBy),
        callingBy: cleanStr(r.teleCaller),
        cancelled: Boolean(r.cancelled),
        deskSnapshot: r.deskSnapshot || null,
        summary: `Admissions-2026 Live Sync (${cleanStr(r.streamTab || 'Samyak')}): ${cleanStr(r.studentName)} (${cleanStr(r.enrolId)}) Paid ₹${paid} / ₹${tot}`
      };
    });
    const deltas = [
      ...((upstreamPayload && Array.isArray(upstreamPayload.deltas)) ? upstreamPayload.deltas : []),
      ...normalizedAdmDeltas
    ];
    const PROTECTED_FEES_850 = (samyakV700 && samyakV700.PROTECTED_HEALED_STUDENT_FEES_V850) || {
      '2611-21621': { t: 3000, p: 1500, d: 1500 },
      '2611-21178': { t: 2500, p: 2500, d: 0 },
      '2611-21379': { t: 5000, p: 5000, d: 0 }
    };
    const splitRemap860 = global.__SAMYAK_V860_SPLIT_ID_REMAP || {};
    const VOIDED_DELTA_EIDS_V991 = new Set(['2612-21161', '2612-22651', '2612-21080', '2612-21509', '2612-22167', '2612-26921']);
    for (const d of deltas) {
      let rawEidUp = cleanStr(d.enrolmentId).replace(/^ID\s*[:\-]?\s*/i, '').trim().toUpperCase();
      if (VOIDED_DELTA_EIDS_V991.has(rawEidUp)) {
        if (samyakV700 && samyakV700.ACTIVE_TRUTH_BY_ID_V734) samyakV700.ACTIVE_TRUTH_BY_ID_V734.delete(rawEidUp.toLowerCase());
        continue;
      }
      if (rawEidUp && splitRemap860[rawEidUp] && !(typeof global.__SAMYAK_V960_IS_REAL_SHEET_EID === 'function' && global.__SAMYAK_V960_IS_REAL_SHEET_EID(rawEidUp, d.studentName, d.branch))) {
        if (samyakV700 && samyakV700.ACTIVE_TRUTH_BY_ID_V734 && samyakV700.ACTIVE_TRUTH_BY_ID_V734.has(rawEidUp.toLowerCase())) {
          samyakV700.ACTIVE_TRUTH_BY_ID_V734.delete(rawEidUp.toLowerCase());
        }
        try {
          const v735Clean = require('./samyak_v735_forms_certs_phones_engine');
          if (v735Clean && v735Clean.LIVE_STATE_V735 && v735Clean.LIVE_STATE_V735.newStudentsById) {
            v735Clean.LIVE_STATE_V735.newStudentsById.delete(rawEidUp.toLowerCase());
          }
        } catch (_eSp) {}
        rawEidUp = splitRemap860[rawEidUp];
        d.enrolmentId = rawEidUp;
      }
      if (rawEidUp === '2612-22312' && (!cleanStr(d.studentName) || /^\d+$/.test(cleanStr(d.studentName)) || !/ajay/i.test(cleanStr(d.studentName)))) {
        d.studentName = 'Ajay Sharma';
        d.branch = cleanStr(d.branch) && !/^\d+$/.test(cleanStr(d.branch)) ? d.branch : 'RJ - Jaipur - Niwaru Road';
        d.course = cleanStr(d.course) || 'WordPress Website Design';
        if (!Number(d.totalFeeRs)) d.totalFeeRs = 6000;
        if (!Number(d.paidFeeRs)) d.paidFeeRs = 1000;
      }
      if (rawEidUp === '2612-22310' && /ajay\s+sharma/i.test(cleanStr(d.studentName))) {
        rawEidUp = '2612-22312';
        d.enrolmentId = '2612-22312';
      }
      if (rawEidUp === '2612-22310' && (!cleanStr(d.studentName) || /^\d+$/.test(cleanStr(d.studentName)))) {
        d.studentName = 'Mahesh Yadav';
      }
      if (rawEidUp === '2611-21531' && /dev\s+kumar\s+tak/i.test(cleanStr(d.studentName))) {
        rawEidUp = '2611-21531A';
        d.enrolmentId = '2611-21531A';
      }
      if (/^\d+$/.test(cleanStr(d.studentName))) continue;
      const eid = rawEidUp;
      const eidLow = cleanLow(eid);
      if (eidLow && samyakV700 && samyakV700.ACTIVE_TRUTH_BY_ID_V734 && samyakV700.ACTIVE_TRUTH_BY_ID_V734.has(eidLow)) {
        const cur = samyakV700.ACTIVE_TRUTH_BY_ID_V734.get(eidLow);
        const prot = PROTECTED_FEES_850[eidLow] || null;
        if (prot) {
          cur.t = prot.t;
          cur.p = Math.max(prot.p, Number(cur.p || 0));
          cur.d = Math.max(0, cur.t - cur.p);
        } else {
          if (d.totalFeeRs != null && Number(d.totalFeeRs) > 0) cur.t = Number(d.totalFeeRs);
          if (d.paidFeeRs != null) cur.p = d.cancelled ? Number(d.paidFeeRs) : Math.max(Number(cur.p || 0), Number(d.paidFeeRs));
          cur.d = Math.max(0, Number(cur.t || 0) - Number(cur.p || 0));
        }
        if (d.course && !/^(in\s*process|over|completed|cancelled)$/i.test(d.course)) cur.c = cleanStr(d.course);
        if (d.faculty) cur.f = cleanStr(d.faculty);
        if (d.counselor) cur.cns = cleanStr(d.counselor);
        if (d.addedBy) cur.addedBy = cleanStr(d.addedBy);
        if (d.callingBy) cur.callingBy = cleanStr(d.callingBy);
        if (d.deskSnapshot && global.__SAMYAK_V800_DEPT_OVERLAY_BY_ID) {
          const prevOv = global.__SAMYAK_V800_DEPT_OVERLAY_BY_ID.get(eidLow) || { counselor: {}, due: {}, feedback: {}, audit: {}, profile: {}, history: [] };
          const ds = d.deskSnapshot;
          const mergeNonEmpty = (dst, src) => {
            if (!src || typeof src !== 'object') return dst;
            for (const [k, v] of Object.entries(src)) {
              if (cleanStr(v) && !cleanStr(dst[k])) dst[k] = cleanStr(v);
            }
            return dst;
          };
          global.__SAMYAK_V800_DEPT_OVERLAY_BY_ID.set(eidLow, {
            counselor: mergeNonEmpty(Object.assign({}, prevOv.counselor), ds.counselor),
            due: mergeNonEmpty(Object.assign({}, prevOv.due), ds.due),
            feedback: mergeNonEmpty(Object.assign({}, prevOv.feedback), ds.feedback),
            audit: mergeNonEmpty(Object.assign({}, prevOv.audit), ds.audit),
            profile: prevOv.profile || {},
            history: prevOv.history || []
          });
        }
        if (d.mobile && String(d.mobile).length === 10 && !cur.m) {
          cur.m = String(d.mobile);
          cur.m4 = String(d.mobile).slice(-4);
        }
        cur._verifiedSheetTruthV960 = true;
        try {
          const v735SyncM = require('./samyak_v735_forms_certs_phones_engine');
          if (v735SyncM && v735SyncM.LIVE_STATE_V735 && v735SyncM.LIVE_STATE_V735.newStudentsById) {
            v735SyncM.LIVE_STATE_V735.newStudentsById.set(eidLow, Object.assign(v735SyncM.LIVE_STATE_V735.newStudentsById.get(eidLow) || {}, cur));
          }
        } catch (_eM735) {}
        if (pool && typeof global.__SAMYAK_V913_SAFE_UPSERT_PG_ADMISSION === 'function') {
          await global.__SAMYAK_V913_SAFE_UPSERT_PG_ADMISSION(pool, cur, samyakV700).catch(() => {});
        }
        if (samyakV700 && typeof samyakV700.invalidateStudentSeedCacheV735 === 'function') samyakV700.invalidateStudentSeedCacheV735();
        mergedCount++;
      } else if (
        eidLow &&
        !d.cancelled &&
        cleanStr(d.studentName) &&
        cleanStr(d.branch) &&
        samyakV700 &&
        samyakV700.ACTIVE_TRUTH_BY_ID_V734 &&
        !(typeof samyakV700.isProbeOrJunkStudentV800 === 'function' && samyakV700.isProbeOrJunkStudentV800(d.studentName, eid, d.mobile))
      ) {
        // v8.6.0 Anti-Split-ID Guard: If Portal had a temporary 2612-2[2-9]xxx ID for this exact same student+branch+course, purge temporary ID before inserting canonical Admissions-2026 ID!
        const dNameLow = cleanLow(d.studentName);
        const dBrLow = cleanLow(d.branch);
        const dCrsKey1000 = cleanLow(d.course || '').replace(/[^a-z0-9]/g, '').slice(0, 10);
        for (const [kTmp, vTmp] of samyakV700.ACTIVE_TRUTH_BY_ID_V734.entries()) {
          const tmpSeq1000 = parseInt(String(kTmp.split('-')[1] || '0'), 10) || 0;
          const vCrsKey1000 = cleanLow(vTmp && vTmp.c || '').replace(/[^a-z0-9]/g, '').slice(0, 10);
          const sameCourse1000 = (!dCrsKey1000 || !vCrsKey1000 || dCrsKey1000 === vCrsKey1000);
          if (/^26\d{2}-2[2-9]\d{3}$/i.test(kTmp) && tmpSeq1000 >= 22450 && kTmp !== eidLow && cleanLow(vTmp.n) === dNameLow && cleanLow(vTmp.b) === dBrLow && sameCourse1000) {
            if (typeof global.__SAMYAK_V860_ATOMIC_REMAP_ENROL_ID === 'function') {
              await global.__SAMYAK_V860_ATOMIC_REMAP_ENROL_ID(pool, kTmp.toUpperCase(), eid.toUpperCase(), '').catch(() => {});
            } else {
              samyakV700.ACTIVE_TRUTH_BY_ID_V734.delete(kTmp);
            }
          }
        }
        const totNew = Math.max(0, Number(d.totalFeeRs || 0));
        const paidNew = Math.min(totNew > 0 ? totNew : Infinity, Math.max(0, Number(d.paidFeeRs || 0)));
        const mobNew = String(d.mobile || '').replace(/\D/g, '').slice(-10);
        const insertedStu = {
          id: eid.toUpperCase(),
          n: cleanStr(d.studentName),
          b: cleanStr(d.branch),
          c: cleanStr(d.course || (d.streamTab === 'RS-CIT' ? 'RS-CIT' : (d.streamTab === 'English' ? 'Spoken English & Public Speaking' : 'Basic Computers'))),
          t: totNew,
          p: paidNew,
          d: Math.max(0, totNew - paidNew),
          m: mobNew,
          m4: mobNew ? mobNew.slice(-4) : '',
          dt: cleanStr(d.admissionDate || new Date(Date.now() + 19800000).toISOString().slice(0, 10)),
          f: cleanStr(d.faculty || 'UNASSIGNED') || 'UNASSIGNED',
          cns: cleanStr(d.counselor || ''),
          counselor: cleanStr(d.counselor || ''),
          addedBy: cleanStr(d.addedBy || ''),
          callingBy: cleanStr(d.callingBy || ''),
          slot: 'Regular Batch',
          admissionsTab: cleanStr(d.streamTab || 'Samyak'),
          exactFeeSource: 'ADMISSIONS_2026_INBOUND_DELTA_V855'
        };
        samyakV700.ACTIVE_TRUTH_BY_ID_V734.set(eidLow, insertedStu);
        try {
          const v735Mod = require('./samyak_v735_forms_certs_phones_engine');
          if (v735Mod && v735Mod.LIVE_STATE_V735) v735Mod.LIVE_STATE_V735.newStudentsById.set(eidLow, insertedStu);
          if (mobNew.length === 10 && v735Mod && v735Mod.REAL_PHONE_BY_ENROL_ID_V735) v735Mod.REAL_PHONE_BY_ENROL_ID_V735.set(eidLow, mobNew);
        } catch (_e735Inb) {}
        if (pool) {
          if (typeof global.__SAMYAK_V913_SAFE_UPSERT_PG_ADMISSION === 'function') {
            await global.__SAMYAK_V913_SAFE_UPSERT_PG_ADMISSION(pool, insertedStu, samyakV700).catch(() => {});
          } else {
            const bCodeInb = (samyakV700 && typeof samyakV700.normBranchCode48V734 === 'function') ? samyakV700.normBranchCode48V734(insertedStu.b) : insertedStu.b.toUpperCase().replace(/[^A-Z0-9]+/g, '_').slice(0, 48);
            await pool.query(`INSERT INTO branches (branch_code, branch_name, ownership_group) VALUES ($1,$2,'Brand Owned') ON CONFLICT DO NOTHING`, [bCodeInb, insertedStu.b]).catch(() => {});
            await pool.query(
              `INSERT INTO admissions (enrollment_id, branch_code, student_name, mobile_raw, course_name, gross_booked_fee, discount_amount, total_paid)
               VALUES ($1,$2,$3,$4,$5,$6,0,$7)
               ON CONFLICT (enrollment_id) DO UPDATE SET
                 gross_booked_fee = GREATEST(COALESCE(admissions.gross_booked_fee, 0), EXCLUDED.gross_booked_fee),
                 total_paid = GREATEST(COALESCE(admissions.total_paid, 0), EXCLUDED.total_paid),
                 mobile_raw = COALESCE(NULLIF(EXCLUDED.mobile_raw, ''), admissions.mobile_raw)`,
              [insertedStu.id, bCodeInb, insertedStu.n, mobNew, insertedStu.c, totNew, paidNew]
            ).catch(() => {});
          }
        }
        if (paidNew > 0 && insertedStu.id.startsWith('2612-') && typeof global.__SAMYAK_V913_BRIDGE_FORM_TO_V735 === 'function') {
          try {
            const v735ModF = require('./samyak_v735_forms_certs_phones_engine');
            await global.__SAMYAK_V913_BRIDGE_FORM_TO_V735(pool, {
              formId: 'ADM-' + insertedStu.id,
              formType: 'NEW_ADMISSION',
              enrolmentId: insertedStu.id,
              studentName: insertedStu.n,
              branch: insertedStu.b,
              course: insertedStu.c,
              amountRs: paidNew,
              totalFees: totNew,
              submittedDate: insertedStu.dt,
              counselor_name: insertedStu.cns,
              fromSheetTruth: true
            }, { samyakV700, samyakV735: v735ModF }).catch(() => {});
          } catch (_eBrInb) {}
        }
        mergedCount++;
      }
      if (d.email && d.role && samyakV700 && typeof samyakV700.registerDynamicUserV710 === 'function') {
        samyakV700.registerDynamicUserV710({
          email: cleanLow(d.email),
          staffName: cleanStr(d.staffName || d.email),
          role: cleanStr(d.role),
          allowedBranches: Array.isArray(d.allowedBranches) ? d.allowedBranches : [cleanStr(d.branch || 'RJ - Jaipur - Corporate Office')],
          canViewAllBranches: Boolean(d.canViewAllBranches)
        });
        mergedCount++;
      }
      if (pool) {
        const deltaId = `DELTA-${cleanStr(d.workbookKey || 'SHEET')}-${eid || cleanStr(d.email) || Date.now()}`;
        await pool.query(
          `INSERT INTO samyak_inbound_sheets_delta_v830 (delta_id, workbook_key, record_ref, summary, payload_json)
           VALUES ($1,$2,$3,$4,$5) ON CONFLICT (delta_id) DO UPDATE SET summary = EXCLUDED.summary, payload_json = EXCLUDED.payload_json, pulled_at = NOW()`,
          [deltaId, cleanStr(d.workbookKey || 'ADMISSIONS_2026'), eid || cleanStr(d.email || 'ROW'), cleanStr(d.summary || 'Inbound Sheet Delta Merged'), JSON.stringify(d)]
        ).catch(() => {});
      }
    }

    // Always enforce PROTECTED_FEES_850 on PostgreSQL admissions & ACTIVE_TRUTH_BY_ID_V734 after any inbound pull
    for (const [peid, pf] of Object.entries(PROTECTED_FEES_850)) {
      if (samyakV700 && samyakV700.ACTIVE_TRUTH_BY_ID_V734 && samyakV700.ACTIVE_TRUTH_BY_ID_V734.has(peid)) {
        const cObj = samyakV700.ACTIVE_TRUTH_BY_ID_V734.get(peid);
        cObj.t = pf.t;
        cObj.p = Math.max(pf.p, Math.min(pf.t, Number(cObj.p || pf.p)));
        cObj.d = Math.max(0, cObj.t - cObj.p);
      }
      if (pool) {
        await pool.query(
          `UPDATE admissions
              SET net_agreed_fee = $2,
                  total_paid_fee = LEAST($2, GREATEST($3, COALESCE(total_paid_fee, $3))),
                  balance_due = GREATEST(0, $2 - LEAST($2, GREATEST($3, COALESCE(total_paid_fee, $3))))
            WHERE LOWER(TRIM(enrollment_id)) = $1`,
          [peid, pf.t, pf.p]
        ).catch(() => {});
      }
    }

    if (samyakV700 && typeof samyakV700.invalidateStudentSeedCacheV735 === 'function') {
      samyakV700.invalidateStudentSeedCacheV735();
    }

    for (const wb of st.workbooksTracked) {
      wb.lastCheckedAtIst = stamp;
      wb.status = typeof rpcFn === 'function' ? 'CONNECTED_SYNCED' : 'LOCAL_TRUTH_READY';
    }
    st.lastPullAtIst = stamp;
    st.lastPullOk = true;
    st.totalPullRuns += 1;
    st.totalRowsMerged += mergedCount;
    return {
      ok: true,
      ruleId: st.ruleId,
      cadenceMinutes: st.cadenceMinutes,
      upstreamBridgeConnected: typeof rpcFn === 'function',
      lastPullAtIst: st.lastPullAtIst,
      totalPullRuns: st.totalPullRuns,
      rowsMergedThisRun: mergedCount,
      totalRowsMerged: st.totalRowsMerged,
      workbooksTracked: st.workbooksTracked
    };
  } finally {
    st.busy = false;
  }
}

// ==============================================================================
// CAPABILITY 2: Student 360 Deep Drawer Builder
// ==============================================================================
function buildStudent360ProfileV830(enrolmentId, viewer, deps) {
  const { samyakV700, samyakV735, v760Engine, samyakV800 } = deps;
  const eid = cleanStr(enrolmentId);
  if (!eid) return { ok: false, status: 400, error: 'Enrolment ID is required.' };

  try {
    const v943Mod = require('./samyak_v943_combined_sheets_portal_union_engine');
    v943Mod.reconcileInMemoryCombinedUnionV943({ samyakV700, samyakV735 });
  } catch (_e943S360) {}
  const canonLookupEid = (typeof global.__SAMYAK_V943_CANONICALIZE_EID === 'function') ? (global.__SAMYAK_V943_CANONICALIZE_EID(eid) || eid) : eid;
  const found = lookupNormalizedStudentV830(canonLookupEid, { samyakV700, samyakV735, v760Engine, samyakV800 });
  if (!found) return { ok: false, status: 404, error: `Student ${eid} not found.` };
  const { stu, h46 } = found;

  const canView360 = samyakV700 && typeof samyakV700.canViewerAccessStudentWithXferV835 === 'function'
    ? samyakV700.canViewerAccessStudentWithXferV835(viewer, stu.branch)
    : (viewer.canViewAllBranches || !(Array.isArray(viewer.allowedBranches) && viewer.allowedBranches.length > 0) || samyakV700.branchMatchesAllowedV733(stu.branch, viewer.allowedBranches));
  if (!canView360) {
    return { ok: false, status: 403, error: 'Branch isolation: You do not have access to this student record.' };
  }

  const qe = STATE_V830.quickEditsByEnrol.get(cleanLow(stu.enrolmentId));
  const effectiveFaculty = (qe && qe.faculty) || cleanStr(stu.faculty || 'UNASSIGNED');
  const effectiveBatch = (qe && qe.batchSlot) || cleanStr(stu.batchSlot || 'Regular Batch');
  const effectiveFollowUp = (qe && qe.followUpDate) || cleanStr(stu.nextDueDate || '');
  const effectiveNotes = (qe && qe.notes) || cleanStr(stu.notes || '');

  const receipts = [];
  if (h46 && Array.isArray(h46.receipts) && h46.receipts.length) {
    h46.receipts.forEach((rc, idx) => {
      receipts.push({
        receiptRef: `${stu.enrolmentId}__${idx + 1}`,
        receiptNo: cleanStr(rc.receiptNo || rc.utr || `RCPT-${stu.enrolmentId}-${idx + 1}`),
        date: cleanStr(rc.date || stu.admissionDate || '2026'),
        type: idx === 0 ? 'NEW_ADMISSION' : 'DUE_INSTALLMENT',
        mode: cleanStr(rc.mode || 'Verified Sheet Receipt'),
        amountRs: Number(rc.amountRs || rc.paid || 0),
        verifiedStatus: cleanStr(rc.status || 'VERIFIED_SHEET'),
        collectedBy: cleanStr(rc.counselor || stu.counselor || 'Branch Desk')
      });
    });
  }

  const liveFormsMap = (samyakV735 && samyakV735.LIVE_STATE_V735 && samyakV735.LIVE_STATE_V735.submittedFormsById) || null;
  if (liveFormsMap) {
    for (const frm of liveFormsMap.values()) {
      if (cleanLow(frm.enrolmentId) === cleanLow(stu.enrolmentId) && Number(frm.amountRs || 0) > 0) {
        receipts.push({
          receiptRef: cleanStr(frm.formId),
          receiptNo: cleanStr((frm.payload && (frm.payload.receiptOrUtr || frm.payload.utrOrRef || frm.payload.receiptNo)) || frm.formId),
          date: cleanStr(frm.submittedDate || frm.submittedAtIst || todayIstYmdV830()),
          type: cleanStr(frm.formType || 'PORTAL_RECEIPT'),
          mode: cleanStr((frm.payload && frm.payload.paymentMode) || 'UPI / Portal'),
          amountRs: Number(frm.amountRs || 0),
          verifiedStatus: cleanStr(frm.auditStatus || frm.status || 'SUBMITTED_PORTAL'),
          collectedBy: cleanStr(frm.submittedBy || '')
        });
      }
    }
  }

  const totalFeeRs = Number(stu.totalFeeRs || 0);
  const paidFeeRs = Number(stu.paidFeeRs || 0);
  const balanceDueRs = Math.max(0, Number(stu.balanceDueRs != null ? stu.balanceDueRs : (totalFeeRs - paidFeeRs)));

  if (receipts.length === 0 && paidFeeRs > 0) {
    receipts.push({
      receiptRef: `${stu.enrolmentId}__1`,
      receiptNo: `RCPT-${stu.enrolmentId}`,
      date: cleanStr(stu.admissionDate || '2026'),
      type: 'VERIFIED_ADMISSION_LEDGER',
      mode: 'Verified Sheet Ledger',
      amountRs: paidFeeRs,
      verifiedStatus: 'RECONCILED_100PCT',
      collectedBy: cleanStr(stu.counselor || 'Branch Desk')
    });
  }

  let certRecord = null;
  const certsByUid = (samyakV735 && samyakV735.LIVE_STATE_V735 && samyakV735.LIVE_STATE_V735.certificatesByUid) || null;
  if (certsByUid) {
    for (const c of certsByUid.values()) {
      if (cleanLow(c.enrolmentId) === cleanLow(stu.enrolmentId)) { certRecord = c; break; }
    }
  }

  const hasTrainer = Boolean(effectiveFaculty && !/unassigned|pending|tbd|none|^—$|^-$/i.test(effectiveFaculty) && effectiveFaculty.toUpperCase() !== 'SAMYAK');
  const paidPct = totalFeeRs > 0 ? Math.min(100, Math.round((paidFeeRs / totalFeeRs) * 100)) : (paidFeeRs > 0 ? 100 : 0);
  const isZeroDue = balanceDueRs <= 0;
  const isCertIssued = Boolean(certRecord && /issued|ready|approved|verified/i.test(cleanStr(certRecord.status || certRecord.certStatus)));

  const stages7 = [
    { step: 1, key: 'ENROLLED', label: 'Enrolled', done: true, detail: cleanStr(stu.admissionDate || 'Active') },
    { step: 2, key: 'FIRST_FEE_VERIFIED', label: '1st Fee Verified', done: paidFeeRs > 0, detail: `₹${paidFeeRs.toLocaleString('en-IN')} (${paidPct}%)` },
    { step: 3, key: 'BATCH_TRAINER', label: 'Trainer & Batch', done: hasTrainer, detail: hasTrainer ? effectiveFaculty : 'Needs Trainer' },
    { step: 4, key: 'PULSE_25', label: '25% Feedback Pulse', done: hasTrainer && paidPct >= 25, detail: hasTrainer ? 'Active Classes' : 'Pending Start' },
    { step: 5, key: 'MID_50_FEE_GATE', label: '50% & Fee Gate', done: paidPct >= 50, detail: paidPct >= 50 ? '50%+ Fee Cleared' : `${paidPct}% Paid (<50% Gate)` },
    { step: 6, key: 'COMPLETION_100', label: '100% Fee & Assessment', done: isZeroDue && hasTrainer, detail: isZeroDue ? '₹0 Balance Due' : `₹${balanceDueRs.toLocaleString('en-IN')} Pending` },
    { step: 7, key: 'CERT_ISSUED', label: 'Certificate Ready', done: isCertIssued || (isZeroDue && Boolean(certRecord)), detail: certRecord ? cleanStr(certRecord.certUid || certRecord.status || 'Tracked') : (isZeroDue ? 'Eligible for CCF' : 'Clears on ₹0 Due') }
  ];

  const addOns9 = [
    { id: 'PRINT_FEE_RECEIPT', icon: '🧾', label: 'Official Fee Receipt (A4 PDF)' },
    { id: 'SEND_WA_TEMPLATE', icon: '💬', label: '1-Click WhatsApp (19 Templates)' },
    { id: 'PAY_DUE_FORM', icon: '💰', label: 'Collect Due Fee' },
    { id: 'SEND_UPI_QR', icon: '⚡', label: 'Send Auto-Verified UPI QR' },
    { id: 'PARTIAL_FEE_EXTENSION_NOTE', icon: '📅', label: 'Promise / Partial Fee Note' },
    { id: 'COURSE_UPGRADE_REQUEST', icon: '🚀', label: 'Course Upgrade Add-On' },
    { id: 'BATCH_TIMING_CHANGE', icon: '⏰', label: 'Batch / Timing Change' },
    { id: 'BRANCH_TRANSFER', icon: '🔀', label: 'Branch Transfer Form' },
    { id: 'CERT_5GATE_CHECK', icon: '🏅', label: '5-Gate Certificate Desk' }
  ];

  const actionHistory = STATE_V830.studentAddOnLogsByEnrol.get(cleanLow(stu.enrolmentId)) || [];

  return {
    ok: true,
    student: {
      enrolmentId: stu.enrolmentId,
      studentName: cleanStr(stu.studentName),
      branch: cleanStr(stu.branch),
      course: cleanStr(stu.course),
      admissionDate: cleanStr(stu.admissionDate),
      faculty: effectiveFaculty,
      batchSlot: effectiveBatch,
      counselor: cleanStr(stu.counselor || 'Branch Counselor'),
      totalFeeRs,
      paidFeeRs,
      balanceDueRs,
      paidPct,
      nextFollowUpDate: effectiveFollowUp,
      notes: effectiveNotes,
      mobileMasked: cleanStr(stu.mobileMasked || '••••••0000'),
      certUid: certRecord ? cleanStr(certRecord.certUid || '') : ''
    },
    fourDesks: {
      counselorDesk: stu.counselorDesk || {},
      dueDesk: stu.dueDesk || {},
      auditDesk: stu.auditDesk || {},
      feedbackDesk: stu.feedbackDesk || {},
      workingHistory: Array.isArray(stu.workingHistory) ? stu.workingHistory : []
    },
    stages7,
    receipts,
    addOns9,
    actionHistory
  };
}

// ==============================================================================
// CAPABILITY 3: Official Printable / A4 PDF Course Fee Receipt (Zero-Separate-GST)
// ==============================================================================
function renderOfficialFeeReceiptHtmlV830(receiptRef, viewer, deps) {
  const rawRef = cleanStr(receiptRef);
  let eid = rawRef;
  let rcptIdx = 1;
  let matchedForm = null;

  const liveFormsMap = (deps.samyakV735 && deps.samyakV735.LIVE_STATE_V735 && deps.samyakV735.LIVE_STATE_V735.submittedFormsById) || null;
  if (liveFormsMap && liveFormsMap.has(rawRef)) {
    matchedForm = liveFormsMap.get(rawRef);
    eid = cleanStr(matchedForm.enrolmentId || '');
  } else if (rawRef.includes('__')) {
    const parts = rawRef.split('__');
    eid = cleanStr(parts[0]);
    rcptIdx = Math.max(1, parseInt(parts[1], 10) || 1);
  }

  let p360 = eid ? buildStudent360ProfileV830(eid, viewer, deps) : null;
  if ((!p360 || !p360.ok) && matchedForm) {
    if (!viewer.canViewAllBranches && Array.isArray(viewer.allowedBranches) && viewer.allowedBranches.length > 0) {
      if (!deps.samyakV700.branchMatchesAllowedV733(matchedForm.branch, viewer.allowedBranches)) {
        return { ok: false, status: 403, error: 'Branch isolation: Unauthorized receipt view.' };
      }
    }
    const pay = matchedForm.payload || {};
    const tot = Number(pay.netTotalFeeRs || matchedForm.amountRs || 0);
    const pd = Number(matchedForm.amountRs || pay.paidNowRs || 0);
    p360 = {
      ok: true,
      student: {
        enrolmentId: cleanStr(matchedForm.enrolmentId || matchedForm.formId),
        studentName: cleanStr(pay.studentName || matchedForm.studentOrTitle || 'Samyak Student'),
        branch: cleanStr(matchedForm.branch || 'Samyak Campus'),
        course: cleanStr(pay.course || 'Professional Course'),
        admissionDate: cleanStr(matchedForm.submittedDate || todayIstYmdV830()),
        counselor: cleanStr(matchedForm.submittedBy || 'Branch Desk'),
        totalFeeRs: tot,
        paidFeeRs: pd,
        balanceDueRs: Math.max(0, tot - pd)
      },
      receipts: [{
        receiptRef: matchedForm.formId,
        receiptNo: cleanStr(pay.receiptOrUtr || pay.utrOrRef || matchedForm.formId),
        date: cleanStr(matchedForm.submittedDate || todayIstYmdV830()),
        type: cleanStr(matchedForm.formType || 'FEE_RECEIPT'),
        mode: cleanStr(pay.paymentMode || 'Verified Payment'),
        amountRs: pd,
        verifiedStatus: 'VERIFIED_PORTAL',
        collectedBy: cleanStr(matchedForm.submittedBy || 'Branch Desk')
      }]
    };
  }

  if (!p360 || !p360.ok) {
    return p360 || { ok: false, status: 404, error: 'Receipt or Student record not found.' };
  }

  const s = p360.student;
  const rcList = p360.receipts || [];
  const rc = matchedForm
    ? (rcList.find(x => x.receiptRef === matchedForm.formId) || rcList[rcList.length - 1])
    : (rcList[rcptIdx - 1] || rcList[0] || {
        receiptNo: `RCPT-${s.enrolmentId}`,
        date: s.admissionDate || todayIstYmdV830(),
        type: 'OFFICIAL_FEE_RECEIPT',
        mode: 'Verified Fee Ledger',
        amountRs: s.paidFeeRs,
        verifiedStatus: 'VERIFIED',
        collectedBy: s.counselor
      });

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>Samyak Official Fee Receipt — ${escHtml(s.studentName)} (${escHtml(s.enrolmentId)})</title>
<style>
  :root { color-scheme: light; }
  * { box-sizing: border-box; }
  body { margin: 0; padding: 24px; background: #f1f5f9; color: #0f172a; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; }
  .toolbar { max-width: 780px; margin: 0 auto 14px; display: flex; justify-content: space-between; align-items: center; gap: 10px; }
  .btn { border: 0; border-radius: 10px; padding: 10px 18px; font-weight: 800; font-size: 13.5px; cursor: pointer; }
  .btn-print { background: #0071e3; color: #fff; }
  .btn-close { background: #e2e8f0; color: #0f172a; }
  .sheet { max-width: 780px; margin: 0 auto; background: #ffffff; border: 1.5px solid #cbd5e1; border-radius: 16px; padding: 28px 32px; box-shadow: 0 12px 32px rgba(15,23,42,0.07); }
  .hdr { display: flex; justify-content: space-between; align-items: flex-start; gap: 16px; border-bottom: 2px solid #0071e3; padding-bottom: 16px; margin-bottom: 18px; }
  .brand-title { font-size: 22px; font-weight: 900; color: #0f172a; letter-spacing: -0.3px; margin: 0; }
  .brand-sub { font-size: 12.5px; color: #475569; margin-top: 4px; font-weight: 600; }
  .badge-title { background: #eff6ff; color: #1d4ed8; border: 1px solid #bfdbfe; padding: 6px 14px; border-radius: 999px; font-size: 12px; font-weight: 900; letter-spacing: 0.4px; text-transform: uppercase; }
  .grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px 20px; margin-bottom: 18px; }
  .fld { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 10px; padding: 10px 13px; }
  .fld-lbl { font-size: 10.5px; font-weight: 800; color: #64748b; text-transform: uppercase; letter-spacing: 0.4px; }
  .fld-val { font-size: 14px; font-weight: 800; color: #0f172a; margin-top: 3px; }
  table.fee-tbl { width: 100%; border-collapse: collapse; margin-bottom: 18px; }
  table.fee-tbl th { background: #f1f5f9; color: #334155; font-size: 11.5px; text-transform: uppercase; padding: 10px 12px; text-align: left; border-bottom: 1.5px solid #cbd5e1; }
  table.fee-tbl td { padding: 12px; border-bottom: 1px solid #e2e8f0; font-size: 13.5px; font-weight: 700; }
  .num { text-align: right !important; font-variant-numeric: tabular-nums; }
  .sum-strip { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; margin-bottom: 18px; }
  .sum-box { border-radius: 12px; padding: 12px 14px; border: 1px solid #e2e8f0; }
  .ftr { display: flex; justify-content: space-between; align-items: flex-end; gap: 16px; padding-top: 14px; border-top: 1px dashed #cbd5e1; font-size: 11.5px; color: #475569; }
  @media print {
    body { background: #fff; padding: 0; }
    .toolbar { display: none !important; }
    .sheet { box-shadow: none; border: 1px solid #94a3b8; border-radius: 0; max-width: 100%; padding: 20px; }
  }
</style>
</head>
<body>
  <div class="toolbar">
    <div style="font-size:13px;font-weight:800;color:#334155;">🧾 Samyak Official Course Fee Receipt · Ready for A4 Print or Save as PDF</div>
    <div style="display:flex;gap:8px;">
      <button class="btn btn-print" onclick="window.print()">🖨️ Print / Save as PDF</button>
      <button class="btn btn-close" onclick="window.close()">Close</button>
    </div>
  </div>
  <div class="sheet">
    <div class="hdr">
      <div>
        <h1 class="brand-title">SAMYAK COMPUTER CLASSES</h1>
        <div class="brand-sub">ISO 9001:2015 Certified · 124+ Centers Across India · Helpline: 9.105.106.105</div>
        <div class="brand-sub">Campus / Center: <strong>${escHtml(s.branch)}</strong></div>
      </div>
      <div style="text-align:right;">
        <div class="badge-title">OFFICIAL COURSE FEE RECEIPT</div>
        <div style="font-size:12.5px;font-weight:800;margin-top:8px;">Receipt Ref: <code>${escHtml(rc.receiptNo)}</code></div>
        <div style="font-size:11.5px;color:#64748b;margin-top:2px;">Date: ${escHtml(rc.date)}</div>
      </div>
    </div>

    <div class="grid">
      <div class="fld"><div class="fld-lbl">Student Full Name</div><div class="fld-val">${escHtml(s.studentName)}</div></div>
      <div class="fld"><div class="fld-lbl">Student Enrolment ID</div><div class="fld-val">${escHtml(s.enrolmentId)}</div></div>
      <div class="fld"><div class="fld-lbl">Enrolled Course / Program</div><div class="fld-val">${escHtml(s.course)}</div></div>
      <div class="fld"><div class="fld-lbl">Payment Mode &amp; Verification</div><div class="fld-val">${escHtml(rc.mode)} · ${escHtml(rc.verifiedStatus)}</div></div>
    </div>

    <table class="fee-tbl">
      <thead>
        <tr>
          <th>Description</th>
          <th>Receipt / Reference</th>
          <th>Logged By</th>
          <th class="num">Amount Received (₹)</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td>Course Fee Payment — ${escHtml(s.course)} (${escHtml(rc.type.replace(/_/g, ' '))})</td>
          <td><code>${escHtml(rc.receiptNo)}</code></td>
          <td>${escHtml(rc.collectedBy || s.counselor || 'Branch Desk')}</td>
          <td class="num" style="font-size:15px;font-weight:900;color:#059669;">₹${Number(rc.amountRs || 0).toLocaleString('en-IN')}</td>
        </tr>
      </tbody>
    </table>

    <div class="sum-strip">
      <div class="sum-box" style="background:#f8fafc;">
        <div class="fld-lbl">Net Agreed Course Fee</div>
        <div class="fld-val" style="font-size:16px;">₹${Number(s.totalFeeRs || 0).toLocaleString('en-IN')}</div>
      </div>
      <div class="sum-box" style="background:#ecfdf5;border-color:#a7f3d0;">
        <div class="fld-lbl" style="color:#047857;">Total Cumulative Fee Paid</div>
        <div class="fld-val" style="font-size:16px;color:#059669;">₹${Number(s.paidFeeRs || 0).toLocaleString('en-IN')}</div>
      </div>
      <div class="sum-box" style="background:${s.balanceDueRs > 0 ? '#fffbeb' : '#ecfdf5'};border-color:${s.balanceDueRs > 0 ? '#fde68a' : '#a7f3d0'};">
        <div class="fld-lbl" style="color:${s.balanceDueRs > 0 ? '#b45309' : '#047857'};">Remaining Balance Due</div>
        <div class="fld-val" style="font-size:16px;color:${s.balanceDueRs > 0 ? '#d97706' : '#059669'};">${s.balanceDueRs > 0 ? '₹' + Number(s.balanceDueRs).toLocaleString('en-IN') : '✓ ₹0 (Fully Cleared)'}</div>
      </div>
    </div>

    <div class="ftr">
      <div style="max-width:520px;line-height:1.45;">
        <strong>Terms &amp; Verification:</strong> Consolidated official course fee receipt generated electronically from Samyak One Portal. Fees once paid are non-refundable and non-transferable as per institute enrollment policy. Verify anytime via Enrolment ID <strong>${escHtml(s.enrolmentId)}</strong> at Samyak Student Desk (9.105.106.105).
      </div>
      <div style="text-align:right;">
        <div style="font-weight:900;color:#0f172a;">Authorized Signatory</div>
        <div style="margin-top:2px;">Samyak Computer Classes</div>
      </div>
    </div>
  </div>
</body>
</html>`;
  return { ok: true, html };
}

// ==============================================================================
// CAPABILITY 5: Smart Camera / OCR UPI Screenshot Auto-Fill
// ==============================================================================
async function extractUpiScreenshotOcrV830(body, s360V610) {
  const fileName = cleanStr(body.fileName || '');
  const hintText = cleanStr(body.ocrHintText || '');
  const paymentMode = cleanStr(body.paymentMode || 'UPI');
  const dataUrl = typeof body.imageDataUrl === 'string' ? body.imageDataUrl : (typeof body.dataUrl === 'string' ? body.dataUrl : '');

  if (/^cash$/i.test(paymentMode)) {
    return {
      ok: true,
      skippedForCash: true,
      message: 'Cash mode uses Cash Given To + Physical Note Counter (no UTR field on Cash).'
    };
  }

  let vis996 = null;
  if (dataUrl && typeof global.__SAMYAK_V996_VISION_OCR === 'function' && !body.skipVisionOcr) {
    try {
      vis996 = await global.__SAMYAK_V996_VISION_OCR(dataUrl, '', 'PAYMENT_SCREENSHOT');
    } catch (_eVis830) {}
  }

  const combinedText = [
    hintText,
    body.payeeName,
    body.upiId,
    vis996 && vis996.payeeName,
    vis996 && vis996.upiId,
    vis996 && vis996.visibleTextSummary,
    fileName
  ].filter(Boolean).join(' ');
  const utrMatch = combinedText.match(/\b(\d{12})\b/);
  const amtMatch = combinedText.match(/(?:rs\.?|inr|₹|amt|amount|paid)[\s:_-]*([1-9][\d,]{2,6})(?:\.\d{1,2})?/i)
    || fileName.match(/(?:^|[_-])([1-9]\d{2,5})(?:[_.-]|$)/);

  const utr12 = cleanStr(vis996 && vis996.utr12).replace(/\D/g, '') || (utrMatch ? utrMatch[1] : '');
  const amountRs = Number((vis996 && vis996.amountRs) || (amtMatch ? String(amtMatch[1]).replace(/,/g, '') : 0)) || 0;
  const payeeName = cleanStr((vis996 && vis996.payeeName) || body.payeeName || '');
  const upiId = cleanStr((vis996 && vis996.upiId) || body.upiId || '');
  const appDetected = /phonepe/i.test(combinedText) ? 'PhonePe'
    : (/gpay|google\s*pay/i.test(combinedText) ? 'Google Pay'
      : (/paytm/i.test(combinedText) ? 'Paytm' : 'UPI Payment Screenshot'));
  const paymentAtIst = nowIstDateObjV830().toISOString().slice(0, 16);

  const samyakBeneficiaryVerified = Boolean(
    (vis996 && vis996.hasSamyakWord) ||
    /samyak/i.test(combinedText) ||
    combinedText.replace(/[^a-z0-9]/gi, '').toLowerCase().includes('samyak')
  );
  const personalUpiBlocked = /(9772271081|7413895777-2@ybl|paytm-74645852@ptys)/i.test(combinedText);
  return {
    ok: true,
    utr12,
    amountRs,
    payeeName,
    upiId,
    paymentAtIst,
    appDetected,
    samyakBeneficiaryVerified,
    personalUpiBlocked,
    missingSamyakBeneficiaryWarning: !samyakBeneficiaryVerified,
    confidence: utr12 ? 'HIGH_VERIFIED_12DIGIT_UTR' : (amountRs > 0 ? 'PARTIAL_AMOUNT_DETECTED' : 'IMAGE_ATTACHED_MANUAL_VERIFY'),
    message: utr12
      ? `Auto-detected 12-digit UTR ${utr12}${amountRs > 0 ? ` & ₹${amountRs.toLocaleString('en-IN')}` : ''} (${appDetected}).`
      : 'Screenshot attached cleanly to Vault; please verify/type the 12-digit UTR & ₹ amount if not embedded in metadata.'
  };
}

// ==============================================================================
// CAPABILITY 6: RBAC-Safe Universal CSV Export + Custom Date Range Filter
// ==============================================================================
function csvCell(v) {
  const s = cleanStr(v).replace(/\r?\n/g, ' ');
  if (/[",]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
  return s;
}

async function buildModuleCsvExportV830(req, pool, viewer, { samyakV700, samyakV735 }) {
  const mod = cleanStr(req.query.module || 'STUDENTS').toUpperCase();
  const fromDate = cleanStr(req.query.from || req.query.fromDate || '');
  const toDate = cleanStr(req.query.to || req.query.toDate || '');
  const branch = cleanStr(req.query.branch || 'ALL');
  const q = cleanStr(req.query.q || '');

  const inRange = (dStr) => {
    const ymd = cleanStr(dStr).slice(0, 10);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(ymd)) return true;
    if (fromDate && /^\d{4}-\d{2}-\d{2}$/.test(fromDate) && ymd < fromDate) return false;
    if (toDate && /^\d{4}-\d{2}-\d{2}$/.test(toDate) && ymd > toDate) return false;
    return true;
  };

  let headers = [];
  let rows = [];

  if (mod === 'STUDENTS' || mod === 'DEFAULTERS') {
    const preset = mod === 'DEFAULTERS' ? (cleanStr(req.query.preset) || 'DUE_OVERDUE') : (cleanStr(req.query.preset) || 'ALL');
    const res = await samyakV700.queryStudentsDirectoryV700(pool, viewer, {
      q, branch, preset, cohort: cleanStr(req.query.cohort || 'ACTIVE_7180'),
      fromDate, toDate, page: 1, pageSize: 2500, _allowExportBatch: '1'
    });
    headers = ['Enrolment_ID', 'Student_Name', 'Branch', 'Course', 'Admission_Date', 'Trainer_Faculty', 'Batch_Slot', 'Total_Fee_Rs', 'Paid_Fee_Rs', 'Balance_Due_Rs', 'Mobile_Masked', 'Counselor'];
    rows = ((res && res.items) || []).filter(s => inRange(s.admissionDate)).map(s => [
      s.enrolmentId, s.studentName, s.branch, s.course, s.admissionDate,
      s.faculty, s.batchSlot, s.totalFeeRs, s.paidFeeRs, s.balanceDueRs, s.mobileMasked, s.counselor
    ]);
  } else if (mod === 'SUBMITTED_FORMS') {
    const formsMap = (samyakV735 && samyakV735.LIVE_STATE_V735 && samyakV735.LIVE_STATE_V735.submittedFormsById) || new Map();
    headers = ['Form_ID', 'Form_Type', 'Submitted_Date', 'Branch', 'Enrolment_ID', 'Student_Or_Title', 'Amount_Rs', 'Submitted_By', 'Status'];
    for (const f of formsMap.values()) {
      if (!viewer.canViewAllBranches && Array.isArray(viewer.allowedBranches) && viewer.allowedBranches.length) {
        if (!samyakV700.branchMatchesAllowedV733(f.branch, viewer.allowedBranches)) continue;
      }
      if (branch && branch !== 'ALL' && cleanLow(f.branch) !== cleanLow(branch)) continue;
      if (!inRange(f.submittedDate || f.submittedAtIst)) continue;
      if (q && !cleanLow(`${f.formId} ${f.enrolmentId} ${f.studentOrTitle} ${f.branch}`).includes(cleanLow(q))) continue;
      rows.push([f.formId, f.formType, f.submittedDate, f.branch, f.enrolmentId, f.studentOrTitle, f.amountRs, f.submittedBy, f.auditStatus || f.status]);
    }
  } else if (mod === 'BOOKINGS_WATERFALL') {
    if (viewer.isPartner) return { ok: false, status: 403, error: 'Corporate waterfall export restricted from Partner logins.' };
    headers = ['Rank', 'Branch_Name', 'Total_Enrollments', 'Dropped_Enrollments', 'Dropout_Pct', 'Gross_Booked_Rs', 'Dropout_WriteOff_Rs', 'Retained_Starter_Rs', 'Net_Billable_Rs'];
    rows = ((seedSatV830.bookingsDropoutWaterfall && seedSatV830.bookingsDropoutWaterfall.topBranches) || []).map(b => [
      b.rank, b.name, b.totalEnr, b.droppedEnr, b.dropoutPct, b.grossBookedRs, b.dropoutWriteOffRs, b.retainedStarterRs, b.netBillableRs
    ]);
  } else {
    if (viewer.isPartner) return { ok: false, status: 403, error: 'Internal Accounts/Hisab export restricted.' };
    const formsMap = (samyakV735 && samyakV735.LIVE_STATE_V735 && samyakV735.LIVE_STATE_V735.submittedFormsById) || new Map();
    headers = ['Entry_ID', 'Category', 'Date', 'Branch', 'Counterparty_Or_Title', 'Amount_Rs', 'Entered_By', 'Verification_Status'];
    for (const f of formsMap.values()) {
      if (mod === 'HISAB' && !/CASH|EXPENSE|HISAB/i.test(cleanStr(f.formType))) continue;
      if (!viewer.canViewAllBranches && Array.isArray(viewer.allowedBranches) && viewer.allowedBranches.length) {
        if (!samyakV700.branchMatchesAllowedV733(f.branch, viewer.allowedBranches)) continue;
      }
      if (!inRange(f.submittedDate)) continue;
      rows.push([f.formId, f.formType, f.submittedDate, f.branch, f.studentOrTitle, f.amountRs, f.submittedBy, f.auditStatus || f.status]);
    }
  }

  const lines = [headers.map(csvCell).join(',')];
  for (const r of rows) lines.push(r.map(csvCell).join(','));
  return {
    ok: true,
    filename: `samyak_${mod.toLowerCase()}_${todayIstYmdV830()}.csv`,
    rowCount: rows.length,
    csv: '\uFEFF' + lines.join('\r\n')
  };
}

// ==============================================================================
// MOUNT ALL v8.3.0 ROUTES
// ==============================================================================
function mountV830Routes(app, deps) {
  const { getPool, samyakV700, samyakV735, v760Engine, samyakV800 } = deps;
  const s360V610 = (() => {
    try { return require('./student_360_ocr_ecosystem_v610'); } catch (_e) { return null; }
  })();

  if (!STATE_V830.timerStarted) {
    STATE_V830.timerStarted = true;
    const tBoot = setTimeout(() => {
      const pool = typeof getPool === 'function' ? getPool() : null;
      runInboundSheetsToSqlDeltaPullV830(pool, { samyakV700, triggeredBy: 'BOOT_WARMUP' }).catch(() => {});
    }, 3500);
    if (tBoot && typeof tBoot.unref === 'function') tBoot.unref();
    const iv = setInterval(() => {
      const pool = typeof getPool === 'function' ? getPool() : null;
      runInboundSheetsToSqlDeltaPullV830(pool, { samyakV700, triggeredBy: 'AUTO_4MIN_TIMER' }).catch(() => {});
    }, 4 * 60 * 1000);
    if (iv && typeof iv.unref === 'function') iv.unref();
    const bt = setTimeout(() => { const p = typeof getPool === 'function' ? getPool() : null; runInboundSheetsToSqlDeltaPullV830(p, { samyakV700, dryRun: false, triggeredBy: 'auto-boot-v940' }).catch(() => {}); }, 2500);
    if (bt && typeof bt.unref === 'function') bt.unref();
  }

  // 1. Inbound Google Sheets -> PostgreSQL Live Delta Pull
  app.get('/api/v83/inbound-sheets-sync/status', (req, res) => {
    const viewer = resolveViewerV830(req, null, samyakV700);
    const st = STATE_V830.inboundSync;
    return res.json({
      ok: true,
      viewerRole: viewer.role,
      ruleId: st.ruleId,
      cadenceMinutes: st.cadenceMinutes,
      upstreamBridgeConnected: typeof global.__SAMYAK_UPSTREAM_GAS_RPC === 'function',
      lastPullAtIst: st.lastPullAtIst,
      totalPullRuns: st.totalPullRuns,
      totalRowsMerged: st.totalRowsMerged,
      workbooksTracked: st.workbooksTracked
    });
  });

  app.post('/api/v83/inbound-sheets-sync/pull-now', async (req, res) => {
    const body = req.body || {};
    const viewer = resolveViewerV830(req, body, samyakV700);
    if (viewer.isPartner) return res.status(403).json({ ok: false, error: 'Partner accounts cannot trigger corporate SQL sync.' });
    const dryRun = isSanityDryRunV830(req, body);
    const pool = typeof getPool === 'function' ? getPool() : null;
    const out = await runInboundSheetsToSqlDeltaPullV830(pool, {
      samyakV700,
      dryRun,
      triggeredBy: viewer.email
    });
    return res.json(out);
  });

  // 2. Student 360 Deep Drawer
  app.get('/api/v83/student-360/:enrolmentId', (req, res) => {
    const viewer = resolveViewerV830(req, null, samyakV700);
    const out = buildStudent360ProfileV830(req.params.enrolmentId, viewer, { samyakV700, samyakV735, v760Engine, samyakV800, s360V610 });
    if (!out.ok) return res.status(out.status || 404).json(out);
    return res.json(out);
  });

  app.post('/api/v83/student-360/action', async (req, res) => {
    const body = req.body || {};
    const viewer = resolveViewerV830(req, body, samyakV700);
    const eid = cleanStr(body.enrolmentId);
    const actionType = cleanStr(body.actionType || 'COUNSELOR_360_NOTE').toUpperCase();

    if (/^BOOKS_(NA|ISSUED|PENDING)$/i.test(actionType)) {
      const bkVal = /BOOKS_NA/i.test(actionType) ? 'Books NA' : (/BOOKS_ISSUED/i.test(actionType) ? 'Yes' : 'No');
      const stuRef = samyakV700 && samyakV700.ACTIVE_TRUTH_BY_ID_V734 && samyakV700.ACTIVE_TRUTH_BY_ID_V734.get(cleanLow(enrolmentId));
      if (stuRef) {
        stuRef.bk = bkVal;
        stuRef.counselorDesk = Object.assign({}, stuRef.counselorDesk || {}, { bookGiven: bkVal });
      }
    }    const note = cleanStr(body.note || body.newValue || '');
    if (!eid) return res.status(400).json({ ok: false, error: 'enrolmentId is required.' });

    const check = buildStudent360ProfileV830(eid, viewer, { samyakV700, samyakV735, v760Engine, samyakV800, s360V610 });
    if (!check.ok) return res.status(check.status || 404).json(check);

    const entry = {
      actionId: 'S360-' + Date.now() + '-' + Math.floor(Math.random() * 900 + 100),
      enrolmentId: check.student.enrolmentId,
      actionType,
      note: note || `Logged ${actionType}`,
      actorEmail: viewer.email,
      actorName: viewer.displayName,
      branch: check.student.branch,
      createdAtIst: nowIstStampV830()
    };

    if (isSanityDryRunV830(req, body)) {
      return res.json({ ok: true, dryRunIsolated: true, action: entry });
    }

    const eidLow = cleanLow(check.student.enrolmentId);
    const arr = STATE_V830.studentAddOnLogsByEnrol.get(eidLow) || [];
    arr.unshift(entry);
    STATE_V830.studentAddOnLogsByEnrol.set(eidLow, arr.slice(0, 30));

    const qe = STATE_V830.quickEditsByEnrol.get(eidLow) || {};
    if (actionType === 'BATCH_TIMING_CHANGE' && note) qe.batchSlot = note;
    if (actionType === 'ASSIGN_TRAINER' && note) {
      qe.faculty = note;
      const rawAct = samyakV700.ACTIVE_TRUTH_BY_ID_V734 && samyakV700.ACTIVE_TRUTH_BY_ID_V734.get(eidLow);
      if (rawAct) rawAct.f = note;
    }
    if (body.followUpDate) qe.followUpDate = cleanStr(body.followUpDate).slice(0, 10);
    if (note) qe.notes = note;
    qe.updatedAtIst = entry.createdAtIst;
    STATE_V830.quickEditsByEnrol.set(eidLow, qe);
    if (global.__SAMYAK_V800_DEPT_OVERLAY_BY_ID) {
      const curOv = global.__SAMYAK_V800_DEPT_OVERLAY_BY_ID.get(eidLow) || { counselor: {}, due: {}, feedback: {}, audit: {}, profile: {} };
      curOv.counselor = Object.assign({}, curOv.counselor, {
        lastCalledOn: entry.createdAtIst,
        updatedOn: entry.createdAtIst,
        lastUpdatedAtIst: entry.createdAtIst
      });
      if (body.followUpDate) curOv.counselor.followUpDate = cleanStr(body.followUpDate).slice(0, 10);
      if (note) curOv.counselor.comments = note;
      global.__SAMYAK_V800_DEPT_OVERLAY_BY_ID.set(eidLow, curOv);
      if (samyakV700 && typeof samyakV700.invalidateStudentSeedCacheV735 === 'function') samyakV700.invalidateStudentSeedCacheV735();
    }

    const pool = typeof getPool === 'function' ? getPool() : null;
    if (pool) {
      await ensureV830Tables(pool);
      await pool.query(
        `INSERT INTO samyak_student360_actions_v830 (action_id, enrolment_id, action_type, actor_email, actor_name, branch, note, payload_json)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8) ON CONFLICT DO NOTHING`,
        [entry.actionId, check.student.enrolmentId, actionType, viewer.email, viewer.displayName, check.student.branch, entry.note, JSON.stringify(body)]
      ).catch(() => {});
    }
    return res.json({ ok: true, action: entry });
  });

  // 3. Official Printable / A4 PDF Fee Receipt (Zero-Separate-GST Policy)
  app.get('/api/v83/receipts/render/:receiptRef', (req, res) => {
    const viewer = resolveViewerV830(req, null, samyakV700);
    const out = renderOfficialFeeReceiptHtmlV830(req.params.receiptRef, viewer, { samyakV700, samyakV735, v760Engine, samyakV800, s360V610 });
    if (!out.ok) return res.status(out.status || 404).json(out);
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    return res.send(out.html);
  });

  // 4. 1-Click WhatsApp Reminders & 19 Official WA_Templates Picker
  app.get('/api/v83/whatsapp/templates', (req, res) => {
    const viewer = resolveViewerV830(req, null, samyakV700);
    const eid = cleanStr(req.query.enrolmentId || '');
    let resolvedPhone10 = '';
    if (eid && samyakV735 && typeof samyakV735.resolveRealPhoneForStudentV735 === 'function') {
      const check = buildStudent360ProfileV830(eid, viewer, { samyakV700, samyakV735, v760Engine, samyakV800 });
      if (check.ok) {
        const phObj = samyakV735.resolveRealPhoneForStudentV735(eid);
        const rawPh = typeof phObj === 'string' ? phObj : cleanStr((phObj && (phObj.full || phObj.phone || phObj.mobile)) || '');
        const ph = rawPh.replace(/\D/g, '').slice(-10);
        if (ph.length === 10) resolvedPhone10 = ph;
      }
    }
    const templates = (seedSatV830.waTemplates || []).filter(t => t.active !== false);
    return res.json({
      ok: true,
      zeroDemoPolicyEnforced: true,
      studentHelpline: '9.105.106.105',
      partnerHelpline: '74138.50777',
      resolvedWhatsappE164: resolvedPhone10 ? ('91' + resolvedPhone10) : '',
      templatesCount: templates.length,
      templates
    });
  });

  app.post('/api/v83/whatsapp/log-dispatch', async (req, res) => {
    const body = req.body || {};
    const viewer = resolveViewerV830(req, body, samyakV700);
    const rec = {
      dispatchId: 'WA-' + Date.now(),
      templateId: cleanStr(body.templateId || 'TPL_DUE_1'),
      enrolmentId: cleanStr(body.enrolmentId || ''),
      recipientName: cleanStr(body.recipientName || ''),
      branch: cleanStr(body.branch || ''),
      actorEmail: viewer.email,
      createdAtIst: nowIstStampV830()
    };
    if (isSanityDryRunV830(req, body)) return res.json({ ok: true, dryRunIsolated: true, dispatch: rec });
    STATE_V830.waDispatches.unshift(rec);
    const pool = typeof getPool === 'function' ? getPool() : null;
    if (pool) {
      await ensureV830Tables(pool);
      await pool.query(
        `INSERT INTO samyak_wa_dispatch_log_v830 (dispatch_id, template_id, enrolment_id, recipient_name, branch, actor_email)
         VALUES ($1,$2,$3,$4,$5,$6) ON CONFLICT DO NOTHING`,
        [rec.dispatchId, rec.templateId, rec.enrolmentId, rec.recipientName, rec.branch, rec.actorEmail]
      ).catch(() => {});
    }
    return res.json({ ok: true, dispatch: rec });
  });

  // 5. Smart Camera / OCR UPI Screenshot Auto-Fill
  app.post('/api/v83/ocr/upi-extract', async (req, res) => {
    const body = req.body || {};
    const out = await extractUpiScreenshotOcrV830(body, s360V610);
    return res.json(out);
  });

  // 6. Universal CSV Export & Custom Date Range Filter
  app.get('/api/v83/export/csv', async (req, res) => {
    const viewer = resolveViewerV830(req, null, samyakV700);
    const pool = typeof getPool === 'function' ? getPool() : null;
    const out = await buildModuleCsvExportV830(req, pool, viewer, { samyakV700, samyakV735 });
    if (!out.ok) return res.status(out.status || 403).json(out);
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="${out.filename}"`);
    return res.send(out.csv);
  });

  // 7. Bookings, Dropout & Cancellation Waterfall Sub-Tab (Bookings_Dropout_2026)
  app.get('/api/v83/bookings-dropout-waterfall', (req, res) => {
    const viewer = resolveViewerV830(req, null, samyakV700);
    if (viewer.isPartner) {
      return res.status(403).json({ ok: false, error: 'Corporate Bookings & Dropout Waterfall is restricted to internal Samyak leadership & operations.' });
    }
    const wf = seedSatV830.bookingsDropoutWaterfall || {};
    const canSeeFullNetwork = Boolean(viewer.isCmd || viewer.isEffectiveCmd || viewer.isSubAdmin || viewer.isAccounts || viewer.isAudit || /manager/i.test(cleanStr(viewer.role)));
    let topBranches = wf.topBranches || [];
    let cases = (wf.cancellableRevivableCases || []).map(c => {
      const rev = STATE_V830.revokedCancellationsById.get(c.enrolmentId);
      return rev ? { ...c, status: 'REVOKED_ACTIVE', revokedDetails: rev } : c;
    });
    if (!canSeeFullNetwork && Array.isArray(viewer.allowedBranches) && viewer.allowedBranches.length) {
      topBranches = topBranches.filter(b => samyakV700.branchMatchesAllowedV733(b.name, viewer.allowedBranches));
      cases = cases.filter(c => samyakV700.branchMatchesAllowedV733(c.branch, viewer.allowedBranches));
    }
    return res.json({
      ok: true,
      canAdminDirectRevoke: Boolean(viewer.isCmd || viewer.isEffectiveCmd || viewer.isSubAdmin),
      canSeeFullNetwork,
      kpis: canSeeFullNetwork ? wf.kpis : {
        totalEnrollments: topBranches.reduce((s, x) => s + Number(x.totalEnr || 0), 0),
        trueGrossBookedRs: topBranches.reduce((s, x) => s + Number(x.grossBookedRs || 0), 0),
        dropoutWriteOffRs: topBranches.reduce((s, x) => s + Number(x.dropoutWriteOffRs || 0), 0),
        retainedStarterFeesRs: topBranches.reduce((s, x) => s + Number(x.retainedStarterRs || 0), 0),
        netBillableBookingsRs: topBranches.reduce((s, x) => s + Number(x.netBillableRs || 0), 0)
      },
      streams: canSeeFullNetwork ? (wf.streams || []) : [],
      topBranches,
      topCourses: canSeeFullNetwork ? (wf.topCourses || []) : [],
      topCounselors: canSeeFullNetwork ? (wf.topCounselors || []) : [],
      topFaculties: canSeeFullNetwork ? (wf.topFaculties || []) : [],
      cancellationRules: wf.cancellationRules || [],
      cancellableRevivableCases: cases
    });
  });

  app.post('/api/v83/bookings-dropout/revoke', async (req, res) => {
    const body = req.body || {};
    const viewer = resolveViewerV830(req, body, samyakV700);
    if (viewer.isPartner) return res.status(403).json({ ok: false, error: 'Partner self-revocation must go through Due Fee Receipt or Correction Queue.' });
    const eid = cleanStr(body.enrolmentId);
    if (!eid) return res.status(400).json({ ok: false, error: 'enrolmentId is required.' });

    const wf = seedSatV830.bookingsDropoutWaterfall || {};
    const matchCase = (wf.cancellableRevivableCases || []).find(c => cleanLow(c.enrolmentId) === cleanLow(eid));
    const origFee = Number(body.originalFeeRs || (matchCase && matchCase.originalFeeRs) || 12000);
    const revivalAddonRs = Math.max(Math.round(origFee * 0.10), 1000);
    const revivedTotalFeeRs = origFee + revivalAddonRs;
    const isAdmin = Boolean(viewer.isCmd || viewer.isEffectiveCmd || viewer.isSubAdmin);
    const adminDirect = Boolean(body.adminDirectRevoke && isAdmin);
    const paymentNowRs = Number(body.paymentNowRs || 0);
    const receiptOrUtr = cleanStr(body.receiptOrUtr || '');

    if (!adminDirect && (paymentNowRs < 1 || !receiptOrUtr)) {
      return res.status(400).json({
        ok: false,
        error: 'Revival policy requires payment >= ₹1 with a valid Receipt/UTR (unless Direct Admin Revoke by CMD / Sub-Admin).'
      });
    }

    const revRecord = {
      revokeId: 'REV-' + Date.now(),
      enrolmentId: eid,
      studentName: cleanStr(body.studentName || (matchCase && matchCase.studentName) || eid),
      branch: cleanStr(body.branch || (matchCase && matchCase.branch) || 'RJ - Jaipur - Corporate Office'),
      originalFeeRs: origFee,
      revivalAddonRs,
      revivedTotalFeeRs,
      paymentNowRs,
      receiptOrUtr: receiptOrUtr || (adminDirect ? 'ADMIN_DIRECT_REVOKE' : ''),
      revokeMode: adminDirect ? 'DIRECT_ADMIN_REVOKE' : 'PAID_DUE_REVIVAL',
      approvedByEmail: viewer.email,
      revokedAtIst: nowIstStampV830()
    };

    if (isSanityDryRunV830(req, body)) {
      return res.json({ ok: true, dryRunIsolated: true, revocation: revRecord });
    }

    STATE_V830.revokedCancellationsById.set(eid, revRecord);
    const pool = typeof getPool === 'function' ? getPool() : null;
    if (pool) {
      await ensureV830Tables(pool);
      await pool.query(
        `INSERT INTO samyak_cancellation_revocations_v830 (revoke_id, enrolment_id, student_name, branch, original_fee_rs, revival_addon_rs, revived_total_fee_rs, payment_now_rs, receipt_or_utr, approved_by_email, revoke_mode)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11) ON CONFLICT DO NOTHING`,
        [revRecord.revokeId, eid, revRecord.studentName, revRecord.branch, origFee, revivalAddonRs, revivedTotalFeeRs, paymentNowRs, revRecord.receiptOrUtr, viewer.email, revRecord.revokeMode]
      ).catch(() => {});
    }
    return res.json({ ok: true, revocation: revRecord });
  });

  // 8a. Daily Role Checklists (35 Official DRC-* Routine Items)
  app.get('/api/v83/daily-checklists', (req, res) => {
    const viewer = resolveViewerV830(req, null, samyakV700);
    const todayYmd = todayIstYmdV830();
    const roleFilter = cleanStr(req.query.roleFilter || 'MY_ROLE').toUpperCase();
    const isAdmin = Boolean(viewer.isCmd || viewer.isEffectiveCmd || viewer.isSubAdmin);
    const rLow = cleanLow(viewer.role);

    const allItems = (seedSatV830.dailyRoleChecklists || []).filter(x => x.active !== false);
    const matchesViewerRole = (it) => {
      if (isAdmin && roleFilter === 'ALL') return true;
      const tr = cleanLow(it.targetRole);
      if (viewer.isAccounts || rLow.includes('account')) return tr.includes('account');
      if (viewer.isAudit || rLow.includes('audit')) return tr.includes('audit');
      if (viewer.isDueTeam || rLow.includes('due')) return tr.includes('due');
      if (rLow.includes('manager')) return tr.includes('manager') || tr.includes('branch');
      if (viewer.isSubAdmin) return tr.includes('sub-admin') || tr.includes('manager');
      return tr.includes('branch') || tr.includes('counselor');
    };

    const scoped = (isAdmin && roleFilter === 'ALL') ? allItems : allItems.filter(matchesViewerRole);
    const itemsToUse = scoped.length ? scoped : allItems.slice(0, 12);
    const tickKey = `${todayYmd}|${cleanLow(viewer.email)}`;
    const doneSet = STATE_V830.checklistTicksByDateEmail.get(tickKey) || new Set();

    const items = itemsToUse.map(it => ({
      ...it,
      doneToday: doneSet.has(it.checklistId)
    }));
    const doneCount = items.filter(x => x.doneToday).length;
    const completionPct = items.length ? Math.round((doneCount / items.length) * 100) : 0;

    return res.json({
      ok: true,
      dateIst: todayYmd,
      viewerRole: viewer.role,
      canFilterAllRoles: isAdmin,
      summary: {
        totalCatalogItems: allItems.length,
        assignedCount: items.length,
        doneCount,
        completionPct,
        earnedXpToday: doneCount * 20
      },
      items
    });
  });

  app.post('/api/v83/daily-checklists/tick', async (req, res) => {
    const body = req.body || {};
    const viewer = resolveViewerV830(req, body, samyakV700);
    const cid = cleanStr(body.checklistId);
    const done = body.done !== false;
    const note = cleanStr(body.note || '');
    if (!cid) return res.status(400).json({ ok: false, error: 'checklistId is required.' });

    const todayYmd = todayIstYmdV830();
    if (isSanityDryRunV830(req, body)) {
      return res.json({ ok: true, dryRunIsolated: true, dateIst: todayYmd, checklistId: cid, done });
    }

    const tickKey = `${todayYmd}|${cleanLow(viewer.email)}`;
    const set = STATE_V830.checklistTicksByDateEmail.get(tickKey) || new Set();
    if (done) set.add(cid); else set.delete(cid);
    STATE_V830.checklistTicksByDateEmail.set(tickKey, set);

    const pool = typeof getPool === 'function' ? getPool() : null;
    if (pool) {
      await ensureV830Tables(pool);
      await pool.query(
        `INSERT INTO samyak_daily_checklist_ticks_v830 (tick_key, log_date, checklist_id, staff_email, staff_name, role_name, branch, done, note, updated_at)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,NOW())
         ON CONFLICT (tick_key) DO UPDATE SET done = EXCLUDED.done, note = EXCLUDED.note, updated_at = NOW()`,
        [`${tickKey}|${cid}`, todayYmd, cid, viewer.email, viewer.displayName, viewer.role, (viewer.allowedBranches && viewer.allowedBranches[0]) || 'HQ', done, note]
      ).catch(() => {});
    }
    return res.json({ ok: true, dateIst: todayYmd, checklistId: cid, done, doneCountToday: set.size, earnedXpToday: set.size * 20 });
  });


  // 9. Continuous Portal <-> Google Sheets Parity Audit & Auto-Recheck Engine
  app.get('/api/v83/sheets-parity/audit', (req, res) => {
    const viewer = resolveViewerV830(req, null, samyakV700);
    if (viewer.isPartner) return res.status(403).json({ ok: false, error: 'Corporate Sheets Parity Audit is restricted.' });
    const outboxItems = samyakV800 && samyakV800.STATE_V800
      ? Array.from(samyakV800.STATE_V800.sheetsOutboxById.values())
      : [];
    const byWorkbooks = {};
    for (const it of outboxItems) {
      const wb = cleanStr(it.targetWorkbook || 'Samyak Google Sheets');
      if (!byWorkbooks[wb]) byWorkbooks[wb] = { total: 0, synced: 0, queued: 0, retryBackoff: 0 };
      byWorkbooks[wb].total++;
      if (it.syncStatus === 'SYNCED') byWorkbooks[wb].synced++;
      else if (it.syncStatus === 'QUEUED') byWorkbooks[wb].queued++;
      else byWorkbooks[wb].retryBackoff++;
    }
    const unsyncedFin = outboxItems.filter(x => x.syncStatus !== 'SYNCED');
    const failedCnt = outboxItems.filter(x => ['FAILED_NEEDS_GAS_FN', 'DEAD_LETTER_NEEDS_REVIEW'].includes(x.syncStatus)).length;
    return res.json({
      ok: true,
      version: 'v8.3.5-SEV1-ADMISSIONS-2026-SINGLE-MASTER',
      architectureMode: 'PORTAL_CANONICAL_INPUT_TO_CLASSICAL_GOOGLE_SHEETS_MIRROR',
      activeStudentMasterWorkbook: 'Admissions-2026 (1-EgMJYi3-5bj-dAHJLtKxbdbcnHUSbtKmCeGzH8yTdM)',
      retiredWorkbooksBlocked: ['RETIRED_LEGACY_STUDENT_WORKBOOK_DISABLED'],
      zeroStudentSheetReadsWrites: !Object.keys(byWorkbooks).some(k => /student\s*sheet/i.test(k)),
      manualSheetEditsRequired: false,
      continuousRecheckCadenceMinutes: 2,
      sev1ZeroRecurrenceLayers5: [
        'CLOUD_RUN_NO_CPU_THROTTLING_MIN_INSTANCES_1',
        'FAST_2ROW_MICROBATCH_ZERO_DUMMY_DRIVE_UPLOAD',
        'EMBEDDED_UM286_CANONICAL_STAFF_AND_FACULTY_RESOLVER',
        'TRIPLE_TRIGGER_INSTANT_5S_CHAIN_PLUS_BROWSER_HEARTBEAT',
        'GATE32_PERMANENT_OUTBOX_SLA_AND_SINGLE_MASTER_LOCK'
      ],
      sev1SlaBreached: failedCnt > 0,
      unsyncedCount: unsyncedFin.length,
      microBatchEngineV834: { feeMicroBatchSize: 2, feeTimeoutMs: 135000, instantPushOnSubmit: true, autoChainBacklogSec: 5 },
      lastOutboxSweepAtIst: (samyakV800 && samyakV800.STATE_V800 && samyakV800.STATE_V800.lastSheetsSweepAtIst) || nowIstStampV830(),
      totals: {
        totalTracked: outboxItems.length,
        synced: outboxItems.filter(x => x.syncStatus === 'SYNCED').length,
        queued: outboxItems.filter(x => x.syncStatus === 'QUEUED').length,
        retryBackoff: outboxItems.filter(x => x.syncStatus === 'RETRY_BACKOFF').length,
        failedOrDeadLetter: failedCnt
      },
      byWorkbooks
    });
  });

  // 9b. Piggyback Browser Heartbeat Trigger (Redundant backup sweep trigger whenever queued/retryBackoff > 0)
  app.post('/api/v83/sheets-parity/heartbeat', async (req, res) => {
    const body = req.body || {};
    const viewer = resolveViewerV830(req, body, samyakV700);
    const dryRun = isSanityDryRunV830(req, body);
    const outboxItems = (samyakV800 && samyakV800.STATE_V800)
      ? Array.from(samyakV800.STATE_V800.sheetsOutboxById.values())
      : [];
    const pendingCnt = outboxItems.filter(x => x.syncStatus !== 'SYNCED').length;
    if (dryRun || viewer.isPartner || pendingCnt === 0) {
      return res.json({ ok: true, dryRunIsolated: dryRun, pendingCount: pendingCnt, triggeredSweep: false });
    }
    const pool = typeof getPool === 'function' ? getPool() : null;
    if (samyakV800 && typeof samyakV800.runScheduledSheetsOutboxSweepV800 === 'function') {
      setImmediate(() => {
        samyakV800.runScheduledSheetsOutboxSweepV800(pool, { maxBatch: 4, allowUpstreamNetwork: true, sanityDryRun: false }).catch(() => {});
      });
    }
    return res.json({ ok: true, pendingCount: pendingCnt, triggeredSweep: true, checkedAtIst: nowIstStampV830() });
  });

  // 9c. Full Admissions-2026 Master Intelligence API (Restores 3-Pillar Champions, 4-Tab Streams, Source Matrix, 4-Desk Cols BF:CK & Saturday Rules!)
  const seedPerfIntelV835 = loadJsonSafeV830('seed_perf_benchmark_v51.json', {});
  app.get('/api/v83/admissions-intel', (req, res) => {
    const viewer = resolveViewerV830(req, null, samyakV700);
    const periodReq = cleanStr((req.query && req.query.period) || 'currentMonth');
    const periodKey = ['today', 'thisWeek', 'currentMonth', 'lastMonth'].includes(periodReq) ? periodReq : 'currentMonth';
    const branchFilter = cleanStr((req.query && req.query.branch) || 'ALL');

    let allActive = samyakV700.buildFallbackSeedStudentsV700(false);
    if (!viewer.canViewAllBranches && Array.isArray(viewer.allowedBranches) && viewer.allowedBranches.length) {
      allActive = allActive.filter(s => samyakV700.branchMatchesAllowedV733(s.branch, viewer.allowedBranches));
    }
    if (branchFilter && branchFilter !== 'ALL') {
      if (branchFilter === 'BRAND_OWNED_27') allActive = allActive.filter(s => s.ownership === 'Brand-Owned');
      else if (branchFilter === 'PARTNER_148') allActive = allActive.filter(s => s.ownership !== 'Brand-Owned');
      else allActive = allActive.filter(s => cleanLow(s.branch) === cleanLow(branchFilter));
    }

    const streamStats = {
      Samyak: { tab: 'Samyak', activeStudents: 0, netAgreedRs: 0, collectedRs: 0, pendingDueRs: 0, zeroDueCount: 0 },
      Distance: { tab: 'Distance', activeStudents: 0, netAgreedRs: 0, collectedRs: 0, pendingDueRs: 0, zeroDueCount: 0 },
      English: { tab: 'English', activeStudents: 0, netAgreedRs: 0, collectedRs: 0, pendingDueRs: 0, zeroDueCount: 0 },
      'RS-CIT': { tab: 'RS-CIT', activeStudents: 0, netAgreedRs: 0, collectedRs: 0, pendingDueRs: 0, zeroDueCount: 0 }
    };
    const counselorLiveMap = new Map();
    const courseLiveMap = new Map();
    let counselorTouched = 0, dueTouched = 0, feedbackTouched = 0, auditVerified = 0, unassignedFaculty = 0;

    for (const s of allActive) {
      const cLow = cleanLow(s.course);
      const tabKey = /rs-?cit/i.test(cLow)
        ? 'RS-CIT'
        : (/distance|bca|mca|mba|bba|b\.com|m\.com|ba\b|ma\b|university/i.test(cLow)
            ? 'Distance'
            : (/spoken\s*english|ielts|pte|english\s*speaking|public\s*speaking|personality/i.test(cLow) ? 'English' : 'Samyak'));
      const st = streamStats[tabKey];
      st.activeStudents++;
      st.netAgreedRs += Number(s.totalFeeRs || 0);
      st.collectedRs += Number(s.paidFeeRs || 0);
      st.pendingDueRs += Number(s.balanceDueRs || 0);
      if (Number(s.balanceDueRs || 0) <= 0) st.zeroDueCount++;

      const cnsName = cleanStr(s.counselor || 'Branch Counselor');
      if (cnsName && cnsName !== 'Branch Counselor') {
        const curC = counselorLiveMap.get(cnsName) || { name: cnsName, branch: s.branch, activeStudents: 0, netBookedRs: 0, collectedRs: 0, dueRs: 0 };
        curC.activeStudents++;
        curC.netBookedRs += Number(s.totalFeeRs || 0);
        curC.collectedRs += Number(s.paidFeeRs || 0);
        curC.dueRs += Number(s.balanceDueRs || 0);
        counselorLiveMap.set(cnsName, curC);
      }
      const crsName = cleanStr(s.course || 'Career Program');
      const curCr = courseLiveMap.get(crsName) || { course: crsName, streamTab: tabKey, students: 0, netBookedRs: 0, collectedRs: 0, dueRs: 0 };
      curCr.students++;
      curCr.netBookedRs += Number(s.totalFeeRs || 0);
      curCr.collectedRs += Number(s.paidFeeRs || 0);
      curCr.dueRs += Number(s.balanceDueRs || 0);
      courseLiveMap.set(crsName, curCr);

      const cd = s.counselorDesk || {};
      const dd = s.dueDesk || {};
      const fd = s.feedbackDesk || {};
      const ad = s.auditDesk || {};
      if (cd.pctCourse || cd.bookGiven || cd.counselorConf || cd.comments || cd.dueComments) counselorTouched++;
      if (dd.expertConf || dd.dueComments || dd.expertName) dueTouched++;
      if (fd.overallFb || fd.classStatus || fd.comments || fd.expert) feedbackTouched++;
      if (ad.auditStatus === 'VERIFIED' || ad.auditedBy) auditVerified++;
      if (!s.faculty || /unassigned|pending|tbd/i.test(s.faculty)) unassignedFaculty++;
    }

    const wf = (seedSatV830 && seedSatV830.bookingsDropoutWaterfall) || {};
    const pickRank = (obj) => {
      const pNode = (obj && obj[periodKey]) || (obj && obj.currentMonth) || {};
      return Array.isArray(pNode) ? pNode.slice(0, 15) : (Array.isArray(pNode.byRevenue || pNode.byCount || pNode.items) ? (pNode.byRevenue || pNode.byCount || pNode.items).slice(0, 15) : []);
    };

    const topLiveCounselors = Array.from(counselorLiveMap.values())
      .sort((a, b) => b.netBookedRs - a.netBookedRs)
      .slice(0, 18);
    const topLiveCourses = Array.from(courseLiveMap.values())
      .sort((a, b) => b.netBookedRs - a.netBookedRs)
      .slice(0, 15);

    return res.json({
      ok: true,
      masterWorkbook: {
        title: 'Admissions-2026',
        spreadsheetId: '1-EgMJYi3-5bj-dAHJLtKxbdbcnHUSbtKmCeGzH8yTdM',
        url: 'https://docs.google.com/spreadsheets/d/1-EgMJYi3-5bj-dAHJLtKxbdbcnHUSbtKmCeGzH8yTdM/edit',
        retiredStudentSheetStatus: 'RETIRED_ZERO_READS_ZERO_WRITES',
        tabs4: ['Samyak', 'Distance', 'English', 'RS-CIT'],
        intelColumns: 'Cols A:AL (Core, Fee & Cols Y:AC 5-Way Attribution) + Cols BF:BH (Journey Stage & Gross Booked Fee) + Cols BL:CK (4 Department Working Desks)'
      },
      period: periodKey,
      branchScope: branchFilter,
      kpis: {
        activeStudentsCount: allActive.length,
        totalNetAgreedRs: allActive.reduce((acc, x) => acc + Number(x.totalFeeRs || 0), 0),
        totalCollectedRs: allActive.reduce((acc, x) => acc + Number(x.paidFeeRs || 0), 0),
        totalPendingDueRs: allActive.reduce((acc, x) => acc + Number(x.balanceDueRs || 0), 0),
        zeroDueCertEligibleCount: allActive.filter(x => Number(x.balanceDueRs || 0) <= 0).length,
        unassignedFacultyCount: unassignedFaculty,
        waterfall2026Kpis: wf.kpis || {}
      },
      fourStreams: Object.values(streamStats),
      waterfallStreams2026: wf.streams || [],
      threePillarChampions: {
        addedBy: pickRank(seedPerfIntelV835.addedByRankings),
        callingBy: pickRank(seedPerfIntelV835.callerRankings),
        counselledBy: pickRank(seedPerfIntelV835.counselorRankings),
        liveActivePortfolioCounselors: topLiveCounselors,
        waterfall2026Counselors: (wf.topCounselors || []).slice(0, 15)
      },
      sourceAttribution: (seedPerfIntelV835.sourceRankings && (seedPerfIntelV835.sourceRankings[periodKey] || seedPerfIntelV835.sourceRankings.currentMonth)) || [],
      topCourses: topLiveCourses,
      topFaculties2026: (wf.topFaculties || []).slice(0, 15),
      fourDesksCoverage: {
        counselorDeskColsBL_BV: counselorTouched,
        dueDeskColsBW_BY_CJ_CK: dueTouched,
        feedbackDeskColsBZ_CD: feedbackTouched,
        auditDeskColsCE_CI: auditVerified
      },
      saturdayPropagationRules: [
        { flow: 'NEW_ADMISSION', target: '2026 Fees Received!NEW -> Admissions-2026 (Samyak / Distance / English / RS-CIT)', guarantee: 'Mints YYMM-2XXXX ID, writes Cols A:AL (Cols Y:AC Main/Helping Counselor, Tele-Caller, Added By, Motivated By), copies R1C1 Cols B:C Balance/% formulas, writes Cols BF:BH (Course In Process, Today, Gross Booked Fee).' },
        { flow: 'DUE_RECEIPT', target: '2026 Fees Received!DUE -> Admissions-2026 (Col Q & Cols R:U)', guarantee: 'Increments Col Q Received Fees (prev + paidAmt), preserves Cols B:C formulas, clears Cols R:U to [0,"","",""] when balance reaches ₹0 (or sets next installment amount/date), handles Cancelled student revival & RS-CIT Re-Exam row append.' },
        { flow: '4_DEPT_DESKS', target: 'Admissions-2026 (Cols M, P & BF:CK via updateStudentRecord)', guarantee: 'Writes Counselor (BL:BV), Due (BW:BY, CJ:CK), Feedback (BZ:CD), and Audit (CE:CI + Faculty 1/2) directly to Admissions-2026 — zero reads/writes to retired Student Sheet.' }
      ]
    });
  });

  app.post('/api/v83/sheets-parity/recheck-now', async (req, res) => {
    const body = req.body || {};
    const viewer = resolveViewerV830(req, body, samyakV700);
    if (viewer.isPartner) return res.status(403).json({ ok: false, error: 'Restricted.' });
    const dryRun = isSanityDryRunV830(req, body);
    const pool = typeof getPool === 'function' ? getPool() : null;
    if (dryRun || !samyakV800 || typeof samyakV800.runScheduledSheetsOutboxSweepV800 !== 'function') {
      return res.json({ ok: true, dryRunIsolated: dryRun, message: 'Parity recheck dry-run verified.' });
    }
    const sweep = await samyakV800.runScheduledSheetsOutboxSweepV800(pool, { maxBatch: Number(body.maxBatch || 15), allowUpstreamNetwork: true });
    return res.json({ ok: true, sweep });
  });

  // 10. Audited Branch Cash-in-Hand Definition, Live Ledger Check & 4-Rule Issue Guard
  app.get('/api/v83/branch-cash/audit-definition', (req, res) => {
    const viewer = resolveViewerV830(req, null, samyakV700);
    if (viewer.isPartner) return res.status(403).json({ ok: false, error: 'Brand-Owned Branch Cash Passbook is restricted from Partner accounts.' });
    return res.json({
      ok: true,
      formula: 'Branch Cash in Hand = Opening Verified Cash Balance + Physical Cash Fee Receipts (NEW + DUE where Mode = Cash) - Approved Branch Cash Expenses (Exp) - Verified Cash Settlements (Bank Cash Deposits + Handover to Authorized Custodian in Hisab Kitab)',
      targetSheetsMirrored: [
        '2026 Fees Received Form -> NEW & DUE (Physical Cash Receipts)',
        '2026 Fees Received Form -> Exp (9 Specific Branch Expense Categories & Cash Settlements)',
        'Hisab Kitab -> Cash Len Den & Custodian Tabs (Shankar / Rakesh / Anand / Zahid / Bank)',
        'Samyak One Portal Hub -> Payment_Hisab_Watchlist'
      ],
      issueGuards4: [
        { code: 'SLA_SAME_DAY_6PM_SETTLEMENT', rule: 'Physical cash collected must be deposited in Bank or handed to an authorized custodian by 6:00 PM (target end-of-day Branch Cash = ₹0).' },
        { code: 'DENOMINATION_VS_RECEIPT_CHECK', rule: 'Physical note counter (₹500/₹200/₹100/₹50/₹20/₹10) must equal the selected unsettled cash receipts or partial settlement amount.' },
        { code: 'CUSTODIAN_TWO_WAY_ACK', rule: 'Cash handover stays Marked Pending Custodian Verification until verified against Hisab Kitab / Bank Deposit slip.' },
        { code: 'NEGATIVE_OR_MISMATCH_HOLD', rule: 'Any negative balance or receipt-vs-deposit mismatch automatically raises an Accounts Discrepancy Flag without altering historical fee rows.' }
      ]
    });
  });

  // 11. Universal Chronological Student Timeline (Merges Admission + Receipts + All 4 Dept Desks + 360 Actions + WA + Corrections)
  app.get('/api/v83/student-timeline/:enrolmentId', (req, res) => {
    const viewer = resolveViewerV830(req, null, samyakV700);
    const p360 = buildStudent360ProfileV830(req.params.enrolmentId, viewer, { samyakV700, samyakV735, v760Engine, samyakV800 });
    if (!p360.ok) return res.status(p360.status || 404).json(p360);
    const s = p360.student;
    const eidLow = cleanLow(s.enrolmentId);
    const events = [];

    if (s.admissionDate) {
      events.push({
        tsIst: s.admissionDate + ' 10:00 IST',
        dept: 'ADMISSION',
        actor: s.counselor || 'Branch Counselor',
        title: `Enrolled in ${s.course}`,
        detail: `Branch: ${s.branch} · Net Agreed Fee: ₹${Number(s.totalFeeRs || 0).toLocaleString('en-IN')}`
      });
    }
    for (const rc of (p360.receipts || [])) {
      events.push({
        tsIst: cleanStr(rc.date) + ' 12:00 IST',
        dept: 'FEE_RECEIPT',
        actor: rc.collectedBy || 'Branch Desk',
        title: `${rc.type}: ₹${Number(rc.amountRs || 0).toLocaleString('en-IN')} (${rc.mode})`,
        detail: `Ref: ${rc.receiptNo} · Status: ${rc.verifiedStatus}`
      });
    }
    const seenTl = new Set();
    const pushDeskEv = (tsRaw, deptTag, actorRaw, titleTxt, detailTxt) => {
      const tsClean = cleanStr(tsRaw);
      const detClean = cleanStr(detailTxt);
      if (!detClean) return;
      const sig = `${tsClean}|${deptTag}|${titleTxt}|${detClean}`;
      if (seenTl.has(sig)) return;
      seenTl.add(sig);
      events.push({
        tsIst: tsClean || (s.admissionDate ? s.admissionDate + ' 11:00 IST' : nowIstStampV830()),
        dept: deptTag,
        actor: cleanStr(actorRaw || 'Portal Team'),
        title: cleanStr(titleTxt || 'Working Update'),
        detail: detClean
      });
    };
    const fd4 = p360.fourDesks || {};
    for (const h of (fd4.workingHistory || [])) {
      pushDeskEv(h.tsIst || h.ts, cleanStr(h.dept || 'DESK') + '_DESK', h.staffName || h.staff, h.fieldUpdated || 'Team Log', h.newValue);
    }
    if (samyakV800 && samyakV800.STATE_V800 && Array.isArray(samyakV800.STATE_V800.deptLogs)) {
      for (const lg of samyakV800.STATE_V800.deptLogs) {
        if (cleanLow(lg.enrolmentId) === eidLow) {
          pushDeskEv(lg.tsIst || lg.ts, cleanStr(lg.dept || 'DESK') + '_DESK', lg.staffName || lg.staff, `Updated ${cleanStr(lg.fieldUpdated || lg.columnUpdated || 'Status')}`, lg.newValue);
        }
      }
    }
    const cd4 = fd4.counselorDesk || {};
    const dd4 = fd4.dueDesk || {};
    const ad4 = fd4.auditDesk || {};
    const fbd4 = fd4.feedbackDesk || {};
    if (cd4.dueComments || cd4.comments || cd4.counselorConf) {
      pushDeskEv(cd4.lastUpdatedAtIst || cd4.updatedOn || cd4.lastCalledOn, 'COUNSELOR_DESK', cd4.dueCalledBy || s.counselor, 'Counselor Desk Snapshot', [cd4.counselorConf, cd4.pctCourse ? `${cd4.pctCourse} Course` : '', cd4.dueComments || cd4.comments].filter(Boolean).join(' · '));
    }
    if (dd4.dueComments || dd4.expertConf) {
      pushDeskEv(dd4.lastUpdatedAtIst || dd4.lastCalledOn, 'DUE_DESK', dd4.expertName || dd4.dueCalledBy || 'Due Team', 'Due Team Snapshot', [dd4.expertConf, dd4.followUpDate ? `Next: ${dd4.followUpDate}` : '', dd4.dueComments].filter(Boolean).join(' · '));
    }
    if (ad4.importantNotes || ad4.auditedBy) {
      pushDeskEv(ad4.lastUpdatedAtIst || ad4.dateAndNotes, 'AUDIT_DESK', ad4.auditedBy || 'Audit Team', `Audit Snapshot (${ad4.auditStatus || 'VERIFIED'})`, ad4.importantNotes || ad4.dateAndNotes);
    }
    if (fbd4.comments || fbd4.overallFb) {
      pushDeskEv(fbd4.lastUpdatedAtIst || fbd4.calledOn, 'FEEDBACK_DESK', fbd4.expert || 'Feedback Desk', 'Feedback Snapshot', [fbd4.overallFb, fbd4.classStatus, fbd4.comments].filter(Boolean).join(' · '));
    }
    for (const act of (p360.actionHistory || [])) {
      events.push({
        tsIst: cleanStr(act.createdAtIst || nowIstStampV830()),
        dept: 'STUDENT_360',
        actor: cleanStr(act.actorName || act.actorEmail || 'Staff'),
        title: cleanStr(act.actionType),
        detail: cleanStr(act.note)
      });
    }
    for (const wa of STATE_V830.waDispatches) {
      if (cleanLow(wa.enrolmentId) === eidLow) {
        events.push({
          tsIst: cleanStr(wa.createdAtIst),
          dept: 'WHATSAPP',
          actor: cleanStr(wa.actorEmail),
          title: `Sent Official WhatsApp (${wa.templateId})`,
          detail: `Recipient: ${wa.recipientName || s.studentName}`
        });
      }
    }
    if (v760Engine && v760Engine.STATE_V760 && v760Engine.STATE_V760.correctionsById) {
      for (const cr of v760Engine.STATE_V760.correctionsById.values()) {
        if (cleanLow(cr.enrolmentId) === eidLow) {
          events.push({
            tsIst: cleanStr(cr.timestampIst || cr.createdAtIst || '2026-12-07'),
            dept: 'CORRECTION',
            actor: cleanStr(cr.requesterName || cr.requesterEmail || 'Staff'),
            title: `${cr.fieldLabel || cr.category || 'Correction'} (${cr.status})`,
            detail: `${cr.oldValue ? cr.oldValue + ' -> ' : ''}${cr.newValue || ''} · ${cr.reason || ''}`
          });
        }
      }
    }

    events.sort((a, b) => String(b.tsIst || '').localeCompare(String(a.tsIst || '')));
    return res.json({
      ok: true,
      enrolmentId: s.enrolmentId,
      studentName: s.studentName,
      totalEvents: events.length,
      timeline: events
    });
  });

  // 8b. Spreadsheet Multi-Cell Quick-Edit Batch Save in Students (v9.2.0: Up to 250 Rows + Due Expert Conf + Audit Status + Sheets Outbox Sync!)
  app.post('/api/v83/students/batch-quick-edit', async (req, res) => {
    const body = req.body || {};
    const viewer = resolveViewerV830(req, body, samyakV700);
    const edits = Array.isArray(body.edits) ? body.edits : [];
    if (!edits.length) return res.status(400).json({ ok: false, error: 'No student quick-edits supplied.' });

    // Hard Financial Firewall on Quick-Edit Grid
    const forbiddenFeeKeys = ['totalFeeRs', 'paidFeeRs', 'balanceDueRs', 'netTotalFeeRs', 'grossBookedFee', 'discountAmount'];
    for (const ed of edits) {
      if (!ed || typeof ed !== 'object') continue;
      for (const fk of forbiddenFeeKeys) {
        if (ed[fk] !== undefined) {
          return res.status(403).json({
            ok: false,
            error: `Hard Financial Firewall: Financial field "${fk}" cannot be edited in Quick-Edit Grid. Submit a Fee Receipt or Correction Request.`
          });
        }
      }
    }

    const canAuditFields = Boolean(viewer.isCmd || viewer.isSubAdmin || viewer.isAudit || viewer.isAccounts || /audit|account|admin|cmd/i.test(cleanStr(viewer.role)));
    const dryRun = isSanityDryRunV830(req, body);
    const stampIst = nowIstStampV830();
    const applied = [];
    const dueOutboxBatch = [];
    const auditOutboxBatch = [];
    const counsOutboxBatch = [];

    const fastActiveByLow = new Map(samyakV700.buildFallbackSeedStudentsV700(false).map(st => [cleanLow(st.enrolmentId), st]));
    for (const ed of edits.slice(0, 250)) {
      const eid = cleanStr(ed.enrolmentId);
      const eidLow = cleanLow(eid);
      if (!eidLow) continue;
      const fastHit = fastActiveByLow.get(eidLow);
      const found = fastHit
        ? { stu: fastHit, rawAct: (samyakV700.ACTIVE_TRUTH_BY_ID_V734 && samyakV700.ACTIVE_TRUTH_BY_ID_V734.get(eidLow)) || null }
        : lookupNormalizedStudentV830(eid, { samyakV700, samyakV735, v760Engine });
      if (!found) continue;
      const { stu, rawAct } = found;
      const canEditQe = samyakV700 && typeof samyakV700.canViewerAccessStudentWithXferV835 === 'function'
        ? samyakV700.canViewerAccessStudentWithXferV835(viewer, stu.branch)
        : (viewer.canViewAllBranches || !(Array.isArray(viewer.allowedBranches) && viewer.allowedBranches.length) || samyakV700.branchMatchesAllowedV733(stu.branch, viewer.allowedBranches));
      if (!canEditQe) continue;
      if (!dryRun) {
        const curQe = STATE_V830.quickEditsByEnrol.get(eidLow) || {};
        if (ed.faculty != null) {
          curQe.faculty = cleanStr(ed.faculty);
          if (rawAct) rawAct.f = curQe.faculty;
        }
        if (ed.batchSlot != null) curQe.batchSlot = cleanStr(ed.batchSlot);
        if (ed.followUpDate != null) curQe.followUpDate = cleanStr(ed.followUpDate);
        if (ed.notes != null) curQe.notes = cleanStr(ed.notes);
        if (ed.dueExpertConf != null) curQe.dueExpertConf = cleanStr(ed.dueExpertConf);
        if (ed.auditStatus != null && canAuditFields) curQe.auditStatus = cleanStr(ed.auditStatus);
        curQe.updatedBy = viewer.email;
        curQe.updatedAtIst = stampIst;
        STATE_V830.quickEditsByEnrol.set(eidLow, curQe);

        if (global.__SAMYAK_V800_DEPT_OVERLAY_BY_ID) {
          const curOv = global.__SAMYAK_V800_DEPT_OVERLAY_BY_ID.get(eidLow) || { counselor: {}, due: {}, feedback: {}, audit: {}, profile: {}, history: [] };
          curOv.profile = Object.assign({}, curOv.profile);
          if (ed.faculty != null && cleanStr(ed.faculty)) curOv.profile.faculty = cleanStr(ed.faculty);
          if (ed.batchSlot != null && cleanStr(ed.batchSlot)) curOv.profile.batchSlot = cleanStr(ed.batchSlot);

          if (ed.dueExpertConf != null || ed.dueComments != null) {
            curOv.due = Object.assign({}, curOv.due, {
              expertName: cleanStr(viewer.displayName || viewer.email),
              lastCalledOn: stampIst,
              lastUpdatedAtIst: stampIst
            });
            if (ed.dueExpertConf != null) curOv.due.expertConf = cleanStr(ed.dueExpertConf);
            if (ed.dueComments != null || ed.notes != null) curOv.due.dueComments = cleanStr(ed.dueComments != null ? ed.dueComments : ed.notes);
            if (ed.followUpDate != null) curOv.due.followUpDate = cleanStr(ed.followUpDate).slice(0, 10);
            dueOutboxBatch.push({ enrolmentId: stu.enrolmentId, studentName: stu.studentName, branch: stu.branch, desk: 'DUE', updates: Object.assign({ faculty: curOv.profile.faculty }, curOv.due) });
          } else if (ed.notes != null || ed.followUpDate != null || ed.counselorConf != null) {
            curOv.counselor = Object.assign({}, curOv.counselor, {
              lastCalledOn: stampIst,
              updatedOn: stampIst,
              lastUpdatedAtIst: stampIst
            });
            if (ed.followUpDate != null) curOv.counselor.followUpDate = cleanStr(ed.followUpDate).slice(0, 10);
            if (ed.notes != null) curOv.counselor.comments = cleanStr(ed.notes);
            if (ed.counselorConf != null) curOv.counselor.counselorConf = cleanStr(ed.counselorConf);
            counsOutboxBatch.push({ enrolmentId: stu.enrolmentId, studentName: stu.studentName, branch: stu.branch, desk: 'COUNSELOR', updates: Object.assign({ faculty: curOv.profile.faculty }, curOv.counselor) });
          }

          if (ed.auditStatus != null && canAuditFields) {
            curOv.audit = Object.assign({}, curOv.audit, {
              auditStatus: cleanStr(ed.auditStatus),
              auditedBy: cleanStr(viewer.displayName || viewer.email),
              lastUpdatedAtIst: stampIst,
              dateAndNotes: `${stampIst} · ${cleanStr(viewer.displayName || viewer.email)}`
            });
            if (ed.importantNotes != null || (ed.notes != null && ed.dueExpertConf == null)) {
              curOv.audit.importantNotes = cleanStr(ed.importantNotes != null ? ed.importantNotes : ed.notes);
            }
            auditOutboxBatch.push({ enrolmentId: stu.enrolmentId, studentName: stu.studentName, branch: stu.branch, desk: 'AUDIT', updates: Object.assign({ faculty: curOv.profile.faculty }, curOv.audit) });
          }
          global.__SAMYAK_V800_DEPT_OVERLAY_BY_ID.set(eidLow, curOv);
        }
      }
      applied.push({
        enrolmentId: stu.enrolmentId,
        faculty: cleanStr(ed.faculty != null ? ed.faculty : stu.faculty),
        batchSlot: cleanStr(ed.batchSlot != null ? ed.batchSlot : stu.batchSlot),
        followUpDate: cleanStr(ed.followUpDate != null ? ed.followUpDate : ''),
        dueExpertConf: cleanStr(ed.dueExpertConf != null ? ed.dueExpertConf : ''),
        auditStatus: (ed.auditStatus != null && canAuditFields) ? cleanStr(ed.auditStatus) : '',
        notes: cleanStr(ed.notes != null ? ed.notes : '')
      });
    }

    if (!dryRun && applied.length) {
      if (samyakV700 && typeof samyakV700.invalidateStudentSeedCacheV735 === 'function') {
        samyakV700.invalidateStudentSeedCacheV735();
      }
      const pool = typeof getPool === 'function' ? getPool() : null;
      if (typeof global.__SAMYAK_V920_ENQUEUE_BATCH_DEPT_OUTBOX === 'function') {
        if (dueOutboxBatch.length) global.__SAMYAK_V920_ENQUEUE_BATCH_DEPT_OUTBOX(pool, { desk: 'DUE', entries: dueOutboxBatch, staffName: viewer.displayName || viewer.email, staffEmail: viewer.email }).catch(() => {});
        if (auditOutboxBatch.length) global.__SAMYAK_V920_ENQUEUE_BATCH_DEPT_OUTBOX(pool, { desk: 'AUDIT', entries: auditOutboxBatch, staffName: viewer.displayName || viewer.email, staffEmail: viewer.email }).catch(() => {});
        if (counsOutboxBatch.length) global.__SAMYAK_V920_ENQUEUE_BATCH_DEPT_OUTBOX(pool, { desk: 'COUNSELOR', entries: counsOutboxBatch, staffName: viewer.displayName || viewer.email, staffEmail: viewer.email }).catch(() => {});
      }
    }

    return res.json({
      ok: true,
      dryRunIsolated: dryRun,
      maxBatchRows: 250,
      updatedCount: applied.length,
      applied
    });
  });
}

module.exports = {
  STATE_V830,
  seedSatV830,
  todayIstYmdV830,
  nowIstStampV830,
  ensureV830Tables,
  runInboundSheetsToSqlDeltaPullV830,
  buildStudent360ProfileV830,
  mountV830Routes
};
