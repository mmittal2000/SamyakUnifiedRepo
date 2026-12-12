'use strict';

const HUBS_27_SET = new Set([
  'rj - jaipur - gopalpura', 'rj - jaipur - pratap nagar', 'rj - jaipur - vidhyadhar nagar',
  'rj - jaipur - vaishali nagar', 'rj - kota - talwandi', 'rj - jaipur - raja park',
  'dl - delhi - kalkaji', 'rj - jaipur - jagatpura', 'rj - jaipur - jhotwara',
  'rj - jaipur - mansarovar', 'rj - jaipur - brahmpuri', 'rj - kota - borkheda',
  'rj - kota - gumanpura', 'rj - jaipur - niwaru road', 'rj - jaipur - sodala',
  'gj - ahmedabad - south bopal', 'rj - jaipur - muhana', 'rj - jaipur - malviya nagar',
  'rj - jaipur - murlipura', 'rj - jaipur - banipark', 'rj - jaipur - sirsi road',
  'rj - jaipur - hathoj', 'mh - pune - lohegaon', 'rj - kota - station road',
  'rj - jaipur - sanganer', 'rj - jaipur - bhankrota', 'rj - dausa - agra road'
]);

const CLOSED_RE = /patrakar|c[\s\-]*scheme|dcm\s*ajmer|mira\s*road|ratanada|vatika/i;

function normKey(s) {
  return String(s || '').trim().toLowerCase().replace(/\s*-\s*/g, ' - ').replace(/\s+/g, ' ');
}

function shortBranch(s) {
  return String(s || '').replace(/^#\d+\s+/, '').replace(/\s*\u2022\s*Rev[\s\S]*$/i, '').replace(/^[A-Z]{2}\s*-\s*/i, '').trim();
}

function fmtInr(n) {
  const v = Math.round(Number(n) || 0);
  return (v < 0 ? '-\u20B9' : '\u20B9') + Math.abs(v).toLocaleString('en-IN');
}

function isBrandOwnedUser(user, perf) {
  if (user && /PARTNER|FRANCHISE/i.test(String(user.role || ''))) return false;
  if (user) {
    const em = String(user.email || '').trim().toLowerCase();
    if (['mmittal2000@gmail.com', 'manish.mittal@samyakinfotech.com', 'cmd@samyakinfotech.com', 'vault.admin@samyakinfotech.com', 'vault.admin@samyakportal.com'].includes(em)) {
      return true;
    }
    const role = String(user.role || '').trim().toUpperCase();
    if (user.canViewAllBranches || ['SUPERADMIN', 'SUB-ADMIN', 'SUBADMIN', 'HQ', 'ADMIN', 'HEAD OFFICE'].includes(role) || /DUE|AUDIT|ACCOUNTS/.test(role)) {
      return true;
    }
    const allowed = Array.isArray(user.allowedBranches) ? user.allowedBranches : [];
    for (const b of allowed) {
      const k = normKey(b);
      if (k === 'all' || k === 'head office' || k === 'ho' || HUBS_27_SET.has(k)) return true;
    }
    return false;
  }
  if (perf && perf.ownershipAccess && typeof perf.ownershipAccess.canSeeBrandOwned === 'boolean') {
    return Boolean(perf.ownershipAccess.canSeeBrandOwned);
  }
  return false;
}

function compareBoRows(a, b) {
  const incDiff = (Number(b.incentiveRs) || 0) - (Number(a.incentiveRs) || 0);
  if (incDiff !== 0) return incDiff;
  const revDiff = (Number(b.amtRs !== undefined ? b.amtRs : b._amt) || 0) - (Number(a.amtRs !== undefined ? a.amtRs : a._amt) || 0);
  if (revDiff !== 0) return revDiff;
  const opsDiff = ((Number(b.admCount) || 0) + (Number(b.dueCount) || 0)) - ((Number(a.admCount) || 0) + (Number(a.dueCount) || 0));
  if (opsDiff !== 0) return opsDiff;
  return (Number(b.monthlyBenchmarkRs || b.benchmarkRs) || 0) - (Number(a.monthlyBenchmarkRs || a.benchmarkRs) || 0);
}

function comparePartnerRows(a, b) {
  const revDiff = (Number(b.amtRs !== undefined ? b.amtRs : b._amt) || 0) - (Number(a.amtRs !== undefined ? a.amtRs : a._amt) || 0);
  if (revDiff !== 0) return revDiff;
  return ((Number(b.admCount) || 0) + (Number(b.dueCount) || 0)) - ((Number(a.admCount) || 0) + (Number(a.dueCount) || 0));
}

function sanitizePerfObject(p, user) {
  if (!p || typeof p !== 'object') return p;
  const canBo = isBrandOwnedUser(user, p);
  p.defaultPeriod = 'currentMonth';
  p.defaultIncTab = 'currentMonth';
  p.defaultGamTab = 'currentMonth';
  p.defaultBranchFilter = canBo ? 'BO' : 'ALL';
  if (!p.ownershipAccess) p.ownershipAccess = {};
  p.ownershipAccess.canSeeBrandOwned = canBo;

  if (p.periods && typeof p.periods === 'object') {
    for (const pk of ['today', 'thisWeek', 'currentMonth', 'lastMonth']) {
      if (!Array.isArray(p.periods[pk])) continue;
      let arr = p.periods[pk].filter(r => r && !CLOSED_RE.test(String(r.branch || '')));
      if (canBo) {
        arr = arr.map(r => ({ ...r }));
        arr.sort(compareBoRows);
        arr.forEach((r, idx) => { r.rank = idx + 1; });
      } else {
        arr = arr.map(r => {
          const copy = { ...r };
          delete copy.isBrandOwned;
          delete copy.benchmarkRs;
          delete copy.monthlyBenchmarkRs;
          delete copy.proRataBenchmarkRs;
          delete copy.pctAchievedAbs;
          delete copy.pctAchievedProRata;
          delete copy.pctFromBenchmarkAbs;
          delete copy.pctFromBenchmarkProRata;
          delete copy.amountLeftAbsRs;
          delete copy.amountLeftProRataRs;
          delete copy.surplusAbsRs;
          delete copy.surplusProRataRs;
          delete copy.incentiveRs;
          return copy;
        });
        arr.sort(comparePartnerRows);
        arr.forEach((r, idx) => { r.rank = idx + 1; });
      }
      p.periods[pk] = arr;
    }

    if (!p.summary) p.summary = {};
    const topLabel = (pk) => {
      const list = p.periods[pk] || [];
      const pool = canBo ? list.filter(x => HUBS_27_SET.has(normKey(x.branch)) || x.isBrandOwned) : list;
      if (!pool.length) return '\u2014';
      const w = pool[0];
      const sb = shortBranch(w.branch);
      if (canBo && (Number(w.incentiveRs) || 0) > 0) return sb + ' (' + fmtInr(w.incentiveRs) + ' Inc)';
      if (canBo && (Number(w.amtRs) || 0) > 0) return sb + ' (' + fmtInr(w.amtRs) + ')';
      return sb;
    };
    p.summary.topCurMonth = topLabel('currentMonth');
    p.summary.topLastMonth = topLabel('lastMonth');
    p.summary.topThisWeek = topLabel('thisWeek');
    p.summary.topToday = topLabel('today');
    const addCur = p.addedByRankings && p.addedByRankings.currentMonth && (p.addedByRankings.currentMonth.byMoney || p.addedByRankings.currentMonth.byCount);
    if (Array.isArray(addCur) && addCur.length) {
      p.summary.topAddedCurMonth = addCur[0].name + ' (' + addCur[0].count + ' Adm)';
      p.summary.topAddedWeek = p.summary.topAddedCurMonth;
    }
  }

  if (!canBo) {
    p.incentives = null;
    delete p.isFounderBenchmarkOwner;
    delete p.canSeeBenchmarkAnalytics;
    delete p.executiveSalesSplit;
    delete p.founderQuickSummary;
  }
  return p;
}

function sanitizePerfHomeResponse(resp, user) {
  if (!resp || typeof resp !== 'object') return resp;
  if (resp.perf) sanitizePerfObject(resp.perf, user);
  return resp;
}

function sanitizeLoginPayload(loginRes) {
  if (!loginRes || typeof loginRes !== 'object') return loginRes;
  const u = loginRes.user || null;
  if (loginRes.perfHome && loginRes.perfHome.perf) {
    sanitizePerfObject(loginRes.perfHome.perf, u);
  }
  if (loginRes.perf) {
    sanitizePerfObject(loginRes.perf, u);
  }
  return loginRes;
}

module.exports = { sanitizePerfHomeResponse, sanitizeLoginPayload, sanitizePerfObject, isBrandOwnedUser };
