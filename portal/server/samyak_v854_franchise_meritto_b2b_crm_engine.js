'use strict';

/**
 * ============================================================================
 * SAMYAK ONE PORTAL — UNIFIED MASTER v8.5.5
 * FRANCHISE LEADS CRM & 1-TO-1 MERITTO B2B MAPPER + FULL TIMELINE ENGINE
 * ============================================================================
 * 1. Native .XLSX, .ZIP, .CSV & .TSV Upload Parser (Zero External Dependencies)
 * 2. Interactive 1-to-1 Visual Column Mapper + `Assigned To` User Mapper +
 *    `Source` Verbatim/Custom Mapper + `Stage` Mapper (Saves Default Rules!)
 * 3. 100% Meritto Detail Preservation (`merittoLeadId`, `merittoRawOwner`,
 *    `merittoRawSource`, `secondarySource`, `tertiarySource`, `medium`,
 *    `campaign`, `merittoRawStage`, `merittoScore`, `verificationStatus`,
 *    `counselledBy`, `createdBy`, `occupation`, `howSoon`, `pinCode`,
 *    `outboundCalls`, `inboundCalls`, + 100% `customFields` JSONB!)
 * 4. Multi-File & Multi-Row Full Meritto 360° Timeline Stitcher:
 *    - Reconstructs Registration + Assignment + Multi-Column Notes + Follow-Ups
 *      from Meritto Leads Export
 *    - Stitches multi-row Meritto Follow-Up Reports, Activity/Note Logs &
 *      Telephony Call Logs (.mp3 recording URLs, duration, disposition, actor)
 *      by `Meritto Lead ID` OR `10-Digit Mobile` in chronological order!
 *    - Deep Meritto REST API Puller (`/lead/v1/list` + `/telephony/v1/callLogs`)
 * ============================================================================
 */

const fs = require('fs');
const path = require('path');
const https = require('https');

/**
 * v12.1.70 (Dev · Portal Issues › Franchise R103): follow-up DATE window for the quick filters.
 * Returns { from, to } (IST YYYY-MM-DD) for YESTERDAY / LAST_7_DAYS / LAST_15_DAYS / LAST_30_DAYS / CUSTOM, else null.
 * "Last N days" counts today (Last 7 = today and the 6 days before), the same as the Registration Date presets.
 */
function FU_RANGE_V12170(filter, todayYmd, addDays, fuFrom, fuTo) {
  const f = String(filter || '').toUpperCase();
  const ymd = /^\d{4}-\d{2}-\d{2}$/;
  if (f === 'YESTERDAY') { const y = addDays(todayYmd, -1); return { from: y, to: y }; }
  const m = /^LAST_(7|15|30)_DAYS$/.exec(f);
  if (m) return { from: addDays(todayYmd, -(Number(m[1]) - 1)), to: todayYmd };
  if (f === 'CUSTOM') {
    const a = ymd.test(fuFrom || '') ? fuFrom : '';
    const b = ymd.test(fuTo || '') ? fuTo : '';
    if (!a && !b) return null;
    const from = a || '0000-01-01'; const to = b || '9999-12-31';
    return from <= to ? { from, to } : { from: to, to: from };
  }
  return null;
}
const merittoMapperV855 = require('./meritto_xlsx_zip_mapper_v855');
const samyakV930 = require('./samyak_v930_franchise_complete_portal_issues_engine');
let seedAfrozMetaDec2026V1061 = null;
try { seedAfrozMetaDec2026V1061 = require('./seed_afroz_meta_dec2026_v1061.json'); } catch (_eAfMeta) {}
// v12.1.43 P0-1/P0-2: intake dead-letter + safe lead ids + last_activity_at sort
const intakeGuardV12143 = require('./samyak_v12143_franchise_intake_guard');

function cleanStr(v) {
  return String(v == null ? '' : v).trim();
}
function cleanLow(v) {
  return cleanStr(v).toLowerCase();
}
function nowIstStrV854() {
  return new Date(Date.now() + 330 * 60 * 1000).toISOString().slice(0, 19).replace('T', ' ') + ' IST';
}
function todayIstYmdV854() {
  return new Date(Date.now() + 330 * 60 * 1000).toISOString().slice(0, 10);
}
function cleanMob10V854(val) {
  let s = cleanStr(val);
  if (/^[+-]?\d+(?:\.\d+)?[eE][+-]?\d+$/.test(s)) {
    const n = Number(s);
    if (Number.isFinite(n)) s = String(Math.round(n));
  }
  if (s.endsWith('.0')) s = s.slice(0, -2);
  const m = s.match(/(?:\+?91[\s-]?)?([6-9]\d{4}[\s-]?\d{5})/);
  if (m) {
    const d = m[1].replace(/\D/g, '');
    if (d.length === 10) return d;
  }
  let digits = s.replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) digits = digits.slice(2);
  else if (digits.length === 11 && digits.startsWith('0')) digits = digits.slice(1);
  if (digits.length === 10 && /^[6-9]/.test(digits)) return digits;
  return '';
}
function maskMobV854(mob10) {
  const d = cleanStr(mob10).replace(/\D/g, '');
  if (d.length >= 4) return '••••••' + d.slice(-4);
  return '••••••0000';
}
function isSanityDryRunV854(req, body) {
  if (String((req && req.headers && req.headers['x-samyak-sanity-dryrun']) || '') === '1') return true;
  if (body && (body.dryRun === true || body._sanityDryRun === true || body.sanityDryRun === true)) return true;
  return false;
}

function epochSecToIstV9995(epVal, includeTime = true) {
  const n = Math.floor(Number(epVal));
  if (!Number.isFinite(n) || n < 1200000000) return '';
  const ms = n > 100000000000 ? n : n * 1000;
  const ist = new Date(ms + 330 * 60 * 1000).toISOString();
  return includeTime ? ist.slice(0, 19).replace('T', ' ') + ' IST' : ist.slice(0, 10);
}

function epochSecToHumanIstV9995(epVal) {
  const n = Math.floor(Number(epVal));
  if (!Number.isFinite(n) || n < 1200000000) return '';
  const ms = n > 100000000000 ? n : n * 1000;
  const d = new Date(ms + 330 * 60 * 1000);
  const mons = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const dd = String(d.getUTCDate()).padStart(2, '0');
  const mon = mons[d.getUTCMonth()] || 'Jan';
  const yr = d.getUTCFullYear();
  let hh = d.getUTCHours();
  const ap = hh >= 12 ? 'PM' : 'AM';
  hh = hh % 12 || 12;
  const mi = String(d.getUTCMinutes()).padStart(2, '0');
  return `${dd} ${mon} ${yr} ${String(hh).padStart(2, '0')}:${mi} ${ap}`;
}

function normalizeDateOrTsV855(val, includeTime = false) {
  const s = cleanStr(val);
  if (!s || s === '0') return '';
  if (/^1[456789]\d{8}(?:\d{3})?$/.test(s)) {
    return epochSecToIstV9995(s, includeTime);
  }
  if (/^\d{5}(\.\d+)?$/.test(s)) {
    const num = Number(s);
    if (num >= 40000 && num <= 55000) {
      const iso = new Date(Math.round((num - 25569) * 86400 * 1000)).toISOString();
      return includeTime ? iso.slice(0, 16).replace('T', ' ') + ' IST' : iso.slice(0, 10);
    }
  }
  // YYYY-MM-DD [HH:MM[:SS]]
  const mIso = s.match(/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})(?:[T\s]+(\d{1,2}:\d{2}(?::\d{2})?))?/);
  if (mIso) {
    const ymd = `${mIso[1]}-${String(mIso[2]).padStart(2, '0')}-${String(mIso[3]).padStart(2, '0')}`;
    if (includeTime && mIso[4]) return `${ymd} ${mIso[4]} IST`;
    return includeTime ? `${ymd} 11:00 IST` : ymd;
  }
  // DD/MM/YYYY or MM/DD/YYYY or DD-MM-YYYY [HH:MM]
  const mSl = s.match(/^(\d{1,2})[-/](\d{1,2})[-/](\d{2,4})(?:[\s,]+(\d{1,2}:\d{2}(?::\d{2})?(?:\s*[APMapm]{2})?))?/);
  if (mSl) {
    let a = parseInt(mSl[1], 10);
    let b = parseInt(mSl[2], 10);
    let y = parseInt(mSl[3], 10);
    if (y < 100) y += 2000;
    // In India / Meritto exports, DD/MM/YYYY is standard when a <= 31 and b <= 12
    let da = a, mo = b;
    if (b > 12 && a <= 12) { mo = a; da = b; }
    if (y >= 2018 && y <= 2030 && mo >= 1 && mo <= 12 && da >= 1 && da <= 31) {
      const ymd = `${y}-${String(mo).padStart(2, '0')}-${String(da).padStart(2, '0')}`;
      return includeTime ? `${ymd} ${mSl[4] || '11:00'} IST` : ymd;
    }
  }
  // DD Mon YYYY [HH:MM]
  const mons = { jan: '01', feb: '02', mar: '03', apr: '04', may: '05', jun: '06', jul: '07', aug: '08', sep: '09', oct: '10', nov: '11', dec: '12' };
  const mMon = s.match(/^(\d{1,2})[-\s]+([A-Za-z]{3})[a-z]*[-\s,]*(\d{2,4})?(?:[\s,]+(\d{1,2}:\d{2}(?::\d{2})?(?:\s*[APMapm]{2})?))?/);
  if (mMon && mons[mMon[2].toLowerCase()]) {
    let y = mMon[3] ? parseInt(mMon[3], 10) : 2026;
    if (y < 100) y += 2000;
    const ymd = `${y}-${mons[mMon[2].toLowerCase()]}-${String(parseInt(mMon[1], 10)).padStart(2, '0')}`;
    return includeTime ? `${ymd} ${mMon[4] || '11:00'} IST` : ymd;
  }
  return includeTime ? s : s.slice(0, 10);
}

// Load seed datasets
const seedB2bV854 = (() => {
  try {
    return JSON.parse(fs.readFileSync(path.join(__dirname, 'seed_franchise_meritto_b2b_v854.json'), 'utf8'));
  } catch (_e) {
    return {
      version: 'v8.5.5-FALLBACK',
      merittoB2bContract: {},
      incentivePolicyMar2026: { slabs: [] },
      franchiseModels: [],
      masterDropdowns: { stages: [], subStages: [], sources: [], activeTeam: [] },
      battlecard: [],
      faqs: [],
      cityCapacity: [],
      runningTakeoverQuotes: [],
      schema: [],
      rows: []
    };
  }
})();

const activeBranchesSeedV750 = (() => {
  try {
    const d = JSON.parse(fs.readFileSync(path.join(__dirname, 'seed_active_india_branches_v750.json'), 'utf8'));
    return Array.isArray(d) ? d : (d.branches || d.items || []);
  } catch (_e) {
    return [];
  }
})();

const ACTIVE_TEAM_LIST_V854 = (seedB2bV854.masterDropdowns && seedB2bV854.masterDropdowns.activeTeam) || [
  { name: 'JP - Dev Rathore', email: 'rathoredev136@gmail.com', role: 'Franchise BDM & Onboarding Closer' },
  { name: 'JP - Shilpa Goyal', email: 'shilpagoyal511@gmail.com', role: 'Franchise BDM' },
  { name: 'JP - Gautam Jain', email: 'speedwapen@gmail.com', role: 'Franchise BDM' },
  { name: 'JP - Priyanka Joshi', email: 'pkg70431@gmail.com', role: 'Franchise BDM' },
  { name: 'JP - Komal Rathore', email: 'kanishkakanwar1122@gmail.com', role: 'Franchise BDM & Onboarding Closer' },
  { name: 'JP - Girish Goyal', email: 'ggoyal75top@gmail.com', role: 'Franchise Head / Meritto B2B Admin' },
  { name: 'JP - Karan Singh', email: 'karansin6563@gmail.com', role: 'Corporate Franchise Caller' },
  { name: 'JP - Monika Sain', email: 'monikasain223@gmail.com', role: 'Sub-Admin & CRM Operations' },
  { name: 'JP - Mahip Rathore', email: 'mahiprathore444@gmail.com', role: 'Projects & LOI Review' },
  { name: 'JP - Manish Mittal', email: 'mmittal2000@gmail.com', role: 'Founder & CMD' }
];

// v12.1.26 Strict 5-Person Franchise BDM Roster (ONLY Dev, Komal, Karan, Gautam, Shilpa)
const ROUND_ROBIN_BDMS_V854 = [
  { name: 'JP - Dev Rathore', email: 'rathoredev136@gmail.com', aliases: ['dev@samyakinfotech.com', 'partner@samyakinfotech.com', 'rathoredev136@gmail.com'] },
  { name: 'JP - Komal Rathore', email: 'kanishkakanwar1122@gmail.com', aliases: ['komal@samyakinfotech.com', 'komalkumawat96728@gmail.com', 'kanishkakanwar1122@gmail.com'] },
  { name: 'JP - Karan Singh', email: 'karansin6563@gmail.com', aliases: ['karan@samyakinfotech.com', 'karansin6563@gmail.com'] },
  { name: 'JP - Gautam Jain', email: 'speedwapen@gmail.com', aliases: ['gautam@samyakinfotech.com', 'gautamjain.prince@gmail.com', 'gautamjain.samyak@gmail.com', 'speedwapen@gmail.com'] },
  { name: 'JP - Shilpa Goyal', email: 'shilpagoyal511@gmail.com', aliases: ['shilpa@samyakinfotech.com', 'shilpagoyal.samyak@gmail.com', 'goyalshilpa859@gmail.com', 'shilpagoyal511@gmail.com'] }
];

const STRICT_FIVE_ROSTER_NAMES_V12126 = new Set(ROUND_ROBIN_BDMS_V854.map(m => cleanLow(m.name)));
const STRICT_FIVE_ROSTER_EMAILS_V12126 = new Set(ROUND_ROBIN_BDMS_V854.flatMap(m => [cleanLow(m.email), ...(m.aliases || []).map(cleanLow)]));

function resolveStrictFiveRosterMemberV12126(nameOrEmail) {
  const low = cleanLow(nameOrEmail);
  if (!low || low === 'unassigned') return null;
  for (const m of ROUND_ROBIN_BDMS_V854) {
    if (cleanLow(m.name) === low || cleanLow(m.email) === low || (m.aliases || []).some(a => cleanLow(a) === low)) return m;
    const shortN = cleanLow(m.name.replace(/^JP\s*-\s*/i, ''));
    const firstN = shortN.split(/\s+/)[0];
    if (low === shortN || low === firstN || low === `jp - ${firstN}`) return m;
  }
  return null;
}

function isStrictFiveRosterOwnerV12126(ownerName, ownerEmail) {
  return Boolean(resolveStrictFiveRosterMemberV12126(ownerEmail) || resolveStrictFiveRosterMemberV12126(ownerName));
}

const OWNER_TO_EMAIL_MAP_V854 = new Map();
const EMAIL_TO_OWNER_MAP_V854 = new Map();
for (const m of ACTIVE_TEAM_LIST_V854) {
  OWNER_TO_EMAIL_MAP_V854.set(cleanLow(m.name), cleanLow(m.email));
  const shortName = cleanLow(m.name.replace(/^[A-Z]+\s*-\s*/i, ''));
  if (shortName) OWNER_TO_EMAIL_MAP_V854.set(shortName, cleanLow(m.email));
  const firstWord = shortName.split(/\s+/)[0];
  if (firstWord) OWNER_TO_EMAIL_MAP_V854.set(firstWord, cleanLow(m.email));
  EMAIL_TO_OWNER_MAP_V854.set(cleanLow(m.email), m.name);
}
EMAIL_TO_OWNER_MAP_V854.set('girish.goyal@samyakinfotech.com', 'JP - Girish Goyal');
EMAIL_TO_OWNER_MAP_V854.set('projects@samyakinfotech.com', 'JP - Mahip Rathore');
EMAIL_TO_OWNER_MAP_V854.set('dev@samyakinfotech.com', 'JP - Dev Rathore');
EMAIL_TO_OWNER_MAP_V854.set('partner@samyakinfotech.com', 'JP - Dev Rathore');
EMAIL_TO_OWNER_MAP_V854.set('komal@samyakinfotech.com', 'JP - Komal Rathore');
EMAIL_TO_OWNER_MAP_V854.set('komalkumawat96728@gmail.com', 'JP - Komal Rathore');
EMAIL_TO_OWNER_MAP_V854.set('gautamjain.prince@gmail.com', 'JP - Gautam Jain');
EMAIL_TO_OWNER_MAP_V854.set('gautamjain.samyak@gmail.com', 'JP - Gautam Jain');
EMAIL_TO_OWNER_MAP_V854.set('shilpagoyal.samyak@gmail.com', 'JP - Shilpa Goyal');
EMAIL_TO_OWNER_MAP_V854.set('goyalshilpa859@gmail.com', 'JP - Shilpa Goyal');
OWNER_TO_EMAIL_MAP_V854.set('komal kanwar', 'kanishkakanwar1122@gmail.com');
OWNER_TO_EMAIL_MAP_V854.set('kanishka', 'kanishkakanwar1122@gmail.com');

const CITY_CAP_MAP_V854 = new Map();
for (const c of (seedB2bV854.cityCapacity || [])) {
  CITY_CAP_MAP_V854.set(cleanLow(c.city), c);
}
const TAKEOVER_BY_BRANCH_V854 = new Map();
for (const t of (seedB2bV854.runningTakeoverQuotes || [])) {
  TAKEOVER_BY_BRANCH_V854.set(cleanLow(t.branch), t);
}

const STAGE_AI_BASE_V854 = {
  DealDone: 99,
  HighInterest: 88,
  Interested: 76,
  'Good Lead': 74,
  Average: 58,
  Untouched: 62,
  Later: 48,
  NotPicked: 44,
  Misrouted: 20,
  NumberIssue: 12,
  Never: 10
};

function computeAiDealScoreV854(lead) {
  const merNum = parseInt(String(lead.merittoScore || '').replace(/\D/g, ''), 10);
  let sc = STAGE_AI_BASE_V854[lead.stage] || 55;
  if (Number.isFinite(merNum) && merNum > 0 && merNum <= 100) {
    sc = Math.round((sc * 0.7) + (merNum * 0.3));
  }
  if (lead.isHotTab) sc += 7;
  if (lead.budgetSlab && /12,00,000|13|15|25|31|50|75|mf|master/i.test(lead.budgetSlab)) sc += 6;
  if (lead.spaceReady && /yes|own|600|900|1000|250/i.test(lead.spaceReady)) sc += 5;
  if (/zoom|visit|loi|token/i.test(lead.subStage || '')) sc += 6;
  if (Number(lead.proposalSentCount || 0) > 0) sc += 3;
  return Math.max(5, Math.min(99, sc));
}

const MERITTO_OWNER_UUID_MAP_V9995 = new Map([
  ['66127c37511f437fb5923fec116b88b3', 'JP - Dev Rathore'],
  ['badb2cd749ec402eacf03c766feed6fd', 'JP - Dev Rathore'],
  ['80c1c23f385646a5a20ee9a4adc7468e', 'JP - Komal Rathore'],
  ['ae8630bd5ebd4342845d7c3e8af5eb84', 'JP - Shilpa Goyal'],
  ['824a3ca7be994d209b68a69784e16599', 'JP - Gautam Jain'],
  ['19b71fc23d4e4578b37c4c4eeec3aa19', 'JP - Karan Singh'],
  ['fad1460aaf1c4e37ae938df7ff4ec1fd', 'Ajeet Singh']
]);

function resolveMerittoOwnerUuidOrRawV9995(val) {
  if (Array.isArray(val)) val = val[0] || '';
  const s = cleanStr(val);
  if (!s) return '';
  const low = s.toLowerCase();
  if (MERITTO_OWNER_UUID_MAP_V9995.has(low)) return MERITTO_OWNER_UUID_MAP_V9995.get(low);
  if (/^[0-9a-f]{32}$/i.test(s)) return 'Unassigned';
  return s;
}

function normalizeOwnerInputV854(rawOwner, savedOwnerMap) {
  const s = resolveMerittoOwnerUuidOrRawV9995(rawOwner);
  if (!s || cleanLow(s) === 'unassigned') return { ownerName: 'Unassigned', ownerEmail: '', ownerActive: true };
  if (savedOwnerMap && savedOwnerMap[s]) {
    const target = cleanStr(savedOwnerMap[s]);
    if (target === 'AUTO_ROUND_ROBIN') {
      const rr = nextRoundRobinOwnerV854();
      return { ownerName: rr.name, ownerEmail: rr.email, ownerActive: true };
    }
    if (target === 'KEEP_AS_IN_MERITTO') {
      return { ownerName: s, ownerEmail: OWNER_TO_EMAIL_MAP_V854.get(cleanLow(s)) || '', ownerActive: OWNER_TO_EMAIL_MAP_V854.has(cleanLow(s)) };
    }
    if (target !== 'AUTO_DETECT') {
      return normalizeOwnerInputV854(target, null);
    }
  }
  const low = cleanLow(s);
  if (EMAIL_TO_OWNER_MAP_V854.has(low)) {
    return { ownerName: EMAIL_TO_OWNER_MAP_V854.get(low), ownerEmail: low, ownerActive: true };
  }
  if (OWNER_TO_EMAIL_MAP_V854.has(low)) {
    const em = OWNER_TO_EMAIL_MAP_V854.get(low);
    return { ownerName: EMAIL_TO_OWNER_MAP_V854.get(em) || s, ownerEmail: em, ownerActive: true };
  }
  for (const [k, em] of OWNER_TO_EMAIL_MAP_V854.entries()) {
    if (k.length >= 4 && low.includes(k)) {
      return { ownerName: EMAIL_TO_OWNER_MAP_V854.get(em) || s, ownerEmail: em, ownerActive: true };
    }
  }
  // Keep exact Meritto user name visible if not in active HO list!
  const cleanTitle = s.startsWith('Legacy - ') ? s : `Legacy - ${s}`;
  return { ownerName: cleanTitle, ownerEmail: '', ownerActive: false };
}

function normalizeStageInputV854(rawStage, notesHint, savedStageMap) {
  const rawTrim = cleanStr(rawStage);
  if (rawTrim && savedStageMap && savedStageMap[rawTrim] && savedStageMap[rawTrim] !== 'AUTO_DETECT') {
    return cleanStr(savedStageMap[rawTrim]);
  }
  const s = cleanLow(rawTrim);
  const c = cleanLow(notesHint);
  if (['dealdone', 'deal done', 'converted', 'closed won', 'won', 'loi signed', 'enrolled', 'application submitted'].includes(s)) return 'DealDone';
  if (['highinterest', 'high interest', 'highintrested', 'hot', 'hi interest', 'immediate', 'very interested', 'warm+', 'zoom scheduled', 'visit scheduled'].includes(s)) return 'HighInterest';
  if (['good lead', 'goodlead'].includes(s)) return 'Good Lead';
  if (['interested', 'warm', 'qualified', 'positive', 'proposal shared'].includes(s)) return 'Interested';
  if (['average', 'avg', 'ok', 'lo interest', 'in progress', 'follow up', 'followup', 'contacted'].includes(s)) return 'Average';
  if (['later', 'follow up later', 'future', '30 days', 'callback later', 'cold'].includes(s)) return 'Later';
  if (['notpicked', 'not picked', 'not picking', 'np', 'ringing', 'no answer', 'call back', 'busy', 'not reachable', 'rnr'].includes(s)) return 'NotPicked';
  if (['misrouted', 'student enquiry', 'job enquiry', 'wrong vertical'].includes(s)) return 'Misrouted';
  if (['numberissue', 'number issue', 'invalid', 'wrong number', 'switch off', 'out of service', 'does not exist'].includes(s)) return 'NumberIssue';
  if (['never', 'not interested', 'denied', 'lost', 'closed lost', 'junk', 'no chance', 'closed', 'dropped'].includes(s)) return 'Never';
  if (['untouched', 'new', 'fresh', 'unverified', 'verified', 'open', 'raw'].includes(s)) return 'Untouched';
  if (!s) {
    if (/zoom|visit|loi|token|100%/.test(c)) return 'HighInterest';
    if (/proposal|booklet|interested/.test(c)) return 'Interested';
    return 'Untouched';
  }
  return 'Average';
}

function inferSubStageV854(stage, subRaw, notesHint) {
  if (cleanStr(subRaw)) return cleanStr(subRaw);
  const c = cleanLow(notesHint);
  if (stage === 'DealDone') return 'LOI / Deal Closed';
  if (stage === 'Misrouted') return /trainer|faculty|job/.test(c) ? 'Trainer / Job Enquiry' : 'Student Course Enquiry';
  if (/zoom|video|founder call|google meet/.test(c)) return 'Zoom / Founder Call';
  if (/visit|coming/.test(c)) return 'Branch / HO Visit Planned';
  if (/loi|token|agreement/.test(c)) return 'LOI & Token Discussion';
  if (/proposal|propsal|booklet|brochure|shared detail|sent wa/.test(c)) return 'Proposal & ROI Shared';
  if (stage === 'NotPicked') return 'Ringing / Callback Pending';
  if (stage === 'Untouched') return 'Fresh 0-Call Queue';
  if (stage === 'Later') return 'Future Expansion Follow-Up';
  if (stage === 'Never') return 'Not Interested / Archived';
  if (stage === 'NumberIssue') return 'Invalid / Unreachable Number';
  return 'Active Qualification';
}

// ----------------------------------------------------------------------------
// 1. IN-MEMORY STORE + SAVED MERITTO MAPPING RULES
// ----------------------------------------------------------------------------
const STATE_V854 = {
  leadsById: new Map(),
  leadsByMob: new Map(),
  leadsByMerittoId: new Map(),
  leadsOrdered: [],
  nextSeq: 25000,
  onboardingHandoffQueue: [],
  savedMappings: {
    columnMap: {},
    timelineColumnMap: {},
    ownerValueMap: {},
    sourceValueMap: {},
    stageValueMap: {}
  },
  merittoB2bConfig: {
    accountName: 'SAMYAK IT SOLUTIONS PRIVATE LIMITED (B2B)',
    mouRef: 'MOU/25-26/001315',
    contractExpiryDate: '2026-12-09',
    merittoSubdomain: process.env.MERITTO_B2B_SUBDOMAIN || 'in4.nopaperforms.io',
    // v12.1.58: no credential literals in source. Keys come from env (Secret Manager mount
    // MERITTO_FRANCHISE_SECRET_KEY) or the franchise_b2b_meritto_config_v854 row loaded at boot.
    accessKey: process.env.MERITTO_B2B_ACCESS_KEY || '',
    secretKey: process.env.MERITTO_B2B_SECRET_KEY || process.env.MERITTO_FRANCHISE_SECRET_KEY || '',
    webhookToken: process.env.MERITTO_B2B_WEBHOOK_TOKEN || '',
    autoRoundRobin: true,
    roundRobinCursor: 0,
    coexistenceStatus: 'LIVE_MERITTO_DIRECT_API_ACTIVE',
    lastSyncIst: '2026-12-10 17:15:00 IST',
    lastSyncSummary: 'Direct Meritto B2B Live API Connected (Auto 360° Timeline Fetch + 10-Min Rolling Poller Active).',
    totalImportedBatches: 1,
    totalTimelineEventsStitched: 0
  },
  dbHydrated: false,
  dailyLoginsByDateIst: new Map(), // Map<YYYY-MM-DD, Map<canonicalEmail, firstLoginIstHhmm>>
  legacyPipelineMergedV12126: false
};

function currentIstHhmmV12126() {
  return new Date(Date.now() + 330 * 60 * 1000).toISOString().slice(11, 16); // 'HH:MM'
}

async function recordFranchiseDailyLoginV12126(pool, rawEmail, overrideIstHhmm) {
  const member = resolveStrictFiveRosterMemberV12126(rawEmail);
  if (!member) return null;
  const today = todayIstYmdV854();
  const hhmm = cleanStr(overrideIstHhmm) || currentIstHhmmV12126();
  const firstLoginIst = `${today} ${hhmm}:00 IST`;
  let dayMap = STATE_V854.dailyLoginsByDateIst.get(today);
  if (!dayMap) {
    dayMap = new Map();
    STATE_V854.dailyLoginsByDateIst.set(today, dayMap);
  }
  const existing = dayMap.get(member.email);
  if (!existing || hhmm < existing) {
    dayMap.set(member.email, hhmm);
  }
  if (pool && typeof pool.query === 'function') {
    await pool.query(
      `INSERT INTO franchise_daily_login_log_v12126 (member_email, member_name, login_date_ist, first_login_hhmm, first_login_ist)
       VALUES ($1, $2, $3, $4, $5)
       ON CONFLICT (member_email, login_date_ist) DO NOTHING`,
      [member.email, member.name, today, hhmm, firstLoginIst]
    ).catch(() => {});
  }
  return { email: member.email, name: member.name, loginDateIst: today, firstLoginHhmm: dayMap.get(member.email) };
}

async function getEligible11AmRoundRobinPoolV12126(pool, opts = {}) {
  const today = cleanStr(opts.dateIst) || todayIstYmdV854();
  const nowHhmm = cleanStr(opts.nowHhmmIst) || currentIstHhmmV12126();
  const forceBypass11AmGate = Boolean(opts.ignoreClockForTest);
  if (!forceBypass11AmGate && nowHhmm < '11:00') {
    return { eligible: [], reason: 'BEFORE_11AM_IST', nowHhmmIst: nowHhmm, todayIst: today };
  }
  let dayMap = STATE_V854.dailyLoginsByDateIst.get(today);
  if (!dayMap) {
    dayMap = new Map();
    STATE_V854.dailyLoginsByDateIst.set(today, dayMap);
  }
  if (pool && typeof pool.query === 'function') {
    const r = await pool.query(
      `SELECT member_email, first_login_hhmm FROM franchise_daily_login_log_v12126 WHERE login_date_ist = $1`,
      [today]
    ).catch(() => ({ rows: [] }));
    for (const row of (r.rows || [])) {
      const m = resolveStrictFiveRosterMemberV12126(row.member_email);
      if (m && row.first_login_hhmm) {
        const cur = dayMap.get(m.email);
        if (!cur || row.first_login_hhmm < cur) dayMap.set(m.email, row.first_login_hhmm);
      }
    }
  }
  // Strictly those among the 5 who logged in by 11:00 AM IST today
  const eligible = ROUND_ROBIN_BDMS_V854.filter(m => {
    const firstHhmm = dayMap.get(m.email);
    return Boolean(firstHhmm && firstHhmm <= '11:00');
  });
  return {
    eligible,
    reason: eligible.length ? 'OK_11AM_POOL' : 'ZERO_LOGGED_IN_BY_11AM_IST',
    nowHhmmIst: nowHhmm,
    todayIst: today
  };
}

function nextRoundRobinOwnerV854(eligiblePool) {
  const list = Array.isArray(eligiblePool) ? eligiblePool : ROUND_ROBIN_BDMS_V854;
  if (!list.length) return null;
  const idx = Math.abs(Number(STATE_V854.merittoB2bConfig.roundRobinCursor || 0)) % list.length;
  STATE_V854.merittoB2bConfig.roundRobinCursor = idx + 1;
  return list[idx];
}

// Chronological timeline deduplicator & sorter
function mergeAndSortTimelineV855(existingTl, newEvents) {
  const list = Array.isArray(existingTl) ? existingTl.slice() : [];
  const seen = new Set(
    list.map(e => `${cleanLow(e.ts || '').slice(0, 16)}|${cleanLow(e.type || '')}|${cleanLow(e.note || '').slice(0, 120)}`)
  );
  let added = 0;
  for (const ev of (newEvents || [])) {
    if (!ev || (!cleanStr(ev.note) && !cleanStr(ev.recordingUrl))) continue;
    const fp = `${cleanLow(ev.ts || '').slice(0, 16)}|${cleanLow(ev.type || '')}|${cleanLow(ev.note || '').slice(0, 120)}`;
    if (!seen.has(fp)) {
      seen.add(fp);
      list.push({
        ts: cleanStr(ev.ts) || nowIstStrV854(),
        type: cleanStr(ev.type) || 'MERITTO_ACTIVITY',
        actor: cleanStr(ev.actor) || 'Meritto B2B',
        stage: cleanStr(ev.stage) || '',
        subStage: cleanStr(ev.subStage) || '',
        nextFollowUp: cleanStr(ev.nextFollowUp) || '',
        callDuration: cleanStr(ev.callDuration) || '',
        recordingUrl: cleanStr(ev.recordingUrl) || '',
        scoreDelta: cleanStr(ev.scoreDelta) || '',
        note: cleanStr(ev.note) || 'Call / Activity logged'
      });
      added++;
    }
  }
  // Sort newest first by YYYY-MM-DD HH:MM prefix
  list.sort((a, b) => String(b.ts || '').localeCompare(String(a.ts || '')));
  return { timeline: list.slice(0, 150), added };
}

// Split multi-touch shorthand notes (e.g. "14/7s: Investment issue || 9/6s: Sent WA" or "//") into individual timeline entries!
function explodeNoteIntoTimelineEventsV855(rawNoteText, labelHeader, defaultTs, actorName, stageName) {
  const s = cleanStr(rawNoteText);
  if (!s) return [];
  const prefix = labelHeader && !/^(notes?|comments?|remarks?|latest\s*comment)$/i.test(labelHeader) ? `[${labelHeader}] ` : '';
  const parts = s.split(/\s*(?:\|\||\/\/|\n+)\s*/).map(cleanStr).filter(Boolean);
  if (parts.length <= 1) {
    return [{
      ts: defaultTs || nowIstStrV854(),
      type: /call|spoke|discussed|picked|ringing/i.test(s) ? 'CALL_DISPOSITION' : 'MERITTO_NOTE',
      actor: actorName || 'Meritto B2B',
      stage: stageName || '',
      note: prefix + s
    }];
  }
  return parts.map((pt, idx) => ({
    ts: defaultTs || nowIstStrV854(),
    type: idx === 0 ? 'CALL_DISPOSITION' : 'HISTORICAL_NOTE',
    actor: actorName || 'Meritto B2B',
    stage: stageName || '',
    note: prefix + pt
  }));
}

function evaluateTerritoryForCityV854(cityRaw, stateRaw, samyakV780) {
  const city = cleanStr(cityRaw);
  const cLow = cleanLow(city);
  const stLow = cleanLow(stateRaw);
  const closedSet = (samyakV780 && samyakV780.CLOSED_CENTERS_SET_V780) || new Set();
  const holdSet = (samyakV780 && samyakV780.HOLD_OR_75_CENTERS_SET_V780) || new Set();
  const onbDeals = ((samyakV780 && samyakV780.STATE_V780 && samyakV780.STATE_V780.onboardingDeals) || []);

  const cap = cLow ? CITY_CAP_MAP_V854.get(cLow) : null;
  const matchedActive = [];
  const matchedHold = [];
  const matchedClosed = [];
  const matchedTakeovers = [];

  if (cLow && cLow.length >= 3) {
    for (const b of activeBranchesSeedV750) {
      const bName = cleanStr(typeof b === 'string' ? b : (b.branch || b.branchCode || b.name || ''));
      if (!bName) continue;
      const bLow = cleanLow(bName);
      if (bLow.includes(cLow)) {
        if (closedSet.has(bName) || closedSet.has(bLow)) matchedClosed.push(bName);
        else if (holdSet.has(bName) || holdSet.has(bLow)) matchedHold.push(bName);
        else matchedActive.push(bName);
        const tk = TAKEOVER_BY_BRANCH_V854.get(bLow);
        if (tk) matchedTakeovers.push(tk);
      }
    }
    for (const cl of closedSet) {
      const clStr = cleanStr(cl);
      if (clStr && cleanLow(clStr).includes(cLow) && !matchedClosed.includes(clStr)) {
        matchedClosed.push(clStr);
      }
    }
    for (const [k, tk] of TAKEOVER_BY_BRANCH_V854.entries()) {
      if (k.includes(cLow) && !matchedTakeovers.includes(tk)) matchedTakeovers.push(tk);
    }
  }

  const activeLoiInCity = cLow && cLow.length >= 3
    ? onbDeals.filter(d => cleanLow(`${d.branchCode || ''} ${d.city || ''}`).includes(cLow)).map(d => d.branchCode)
    : [];

  let status = 'VIRGIN_OPEN';
  let badgeLabel = '🟢 Open Virgin Territory';
  if (matchedActive.length > 0) {
    const poss = cap ? Math.max(matchedActive.length, Math.round(cap.possibleBranches || 1)) : matchedActive.length + 1;
    if (matchedActive.length < poss || matchedActive.length >= 2) {
      status = matchedTakeovers.length > 0 ? 'RUNNING_OR_EXPANSION' : 'EXPANSION_AVAILABLE';
      badgeLabel = matchedTakeovers.length > 0
        ? `🟠 ${matchedActive.length} Active + Takeover Option`
        : `🟡 ${matchedActive.length} Active · Multi-Zone Expansion`;
    } else {
      status = 'EXISTING_CENTER_NEARBY';
      badgeLabel = `🟠 ${matchedActive.length} Active Center (Check Pin Distance)`;
    }
  } else if (activeLoiInCity.length > 0) {
    status = 'LOI_IN_PROGRESS';
    badgeLabel = `🟣 ${activeLoiInCity.length} Pre-Launch LOI Active`;
  } else if (matchedClosed.length > 0) {
    status = 'CLOSED_REVIVAL_OPPORTUNITY';
    badgeLabel = `🔵 Revival Opportunity (${matchedClosed.length} Past Territory)`;
  } else if (!cLow && !stLow) {
    status = 'CITY_PENDING';
    badgeLabel = '⚪ Ask Target City';
  }

  return {
    city: city || 'Unspecified',
    state: cleanStr(stateRaw) || (cap && cap.state) || '',
    status,
    badgeLabel,
    population: (cap && cap.population) || 0,
    possibleBranches: (cap && cap.possibleBranches) || (matchedActive.length ? matchedActive.length + 1 : 1),
    existingActiveCount: matchedActive.length,
    activeBranches: matchedActive.slice(0, 8),
    holdBranches: matchedHold.slice(0, 5),
    closedRevivalBranches: matchedClosed.slice(0, 5),
    activeOnboardingDeals: activeLoiInCity.slice(0, 4),
    takeoverQuotes: matchedTakeovers.slice(0, 6)
  };
}

function hydrateSeedIntoRamV854() {
  if (STATE_V854.leadsOrdered.length > 0) return;
  const rows = Array.isArray(seedB2bV854.rows) ? seedB2bV854.rows : [];
  for (let i = 0; i < rows.length; i++) {
    const r = rows[i];
    const leadId = cleanStr(r[0]) || `FB2B-${10001 + i}`;
    const mob = cleanMob10V854(r[3]);
    if (!mob) continue;
    const rawOwnerName = cleanStr(r[14]) || 'Unassigned';
    const rawOwnerEmail = cleanLow(r[15]) || OWNER_TO_EMAIL_MAP_V854.get(cleanLow(rawOwnerName)) || '';
    // v12.1.26: Strict 5-person Franchise roster enforcement on seed hydration (unassign Vipul / Priyanka / Ajeet / former callers)
    const strictM = resolveStrictFiveRosterMemberV12126(rawOwnerEmail) || resolveStrictFiveRosterMemberV12126(rawOwnerName);
    const ownerName = strictM ? strictM.name : 'Unassigned';
    const ownerEmail = strictM ? strictM.email : '';
    const ownerActive = true;
    const rawNotes = cleanStr(r[23]);
    const sourceTabs = cleanStr(r[24]) || 'Meritto B2B';
    const leadDate = cleanStr(r[1]) || '2025-12-20';
    const lastCalled = cleanStr(r[17]);
    const sourceName = cleanStr(r[11]) || 'Meritto B2B';
    const stageName = cleanStr(r[9]) || 'Untouched';

    const tlEvents = [];
    if (rawNotes) {
      const noteParts = rawNotes.split(/\s*\|\|\s*/).filter(Boolean);
      noteParts.forEach((np, idx) => {
        tlEvents.push({
          ts: idx === 0 && lastCalled ? `${lastCalled} 14:30 IST` : `${leadDate} 12:15 IST`,
          type: idx === 0 && lastCalled ? 'CALL_DISPOSITION' : 'HISTORICAL_NOTE',
          actor: ownerName !== 'Unassigned' ? ownerName : 'Meritto B2B Sync',
          stage: stageName,
          note: np
        });
      });
    }
    // Always include lead creation/registration origin event at bottom of timeline!
    tlEvents.push({
      ts: `${leadDate} 10:00 IST`,
      type: 'LEAD_REGISTERED',
      actor: ownerName !== 'Unassigned' ? ownerName : 'Meritto B2B Intake',
      stage: stageName,
      note: `Lead registered via ${sourceName}${cleanStr(r[12]) ? ` · Medium: ${cleanStr(r[12])}` : ''}${cleanStr(r[13]) ? ` · Campaign: ${cleanStr(r[13])}` : ''} (${sourceTabs}).`
    });

    const budget = cleanStr(r[19]);
    let model = 'UNIT_FOFO';
    if (/mf|master|75/i.test(budget + ' ' + rawNotes)) model = 'MASTER_FRANCHISE';
    else if (/foco|31/i.test(budget + ' ' + rawNotes)) model = 'FOCO_MANAGED';
    else if (/takeover|running/i.test(rawNotes)) model = 'RUNNING_TAKEOVER';

    const lead = {
      leadId,
      merittoLeadId: '',
      leadDate,
      investorName: cleanStr(r[2]) || 'Franchise Prospect',
      mobile10: mob,
      altMobile: cleanMob10V854(r[4]),
      email: cleanStr(r[5]),
      city: cleanStr(r[6]),
      state: cleanStr(r[7]),
      locality: cleanStr(r[8]),
      pinCode: '',
      stage: stageName,
      subStage: cleanStr(r[10]) || 'Fresh 0-Call Queue',
      merittoRawStage: stageName,
      merittoScore: '',
      verificationStatus: '',
      source: sourceName,
      merittoRawSource: sourceName,
      secondarySource: '',
      tertiarySource: '',
      medium: cleanStr(r[12]),
      campaign: cleanStr(r[13]),
      ownerName,
      ownerEmail,
      ownerActive,
      merittoRawOwner: ownerName.replace(/^Legacy\s*-\s*/i, ''),
      counselledBy: '',
      createdBy: '',
      lastCalled,
      nextFollowUp: cleanStr(r[18]),
      followUpStatus: '',
      budgetSlab: budget,
      spaceReady: cleanStr(r[20]),
      occupation: '',
      howSoon: '',
      franchiseModel: model,
      targetBranch: cleanStr(r[21]),
      isHotTab: Boolean(r[22]),
      callCount: lastCalled ? Math.max(1, tlEvents.length - 1) : (rawNotes && stageName !== 'Untouched' ? 1 : 0),
      outboundCalls: 0,
      inboundCalls: 0,
      proposalSentCount: /proposal|propsal|booklet|brochure|shared detail/i.test(rawNotes) ? 1 : 0,
      zoomScheduledAt: '',
      convertedDealId: stageName === 'DealDone' ? `HIST-DEAL-${leadId}` : '',
      notesSummary: rawNotes ? rawNotes.split(/\s*\|\|\s*/)[0] : `Captured via ${sourceName} (${sourceTabs})`,
      timeline: tlEvents,
      customFields: {},
      sourceTabs,
      updatedAtIst: lastCalled ? `${lastCalled} 14:30:00 IST` : `${leadDate} 10:15:00 IST`
    };
    lead.aiScore = computeAiDealScoreV854(lead);
    STATE_V854.leadsById.set(leadId, lead);
    STATE_V854.leadsByMob.set(mob, lead);
    STATE_V854.leadsOrdered.push(lead);
  }
  STATE_V854.nextSeq = 10005 + STATE_V854.leadsOrdered.length;
}
hydrateSeedIntoRamV854();

// ----------------------------------------------------------------------------
// 2. POSTGRESQL DDL & NON-DESTRUCTIVE LIVE DELTA HYDRATION
// ----------------------------------------------------------------------------
const STAGE_RANK_V870 = {
  DealDone: 7,
  HighInterest: 6,
  Interested: 5,
  'Good Lead': 5,
  Average: 3,
  Later: 2,
  FollowUp: 2,
  NotPicked: 1,
  Nurture: 1,
  Untouched: 0,
  Never: 0,
  NumberIssue: 0
};
function pickMergedFranchiseStageV870(existingStage, dbStage, timelineArr) {
  const ex = cleanStr(existingStage);
  const db = cleanStr(dbStage);
  if (!db) return ex || 'Untouched';
  if (!ex) return db;
  if (db === 'DealDone' || db === 'Misrouted') return db;
  const hasExplicitPortalDisposition = Array.isArray(timelineArr) && timelineArr.some(e =>
    e && (e.type === 'CALL_DISPOSITION' || e.type === 'CONVERTED_TO_ONBOARDING')
  );
  if (hasExplicitPortalDisposition) return db;
  const rEx = STAGE_RANK_V870[ex] != null ? STAGE_RANK_V870[ex] : 1;
  const rDb = STAGE_RANK_V870[db] != null ? STAGE_RANK_V870[db] : 1;
  return rDb >= rEx ? db : ex;
}

let v854AfrozMetaSeedHydratedV1061 = false;
function hydrateAfrozMetaDec2026SeedV1061() {
  if (v854AfrozMetaSeedHydratedV1061) return;
  v854AfrozMetaSeedHydratedV1061 = true;
  if (seedAfrozMetaDec2026V1061 && Array.isArray(seedAfrozMetaDec2026V1061.leads)) {
    for (const ml of seedAfrozMetaDec2026V1061.leads) {
      if (!ml || !ml.phone) continue;
      if (STATE_V854.leadsByMob.has(ml.phone)) continue;
      applyMappedMerittoLeadRowV855({
        'Registered Name': ml.full_name || 'Franchise Prospect',
        'Registered Mobile': ml.phone,
        'Registered Email': ml.email || '',
        City: ml.city || '',
        Locality: ml.locality || '',
        'Lead Date': ml.lead_date || '2026-12-12',
        'Lead Stage': 'Untouched',
        'Lead Sub Stage': 'Fresh 0-Call Queue',
        'Primary Traffic Source': 'Meta Ads',
        'Lead Medium': ml.platform || 'Facebook Ads',
        'Lead Campaign': ml.campaign || '3 Franchisee Leads Campaign',
        Space: ml.has_500_sqft || '',
        Notes: 'Afroz Meta Sheet (1gasrXB) ID ' + (ml.lead_id || '')
      }, { autoAssignIfEmpty: true, sourceFallback: 'Meta Ads', actorLabel: 'Afroz Meta Sheet', dry: false });
    }
  }
}

let v854TablesEnsured = false;
let v854EnsureInFlightPromise = null;
async function ensureV854FranchiseB2bTables(pool) {
  hydrateAfrozMetaDec2026SeedV1061();
  if (!pool) {
    await samyakV930.healFranchiseTimelinesAndAttributionOnBootV930(null, { STATE_V854 }).catch(() => {});
    return;
  }
  if (v854TablesEnsured) return;
  if (v854EnsureInFlightPromise) return v854EnsureInFlightPromise;
  v854EnsureInFlightPromise = (async () => {
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS franchise_b2b_leads_v854 (
        lead_id VARCHAR(40) PRIMARY KEY,
        mobile_10 VARCHAR(15) UNIQUE NOT NULL,
        alt_mobile VARCHAR(15),
        investor_name VARCHAR(160) NOT NULL,
        email VARCHAR(160),
        city VARCHAR(100),
        state VARCHAR(80),
        locality VARCHAR(120),
        lead_date VARCHAR(20),
        stage VARCHAR(48) NOT NULL DEFAULT 'Untouched',
        sub_stage VARCHAR(80),
        source VARCHAR(80),
        medium VARCHAR(80),
        campaign VARCHAR(140),
        owner_name VARCHAR(120),
        owner_email VARCHAR(160),
        owner_active BOOLEAN DEFAULT TRUE,
        last_called VARCHAR(32),
        next_follow_up VARCHAR(32),
        budget_slab VARCHAR(80),
        space_ready VARCHAR(64),
        franchise_model VARCHAR(48) DEFAULT 'UNIT_FOFO',
        target_branch VARCHAR(140),
        ai_score INT DEFAULT 65,
        call_count INT DEFAULT 0,
        proposal_sent_count INT DEFAULT 0,
        zoom_scheduled_at VARCHAR(40),
        converted_deal_id VARCHAR(64),
        notes_summary TEXT,
        timeline_json JSONB DEFAULT '[]'::jsonb,
        source_tabs VARCHAR(140),
        meritto_lead_id VARCHAR(80),
        meritto_raw_owner VARCHAR(160),
        meritto_raw_source VARCHAR(120),
        secondary_source VARCHAR(120),
        tertiary_source VARCHAR(120),
        meritto_raw_stage VARCHAR(80),
        meritto_score VARCHAR(40),
        verification_status VARCHAR(40),
        counselled_by VARCHAR(120),
        created_by VARCHAR(120),
        pin_code VARCHAR(20),
        occupation VARCHAR(160),
        how_soon VARCHAR(80),
        outbound_calls INT DEFAULT 0,
        inbound_calls INT DEFAULT 0,
        follow_up_status VARCHAR(64),
        custom_fields_json JSONB DEFAULT '{}'::jsonb,
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )
    `);
    // Ensure v8.5.5 columns exist even if v8.5.4 created the table first!
    for (const colStmt of [
      `ALTER TABLE IF EXISTS franchise_b2b_leads_v854 ADD COLUMN IF NOT EXISTS meritto_lead_id VARCHAR(80)`,
      `ALTER TABLE IF EXISTS franchise_b2b_leads_v854 ADD COLUMN IF NOT EXISTS meritto_raw_owner VARCHAR(160)`,
      `ALTER TABLE IF EXISTS franchise_b2b_leads_v854 ADD COLUMN IF NOT EXISTS meritto_raw_source VARCHAR(120)`,
      `ALTER TABLE IF EXISTS franchise_b2b_leads_v854 ADD COLUMN IF NOT EXISTS secondary_source VARCHAR(120)`,
      `ALTER TABLE IF EXISTS franchise_b2b_leads_v854 ADD COLUMN IF NOT EXISTS tertiary_source VARCHAR(120)`,
      `ALTER TABLE IF EXISTS franchise_b2b_leads_v854 ADD COLUMN IF NOT EXISTS meritto_raw_stage VARCHAR(80)`,
      `ALTER TABLE IF EXISTS franchise_b2b_leads_v854 ADD COLUMN IF NOT EXISTS meritto_score VARCHAR(40)`,
      `ALTER TABLE IF EXISTS franchise_b2b_leads_v854 ADD COLUMN IF NOT EXISTS verification_status VARCHAR(40)`,
      `ALTER TABLE IF EXISTS franchise_b2b_leads_v854 ADD COLUMN IF NOT EXISTS counselled_by VARCHAR(120)`,
      `ALTER TABLE IF EXISTS franchise_b2b_leads_v854 ADD COLUMN IF NOT EXISTS created_by VARCHAR(120)`,
      `ALTER TABLE IF EXISTS franchise_b2b_leads_v854 ADD COLUMN IF NOT EXISTS pin_code VARCHAR(20)`,
      `ALTER TABLE IF EXISTS franchise_b2b_leads_v854 ADD COLUMN IF NOT EXISTS occupation VARCHAR(160)`,
      `ALTER TABLE IF EXISTS franchise_b2b_leads_v854 ADD COLUMN IF NOT EXISTS how_soon VARCHAR(80)`,
      `ALTER TABLE IF EXISTS franchise_b2b_leads_v854 ADD COLUMN IF NOT EXISTS outbound_calls INT DEFAULT 0`,
      `ALTER TABLE IF EXISTS franchise_b2b_leads_v854 ADD COLUMN IF NOT EXISTS inbound_calls INT DEFAULT 0`,
      `ALTER TABLE IF EXISTS franchise_b2b_leads_v854 ADD COLUMN IF NOT EXISTS follow_up_status VARCHAR(64)`,
      `ALTER TABLE IF EXISTS franchise_b2b_leads_v854 ADD COLUMN IF NOT EXISTS custom_fields_json JSONB DEFAULT '{}'::jsonb`,
      `ALTER TABLE IF EXISTS franchise_b2b_leads_v854 ADD COLUMN IF NOT EXISTS is_canary BOOLEAN NOT NULL DEFAULT FALSE`,
      `ALTER TABLE IF EXISTS franchise_b2b_leads_v854 ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()`,
      `ALTER TABLE IF EXISTS franchise_b2b_leads_v854 ADD COLUMN IF NOT EXISTS assigned_at TIMESTAMPTZ`,
      // v12.1.43 P0-2: every write action stamps last_activity_at = NOW() (default sort key with updated_at / created_at)
      `ALTER TABLE IF EXISTS franchise_b2b_leads_v854 ADD COLUMN IF NOT EXISTS last_activity_at TIMESTAMPTZ`
    ]) {
      await pool.query(colStmt).catch(() => {});
    }
    await pool.query(`CREATE INDEX IF NOT EXISTS idx_fran_b2b_stage_owner_v854 ON franchise_b2b_leads_v854 (stage, owner_email, updated_at DESC)`);
    await pool.query(`CREATE INDEX IF NOT EXISTS idx_v854_franchise_canary_stage_upd ON franchise_b2b_leads_v854 (is_canary, stage, updated_at DESC)`).catch(() => {});
    await pool.query(`CREATE INDEX IF NOT EXISTS idx_v854_franchise_followup_stage ON franchise_b2b_leads_v854 (next_follow_up, stage, updated_at DESC)`).catch(() => {});
    await pool.query(`CREATE INDEX IF NOT EXISTS idx_v854_franchise_source_upd ON franchise_b2b_leads_v854 (source, updated_at DESC)`).catch(() => {});
    await pool.query(`CREATE INDEX IF NOT EXISTS idx_v12135_fran_newest_ssot ON franchise_b2b_leads_v854 ((COALESCE(assigned_at, created_at, updated_at)) DESC, lead_id DESC)`).catch(() => {});
    await pool.query(`CREATE INDEX IF NOT EXISTS idx_v12135_fran_owner_low ON franchise_b2b_leads_v854 (LOWER(COALESCE(owner_email, '')))`).catch(() => {});
    await intakeGuardV12143.ensureFranchiseActivityColumnV12143(pool);
    await intakeGuardV12143.ensureIntakeDeadLetterTableV12143(pool);
    // v12.1.35 P0: Idempotently normalize BDM owner email/name aliases & backfill assigned_at in PG (ZERO destructive truncate/delete!)
    if (!STATE_V854.v12135OwnerNormDone) {
      STATE_V854.v12135OwnerNormDone = true;
      const bdmAliasSql = [
        [`JP - Gautam Jain`, `speedwapen@gmail.com`, ['speedwapen@gmail.com', 'gautamjain.prince@gmail.com', 'gautamjain.samyak@gmail.com', 'gautam', 'gautam jain', 'jp - gautam jain']],
        [`JP - Dev Rathore`, `rathoredev136@gmail.com`, ['rathoredev136@gmail.com', 'dev@samyakinfotech.com', 'partner@samyakinfotech.com', 'dev', 'dev rathore', 'jp - dev rathore']],
        [`JP - Shilpa Goyal`, `shilpagoyal511@gmail.com`, ['shilpagoyal511@gmail.com', 'shilpagoyal.samyak@gmail.com', 'goyalshilpa859@gmail.com', 'shilpa', 'shilpa goyal', 'jp - shilpa goyal']],
        [`JP - Komal Rathore`, `kanishkakanwar1122@gmail.com`, ['kanishkakanwar1122@gmail.com', 'komal@samyakinfotech.com', 'komalkumawat96728@gmail.com', 'komal', 'komal rathore', 'komal kanwar', 'kanishka', 'jp - komal rathore']],
        [`JP - Karan Singh`, `karansin6563@gmail.com`, ['karansin6563@gmail.com', 'karan', 'karan singh', 'jp - karan singh']]
      ];
      for (const [canonName, canonEmail, aliases] of bdmAliasSql) {
        await pool.query(
          `UPDATE franchise_b2b_leads_v854
              SET owner_name = $1, owner_email = $2, owner_active = TRUE
            WHERE (LOWER(TRIM(COALESCE(owner_email, ''))) = ANY($3::text[])
                   OR LOWER(TRIM(COALESCE(owner_name, ''))) = ANY($3::text[]))
              AND (COALESCE(owner_email, '') <> $2 OR COALESCE(owner_name, '') <> $1)`,
          [canonName, canonEmail, aliases]
        ).catch(() => {});
      }
      await pool.query(
        `UPDATE franchise_b2b_leads_v854
            SET assigned_at = COALESCE(
              assigned_at,
              CASE
                WHEN lead_date ~ '^\\d{4}-\\d{2}-\\d{2}$' THEN (lead_date || ' 09:00:00+05:30')::timestamptz
                ELSE created_at
              END,
              updated_at,
              NOW()
            )
          WHERE assigned_at IS NULL`
      ).catch(() => {});
    }
    await pool.query(`
      CREATE TABLE IF NOT EXISTS franchise_b2b_meritto_config_v854 (
        config_key VARCHAR(32) PRIMARY KEY,
        account_name VARCHAR(160),
        meritto_subdomain VARCHAR(160),
        access_key TEXT,
        secret_key TEXT,
        webhook_token VARCHAR(120),
        auto_round_robin BOOLEAN DEFAULT TRUE,
        round_robin_cursor INT DEFAULT 0,
        coexistence_status VARCHAR(48) DEFAULT 'PORTAL_PRIMARY_CUTOVER_READY',
        last_sync_ist VARCHAR(40),
        last_sync_summary TEXT,
        total_imported_batches INT DEFAULT 1,
        saved_mappings_json JSONB DEFAULT '{}'::jsonb,
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )
    `);
    await pool.query(`ALTER TABLE IF EXISTS franchise_b2b_meritto_config_v854 ADD COLUMN IF NOT EXISTS saved_mappings_json JSONB DEFAULT '{}'::jsonb`).catch(() => {});
    await pool.query(`
      CREATE TABLE IF NOT EXISTS franchise_b2b_unmask_audit_v854 (
        audit_id BIGSERIAL PRIMARY KEY,
        lead_id VARCHAR(40) NOT NULL,
        actor_email VARCHAR(160) NOT NULL,
        actor_name VARCHAR(120),
        purpose VARCHAR(64),
        unmasked_at_ist VARCHAR(40) NOT NULL
      )
    `);
    await pool.query(`
      CREATE TABLE IF NOT EXISTS franchise_daily_login_log_v12126 (
        member_email VARCHAR(160) NOT NULL,
        member_name VARCHAR(120),
        login_date_ist VARCHAR(12) NOT NULL,
        first_login_hhmm VARCHAR(10) NOT NULL,
        first_login_ist VARCHAR(40) NOT NULL,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        PRIMARY KEY (member_email, login_date_ist)
      )
    `).catch(() => {});
    await pool.query(`CREATE INDEX IF NOT EXISTS idx_fran_b2b_mob10_v12126 ON franchise_b2b_leads_v854 (mobile_10)`).catch(() => {});

    if (!STATE_V854.dbHydrated) {
      const cfgRes = await pool.query(`SELECT * FROM franchise_b2b_meritto_config_v854 WHERE config_key = 'B2B_PRIMARY'`).catch(() => ({ rows: [] }));
      if (cfgRes.rows && cfgRes.rows[0]) {
        const c = cfgRes.rows[0];
        STATE_V854.merittoB2bConfig.merittoSubdomain = c.meritto_subdomain || STATE_V854.merittoB2bConfig.merittoSubdomain;
        STATE_V854.merittoB2bConfig.accessKey = c.access_key || STATE_V854.merittoB2bConfig.accessKey;
        STATE_V854.merittoB2bConfig.secretKey = c.secret_key || STATE_V854.merittoB2bConfig.secretKey;
        STATE_V854.merittoB2bConfig.webhookToken = c.webhook_token || STATE_V854.merittoB2bConfig.webhookToken;
        STATE_V854.merittoB2bConfig.autoRoundRobin = c.auto_round_robin !== false;
        STATE_V854.merittoB2bConfig.roundRobinCursor = Number(c.round_robin_cursor || 0);
        STATE_V854.merittoB2bConfig.coexistenceStatus = c.coexistence_status || STATE_V854.merittoB2bConfig.coexistenceStatus;
        STATE_V854.merittoB2bConfig.lastSyncIst = c.last_sync_ist || STATE_V854.merittoB2bConfig.lastSyncIst;
        STATE_V854.merittoB2bConfig.lastSyncSummary = c.last_sync_summary || STATE_V854.merittoB2bConfig.lastSyncSummary;
        STATE_V854.merittoB2bConfig.totalImportedBatches = Number(c.total_imported_batches || 1);
        if (c.saved_mappings_json && typeof c.saved_mappings_json === 'object') {
          STATE_V854.savedMappings = Object.assign(STATE_V854.savedMappings, c.saved_mappings_json);
        }
      }
      // v12.1.26 P0: Remove LIMIT 15000 truncation! Paginate ALL 19,000+ rows from PostgreSQL SSOT cleanly.
      // NEVER set dbHydrated=true if the PostgreSQL read fails, so cold boot never permanently shrinks All Vault!
      const allDbRows = [];
      let hydrationSucceeded = true;
      const BATCH_SIZE = 10000;
      for (let offset = 0; offset < 250000; offset += BATCH_SIZE) {
        try {
          const batchRes = await pool.query(
            `SELECT * FROM franchise_b2b_leads_v854 ORDER BY updated_at DESC, lead_id ASC LIMIT $1 OFFSET $2`,
            [BATCH_SIZE, offset]
          );
          const rows = (batchRes && batchRes.rows) || [];
          allDbRows.push(...rows);
          if (rows.length < BATCH_SIZE) break;
        } catch (errHyd) {
          console.error('[v12.1.26 FRANCHISE_PG_HYDRATION_ERR]', errHyd && errHyd.message);
          hydrationSucceeded = false;
          break;
        }
      }
      for (const r of allDbRows) {
        const mob = cleanMob10V854(r.mobile_10);
        if (!mob) continue;
        if (/sanity|dry[-_ ]?probe/i.test(String(r.investor_name || '') + ' ' + String(r.notes_summary || ''))) continue;
        const existing = STATE_V854.leadsByMob.get(mob) || STATE_V854.leadsById.get(r.lead_id);
        const tl = Array.isArray(r.timeline_json) ? r.timeline_json : [];
        const cf = (r.custom_fields_json && typeof r.custom_fields_json === 'object') ? r.custom_fields_json : {};
        if (existing) {
          existing.merittoLeadId = r.meritto_lead_id || existing.merittoLeadId || '';
          existing.investorName = r.investor_name || existing.investorName;
          existing.altMobile = r.alt_mobile || existing.altMobile;
          existing.email = r.email || existing.email;
          existing.city = r.city || existing.city;
          existing.state = r.state || existing.state;
          existing.locality = r.locality || existing.locality;
          existing.pinCode = r.pin_code || existing.pinCode || '';
          existing.stage = pickMergedFranchiseStageV870(existing.stage, r.stage, tl);
          if (existing.stage === 'HighInterest') existing.isHotTab = true;
          existing.subStage = r.sub_stage || existing.subStage;
          existing.merittoRawStage = r.meritto_raw_stage || existing.merittoRawStage || existing.stage;
          existing.merittoScore = r.meritto_score || existing.merittoScore || '';
          existing.verificationStatus = r.verification_status || existing.verificationStatus || '';
          const dbUnp = samyakV930.unpackRawCampaignAttributionV930(r.source, r.campaign || existing.campaign, r.medium || existing.medium);
          const candidateSrc = dbUnp.unpacked ? dbUnp.source : cleanStr(r.source);
          const isMetaSheetSeedRow = existing.source === 'Meta Ads' || /meta ads/i.test(cleanStr(existing.sourceTabs));
          if (isMetaSheetSeedRow) {
            existing.source = 'Meta Ads';
            if (candidateSrc && candidateSrc !== 'Meta Ads' && !existing.secondarySource) existing.secondarySource = candidateSrc;
          } else if (candidateSrc && !(/franchise data\.csv/i.test(candidateSrc) && existing.source && !/franchise data\.csv/i.test(existing.source))) {
            existing.source = candidateSrc;
          }
          existing.merittoRawSource = (!/franchise data\.csv/i.test(r.meritto_raw_source || '') && r.meritto_raw_source) || existing.merittoRawSource || existing.source;
          existing.secondarySource = r.secondary_source || existing.secondarySource || '';
          existing.tertiarySource = r.tertiary_source || existing.tertiarySource || '';
          existing.medium = r.medium || existing.medium;
          existing.campaign = r.campaign || existing.campaign;
          existing.ownerName = r.owner_name || existing.ownerName;
          existing.ownerEmail = r.owner_email || existing.ownerEmail;
          existing.ownerActive = r.owner_active !== false;
          existing.merittoRawOwner = r.meritto_raw_owner || existing.merittoRawOwner || '';
          existing.counselledBy = r.counselled_by || existing.counselledBy || '';
          existing.createdBy = r.created_by || existing.createdBy || '';
          existing.lastCalled = r.last_called || existing.lastCalled;
          existing.nextFollowUp = r.next_follow_up || existing.nextFollowUp;
          existing.followUpStatus = r.follow_up_status || existing.followUpStatus || '';
          existing.budgetSlab = r.budget_slab || existing.budgetSlab;
          existing.spaceReady = r.space_ready || existing.spaceReady;
          existing.occupation = r.occupation || existing.occupation || '';
          existing.howSoon = r.how_soon || existing.howSoon || '';
          existing.franchiseModel = r.franchise_model || existing.franchiseModel;
          existing.targetBranch = r.target_branch || existing.targetBranch;
          existing.callCount = Math.max(Number(existing.callCount || 0), Number(r.call_count || 0));
          existing.outboundCalls = Math.max(Number(existing.outboundCalls || 0), Number(r.outbound_calls || 0));
          existing.inboundCalls = Math.max(Number(existing.inboundCalls || 0), Number(r.inbound_calls || 0));
          existing.proposalSentCount = Math.max(Number(existing.proposalSentCount || 0), Number(r.proposal_sent_count || 0));
          existing.zoomScheduledAt = r.zoom_scheduled_at || existing.zoomScheduledAt;
          existing.convertedDealId = r.converted_deal_id || existing.convertedDealId;
          existing.notesSummary = r.notes_summary || existing.notesSummary;
          existing.customFields = Object.assign({}, existing.customFields || {}, cf);
          if (tl.length > 0) {
            const combinedRaw = mergeAndSortTimelineV855(existing.timeline, tl).timeline;
            const realOnly = combinedRaw.filter(ev => !samyakV930.isSyntheticCsvBoilerplateEventV930(ev));
            existing.timeline = realOnly.length > 0 ? realOnly : combinedRaw;
          }
          existing.aiScore = Number(r.ai_score || computeAiDealScoreV854(existing));
          existing.lastActivityAt = r.last_activity_at || existing.lastActivityAt || null;
          existing.updatedAt = r.updated_at || existing.updatedAt || null;
          existing.createdAt = r.created_at || existing.createdAt || null;
          if (existing.merittoLeadId) STATE_V854.leadsByMerittoId.set(cleanLow(existing.merittoLeadId), existing);
        } else {
          const fresh = {
            leadId: r.lead_id,
            merittoLeadId: r.meritto_lead_id || '',
            leadDate: r.lead_date || todayIstYmdV854(),
            investorName: r.investor_name,
            mobile10: mob,
            altMobile: cleanMob10V854(r.alt_mobile),
            email: r.email || '',
            city: r.city || '',
            state: r.state || '',
            locality: r.locality || '',
            pinCode: r.pin_code || '',
            stage: r.stage || 'Untouched',
            subStage: r.sub_stage || 'Fresh 0-Call Queue',
            merittoRawStage: r.meritto_raw_stage || r.stage || 'Untouched',
            merittoScore: r.meritto_score || '',
            verificationStatus: r.verification_status || '',
            source: r.source || 'Meritto B2B',
            merittoRawSource: r.meritto_raw_source || r.source || 'Meritto B2B',
            secondarySource: r.secondary_source || '',
            tertiarySource: r.tertiary_source || '',
            medium: r.medium || '',
            campaign: r.campaign || '',
            ownerName: r.owner_name || 'Unassigned',
            ownerEmail: r.owner_email || '',
            ownerActive: r.owner_active !== false,
            merittoRawOwner: r.meritto_raw_owner || '',
            counselledBy: r.counselled_by || '',
            createdBy: r.created_by || '',
            lastCalled: r.last_called || '',
            nextFollowUp: r.next_follow_up || '',
            followUpStatus: r.follow_up_status || '',
            budgetSlab: r.budget_slab || '',
            spaceReady: r.space_ready || '',
            occupation: r.occupation || '',
            howSoon: r.how_soon || '',
            franchiseModel: r.franchise_model || 'UNIT_FOFO',
            targetBranch: r.target_branch || '',
            isHotTab: r.stage === 'HighInterest',
            callCount: Number(r.call_count || 0),
            outboundCalls: Number(r.outbound_calls || 0),
            inboundCalls: Number(r.inbound_calls || 0),
            proposalSentCount: Number(r.proposal_sent_count || 0),
            zoomScheduledAt: r.zoom_scheduled_at || '',
            convertedDealId: r.converted_deal_id || '',
            notesSummary: r.notes_summary || 'Captured via Franchise B2B CRM',
            timeline: tl.length > 0 ? tl : [{ ts: nowIstStrV854(), type: 'LEAD_REGISTERED', actor: 'Franchise CRM', stage: r.stage || 'Untouched', note: r.notes_summary || 'Lead synced.' }],
            customFields: cf,
            sourceTabs: r.source_tabs || 'Live B2B CRM',
            updatedAtIst: nowIstStrV854()
          };
          fresh.aiScore = Number(r.ai_score || computeAiDealScoreV854(fresh));
          STATE_V854.leadsById.set(fresh.leadId, fresh);
          STATE_V854.leadsByMob.set(mob, fresh);
          if (fresh.merittoLeadId) STATE_V854.leadsByMerittoId.set(cleanLow(fresh.merittoLeadId), fresh);
          fresh.lastActivityAt = r.last_activity_at || null;
          fresh.updatedAt = r.updated_at || null;
          fresh.createdAt = r.created_at || null;
          STATE_V854.leadsOrdered.unshift(fresh);
        }
      }
      // v12.1.43 P0-1 ROOT CAUSE FIX: nextSeq was 10005 + seed rows (= 20683) while PG already holds dense
      // FB2B-20000..26858 ids (12-Dec bulk load) -> every new lead INSERT hit the lead_id PK and was swallowed.
      STATE_V854.nextSeq = intakeGuardV12143.safeNextSeqV12143(
        STATE_V854.nextSeq,
        allDbRows.map(r => r.lead_id).concat(STATE_V854.leadsOrdered.map(l => l.leadId))
      );
      if (hydrationSucceeded) {
        STATE_V854.dbHydrated = true;
        // v12.1.26 Strict 5-Person Roster enforcement: unassign any lead held outside {Dev, Komal, Karan, Gautam, Shilpa} (e.g. Vipul, former callers)
        const nonRosterIdsToUnassign = [];
        for (const ld of STATE_V854.leadsOrdered) {
          if (ld && ld.ownerName && cleanLow(ld.ownerName) !== 'unassigned') {
            const rosterMem = resolveStrictFiveRosterMemberV12126(ld.ownerEmail) || resolveStrictFiveRosterMemberV12126(ld.ownerName);
            if (rosterMem) {
              ld.ownerName = rosterMem.name;
              ld.ownerEmail = rosterMem.email;
              ld.ownerActive = true;
            } else {
              ld.ownerName = 'Unassigned';
              ld.ownerEmail = '';
              ld.ownerActive = true;
              nonRosterIdsToUnassign.push(ld.leadId);
            }
          }
        }
        if (nonRosterIdsToUnassign.length > 0 && pool) {
          await pool.query(
            `UPDATE franchise_b2b_leads_v854
                SET owner_name = 'Unassigned', owner_email = '', owner_active = TRUE, updated_at = NOW()
              WHERE lead_id = ANY($1::text[])`,
            [nonRosterIdsToUnassign]
          ).catch(() => {});
        }
        // v12.1.35 P0: Idempotently backfill any RAM seed/Afroz leads missing from PostgreSQL SSOT (INSERT ... ON CONFLICT DO NOTHING, zero loss!)
        const pgMobSet = new Set(allDbRows.map(r => cleanMob10V854(r.mobile_10)).filter(Boolean));
        // v12.1.40: never resurrect leads that were deliberately moved to the 6-month archive
        const archivedIdSetV12140 = new Set();
        const archivedMobSetV12140 = new Set();
        try {
          const arcQ = await pool.query(`SELECT lead_id, payload_json->>'mobile_10' AS m FROM franchise_b2b_leads_archived_6mo_v1040`);
          for (const ar of (arcQ.rows || [])) {
            if (ar.lead_id) archivedIdSetV12140.add(String(ar.lead_id));
            const am = cleanMob10V854(ar.m);
            if (am) archivedMobSetV12140.add(am);
          }
        } catch (_eArc) {}
        const missingForPg = STATE_V854.leadsOrdered.filter(ld => ld && ld.mobile10 && !pgMobSet.has(ld.mobile10) && !ld.isCanary && !ld.is_canary
          && !archivedIdSetV12140.has(String(ld.leadId || '')) && !archivedMobSetV12140.has(ld.mobile10));
        if (missingForPg.length > 0 && pool) {
          setImmediate(async () => {
            let insertedCnt = 0;
            for (const ld of missingForPg) {
              try {
                const rIns = await pool.query(
                  `INSERT INTO franchise_b2b_leads_v854 (
                    lead_id, mobile_10, alt_mobile, investor_name, email, city, state, locality,
                    lead_date, stage, sub_stage, source, medium, campaign, owner_name, owner_email,
                    owner_active, last_called, next_follow_up, budget_slab, space_ready,
                    franchise_model, target_branch, ai_score, call_count, proposal_sent_count,
                    zoom_scheduled_at, converted_deal_id, notes_summary, timeline_json, source_tabs,
                    assigned_at, created_at, updated_at
                  ) VALUES (
                    $1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21,
                    $22,$23,$24,$25,$26,$27,$28,$29,$30::jsonb,$31,
                    CASE WHEN $9 ~ '^\\d{4}-\\d{2}-\\d{2}$' THEN ($9 || ' 09:00:00+05:30')::timestamptz ELSE NOW() END,
                    CASE WHEN $9 ~ '^\\d{4}-\\d{2}-\\d{2}$' THEN ($9 || ' 09:00:00+05:30')::timestamptz ELSE NOW() END,
                    NOW()
                  ) ON CONFLICT DO NOTHING`,
                  [
                    ld.leadId, ld.mobile10, ld.altMobile || '', ld.investorName || 'Franchise Prospect', ld.email || '',
                    ld.city || '', ld.state || '', ld.locality || '', ld.leadDate || todayIstYmdV854(),
                    ld.stage || 'Untouched', ld.subStage || '', ld.source || 'Meritto B2B', ld.medium || '',
                    ld.campaign || '', ld.ownerName || 'Unassigned', ld.ownerEmail || '',
                    ld.ownerActive !== false, ld.lastCalled || '', ld.nextFollowUp || '',
                    ld.budgetSlab || '', ld.spaceReady || '', ld.franchiseModel || 'UNIT_FOFO',
                    ld.targetBranch || '', Number(ld.aiScore || 65), Number(ld.callCount || 0),
                    Number(ld.proposalSentCount || 0), ld.zoomScheduledAt || '', ld.convertedDealId || '',
                    ld.notesSummary || '', JSON.stringify(ld.timeline || []), ld.sourceTabs || 'Seed Backfill v12.1.35'
                  ]
                );
                if (rIns && rIns.rowCount > 0) insertedCnt++;
              } catch (_eBf) {}
            }
            if (insertedCnt > 0) console.log(`[v12.1.35 FRANCHISE_PG_SSOT_BACKFILL] Idempotently restored ${insertedCnt}/${missingForPg.length} missing seed/Afroz leads into PG.`);
          });
        }
      }
    }
    if (STATE_V854.dbHydrated) v854TablesEnsured = true;
    hydrateAfrozMetaDec2026SeedV1061();
    await samyakV930.healFranchiseTimelinesAndAttributionOnBootV930(pool, { STATE_V854, forceRehealAfterPg: true }).catch(() => {});
  } catch (errInit) {
    console.error('[v12.1.26 FRANCHISE_INIT_ERR]', errInit && errInit.message);
  } finally {
    v854EnsureInFlightPromise = null;
  }
  })();
  return v854EnsureInFlightPromise;
}

/** v12.1.77: pool guard / pool connect timeouts (no SQLSTATE) — the database was busy, the row itself is fine. Pure. */
const PERSIST_RETRY_DELAY_MS_V12177 = 600;
function isTransientPoolTimeoutV12177(e) {
  return Boolean(e) && !e.code && /PG_POOL_FAST_GUARD_V983_\d+MS|timeout exceeded when trying to connect/i.test(String(e.message));
}

// v12.1.43 P0-1: was `try { ... } catch (_e) {}` -> lead_id PK collisions silently lost every new Franchise lead.
// Now: returns { ok, error }, retries once with a PG-safe id on PK collision, dead-letters any other failure.
// P0-2: opts.activity (default true) stamps last_activity_at = NOW() atomically; background syncs pass false.
async function persistLeadToPgV854(pool, lead, dry, opts = {}) {
  if (!pool || dry || !lead) return { ok: true, skipped: true };
  const touchActivity = opts.activity !== false;
  if (touchActivity) intakeGuardV12143.touchLeadActivityV12143(lead);
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      await persistLeadToPgOnceV854(pool, lead, touchActivity, opts.keepOwner === true);
      return { ok: true, leadId: lead.leadId, retried: attempt > 0 };
    } catch (e) {
      if (attempt === 0 && intakeGuardV12143.isLeadIdPkCollisionV12143(e) && /^FB2B-\d+$/i.test(cleanStr(lead.leadId))) {
        try {
          const mx = await pool.query(`SELECT MAX(substring(lead_id from '^FB2B-([0-9]+)$')::int) AS mx FROM franchise_b2b_leads_v854 WHERE lead_id ~ '^FB2B-[0-9]+$'`);
          const pgMax = Number((mx.rows && mx.rows[0] && mx.rows[0].mx) || 0);
          STATE_V854.nextSeq = Math.max(Number(STATE_V854.nextSeq) || 0, pgMax);
          const oldId = lead.leadId;
          lead.leadId = `FB2B-${++STATE_V854.nextSeq}`;
          if (STATE_V854.leadsById.get(oldId) === lead) STATE_V854.leadsById.delete(oldId);
          STATE_V854.leadsById.set(lead.leadId, lead);
          console.warn('[V12143_FRAN_LEAD_ID_COLLISION_REASSIGNED]', oldId, '->', lead.leadId);
          continue;
        } catch (eMx) {
          e.message = `${e.message} | id-reassign failed: ${eMx && eMx.message}`;
        }
      }
      // v12.1.77 (Gate 195 W): 18-Dec 05:45Z an FB lead was dead-lettered on PG_POOL_FAST_GUARD_V983_5000MS (busy pool,
      // not a bad row). One retry after 600 ms for pool / connect timeouts only. Safe: the write is a single
      // INSERT … ON CONFLICT (mobile_10) DO UPDATE with the same values, so a first attempt that still lands can never
      // make a second lead — the retry updates the same row (existing dedupe kept).
      if (attempt === 0 && isTransientPoolTimeoutV12177(e)) {
        console.warn('[v12.1.77] franchise lead persist retry after pool timeout'); // kind only — never values
        await new Promise((r) => setTimeout(r, PERSIST_RETRY_DELAY_MS_V12177));
        continue;
      }
      await intakeGuardV12143.recordIntakeDeadLetterV12143(pool, {
        path: cleanStr(opts.path || 'persistLeadToPgV854'),
        source: cleanStr(opts.source || lead.source),
        stage: 'PG_PERSIST',
        error: e,
        mobile: lead.mobile10,
        payload: { leadId: lead.leadId, source: lead.source, campaign: lead.campaign, city: lead.city, stage: lead.stage, ownerName: lead.ownerName, mobile10: lead.mobile10 }
      });
      return { ok: false, error: cleanStr(e && e.message) || 'PG persist failed', leadId: lead.leadId };
    }
  }
  return { ok: false, error: 'PG persist retry exhausted', leadId: lead.leadId };
}

// v12.1.74d: keepOwner (background Meritto paths only) — an incoming "Unassigned"/empty owner never replaces a real
// owner already in PostgreSQL. A person unassigning a lead (bulk-action / reroute) does not pass keepOwner.
async function persistLeadToPgOnceV854(pool, lead, touchActivity, keepOwner) {
  {
    await pool.query(
      `INSERT INTO franchise_b2b_leads_v854 (
        lead_id, mobile_10, alt_mobile, investor_name, email, city, state, locality,
        lead_date, stage, sub_stage, source, medium, campaign, owner_name, owner_email,
        owner_active, last_called, next_follow_up, budget_slab, space_ready,
        franchise_model, target_branch, ai_score, call_count, proposal_sent_count,
        zoom_scheduled_at, converted_deal_id, notes_summary, timeline_json, source_tabs,
        meritto_lead_id, meritto_raw_owner, meritto_raw_source, secondary_source,
        tertiary_source, meritto_raw_stage, meritto_score, verification_status,
        counselled_by, created_by, pin_code, occupation, how_soon,
        outbound_calls, inbound_calls, follow_up_status, custom_fields_json, updated_at, last_activity_at
      ) VALUES (
        $1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21,
        $22,$23,$24,$25,$26,$27,$28,$29,$30::jsonb,$31,$32,$33,$34,$35,$36,$37,$38,
        $39,$40,$41,$42,$43,$44,$45,$46,$47,$48::jsonb,NOW(),
        CASE WHEN $49::boolean THEN NOW() ELSE NULL END
      )
      ON CONFLICT (mobile_10) DO UPDATE SET
        lead_date = CASE
          WHEN EXCLUDED.lead_date IS NOT NULL AND EXCLUDED.lead_date <> ''
               AND (franchise_b2b_leads_v854.lead_date IS NULL OR franchise_b2b_leads_v854.lead_date = '' OR EXCLUDED.lead_date < franchise_b2b_leads_v854.lead_date OR franchise_b2b_leads_v854.source ILIKE '%franchise data.csv%')
          THEN EXCLUDED.lead_date
          ELSE franchise_b2b_leads_v854.lead_date
        END,
        alt_mobile = EXCLUDED.alt_mobile,
        investor_name = EXCLUDED.investor_name,
        email = EXCLUDED.email,
        city = EXCLUDED.city,
        state = EXCLUDED.state,
        locality = EXCLUDED.locality,
        stage = EXCLUDED.stage,
        sub_stage = EXCLUDED.sub_stage,
        source = EXCLUDED.source,
        medium = EXCLUDED.medium,
        campaign = EXCLUDED.campaign,
        owner_name = CASE WHEN $50::boolean AND COALESCE(TRIM(EXCLUDED.owner_email), '') = ''
                            AND LOWER(COALESCE(NULLIF(TRIM(EXCLUDED.owner_name), ''), 'unassigned')) = 'unassigned'
                          THEN franchise_b2b_leads_v854.owner_name ELSE EXCLUDED.owner_name END,
        owner_email = CASE WHEN $50::boolean AND COALESCE(TRIM(EXCLUDED.owner_email), '') = ''
                            AND LOWER(COALESCE(NULLIF(TRIM(EXCLUDED.owner_name), ''), 'unassigned')) = 'unassigned'
                          THEN franchise_b2b_leads_v854.owner_email ELSE EXCLUDED.owner_email END,
        owner_active = CASE WHEN $50::boolean AND COALESCE(TRIM(EXCLUDED.owner_email), '') = ''
                            AND LOWER(COALESCE(NULLIF(TRIM(EXCLUDED.owner_name), ''), 'unassigned')) = 'unassigned'
                          THEN franchise_b2b_leads_v854.owner_active ELSE EXCLUDED.owner_active END,
        assigned_at = CASE
          WHEN COALESCE(LOWER(TRIM(EXCLUDED.owner_email)), '') <> ''
               AND COALESCE(LOWER(TRIM(EXCLUDED.owner_email)), '') <> COALESCE(LOWER(TRIM(franchise_b2b_leads_v854.owner_email)), '')
          THEN NOW()
          ELSE COALESCE(franchise_b2b_leads_v854.assigned_at, NOW())
        END,
        last_called = EXCLUDED.last_called,
        next_follow_up = EXCLUDED.next_follow_up,
        budget_slab = EXCLUDED.budget_slab,
        space_ready = EXCLUDED.space_ready,
        franchise_model = EXCLUDED.franchise_model,
        target_branch = EXCLUDED.target_branch,
        ai_score = EXCLUDED.ai_score,
        call_count = EXCLUDED.call_count,
        proposal_sent_count = EXCLUDED.proposal_sent_count,
        zoom_scheduled_at = EXCLUDED.zoom_scheduled_at,
        converted_deal_id = EXCLUDED.converted_deal_id,
        notes_summary = EXCLUDED.notes_summary,
        timeline_json = EXCLUDED.timeline_json,
        source_tabs = EXCLUDED.source_tabs,
        meritto_lead_id = COALESCE(NULLIF(EXCLUDED.meritto_lead_id, ''), franchise_b2b_leads_v854.meritto_lead_id),
        meritto_raw_owner = COALESCE(NULLIF(EXCLUDED.meritto_raw_owner, ''), franchise_b2b_leads_v854.meritto_raw_owner),
        meritto_raw_source = COALESCE(NULLIF(EXCLUDED.meritto_raw_source, ''), franchise_b2b_leads_v854.meritto_raw_source),
        secondary_source = COALESCE(NULLIF(EXCLUDED.secondary_source, ''), franchise_b2b_leads_v854.secondary_source),
        tertiary_source = COALESCE(NULLIF(EXCLUDED.tertiary_source, ''), franchise_b2b_leads_v854.tertiary_source),
        meritto_raw_stage = COALESCE(NULLIF(EXCLUDED.meritto_raw_stage, ''), franchise_b2b_leads_v854.meritto_raw_stage),
        meritto_score = COALESCE(NULLIF(EXCLUDED.meritto_score, ''), franchise_b2b_leads_v854.meritto_score),
        verification_status = COALESCE(NULLIF(EXCLUDED.verification_status, ''), franchise_b2b_leads_v854.verification_status),
        counselled_by = COALESCE(NULLIF(EXCLUDED.counselled_by, ''), franchise_b2b_leads_v854.counselled_by),
        created_by = COALESCE(NULLIF(EXCLUDED.created_by, ''), franchise_b2b_leads_v854.created_by),
        pin_code = COALESCE(NULLIF(EXCLUDED.pin_code, ''), franchise_b2b_leads_v854.pin_code),
        occupation = COALESCE(NULLIF(EXCLUDED.occupation, ''), franchise_b2b_leads_v854.occupation),
        how_soon = COALESCE(NULLIF(EXCLUDED.how_soon, ''), franchise_b2b_leads_v854.how_soon),
        outbound_calls = GREATEST(EXCLUDED.outbound_calls, franchise_b2b_leads_v854.outbound_calls),
        inbound_calls = GREATEST(EXCLUDED.inbound_calls, franchise_b2b_leads_v854.inbound_calls),
        follow_up_status = COALESCE(NULLIF(EXCLUDED.follow_up_status, ''), franchise_b2b_leads_v854.follow_up_status),
        custom_fields_json = EXCLUDED.custom_fields_json,
        updated_at = NOW(),
        last_activity_at = CASE WHEN $49::boolean THEN NOW() ELSE franchise_b2b_leads_v854.last_activity_at END`,
      [
        lead.leadId, lead.mobile10, lead.altMobile || '', lead.investorName, sanitizeLeadEmailV12158(lead),
        lead.city || '', lead.state || '', lead.locality || '', lead.leadDate || todayIstYmdV854(),
        lead.stage, lead.subStage || '', lead.source || 'Meritto B2B', lead.medium || '',
        lead.campaign || '', lead.ownerName || 'Unassigned', lead.ownerEmail || '',
        lead.ownerActive !== false, lead.lastCalled || '', lead.nextFollowUp || '',
        lead.budgetSlab || '', lead.spaceReady || '', lead.franchiseModel || 'UNIT_FOFO',
        lead.targetBranch || '', Number(lead.aiScore || 65), Number(lead.callCount || 0),
        Number(lead.proposalSentCount || 0), lead.zoomScheduledAt || '', lead.convertedDealId || '',
        lead.notesSummary || '', JSON.stringify(lead.timeline || []), lead.sourceTabs || 'Live B2B CRM',
        lead.merittoLeadId || '', lead.merittoRawOwner || '', lead.merittoRawSource || '',
        lead.secondarySource || '', lead.tertiarySource || '', lead.merittoRawStage || '',
        lead.merittoScore || '', lead.verificationStatus || '', lead.counselledBy || '',
        lead.createdBy || '', lead.pinCode || '', lead.occupation || '', lead.howSoon || '',
        Number(lead.outboundCalls || 0), Number(lead.inboundCalls || 0), lead.followUpStatus || '',
        JSON.stringify(lead.customFields || {}),
        Boolean(touchActivity),
        Boolean(keepOwner)
      ]
    );
  }
}

async function persistMerittoB2bConfigV854(pool, dry) {
  if (!pool || dry) return;
  const c = STATE_V854.merittoB2bConfig;
  try {
    await pool.query(
      `INSERT INTO franchise_b2b_meritto_config_v854 (
        config_key, account_name, meritto_subdomain, access_key, secret_key, webhook_token,
        auto_round_robin, round_robin_cursor, coexistence_status, last_sync_ist,
        last_sync_summary, total_imported_batches, saved_mappings_json, updated_at
      ) VALUES ('B2B_PRIMARY',$1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12::jsonb,NOW())
      ON CONFLICT (config_key) DO UPDATE SET
        meritto_subdomain = EXCLUDED.meritto_subdomain,
        access_key = COALESCE(NULLIF(EXCLUDED.access_key, ''), franchise_b2b_meritto_config_v854.access_key),
        secret_key = COALESCE(NULLIF(EXCLUDED.secret_key, ''), franchise_b2b_meritto_config_v854.secret_key),
        webhook_token = COALESCE(NULLIF(EXCLUDED.webhook_token, ''), franchise_b2b_meritto_config_v854.webhook_token),
        auto_round_robin = EXCLUDED.auto_round_robin,
        round_robin_cursor = EXCLUDED.round_robin_cursor,
        coexistence_status = EXCLUDED.coexistence_status,
        last_sync_ist = EXCLUDED.last_sync_ist,
        last_sync_summary = EXCLUDED.last_sync_summary,
        total_imported_batches = EXCLUDED.total_imported_batches,
        saved_mappings_json = EXCLUDED.saved_mappings_json,
        updated_at = NOW()`,
      [
        c.accountName, c.merittoSubdomain || '', c.accessKey || '', c.secretKey || '',
        c.webhookToken || '', c.autoRoundRobin !== false,
        Number(c.roundRobinCursor || 0), c.coexistenceStatus, c.lastSyncIst || nowIstStrV854(),
        c.lastSyncSummary || '', Number(c.totalImportedBatches || 1),
        JSON.stringify(STATE_V854.savedMappings || {})
      ]
    );
  } catch (_e) {}
}

async function purgeSanityProbesV854(pool) {
  const toRemove = [];
  for (const ld of STATE_V854.leadsOrdered) {
    if (/sanity|dry[-_ ]?probe/i.test(`${ld.investorName} ${ld.notesSummary} ${ld.email}`)) {
      toRemove.push(ld);
    }
  }
  for (const ld of toRemove) {
    STATE_V854.leadsById.delete(ld.leadId);
    STATE_V854.leadsByMob.delete(ld.mobile10);
    if (ld.merittoLeadId) STATE_V854.leadsByMerittoId.delete(cleanLow(ld.merittoLeadId));
    const idx = STATE_V854.leadsOrdered.indexOf(ld);
    if (idx !== -1) STATE_V854.leadsOrdered.splice(idx, 1);
  }
  if (pool) {
    await pool.query(`DELETE FROM franchise_b2b_leads_v854 WHERE investor_name ILIKE '%sanity%' OR investor_name ILIKE '%probe%' OR notes_summary ILIKE '%sanity%'`).catch(() => {});
  }
}

// ----------------------------------------------------------------------------
// 3. STRICT ROLE-BASED ACCESS CONTROL
// ----------------------------------------------------------------------------
const MANAGER_EMAILS_V854 = new Set([
  'mmittal2000@gmail.com',
  'manish.mittal@samyakinfotech.com',
  'cmd@samyakinfotech.com',
  'manish@samyakinfotech.com',
  'vault.admin@samyakinfotech.com',
  'vault.admin@samyakportal.com',
  'ggoyal75top@gmail.com',
  'girish.goyal@samyakinfotech.com',
  'rathoredev136@gmail.com',
  'dev@samyakinfotech.com',
  'partner@samyakinfotech.com',
  'kanishkakanwar1122@gmail.com',
  'komal@samyakinfotech.com',
  'komalkumawat96728@gmail.com',
  'karansin6563@gmail.com',
  'karan@samyakinfotech.com',
  'speedwapen@gmail.com',
  'gautamjain.prince@gmail.com',
  'gautamjain.samyak@gmail.com',
  'gautam@samyakinfotech.com',
  'shilpagoyal511@gmail.com',
  'shilpagoyal.samyak@gmail.com',
  'goyalshilpa859@gmail.com',
  'shilpa@samyakinfotech.com'
]);

const EXPORT_ALLOWED_EMAILS_V854 = new Set([
  'mmittal2000@gmail.com',
  'manish.mittal@samyakinfotech.com',
  'cmd@samyakinfotech.com',
  'manish@samyakinfotech.com',
  'vault.admin@samyakinfotech.com',
  'vault.admin@samyakportal.com',
  'ggoyal75top@gmail.com',
  'girish.goyal@samyakinfotech.com',
  'rathoredev136@gmail.com',
  'kanishkakanwar1122@gmail.com'
]);

// All 5 Franchise Team Members (Dev, Komal, Karan, Gautam, Shilpa) — Full Team-Wide Visibility!
const BDM_CALLER_EMAILS_V854 = new Set([
  'rathoredev136@gmail.com',
  'dev@samyakinfotech.com',
  'partner@samyakinfotech.com',
  'kanishkakanwar1122@gmail.com',
  'komal@samyakinfotech.com',
  'komalkumawat96728@gmail.com',
  'karansin6563@gmail.com',
  'karan@samyakinfotech.com',
  'speedwapen@gmail.com',
  'gautamjain.prince@gmail.com',
  'gautamjain.samyak@gmail.com',
  'gautam@samyakinfotech.com',
  'shilpagoyal511@gmail.com',
  'shilpagoyal.samyak@gmail.com',
  'goyalshilpa859@gmail.com',
  'shilpa@samyakinfotech.com'
]);

/**
 * Two-Way Hard Isolation ACL for Franchise B2B Leads:
 * - Direction A: Dev, Komal, Karan, Gautam, Shilpa (+ Franchise Team role) get FULL TEAM-WIDE visibility into ALL Franchise B2B leads (defaultBucket: 'ALL_ACTIVE').
 * - Direction B: Everyone outside Franchise Team (Counselors, Branch Managers, HR, Accounts, Faculty, Partners, Sub-Admins outside Franchise Team) -> BLOCKED (HTTP 403).
 * - Only CMD retains executive oversight across both worlds.
 */
function resolveFranchiseB2bAclV854(viewer) {
  if (!viewer || viewer.isPartner) {
    return { allowed: false, mode: 'BLOCKED_PARTNER', canBulkManage: false, canExportCsv: false, defaultBucket: 'NONE' };
  }
  const em = cleanLow(viewer.email);
  const isCmd = Boolean(viewer.isEffectiveCmd || viewer.isCmd);
  if (isCmd) {
    return {
      allowed: true,
      mode: 'MANAGER_FULL',
      teamWideAccess: true,
      canViewAllOwners: true,
      isCmd: true,
      isManager: true,
      canBulkManage: true,
      canRoundRobin: true,
      mobileLookupOverride: true,
      canImportMeritto: true,
      canExportCsv: true,
      defaultBucket: 'ALL_ACTIVE',
      ownerCanonicalName: EMAIL_TO_OWNER_MAP_V854.get(em) || cleanStr(viewer.displayName || viewer.staffName || em)
    };
  }
  if (viewer.isFranchiseSupportOnly || ['pkg70431@gmail.com', 'priyankajoshi.samyak@gmail.com', 'priyanka.joshi@samyakinfotech.com', 'jpriyanka8561@gmail.com'].includes(em)) {
    return { allowed: false, mode: 'BLOCKED_SUPPORT_ONLY', canBulkManage: false, canRoundRobin: false, canViewAllOwners: false, canExportCsv: false, defaultBucket: 'NONE' };
  }
  const roleLow = cleanLow(viewer.role);
  const isCoreFranchiseTeam = Boolean(
    BDM_CALLER_EMAILS_V854.has(em) ||
    viewer.isFranchiseTeamMember ||
    viewer.isFranchiseTeam ||
    /\bfranchise[\s_-]*team\b/.test(roleLow)
  );

  // Direction B Hard Isolation: Sub-Admins, Counselors, HR, Accounts, Faculty, Partners, etc. are BLOCKED!
  if (!isCoreFranchiseTeam) {
    return { allowed: false, mode: 'BLOCKED_NON_FRANCHISE', canBulkManage: false, canRoundRobin: false, canViewAllOwners: false, canExportCsv: false, defaultBucket: 'NONE' };
  }

  // v12.1.26 Tiered Franchise RBAC:
  // - Dev, Komal & Admins/CMD: ALL Franchise leads + multi-select/bulk actions + exclusive Auto Round-Robin.
  // - Karan, Gautam, Shilpa: ONLY own + unassigned leads by default, NO multi-select/bulk/Round-Robin (HTTP 403),
  //   with Mobile Lookup Override (searching a mobile shows full matching lead regardless of current owner).
  const isLeadMgr = Boolean(
    ['ggoyal75top@gmail.com', 'girish.goyal@samyakinfotech.com', 'rathoredev136@gmail.com', 'dev@samyakinfotech.com', 'partner@samyakinfotech.com', 'kanishkakanwar1122@gmail.com', 'komal@samyakinfotech.com', 'komalkumawat96728@gmail.com'].includes(em)
  );
  return {
    allowed: true,
    mode: isLeadMgr ? 'MANAGER_FULL' : 'BDM_OWN_PLUS_UNASSIGNED',
    teamWideAccess: isLeadMgr,
    canViewAllOwners: isLeadMgr,
    isCmd: false,
    isManager: isLeadMgr,
    canBulkManage: isLeadMgr,
    canRoundRobin: isLeadMgr,
    mobileLookupOverride: true,
    canImportMeritto: isLeadMgr,
    canExportCsv: EXPORT_ALLOWED_EMAILS_V854.has(em),
    defaultBucket: 'ALL_ACTIVE',
    ownerCanonicalName: EMAIL_TO_OWNER_MAP_V854.get(em) || cleanStr(viewer.displayName || viewer.staffName || em)
  };
}

// ----------------------------------------------------------------------------
// 4. BUCKETS, 1-TO-1 MAPPED LEAD UPSERT & MULTI-ROW TIMELINE STITCHER
// ----------------------------------------------------------------------------
function matchesBucketV854(lead, bucket, viewerEmail, todayYmd) {
  const st = lead.stage;
  const isArchived = st === 'Never' || st === 'NumberIssue';
  const emLow = cleanLow(viewerEmail);
  const ownEm = cleanLow(lead.ownerEmail);
  const ownNm = cleanLow(lead.ownerName);

  if (bucket === 'ALL_9429') return true;
  if (bucket === 'COLD_ARCHIVE') return isArchived;
  if (bucket === 'MISROUTED') return st === 'Misrouted';
  if (bucket === 'DEAL_DONE') return st === 'DealDone';
  if (bucket === 'MINE') {
    if (st === 'Never' || st === 'NumberIssue') return false;
    if (ownEm && ownEm === emLow) return true;
    const mapped = EMAIL_TO_OWNER_MAP_V854.get(emLow);
    return Boolean(mapped && ownNm === cleanLow(mapped));
  }
  if (isArchived || st === 'Misrouted') return false;

  if (bucket === 'ALL_ACTIVE') return true;
  if (bucket === 'HOT') return st === 'HighInterest' || Boolean(lead.isHotTab);
  if (bucket === 'INTERESTED') return st === 'Interested' || st === 'Good Lead';
  if (bucket === 'UNTOUCHED') return st === 'Untouched' || Number(lead.callCount || 0) === 0 || lead.ownerName === 'Unassigned';
  if (bucket === 'TODAY_OVERDUE') {
    return Boolean(lead.nextFollowUp && lead.nextFollowUp <= todayYmd && st !== 'DealDone');
  }
  if (bucket === 'PROPOSAL_ZOOM') {
    return Number(lead.proposalSentCount || 0) > 0 || /proposal|zoom|visit|loi/i.test(lead.subStage || '');
  }
  if (bucket === 'NURTURE_LATER') {
    return st === 'Average' || st === 'Later' || st === 'NotPicked';
  }
  if (bucket === 'LEGACY_REASSIGN') {
    return !lead.ownerActive && st !== 'DealDone';
  }
  return true;
}

function pickFieldV854(obj, patterns) {
  if (!obj || typeof obj !== 'object') return '';
  const keys = Object.keys(obj);
  for (const pat of patterns) {
    for (const k of keys) {
      const kNorm = k.toLowerCase().replace(/[^a-z0-9]+/g, '');
      if (kNorm === pat || kNorm.includes(pat)) {
        const val = cleanStr(obj[k]);
        if (val) return val;
      }
    }
  }
  return '';
}

function pickMerittoRawMetaV856(rawRow, normSet) {
  if (!rawRow || typeof rawRow !== 'object') return '';
  for (const k of Object.keys(rawRow)) {
    const kn = String(k || '').toLowerCase().replace(/[^a-z0-9]+/g, '');
    if (normSet.includes(kn)) {
      const v = cleanStr(rawRow[k]);
      if (v) return v;
    }
  }
  return '';
}

function isRowUsefulWithRealDataV856(extracted, rawRow, mappedStage, outCalls, inCalls) {
  if (extracted.notePairs && extracted.notePairs.length > 0) return true;
  if (outCalls > 0 || inCalls > 0) return true;
  if (extracted.nextFollowUp || extracted.spaceReady || extracted.budgetSlab) return true;
  if (mappedStage && mappedStage !== 'Untouched' && mappedStage !== 'Never' && mappedStage !== 'NumberIssue') return true;
  const fuCnt = parseInt(pickMerittoRawMetaV856(rawRow, ['followupcount']), 10) || 0;
  const noteCnt = parseInt(pickMerittoRawMetaV856(rawRow, ['notescount']), 10) || 0;
  const stgCnt = parseInt(pickMerittoRawMetaV856(rawRow, ['stagechangecount']), 10) || 0;
  const campTot = parseInt(pickMerittoRawMetaV856(rawRow, ['totalcampaign']), 10) || 0;
  const m1 = pickMerittoRawMetaV856(rawRow, ['firstmeetingdate', 'lastmeetingdate']);
  if (fuCnt > 0 || noteCnt > 0 || stgCnt > 0 || campTot > 0 || m1) return true;
  return false;
}

// Core 1-to-1 Mapped Meritto Row Upsert (preserves EVERY useful Meritto detail + 8-milestone timeline!)
function applyMappedMerittoLeadRowV855(rawRow, {
  columnMap = null,
  ownerValueMap = null,
  sourceValueMap = null,
  stageValueMap = null,
  autoAssignIfEmpty = false,
  onlyUsefulRows = false,
  sourceFallback = 'Meritto B2B',
  actorLabel = 'Meritto B2B Import',
  dry = false
} = {}) {
  const effOwnerMap = Object.assign({}, STATE_V854.savedMappings.ownerValueMap || {}, ownerValueMap || {});
  const effSourceMap = Object.assign({}, STATE_V854.savedMappings.sourceValueMap || {}, sourceValueMap || {});
  const effStageMap = Object.assign({}, STATE_V854.savedMappings.stageValueMap || {}, stageValueMap || {});

  const extracted = { customFields: {}, notePairs: [] };
  const keys = Object.keys(rawRow || {});
  for (const hdr of keys) {
    const val = cleanStr(rawRow[hdr]);
    if (!val) continue;
    const target = (columnMap && columnMap[hdr]) || STATE_V854.savedMappings.columnMap[hdr] || merittoMapperV855.autoSuggestLeadColumnV855(hdr);
    if (target === 'IGNORE_COLUMN') continue;
    if (target === 'CUSTOM_MERITTO_FIELD') {
      extracted.customFields[hdr] = val;
    } else if (target === 'timelineNote') {
      extracted.notePairs.push({ header: hdr, text: val });
    } else if (!extracted[target]) {
      extracted[target] = val;
    } else if (target === 'campaign' || target === 'locality') {
      extracted[target] = `${extracted[target]} · ${val}`;
    } else {
      extracted.customFields[hdr] = val;
    }
  }

  // Fallback city from "Where do you want to open our computer training institute?" if City is blank
  if (!extracted.city && extracted.targetBranch) {
    extracted.city = extracted.targetBranch;
  }

  const mob = cleanMob10V854(extracted.mobile10 || extracted.altMobile);
  if (!mob) return { status: 'SKIPPED_NO_VALID_MOBILE', lead: null };

  const altMob = cleanMob10V854(extracted.altMobile && cleanMob10V854(extracted.altMobile) !== mob ? extracted.altMobile : '');
  const fullName = cleanStr(extracted.investorName || `${extracted.firstName || ''} ${extracted.lastName || ''}`) || 'Franchise Prospect';
  const merittoId = cleanStr(extracted.merittoLeadId);
  const rawSource = cleanStr(extracted.source);
  const mappedSource = (rawSource && effSourceMap[rawSource]) ? cleanStr(effSourceMap[rawSource]) : (rawSource || sourceFallback);
  const rawOwner = cleanStr(extracted.ownerName);
  let ownObj = normalizeOwnerInputV854(rawOwner, effOwnerMap);
  // v12.1.26 Strict 5-Person Roster & 11 AM IST Login-Gated Round-Robin:
  // Any non-roster owner (e.g. Vipul, former callers) is unassigned; new unassigned leads only auto-assign
  // if caller explicitly passed eligible11AmPool (logged in by 11:00 AM IST today).
  const rosterHit = resolveStrictFiveRosterMemberV12126(ownObj.ownerEmail) || resolveStrictFiveRosterMemberV12126(ownObj.ownerName);
  if (rosterHit) {
    ownObj = { ownerName: rosterHit.name, ownerEmail: rosterHit.email, ownerActive: true };
  } else {
    ownObj = { ownerName: 'Unassigned', ownerEmail: '', ownerActive: true };
  }
  if (ownObj.ownerName === 'Unassigned' && autoAssignIfEmpty) {
    const today = todayIstYmdV854();
    const nowHhmm = currentIstHhmmV12126();
    const dayMap = STATE_V854.dailyLoginsByDateIst.get(today);
    const eligiblePool = (nowHhmm >= '11:00' && dayMap)
      ? ROUND_ROBIN_BDMS_V854.filter(m => dayMap.get(m.email) && dayMap.get(m.email) <= '11:00')
      : [];
    const rr = nextRoundRobinOwnerV854(eligiblePool);
    if (rr) {
      ownObj = { ownerName: rr.name, ownerEmail: rr.email, ownerActive: true };
    }
  }

  const joinedNotes = extracted.notePairs.map(p => p.text).join(' || ');
  const rawStage = cleanStr(extracted.stage);
  const mappedStage = normalizeStageInputV854(rawStage, joinedNotes, effStageMap);
  const subStage = inferSubStageV854(mappedStage, extracted.subStage, joinedNotes);

  const outCalls = parseInt(extracted.outboundCalls || '0', 10) || 0;
  const inCalls = parseInt(extracted.inboundCalls || '0', 10) || 0;

  if (onlyUsefulRows && !isRowUsefulWithRealDataV856(extracted, rawRow, mappedStage, outCalls, inCalls)) {
    return { status: 'SKIPPED_NO_ACTIVITY_DATA', lead: null };
  }

  const regDateYmd = normalizeDateOrTsV855(extracted.leadDate, false) || todayIstYmdV854();
  const regTs = normalizeDateOrTsV855(extracted.leadDate, true) || `${regDateYmd} 10:00 IST`;
  const lastActYmd = normalizeDateOrTsV855(extracted.lastActivityDate, false);
  const lastActTs = normalizeDateOrTsV855(extracted.lastActivityDate, true) || (lastActYmd ? `${lastActYmd} 15:00 IST` : regTs);
  const nextFuYmd = normalizeDateOrTsV855(extracted.nextFollowUp, false);

  // Extract rich Meritto 99-column historical timeline milestones directly from rawRow
  const oldSheetDateRaw = pickMerittoRawMetaV856(rawRow, ['oldsheetleaddate']);
  const oldSheetTs = normalizeDateOrTsV855(oldSheetDateRaw, true);
  const publisherName = pickMerittoRawMetaV856(rawRow, ['publishername']);
  const latestTraffic = pickMerittoRawMetaV856(rawRow, ['latesttrafficchannel']);
  const latestCamp = pickMerittoRawMetaV856(rawRow, ['latestregistrationcampaign']);
  const firstOwner = pickMerittoRawMetaV856(rawRow, ['firstleadowner']);
  const firstOwnerAssignedRaw = pickMerittoRawMetaV856(rawRow, ['firstleadownerassigneddate', 'leadassignmentdate']);
  const firstOwnerAssignedTs = normalizeDateOrTsV855(firstOwnerAssignedRaw, true) || regTs;
  const prevOwner = pickMerittoRawMetaV856(rawRow, ['previousleadowner']);
  const reassignedFlag = pickMerittoRawMetaV856(rawRow, ['reassigned']);
  const reassignedBy = pickMerittoRawMetaV856(rawRow, ['reassignedby']);
  const reassignedOnRaw = pickMerittoRawMetaV856(rawRow, ['reassignedon']);
  const reassignedOnTs = normalizeDateOrTsV855(reassignedOnRaw, true);
  const firstMeetingRaw = pickMerittoRawMetaV856(rawRow, ['firstmeetingdate']);
  let firstMeetingTs = normalizeDateOrTsV855(firstMeetingRaw, true);
  if (firstMeetingTs && regDateYmd && firstMeetingTs.slice(0, 10) < regDateYmd) firstMeetingTs = '';
  const lastMeetingRaw = pickMerittoRawMetaV856(rawRow, ['lastmeetingdate']);
  let lastMeetingTs = normalizeDateOrTsV855(lastMeetingRaw, true);
  if (lastMeetingTs && regDateYmd && lastMeetingTs.slice(0, 10) < regDateYmd) lastMeetingTs = '';
  const firstStage = pickMerittoRawMetaV856(rawRow, ['firstleadstage']);
  const prevStage = pickMerittoRawMetaV856(rawRow, ['previousleadstage']);
  const stageChangeCnt = parseInt(pickMerittoRawMetaV856(rawRow, ['stagechangecount']), 10) || 0;
  const notesCount = parseInt(pickMerittoRawMetaV856(rawRow, ['notescount']), 10) || 0;
  const followupCount = parseInt(pickMerittoRawMetaV856(rawRow, ['followupcount']), 10) || 0;
  const outSucc = parseInt(pickMerittoRawMetaV856(rawRow, ['outboundsuccess']), 10) || 0;
  const outMiss = parseInt(pickMerittoRawMetaV856(rawRow, ['outboundmissed']), 10) || 0;
  const inSucc = parseInt(pickMerittoRawMetaV856(rawRow, ['inboundsuccess']), 10) || 0;
  const inMiss = parseInt(pickMerittoRawMetaV856(rawRow, ['inboundmissed']), 10) || 0;
  const campSucc = parseInt(pickMerittoRawMetaV856(rawRow, ['campaignsuccess']), 10) || 0;
  const campMiss = parseInt(pickMerittoRawMetaV856(rawRow, ['campaignmissed']), 10) || 0;
  const campTotal = parseInt(pickMerittoRawMetaV856(rawRow, ['totalcampaign']), 10) || (campSucc + campMiss);

  // Build rich multi-touch chronological timeline events directly from this Meritto Lead record!
  const newEvents = [];
  const actorForNotes = ownObj.ownerName !== 'Unassigned' ? ownObj.ownerName : (rawOwner || extracted.counselledBy || actorLabel);

  // 1a. Earlier Old Sheet Lead Date (if present and different from registration date)
  if (oldSheetTs && oldSheetTs.slice(0, 10) !== regDateYmd) {
    newEvents.push({
      ts: oldSheetTs,
      type: 'LEAD_REGISTERED',
      actor: 'Legacy Franchise Sheet',
      stage: firstStage || rawStage || mappedStage,
      note: `Original Old Sheet Lead Date recorded as ${oldSheetDateRaw}.`
    });
  }

  // 1b. Registration Event (with Publisher, Origin, Secondary & Latest Traffic)
  newEvents.push({
    ts: regTs,
    type: 'LEAD_REGISTERED',
    actor: extracted.createdBy || 'Meritto B2B Intake',
    stage: firstStage || rawStage || mappedStage,
    note: `Registered in Meritto${merittoId ? ` (ID: ${merittoId})` : ''} · Channel: ${mappedSource}${publisherName ? ` (Publisher: ${publisherName})` : ''}${extracted.medium ? ` · Origin: ${extracted.medium}` : ''}${extracted.campaign ? ` · Campaign: ${extracted.campaign}` : ''}${latestTraffic && latestTraffic !== mappedSource ? ` · Latest Channel: ${latestTraffic}${latestCamp ? ` (${latestCamp})` : ''}` : ''}.`
  });

  // 2a. First Owner Assignment
  if (firstOwner || rawOwner || extracted.counselledBy) {
    const initialOwnerLabel = firstOwner || rawOwner || ownObj.ownerName;
    newEvents.push({
      ts: firstOwnerAssignedTs,
      type: 'OWNER_ASSIGNED',
      actor: actorLabel,
      stage: firstStage || rawStage || mappedStage,
      note: `First Assigned in Meritto to ${initialOwnerLabel}${!firstOwner && ownObj.ownerName !== rawOwner && rawOwner ? ` (-> ${ownObj.ownerName})` : ''}${extracted.counselledBy ? ` · First Counselling With: ${extracted.counselledBy}` : ''}.`
    });
  }

  // 2b. Re-assignment Milestone (if lead changed hands in Meritto)
  if (reassignedOnTs || (prevOwner && rawOwner && cleanLow(prevOwner) !== cleanLow(rawOwner)) || /^yes|true|1$/i.test(reassignedFlag)) {
    newEvents.push({
      ts: reassignedOnTs || lastActTs,
      type: 'OWNER_REASSIGNED',
      actor: reassignedBy || actorLabel,
      stage: rawStage || mappedStage,
      note: `Re-assigned in Meritto${prevOwner ? ` from ${prevOwner}` : ''} -> ${rawOwner || ownObj.ownerName}${ownObj.ownerName !== rawOwner && rawOwner ? ` (Portal: ${ownObj.ownerName})` : ''}${reassignedBy ? ` by ${reassignedBy}` : ''}.`
    });
  }

  // 3a. First Meeting & Last Meeting Milestones
  if (firstMeetingTs) {
    newEvents.push({
      ts: firstMeetingTs,
      type: 'MEETING_LOGGED',
      actor: extracted.counselledBy || actorForNotes,
      stage: mappedStage,
      note: `First Franchise Counselling / Meeting completed${extracted.counselledBy ? ` with ${extracted.counselledBy}` : ''}.`
    });
  }
  if (lastMeetingTs && (!firstMeetingTs || lastMeetingTs.slice(0, 10) !== firstMeetingTs.slice(0, 10))) {
    newEvents.push({
      ts: lastMeetingTs,
      type: 'MEETING_LOGGED',
      actor: actorForNotes,
      stage: mappedStage,
      note: `Latest Franchise Meeting / Discussion recorded (${lastMeetingRaw}).`
    });
  }

  // 3b. Stage Progression History (First Stage -> Previous Stage -> Current Stage)
  if (stageChangeCnt > 0 || (firstStage && rawStage && cleanLow(firstStage) !== cleanLow(rawStage)) || (prevStage && rawStage && cleanLow(prevStage) !== cleanLow(rawStage))) {
    const chain = [];
    if (firstStage) chain.push(firstStage);
    if (prevStage && !chain.some(x => cleanLow(x) === cleanLow(prevStage))) chain.push(prevStage);
    if (rawStage && !chain.some(x => cleanLow(x) === cleanLow(rawStage))) chain.push(rawStage);
    newEvents.push({
      ts: lastActTs,
      type: 'STAGE_UPDATE',
      actor: actorForNotes,
      stage: rawStage || mappedStage,
      note: `Meritto Stage Progression (${stageChangeCnt || Math.max(1, chain.length - 1)} change(s)): ${chain.join(' -> ')}${extracted.subStage ? ` [Sub-Stage: ${extracted.subStage}]` : ''}.`
    });
  }

  // 4. Detailed Telephony Call Breakdown Event
  if (outCalls > 0 || inCalls > 0 || campTotal > 0) {
    const parts = [];
    if (outCalls > 0) parts.push(`Outbound: ${outCalls}${outSucc || outMiss ? ` (${outSucc} Connected / ${outMiss} Missed)` : ''}`);
    if (inCalls > 0) parts.push(`Inbound: ${inCalls}${inSucc || inMiss ? ` (${inSucc} Connected / ${inMiss} Missed)` : ''}`);
    if (campTotal > 0) parts.push(`Campaign Calls: ${campTotal}${campSucc || campMiss ? ` (${campSucc} Success / ${campMiss} Missed)` : ''}`);
    newEvents.push({
      ts: lastActTs,
      type: 'TELEPHONY_SUMMARY',
      actor: actorForNotes,
      stage: mappedStage,
      note: `Meritto Telephony Activity: ${parts.join(' · ')}.`
    });
  }

  // 5. Scheduled Follow-Up & Historical Counters Summary
  if (nextFuYmd || extracted.followUpStatus || followupCount > 0 || notesCount > 0) {
    const fuBits = [];
    if (nextFuYmd) fuBits.push(`Next Follow-Up: ${nextFuYmd}`);
    if (followupCount > 0) fuBits.push(`${followupCount} Total Follow-Up(s) in Meritto`);
    if (notesCount > 0) fuBits.push(`${notesCount} Total Note(s) in Meritto`);
    if (extracted.followUpStatus) fuBits.push(`Status: ${extracted.followUpStatus}`);
    newEvents.push({
      ts: lastActTs,
      type: 'FOLLOWUP_SCHEDULED',
      actor: actorForNotes,
      stage: mappedStage,
      nextFollowUp: nextFuYmd,
      note: `Meritto Follow-Up Summary: ${fuBits.join(' · ')}.`
    });
  }

  // 6. Explode all Note / Remark / Comment columns (Lead Remark, Previous Comments, Event Remark) into timeline entries!
  for (const np of extracted.notePairs) {
    const evs = explodeNoteIntoTimelineEventsV855(np.text, np.header, lastActTs, actorForNotes, mappedStage);
    newEvents.push(...evs);
  }

  const existing = (merittoId && STATE_V854.leadsByMerittoId.get(cleanLow(merittoId))) || STATE_V854.leadsByMob.get(mob);

  if (existing) {
    const target = dry ? JSON.parse(JSON.stringify(existing)) : existing;
    if (merittoId) target.merittoLeadId = merittoId;
    if (fullName && fullName !== 'Franchise Prospect' && (target.investorName === 'Franchise Prospect' || target.investorName === '.' || bodyHasRicherName(fullName, target.investorName))) {
      target.investorName = fullName;
    }
    if (extracted.email) target.email = extracted.email;
    if (extracted.city) target.city = extracted.city;
    if (extracted.state) target.state = extracted.state;
    if (extracted.locality) target.locality = extracted.locality;
    if (extracted.pinCode) target.pinCode = extracted.pinCode;
    if (altMob) target.altMobile = altMob;
    if (rawSource || mappedSource) {
      if (target.source === 'Meta Ads' || /meta ads/i.test(cleanStr(target.sourceTabs))) {
        target.source = 'Meta Ads';
        if (mappedSource && mappedSource !== 'Meta Ads' && !target.secondarySource) target.secondarySource = mappedSource;
      } else {
        target.source = mappedSource;
      }
      if (rawSource) target.merittoRawSource = rawSource;
    }
    if (extracted.secondarySource) target.secondarySource = extracted.secondarySource;
    if (extracted.tertiarySource) target.tertiarySource = extracted.tertiarySource;
    if (extracted.medium) target.medium = extracted.medium;
    if (extracted.campaign) target.campaign = extracted.campaign;
    if (rawStage) {
      target.stage = mappedStage;
      target.subStage = subStage;
      target.merittoRawStage = rawStage;
    }
    if (extracted.merittoScore) target.merittoScore = extracted.merittoScore;
    if (extracted.verificationStatus) target.verificationStatus = extracted.verificationStatus;
    // v12.1.26 P0 (Franchise!R88): NEVER auto-reassign an existing lead already held by one of the 5 Franchise BDMs!
    const existingHasValidFiveOwner = isStrictFiveRosterOwnerV12126(target.ownerName, target.ownerEmail);
    if (!existingHasValidFiveOwner && ownObj.ownerName !== 'Unassigned' && isStrictFiveRosterOwnerV12126(ownObj.ownerName, ownObj.ownerEmail)) {
      target.ownerName = ownObj.ownerName;
      target.ownerEmail = ownObj.ownerEmail;
      target.ownerActive = true;
    } else if (!existingHasValidFiveOwner) {
      target.ownerName = 'Unassigned';
      target.ownerEmail = '';
      target.ownerActive = true;
    }
    if (rawOwner) target.merittoRawOwner = rawOwner;
    if (extracted.counselledBy) target.counselledBy = extracted.counselledBy;
    if (extracted.createdBy) target.createdBy = extracted.createdBy;
    if (extracted.budgetSlab) target.budgetSlab = extracted.budgetSlab;
    if (extracted.spaceReady) target.spaceReady = extracted.spaceReady;
    if (extracted.occupation) target.occupation = extracted.occupation;
    if (extracted.howSoon) target.howSoon = extracted.howSoon;
    if (extracted.targetBranch) target.targetBranch = extracted.targetBranch;
    if (lastActYmd && (!target.lastCalled || lastActYmd >= target.lastCalled)) target.lastCalled = lastActYmd;
    if (nextFuYmd) target.nextFollowUp = nextFuYmd;
    if (extracted.followUpStatus) target.followUpStatus = extracted.followUpStatus;
    if (outCalls > (target.outboundCalls || 0)) target.outboundCalls = outCalls;
    if (inCalls > (target.inboundCalls || 0)) target.inboundCalls = inCalls;
    if (outCalls + inCalls > (target.callCount || 0)) target.callCount = outCalls + inCalls;

    if (regDateYmd && (!target.leadDate || regDateYmd < target.leadDate || /franchise data\.csv/i.test(target.source || ''))) {
      target.leadDate = regDateYmd;
    }
    const unpExisting = samyakV930.unpackRawCampaignAttributionV930(target.source, target.campaign, target.medium);
    if (unpExisting.unpacked) {
      target.source = unpExisting.source;
      if (unpExisting.medium && !target.medium) target.medium = unpExisting.medium;
    }
    target.customFields = Object.assign({}, target.customFields || {}, extracted.customFields);
    const baseExistingTl = newEvents.length > 0
      ? (target.timeline || []).filter(ev => !samyakV930.isSyntheticCsvBoilerplateEventV930(ev))
      : (target.timeline || []);
    const mergedTl = mergeAndSortTimelineV855(baseExistingTl, newEvents);
    target.timeline = mergedTl.timeline;
    if (extracted.notePairs.length > 0) {
      target.notesSummary = extracted.notePairs[0].text;
    } else if (target.timeline.length > 0 && /franchise data\.csv/i.test(target.notesSummary || '')) {
      target.notesSummary = target.timeline[0].note;
    }
    target.aiScore = computeAiDealScoreV854(target);
    target.updatedAtIst = nowIstStrV854();

    if (!dry && merittoId) {
      STATE_V854.leadsByMerittoId.set(cleanLow(merittoId), target);
    }
    return { status: 'UPDATED_MERGED', lead: target, timelineAdded: mergedTl.added };
  }

  const newId = dry ? `FB2B-PREVIEW-${mob.slice(-4)}` : `FB2B-${++STATE_V854.nextSeq}`;
  let model = 'UNIT_FOFO';
  if (/mf|master|75/i.test(`${extracted.budgetSlab || ''} ${joinedNotes}`)) model = 'MASTER_FRANCHISE';
  else if (/foco|31/i.test(`${extracted.budgetSlab || ''} ${joinedNotes}`)) model = 'FOCO_MANAGED';

  const mergedFreshTl = mergeAndSortTimelineV855([], newEvents);
  const fresh = {
    leadId: newId,
    merittoLeadId: merittoId,
    leadDate: regDateYmd,
    investorName: fullName,
    mobile10: mob,
    altMobile: altMob,
    email: extracted.email || '',
    city: extracted.city || '',
    state: extracted.state || '',
    locality: extracted.locality || '',
    pinCode: extracted.pinCode || '',
    stage: mappedStage,
    subStage,
    merittoRawStage: rawStage || mappedStage,
    merittoScore: extracted.merittoScore || '',
    verificationStatus: extracted.verificationStatus || '',
    source: mappedSource,
    merittoRawSource: rawSource || mappedSource,
    secondarySource: extracted.secondarySource || '',
    tertiarySource: extracted.tertiarySource || '',
    medium: extracted.medium || '',
    campaign: extracted.campaign || '',
    ownerName: ownObj.ownerName,
    ownerEmail: ownObj.ownerEmail,
    ownerActive: ownObj.ownerActive,
    merittoRawOwner: rawOwner,
    counselledBy: extracted.counselledBy || '',
    createdBy: extracted.createdBy || '',
    lastCalled: lastActYmd || '',
    nextFollowUp: nextFuYmd || '',
    followUpStatus: extracted.followUpStatus || '',
    budgetSlab: extracted.budgetSlab || '',
    spaceReady: extracted.spaceReady || '',
    occupation: extracted.occupation || '',
    howSoon: extracted.howSoon || '',
    franchiseModel: model,
    targetBranch: extracted.targetBranch || '',
    isHotTab: mappedStage === 'HighInterest',
    callCount: Math.max(outCalls + inCalls, lastActYmd ? 1 : 0),
    outboundCalls: outCalls,
    inboundCalls: inCalls,
    proposalSentCount: /proposal|booklet/i.test(joinedNotes) ? 1 : 0,
    zoomScheduledAt: '',
    convertedDealId: '',
    notesSummary: (extracted.notePairs[0] && extracted.notePairs[0].text) || `Registered via ${mappedSource}${extracted.campaign ? ` (${extracted.campaign})` : ''}`,
    timeline: mergedFreshTl.timeline,
    customFields: extracted.customFields,
    sourceTabs: sourceFallback,
    updatedAtIst: nowIstStrV854()
  };
  fresh.aiScore = computeAiDealScoreV854(fresh);

  if (!dry) {
    STATE_V854.leadsById.set(newId, fresh);
    STATE_V854.leadsByMob.set(mob, fresh);
    if (merittoId) STATE_V854.leadsByMerittoId.set(cleanLow(merittoId), fresh);
    STATE_V854.leadsOrdered.unshift(fresh);
  }
  return { status: 'INSERTED_NEW', lead: fresh, timelineAdded: mergedFreshTl.added };
}

function bodyHasRicherName(n1, n2) {
  return cleanStr(n1).length > cleanStr(n2).length + 3 && cleanStr(n2).split(' ').length === 1;
}

function httpsPostJsonV854(urlStr, headers, payloadObj, timeoutMs = 9000) {
  return new Promise((resolve) => {
    try {
      const u = new URL(urlStr);
      const bodyStr = JSON.stringify(payloadObj || {});
      const req = https.request(
        {
          protocol: u.protocol,
          hostname: u.hostname,
          port: u.port || 443,
          path: u.pathname + u.search,
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Content-Length': Buffer.byteLength(bodyStr),
            'User-Agent': 'SamyakOnePortal-FranchiseB2B/8.5.5',
            ...(headers || {})
          },
          timeout: timeoutMs
        },
        (res) => {
          let chunks = '';
          res.on('data', d => { chunks += d; });
          res.on('end', () => {
            try {
              resolve({ ok: res.statusCode >= 200 && res.statusCode < 300, status: res.statusCode, json: JSON.parse(chunks) });
            } catch (_e) {
              resolve({ ok: false, status: res.statusCode, error: 'Non-JSON response from Meritto API' });
            }
          });
        }
      );
      req.on('error', err => resolve({ ok: false, status: 0, error: err.message }));
      req.on('timeout', () => { req.destroy(); resolve({ ok: false, status: 0, error: 'Meritto API timeout' }); });
      req.write(bodyStr);
      req.end();
    } catch (err) {
      resolve({ ok: false, status: 0, error: err.message });
    }
  });
}

// ============================================================================
// v9.9.95 DIRECT MERITTO REST API PACED CLIENT, HTML/:EPOCH TIMELINE CLEANER,
// ON-OPEN 360° LIVE SYNC & 10-MINUTE ROLLING BACKGROUND POLLER
// ============================================================================
const MERITTO_FRANCHISE_FIELDS_V9995 = [
  'lead_id', 'name', 'email', 'mobile', 'state', 'city',
  'lead_stage', 'lead_sub_stage', 'lead_score', 'owner', 'assigned_to',
  'source', 'medium', 'campaign',
  'cf_additional_mobile',
  'cf_do_you_have_space_more_than_500_sq_ft',
  'cf_where_do_you_want_to_open_our_computer_training_institute',
  'cf_locality_in_the_city',
  'cf_first_counselling_with',
  'cf_first_meeting_date',
  'cf_last_meeting_date',
  'cf_lead_response',
  'cf_event_remark',
  'cf_important_notes',
  'cf_imported_lead_date'
];

const MERITTO_HUMAN_ACTIVITY_CODES_V9995 = [
  '10012', '10013', '10014', '10015', '10016',
  '10113', '10114', '10115', '10205', '10206', '10207',
  '10326', '10333', '10489',
  '50140', '50141', '50142', '50146'
];

let _merittoPacedQueueV9995 = Promise.resolve();
let _merittoLastCallMsV9995 = 0;
let _merittoQueueDepthV9995 = 0;

function sleepMsV9995(ms) {
  return new Promise(r => setTimeout(r, ms));
}

function callMerittoApiPacedV9995(pathSuffix, payloadObj, { accessKey, secretKey, timeoutMs = 12000 } = {}) {
  // v12.1.58: Meritto Franchise Sync OFF (Settings toggle) → never call Meritto; every caller treats !ok as "no data".
  if (STATE_V854.merittoSyncEnabledV12158 === false) return Promise.resolve({ ok: false, status: 0, error: 'MERITTO_SYNC_OFF_V12158' });
  const ak = cleanStr(accessKey || STATE_V854.merittoB2bConfig.accessKey);
  const sk = cleanStr(secretKey || STATE_V854.merittoB2bConfig.secretKey);
  if (!ak || !sk) return Promise.resolve({ ok: false, status: 0, error: 'Missing Meritto B2B credentials' });

  _merittoQueueDepthV9995++;
  const runNext = async () => {
    try {
      for (let attempt = 0; attempt < 3; attempt++) {
        const elapsed = Date.now() - _merittoLastCallMsV9995;
        if (elapsed < 6150) await sleepMsV9995(6150 - elapsed);
        _merittoLastCallMsV9995 = Date.now();
        const res = await httpsPostJsonV854(
          `https://api.nopaperforms.io${pathSuffix}`,
          { 'access-key': ak, 'secret-key': sk, Accept: 'application/json' },
          payloadObj,
          timeoutMs
        );
        if (res.status === 429 && attempt < 2) {
          await sleepMsV9995(6500);
          _merittoLastCallMsV9995 = Date.now();
          continue;
        }
        return res;
      }
      return { ok: false, status: 429, error: 'Meritto rate limit exceeded' };
    } finally {
      _merittoQueueDepthV9995 = Math.max(0, _merittoQueueDepthV9995 - 1);
    }
  };

  const p = _merittoPacedQueueV9995.then(runNext, runNext);
  _merittoPacedQueueV9995 = p.catch(() => {});
  return p;
}

function cleanMerittoActivityHtmlV9995(rawText) {
  let s = String(rawText == null ? '' : rawText);
  s = s.replace(/<a[^>]*>\s*(View Template|View Message|View Details)\s*<\/a>/gi, '[$1]');
  s = s.replace(/<[^>]+>/g, '');
  s = s
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;|[‘’]/gi, "'").replace(/[“”]/g, '"')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>');
  s = s.replace(/\s*:(1[56789]\d{8})\b/g, (_m, ep) => {
    const human = epochSecToHumanIstV9995(ep);
    return human ? ` ${human}` : _m;
  });
  s = s.replace(/[ \t]+/g, ' ').replace(/\n{2,}/g, ' | ').replace(/\n/g, ' | ').trim();
  s = s.replace(/\s+\./g, '.');
  return s;
}

function parseMerittoActivityLogV9995(logObj) {
  if (!logObj || typeof logObj !== 'object') return null;
  const code = cleanStr(logObj.activity_code);
  const raw = String(logObj.activity_performed || '');
  const cleaned = cleanMerittoActivityHtmlV9995(raw);
  if (!cleaned) return null;
  const low = cleaned.toLowerCase();

  // Skip automated WhatsApp/email read & delivery receipt noise
  if (code === '10317' || code === '10328' || low.includes('read whatsapp business communication') || low.includes('received whatsapp business communication')) {
    return null;
  }

  const ts = epochSecToIstV9995(logObj.created_on, true) || nowIstStrV854();
  let type = 'MERITTO_ACTIVITY';
  let rawActor = '';
  let stage = '';
  let nextFollowUp = '';
  let callDuration = '';

  if (low.includes('registered via') || low.includes('uploaded offline') || code === '10086' || code === '10043') {
    type = 'LEAD_REGISTERED';
    rawActor = low.includes('offline') ? 'Offline Upload' : 'Meritto Intake';
  } else if (low.includes('replied whatsapp message') || code === '10333') {
    type = 'WHATSAPP_INBOUND';
    rawActor = 'Investor WhatsApp Reply';
  } else if (low.includes('outbound call') || low.includes('called ') || low.includes('in-app calling') || ['10206', '10114', '10205', '10207'].includes(code)) {
    type = low.includes('inbound call') ? 'INBOUND_CALL' : 'OUTBOUND_CALL';
    const mBy = cleaned.match(/done by\s+([A-Za-z][A-Za-z .]{1,36}?)\s+at\s+/i);
    const mCall = cleaned.match(/^([A-Za-z][A-Za-z .]{1,36}?)\s+called\s+/i);
    if (mBy) rawActor = cleanStr(mBy[1]);
    else if (mCall) rawActor = cleanStr(mCall[1]);
    const mDur = cleaned.match(/conversation for\s+(\d+)\s*Sec/i);
    if (mDur) callDuration = cleanStr(mDur[1]);
  } else if (low.includes('added an event (follow up)') || low.includes('completed an event (follow up)') || ['50140', '50146', '50141'].includes(code)) {
    type = 'FOLLOWUP_LOG';
    const mAct = cleaned.match(/^([A-Za-z][A-Za-z .]{1,36}?)\s+has\s+(?:added|completed|updated)/i);
    if (mAct) rawActor = cleanStr(mAct[1]);
    const mEp = raw.match(/starting from\s*:(1[56789]\d{8})/);
    if (mEp && low.includes('added')) {
      nextFollowUp = epochSecToIstV9995(mEp[1], false);
    }
  } else if (low.includes('changed lead stage') || code === '10014') {
    type = 'STAGE_CHANGE';
    const mAct = cleaned.match(/^([A-Za-z][A-Za-z .]{1,36}?)\s+changed lead stage/i);
    if (mAct) rawActor = cleanStr(mAct[1]);
    const mSt = cleaned.match(/to Stage:\s*([A-Za-z0-9_ -]+)/i);
    if (mSt) stage = cleanStr(mSt[1]).replace(/\.$/, '');
  } else if (low.includes('assigned') || code === '10326' || code === '10489') {
    type = 'OWNER_ASSIGNED';
    const mTo = cleaned.match(/(?:Lead assigned to|to)\s+([A-Za-z][A-Za-z .]{1,36}?)\s+(?:via|on)\s+/i);
    if (mTo) rawActor = cleanStr(mTo[1]);
  } else if (low.includes('note') || low.includes('remark') || low.includes('comment') || ['10012', '10013', '10015', '10113'].includes(code)) {
    type = 'MERITTO_NOTE';
    const mAct = cleaned.match(/^([A-Za-z][A-Za-z .]{1,36}?)\s+(?:added|updated|logged)/i);
    if (mAct) rawActor = cleanStr(mAct[1]);
  } else if (low.includes('whatsapp') || low.includes('email') || low.includes('sms') || code === '10312' || code === '10342') {
    type = 'COMMUNICATION_SENT';
    rawActor = (low.includes('automation') || low.includes('auto response')) ? 'System Automation' : 'Meritto Comms';
  }

  let actor = 'Meritto B2B';
  if (rawActor) {
    if (['Offline Upload', 'Meritto Intake', 'Investor WhatsApp Reply', 'System Automation', 'Meritto Comms'].includes(rawActor)) {
      actor = rawActor;
    } else {
      const ow = normalizeOwnerInputV854(rawActor, null);
      actor = ow.ownerActive && ow.ownerName !== 'Unassigned' ? ow.ownerName : rawActor.replace(/^Legacy\s*-\s*/i, '');
    }
  }

  return {
    merittoLeadId: cleanStr(logObj.lead_id),
    code,
    ts,
    type,
    actor,
    stage,
    nextFollowUp,
    callDuration,
    note: cleaned
  };
}

function unwrapMerittoLeadDetailsV9995(dataObj, fallbackId = '') {
  if (!dataObj || typeof dataObj !== 'object') return null;
  let det = dataObj.details !== undefined ? dataObj.details : dataObj;
  if (Array.isArray(det)) det = det[0] || null;
  else if (det && typeof det === 'object' && !det.mobile && !det.name) {
    for (const v of Object.values(det)) {
      if (v && typeof v === 'object' && (v.mobile || v.name)) { det = v; break; }
    }
  }
  if (det && typeof det === 'object' && (det.mobile || det.name)) {
    if (fallbackId && !det.lead_id) det.lead_id = fallbackId;
    return det;
  }
  return null;
}

function convertMerittoApiLeadToRowV9995(item, regDateHint = '') {
  const uid = cleanStr(item.assigned_to || (Array.isArray(item.owner) ? item.owner[0] : item.owner));
  const resolvedOwner = resolveMerittoOwnerUuidOrRawV9995(uid);
  const fmtCfDt = (v) => {
    const s = cleanStr(v);
    if (!s || s === '0') return '';
    const ymd = normalizeDateOrTsV855(s, false);
    if (regDateHint && ymd && ymd < regDateHint) return '';
    return ymd;
  };
  const row = {
    'Lead ID': cleanStr(item.lead_id),
    'Registered Name': cleanStr(item.name) || 'Franchise Prospect',
    'Registered Mobile': cleanStr(item.mobile),
    'Registered Email': cleanStr(item.email),
    State: cleanStr(item.state),
    City: cleanStr(item.city || item.cf_where_do_you_want_to_open_our_computer_training_institute),
    Locality: cleanStr(item.cf_locality_in_the_city),
    'Lead Stage': cleanStr(item.lead_stage) || 'Untouched',
    'Lead Sub Stage': cleanStr(item.lead_sub_stage),
    'Lead Score': item.lead_score != null ? String(item.lead_score) : '',
    'Lead Owner': resolvedOwner === 'Unassigned' ? '' : resolvedOwner,
    'Primary Traffic Source': cleanStr(item.source) || 'Meritto B2B Live API',
    'Lead Medium': cleanStr(item.medium),
    'Lead Campaign': cleanStr(item.campaign),
    'Alternate Mobile': cleanStr(item.cf_additional_mobile),
    'Do you have space more than 500 sq. ft ?': cleanStr(item.cf_do_you_have_space_more_than_500_sq_ft),
    'Where do you want to open our Computer Training Institute?': cleanStr(item.cf_where_do_you_want_to_open_our_computer_training_institute),
    'First Counselling With': cleanStr(item.cf_first_counselling_with),
    'First Meeting Date': fmtCfDt(item.cf_first_meeting_date),
    'Last Meeting Date': fmtCfDt(item.cf_last_meeting_date),
    'Lead Response': cleanStr(item.cf_lead_response),
    'Event Remark': cleanStr(item.cf_event_remark),
    'Important Notes': cleanStr(item.cf_important_notes),
    'Imported Lead Date': normalizeDateOrTsV855(item.cf_imported_lead_date, false)
  };
  if (regDateHint) row['Registration Date'] = regDateHint;
  return row;
}

async function syncSingleLeadTimelineFromMerittoV9995(pool, lead, { force = false, dry = false } = {}) {
  if (!lead || dry) return { synced: false, addedEvents: 0, reason: dry ? 'DRY_RUN' : 'NO_LEAD' };
  const ak = cleanStr(STATE_V854.merittoB2bConfig.accessKey);
  const sk = cleanStr(STATE_V854.merittoB2bConfig.secretKey);
  if (!ak || !sk) return { synced: false, addedEvents: 0, reason: 'NO_KEYS' };

  const nowMs = Date.now();
  if (!force && lead._lastMeritto360SyncMs && (nowMs - lead._lastMeritto360SyncMs) < 10 * 60 * 1000) {
    return { synced: true, cached: true, addedEvents: 0, merittoLeadId: lead.merittoLeadId || '' };
  }
  lead._lastMeritto360SyncMs = nowMs;

  let merId = cleanStr(lead.merittoLeadId);
  let detailObj = null;

  if (!merId && lead.mobile10 && /^[6-9]\d{9}$/.test(lead.mobile10)) {
    const detRes = await callMerittoApiPacedV9995('/lead/v1/getDetailsByMobileNumber', {
      mobile: Number(lead.mobile10),
      search_criteria: 'mobile',
      fields: MERITTO_FRANCHISE_FIELDS_V9995
    });
    if (detRes.ok && detRes.json && detRes.json.data) {
      detailObj = unwrapMerittoLeadDetailsV9995(detRes.json.data);
      if (detailObj && detailObj.lead_id) {
        merId = cleanStr(detailObj.lead_id);
      }
    }
  } else if (force && merId) {
    const detRes = await callMerittoApiPacedV9995('/lead/v1/getDetailsById', {
      lead_id: merId,
      fields: MERITTO_FRANCHISE_FIELDS_V9995
    });
    if (detRes.ok && detRes.json && detRes.json.data) {
      detailObj = unwrapMerittoLeadDetailsV9995(detRes.json.data, merId);
    }
  }

  let parsedEvents = [];
  if (merId) {
    const actRes = await callMerittoApiPacedV9995('/activity/v1/getByLeadId', {
      lead_id: merId,
      page_size: 100
    });
    if (actRes.ok && actRes.json && actRes.json.data && Array.isArray(actRes.json.data.activity_logs)) {
      for (const lg of actRes.json.data.activity_logs) {
        const p = parseMerittoActivityLogV9995(lg);
        if (p) parsedEvents.push(p);
      }
    }
  }

  let regDateHint = '';
  for (let i = parsedEvents.length - 1; i >= 0; i--) {
    if (parsedEvents[i].ts && /^\d{4}-\d{2}-\d{2}/.test(parsedEvents[i].ts)) {
      regDateHint = parsedEvents[i].ts.slice(0, 10);
      break;
    }
  }

  if (detailObj) {
    const uid = cleanStr(detailObj.assigned_to);
    if (/^[0-9a-f]{32}$/i.test(uid)) {
      for (const ev of parsedEvents) {
        if (ev.actor && ev.actor.startsWith('JP - ')) {
          MERITTO_OWNER_UUID_MAP_V9995.set(uid.toLowerCase(), ev.actor);
          break;
        }
      }
    }
    applyMappedMerittoLeadRowV855(convertMerittoApiLeadToRowV9995(detailObj, regDateHint), {
      autoAssignIfEmpty: false,
      sourceFallback: detailObj.source || lead.source || 'Meritto B2B Live API',
      actorLabel: 'Meritto B2B Live API'
    });
  } else if (merId && !lead.merittoLeadId) {
    lead.merittoLeadId = merId;
    STATE_V854.leadsByMerittoId.set(cleanLow(merId), lead);
  }

  let addedEvents = 0;
  if (parsedEvents.length > 0) {
    const cleanedExisting = (lead.timeline || []).filter(ev => !samyakV930.isSyntheticCsvBoilerplateEventV930(ev));
    const merged = mergeAndSortTimelineV855(cleanedExisting, parsedEvents);
    lead.timeline = merged.timeline;
    addedEvents = merged.added;
    for (const ev of parsedEvents) {
      const ymd = (ev.ts || '').slice(0, 10);
      if (/CALL/i.test(ev.type) && ymd && (!lead.lastCalled || ymd >= lead.lastCalled)) {
        lead.lastCalled = ymd;
      }
      if (ev.nextFollowUp && (!lead.nextFollowUp || ev.nextFollowUp >= lead.nextFollowUp)) {
        lead.nextFollowUp = ev.nextFollowUp;
      }
    }
    const bestNote = samyakV930.pickBestNotesSummaryFromTimelineV930(lead.timeline, lead.notesSummary);
    if (bestNote) lead.notesSummary = bestNote;
  }

  if (detailObj || addedEvents > 0) {
    await persistLeadToPgV854(pool, lead, false, { activity: false, path: 'meritto-live-detail', keepOwner: true });
  }
  return {
    synced: Boolean(detailObj || parsedEvents.length > 0),
    merittoLeadId: lead.merittoLeadId || merId,
    fetchedEventsCount: parsedEvents.length,
    addedEvents
  };
}

async function runMerittoWindowPullV9995(pool, { lookbackDays = 2, maxLeadPages = 3, maxActivityPages = 4 } = {}) {
  const cfg = STATE_V854.merittoB2bConfig;
  const ak = cleanStr(cfg.accessKey);
  const sk = cleanStr(cfg.secretKey);
  if (!ak || !sk) return { ok: false, error: 'Missing Meritto B2B API credentials' };

  const nowEp = Math.floor(Date.now() / 1000);
  const fromEp = nowEp - Math.min(29, Math.max(1, Number(lookbackDays || 2))) * 86400;

  let pagesFetched = 0;
  let pulledNew = 0;
  let pulledMerged = 0;
  let pulledTimelineEvents = 0;
  let leadsTouched = new Set();
  let lastHttpStatus = 200;
  let apiError = '';

  // v12.1.74d (TKT-2026-1190, 18-Dec-2026): this timer runs on EVERY Cloud Run copy, and each copy merged Meritto
  // data into its own in-memory leads, then wrote whole rows back. A copy that had not seen the BDM assignment made on
  // another copy wrote today's leads back as "Unassigned" (all 12 at 16:05:35 IST). Refresh this copy's memory from
  // PostgreSQL for every lead in the pull window first, so the merge starts from the database truth.
  try {
    const fresh = await pool.query(
      `/*q:v12174d-meritto-refresh*/ SELECT * FROM franchise_b2b_leads_v854
        WHERE updated_at > NOW() - ($1::int * INTERVAL '1 day') - INTERVAL '1 day'
           OR created_at > NOW() - ($1::int * INTERVAL '1 day') - INTERVAL '1 day'
        ORDER BY updated_at DESC LIMIT 2000`,
      [Math.min(29, Math.max(1, Number(lookbackDays || 2)))]
    );
    for (const row of (fresh && fresh.rows) || []) syncLeadFromPgRowV12158(row);
  } catch (eFresh) {
    // Without a fresh copy the merge could overwrite newer edits: skip this tick rather than risk it.
    console.warn('[v12174d] Meritto pull skipped — PG refresh failed:', (eFresh && eFresh.code) || 'n/a');
    return { ok: false, skipped: true, error: 'PG refresh failed; Meritto pull skipped this tick' };
  }

  // 1. Pull Leads via Meritto v1 schema (page_size + page_token + fields + filter.date_range)
  let leadToken = '';
  const seenLeadTokens = new Set();
  for (let pg = 1; pg <= maxLeadPages; pg++) {
    const payload = {
      page_size: 100,
      fields: MERITTO_FRANCHISE_FIELDS_V9995,
      filter: { date_range: { from_date: fromEp, to_date: nowEp } }
    };
    if (leadToken) payload.page_token = leadToken;
    const apiRes = await callMerittoApiPacedV9995('/lead/v1/list', payload, { accessKey: ak, secretKey: sk });
    lastHttpStatus = apiRes.status;
    if (!apiRes.ok) {
      apiError = (apiRes.json && (apiRes.json.message || apiRes.json.error)) || apiRes.error || `HTTP ${apiRes.status}`;
      break;
    }
    const list = (apiRes.json && apiRes.json.data && apiRes.json.data.list) || [];
    if (!Array.isArray(list) || list.length === 0) break;
    pagesFetched++;
    for (const item of list) {
      const up = applyMappedMerittoLeadRowV855(convertMerittoApiLeadToRowV9995(item), {
        autoAssignIfEmpty: cfg.autoRoundRobin,
        sourceFallback: item.source || 'Meritto B2B Live API',
        actorLabel: 'Meritto B2B Live API'
      });
      if (up.status === 'INSERTED_NEW' && up.lead) {
        pulledNew++;
        leadsTouched.add(up.lead.leadId);
      } else if (up.status === 'UPDATED_MERGED' && up.lead) {
        pulledMerged++;
        leadsTouched.add(up.lead.leadId);
      }
    }
    const nxt = apiRes.json && apiRes.json.data && apiRes.json.data.pagination && apiRes.json.data.pagination.next;
    if (!nxt || seenLeadTokens.has(nxt) || list.length < 100) break;
    seenLeadTokens.add(nxt);
    leadToken = nxt;
  }

  // 2. Pull Human Activity & Timeline Logs via /activity/v1/getByDateRange
  let actToken = '';
  const seenActTokens = new Set();
  for (let apg = 1; apg <= maxActivityPages; apg++) {
    const payload = {
      page_size: 100,
      filter: {
        date_range: { from_date: fromEp, to_date: nowEp },
        activity_code: MERITTO_HUMAN_ACTIVITY_CODES_V9995
      }
    };
    if (actToken) payload.page_token = actToken;
    const actRes = await callMerittoApiPacedV9995('/activity/v1/getByDateRange', payload, { accessKey: ak, secretKey: sk });
    if (!actRes.ok) break;
    const logs = (actRes.json && actRes.json.data && actRes.json.data.activity_logs) || [];
    if (!Array.isArray(logs) || logs.length === 0) break;
    for (const lg of logs) {
      const parsed = parseMerittoActivityLogV9995(lg);
      if (!parsed || !parsed.merittoLeadId) continue;
      const ld = STATE_V854.leadsByMerittoId.get(cleanLow(parsed.merittoLeadId));
      if (!ld) continue;
      const cleanedExisting = (ld.timeline || []).filter(ev => !samyakV930.isSyntheticCsvBoilerplateEventV930(ev));
      const merged = mergeAndSortTimelineV855(cleanedExisting, [parsed]);
      if (merged.added > 0) {
        ld.timeline = merged.timeline;
        pulledTimelineEvents += merged.added;
        if (/CALL/i.test(parsed.type)) {
          ld.callCount = Number(ld.callCount || 0) + 1;
          const ymd = (parsed.ts || '').slice(0, 10);
          if (ymd && (!ld.lastCalled || ymd >= ld.lastCalled)) ld.lastCalled = ymd;
        }
        if (parsed.nextFollowUp && (!ld.nextFollowUp || parsed.nextFollowUp >= ld.nextFollowUp)) {
          ld.nextFollowUp = parsed.nextFollowUp;
        }
        const bestNote = samyakV930.pickBestNotesSummaryFromTimelineV930(ld.timeline, ld.notesSummary);
        if (bestNote) ld.notesSummary = bestNote;
        leadsTouched.add(ld.leadId);
      }
    }
    const nxtAct = actRes.json && actRes.json.data && actRes.json.data.pagination && (actRes.json.data.pagination.next_page_token || actRes.json.data.pagination.next);
    if (!nxtAct || seenActTokens.has(nxtAct) || logs.length < 100) break;
    seenActTokens.add(nxtAct);
    actToken = nxtAct;
  }

  for (const lid of leadsTouched) {
    const ld = STATE_V854.leadsById.get(lid);
    if (ld) await persistLeadToPgV854(pool, ld, false, { activity: false, path: 'meritto-window-pull', keepOwner: true });
  }

  cfg.lastSyncIst = nowIstStrV854();
  cfg.totalTimelineEventsStitched = Number(cfg.totalTimelineEventsStitched || 0) + pulledTimelineEvents;
  cfg.lastSyncSummary = apiError && pagesFetched === 0
    ? `Meritto B2B API responded (${apiError}).`
    : `Direct Meritto Sync: ${pagesFetched} lead page(s) (${pulledNew} new, ${pulledMerged} enriched) + ${pulledTimelineEvents} timeline event(s) stitched across ${leadsTouched.size} leads.`;
  await persistMerittoB2bConfigV854(pool, false);

  return {
    ok: !apiError || pagesFetched > 0,
    pagesFetched,
    pulledNew,
    pulledMerged,
    pulledCallEvents: pulledTimelineEvents,
    pulledTimelineEvents,
    leadsTouchedCount: leadsTouched.size,
    lastHttpStatus,
    apiError,
    summary: cfg.lastSyncSummary
  };
}

let _merittoPollerStartedV9995 = false;
function startMerittoRollingAutoSyncDaemonV9995(getPool) {
  if (_merittoPollerStartedV9995) return;
  _merittoPollerStartedV9995 = true;
  if (process.env.DISABLE_MERITTO_AUTO_POLL === '1') return;
  const timer = setInterval(async () => {
    try {
      const pool = typeof getPool === 'function' ? getPool() : null;
      if (!pool) return;
      if (STATE_V854.merittoSyncEnabledV12158 === false) return; // v12.1.58 Settings toggle OFF
      await ensureV854FranchiseB2bTables(pool);
      await runMerittoWindowPullV9995(pool, { lookbackDays: 2, maxLeadPages: 1, maxActivityPages: 2 });
    } catch (_e) {}
  }, 10 * 60 * 1000);
  if (timer && typeof timer.unref === 'function') timer.unref();
}

function computeIncentiveForClosuresV854(dealsCount) {
  const n = Number(dealsCount || 0);
  if (n <= 0) return { dealsCount: 0, incentiveRs: 0, slabLabel: '0 Deals (Target ≥1 Closure)', nextMilestoneNote: '1st Deal unlocks ₹7,500' };
  if (n === 1) return { dealsCount: 1, incentiveRs: 7500, slabLabel: 'Slab 1 · ₹7,500', nextMilestoneNote: '1 more deal jumps 3x to ₹22,500!' };
  if (n === 2) return { dealsCount: 2, incentiveRs: 22500, slabLabel: 'Slab 2 · ₹22,500', nextMilestoneNote: '1 more deal jumps to ₹37,500!' };
  if (n === 3) return { dealsCount: 3, incentiveRs: 37500, slabLabel: 'Slab 3 · ₹37,500', nextMilestoneNote: '1 more deal unlocks ₹51,000 Top Slab!' };
  return { dealsCount: n, incentiveRs: 51000 + (n - 4) * 13500, slabLabel: `Top Slab (${n} Deals) · ₹${(51000 + (n - 4) * 13500).toLocaleString('en-IN')}`, nextMilestoneNote: 'Champion Closer Tier!' };
}

function serializeLeadRowForClientV854(lead, samyakV780) {
  if (lead && samyakV930 && typeof samyakV930.healSingleLeadInPlaceV930 === 'function') {
    samyakV930.healSingleLeadInPlaceV930(lead);
  }
  const terr = evaluateTerritoryForCityV854(lead.city, lead.state, samyakV780);
  return {
    leadId: lead.leadId,
    merittoLeadId: lead.merittoLeadId || '',
    leadDate: lead.leadDate,
    lastActivityAt: lead.lastActivityAt ? new Date(lead.lastActivityAt).toISOString() : '',
    investorName: lead.investorName,
    mobileMasked: maskMobV854(lead.mobile10),
    hasAltMobile: Boolean(lead.altMobile),
    email: isStaffOrBrandEmailV12158(lead.email, lead.ownerEmail) ? '' : lead.email,
    city: lead.city || 'Unspecified',
    state: lead.state || terr.state || '',
    locality: lead.locality || '',
    pinCode: lead.pinCode || '',
    stage: lead.stage,
    subStage: lead.subStage,
    merittoRawStage: lead.merittoRawStage || lead.stage,
    merittoScore: lead.merittoScore || '',
    verificationStatus: lead.verificationStatus || '',
    source: lead.source,
    merittoRawSource: lead.merittoRawSource || lead.source,
    secondarySource: lead.secondarySource || '',
    tertiarySource: lead.tertiarySource || '',
    medium: lead.medium,
    campaign: lead.campaign,
    ownerName: lead.ownerName,
    ownerEmail: lead.ownerEmail,
    ownerActive: lead.ownerActive,
    merittoRawOwner: lead.merittoRawOwner || '',
    counselledBy: lead.counselledBy || '',
    createdBy: lead.createdBy || '',
    lastCalled: lead.lastCalled,
    nextFollowUp: lead.nextFollowUp,
    followUpStatus: lead.followUpStatus || '',
    budgetSlab: lead.budgetSlab,
    spaceReady: lead.spaceReady,
    occupation: lead.occupation || '',
    howSoon: lead.howSoon || '',
    franchiseModel: lead.franchiseModel || 'UNIT_FOFO',
    targetBranch: lead.targetBranch,
    aiScore: lead.aiScore,
    callCount: lead.callCount || 0,
    outboundCalls: lead.outboundCalls || 0,
    inboundCalls: lead.inboundCalls || 0,
    proposalSentCount: lead.proposalSentCount || 0,
    zoomScheduledAt: lead.zoomScheduledAt || '',
    convertedDealId: lead.convertedDealId || '',
    notesSummary: lead.notesSummary,
    latestComment: (() => {
      const list = Array.isArray(lead.timeline) ? lead.timeline : [];
      const hit = list.find(e => e && e.note && !samyakV930.isSyntheticCsvBoilerplateEventV930(e) && e.type !== 'LEAD_REGISTERED') || list[0];
      return hit ? cleanStr(hit.note) : cleanStr(lead.notesSummary);
    })(),
    timelinePreview: [],
    timelineLazyLoadedOnClick: true,
    timelineCount: (lead.timeline || []).length,
    customFieldsCount: Object.keys(lead.customFields || {}).length,
    sourceTabs: lead.sourceTabs,
    territory: {
      status: terr.status,
      badgeLabel: terr.badgeLabel,
      existingActiveCount: terr.existingActiveCount,
      possibleBranches: terr.possibleBranches,
      hasTakeoverQuote: terr.takeoverQuotes.length > 0,
      hasClosedRevival: terr.closedRevivalBranches.length > 0
    }
  };
}

// ----------------------------------------------------------------------------
// 5. EXPRESS ROUTES MOUNTING
// ----------------------------------------------------------------------------
function mountV854FranchiseB2bRoutes(app, { getPool, samyakV700, samyakV780 }) {
  function getViewer(req) {
    const actor = cleanStr((req && (req.samyakActorEmail || req.samyakVerifiedEmail)) || '');
    const qEmail = actor || cleanStr((req.query && req.query.email) || req.headers['x-samyak-user'] || req.headers['x-samyak-email'] || '');
    const qReal = cleanStr((req && req.samyakVerifiedEmail) || (req.query && req.query.realEmail) || req.headers['x-samyak-real-user'] || req.headers['x-samyak-real-email'] || qEmail);
    const qRole = cleanStr((req.query && req.query.viewAsRole) || (req.body && req.body.viewAsRole) || req.headers['x-samyak-view-as-role'] || '');
    if (!qEmail) return { email: '', realEmail: '', allowed: false, isPartner: false, isCmd: false };
    return samyakV700.classifyViewerAccessV700(qEmail, qRole, qReal);
  }

  // A0. v12.1.35 P0: Exact PostgreSQL SSOT Audit Endpoint (COUNT(*) total, by owner, unassigned, today IST)
  app.get('/api/v12135/franchise/pg-audit', async (req, res) => {
    try {
      const pool = typeof getPool === 'function' ? getPool() : null;
      await ensureV854FranchiseB2bTables(pool);
      const viewer = getViewer(req);
      const acl = resolveFranchiseB2bAclV854(viewer);
      if (!acl.allowed) return res.status(403).json({ ok: false, error: 'Franchise Team / CMD access required' });
      const todayYmd = todayIstYmdV854();
      if (!pool || typeof pool.query !== 'function' || !STATE_V854.dbHydrated) {
        const list = STATE_V854.leadsOrdered.filter(x => x && !x.isCanary && !x.is_canary);
        return res.json({
          ok: true,
          pgSsot: false,
          todayIstYmd: todayYmd,
          totalCount: list.length,
          activeCount: list.filter(x => x.stage !== 'Never' && x.stage !== 'NumberIssue' && x.stage !== 'Misrouted').length,
          unassignedCount: list.filter(x => !x.ownerEmail || cleanLow(x.ownerName) === 'unassigned').length,
          todayIstCount: list.filter(x => x.leadDate === todayYmd).length,
          byOwner: []
        });
      }
      const [totRes, ownRes] = await Promise.all([
        pool.query(`
          SELECT
            COUNT(*)::int AS total_count,
            COUNT(*) FILTER (WHERE stage NOT IN ('Never','NumberIssue','Misrouted'))::int AS active_count,
            COUNT(*) FILTER (WHERE stage IN ('Never','NumberIssue'))::int AS archived_count,
            COUNT(*) FILTER (WHERE COALESCE(TRIM(owner_email),'') = '' OR LOWER(TRIM(COALESCE(owner_name,''))) IN ('','unassigned'))::int AS unassigned_count,
            COUNT(*) FILTER (WHERE TO_CHAR(COALESCE(assigned_at, created_at, updated_at) AT TIME ZONE 'Asia/Kolkata', 'YYYY-MM-DD') = $1 OR lead_date = $1)::int AS today_ist_count,
            COUNT(*) FILTER (WHERE TO_CHAR(assigned_at AT TIME ZONE 'Asia/Kolkata', 'YYYY-MM-DD') = $1)::int AS assigned_today_ist_count
          FROM franchise_b2b_leads_v854
          WHERE COALESCE(is_canary, FALSE) = FALSE
        `, [todayYmd]),
        pool.query(`
          SELECT
            COALESCE(NULLIF(TRIM(owner_name),''), 'Unassigned') AS owner_name,
            COALESCE(MAX(NULLIF(TRIM(owner_email),'')), '') AS owner_email,
            COUNT(*)::int AS total_count,
            COUNT(*) FILTER (WHERE stage NOT IN ('Never','NumberIssue','Misrouted'))::int AS active_count,
            COUNT(*) FILTER (WHERE TO_CHAR(COALESCE(assigned_at, created_at, updated_at) AT TIME ZONE 'Asia/Kolkata', 'YYYY-MM-DD') = $1 OR lead_date = $1)::int AS today_ist_count
          FROM franchise_b2b_leads_v854
          WHERE COALESCE(is_canary, FALSE) = FALSE
          GROUP BY 1
          ORDER BY total_count DESC
        `, [todayYmd])
      ]);
      const t = (totRes.rows && totRes.rows[0]) || {};
      return res.json({
        ok: true,
        pgSsot: true,
        todayIstYmd: todayYmd,
        totalCount: t.total_count || 0,
        activeCount: t.active_count || 0,
        archivedCount: t.archived_count || 0,
        unassignedCount: t.unassigned_count || 0,
        todayIstCount: t.today_ist_count || 0,
        assignedTodayIstCount: t.assigned_today_ist_count || 0,
        byOwner: ownRes.rows || []
      });
    } catch (err) {
      return res.status(500).json({ ok: false, error: cleanStr(err && err.message) });
    }
  });

  // A. PRIMARY WORKSPACE & PAGINATED FILTERED LIST
  app.get('/api/v854/franchise-leads', async (req, res) => {
    const pool = typeof getPool === 'function' ? getPool() : null;
    await ensureV854FranchiseB2bTables(pool);
    const viewer = getViewer(req);
    const acl = resolveFranchiseB2bAclV854(viewer);
    if (!acl.allowed) {
      return res.status(403).json({
        ok: false,
        code: 'NON_FRANCHISE_TEAM_B2B_ISOLATED',
        error: 'Two-Way Hard Isolation: Franchise B2B Leads CRM is strictly restricted to the Franchise Team (Dev, Komal, Karan, Gautam, Shilpa) and CMD.'
      });
    }

    // v12.1.26: Record daily first login (IST) for any of the 5 Franchise Team members
    await recordFranchiseDailyLoginV12126(pool, viewer.email).catch(() => {});

    const q = cleanLow(req.query.q || '');
    const rawQDigits = q.replace(/\D/g, '');
    const qNorm10 = cleanMob10V854(q) || (rawQDigits.length === 12 && rawQDigits.startsWith('91') ? rawQDigits.slice(2) : (rawQDigits.length === 11 && rawQDigits.startsWith('0') ? rawQDigits.slice(1) : rawQDigits));
    const qDigits = qNorm10 || rawQDigits;
    const isMobileLookup = qDigits.length >= 4;

    // v12.1.26 P0: Mobile search MUST scan 100% of PostgreSQL All Vault (and on-demand Meritto B2B for valid 10-digit Indian mobiles like 6359217931!)
    if (qDigits.length >= 6 && pool && typeof pool.query === 'function') {
      const hasInRam = qDigits.length === 10
        ? Boolean(STATE_V854.leadsByMob.get(qDigits))
        : STATE_V854.leadsOrdered.some(x => x && ((x.mobile10 && x.mobile10.includes(qDigits)) || (x.altMobile && x.altMobile.includes(qDigits))));
      if (!hasInRam) {
        const pgHits = await pool.query(
          `SELECT * FROM franchise_b2b_leads_v854 WHERE mobile_10 LIKE $1 OR alt_mobile LIKE $1 ORDER BY updated_at DESC LIMIT 25`,
          [`%${qDigits}%`]
        ).catch(() => ({ rows: [] }));
        for (const r of (pgHits.rows || [])) {
          const mob = cleanMob10V854(r.mobile_10);
          if (!mob || STATE_V854.leadsByMob.has(mob)) continue;
          const tl = Array.isArray(r.timeline_json) ? r.timeline_json : [];
          const cf = (r.custom_fields_json && typeof r.custom_fields_json === 'object') ? r.custom_fields_json : {};
          const rosterMem = resolveStrictFiveRosterMemberV12126(r.owner_email) || resolveStrictFiveRosterMemberV12126(r.owner_name);
          const fresh = {
            leadId: r.lead_id,
            merittoLeadId: r.meritto_lead_id || '',
            leadDate: r.lead_date || todayIstYmdV854(),
            investorName: r.investor_name || 'Franchise Prospect',
            mobile10: mob,
            altMobile: cleanMob10V854(r.alt_mobile),
            email: r.email || '',
            city: r.city || '',
            state: r.state || '',
            locality: r.locality || '',
            pinCode: r.pin_code || '',
            stage: r.stage || 'Untouched',
            subStage: r.sub_stage || 'Fresh 0-Call Queue',
            merittoRawStage: r.meritto_raw_stage || r.stage || 'Untouched',
            merittoScore: r.meritto_score || '',
            verificationStatus: r.verification_status || '',
            source: r.source || 'Meritto B2B',
            merittoRawSource: r.meritto_raw_source || r.source || 'Meritto B2B',
            secondarySource: r.secondary_source || '',
            tertiarySource: r.tertiary_source || '',
            medium: r.medium || '',
            campaign: r.campaign || '',
            ownerName: rosterMem ? rosterMem.name : 'Unassigned',
            ownerEmail: rosterMem ? rosterMem.email : '',
            ownerActive: true,
            merittoRawOwner: r.meritto_raw_owner || '',
            counselledBy: r.counselled_by || '',
            createdBy: r.created_by || '',
            lastCalled: r.last_called || '',
            nextFollowUp: r.next_follow_up || '',
            followUpStatus: r.follow_up_status || '',
            budgetSlab: r.budget_slab || '',
            spaceReady: r.space_ready || '',
            occupation: r.occupation || '',
            howSoon: r.how_soon || '',
            franchiseModel: r.franchise_model || 'UNIT_FOFO',
            targetBranch: r.target_branch || '',
            isHotTab: r.stage === 'HighInterest',
            callCount: Number(r.call_count || 0),
            outboundCalls: Number(r.outbound_calls || 0),
            inboundCalls: Number(r.inbound_calls || 0),
            proposalSentCount: Number(r.proposal_sent_count || 0),
            zoomScheduledAt: r.zoom_scheduled_at || '',
            convertedDealId: r.converted_deal_id || '',
            notesSummary: r.notes_summary || 'Recovered from PostgreSQL SSOT Vault',
            timeline: tl,
            customFields: cf,
            sourceTabs: r.source_tabs || 'PostgreSQL SSOT Vault',
            updatedAtIst: nowIstStrV854()
          };
          fresh.aiScore = Number(r.ai_score || computeAiDealScoreV854(fresh));
          STATE_V854.leadsById.set(fresh.leadId, fresh);
          STATE_V854.leadsByMob.set(mob, fresh);
          if (fresh.merittoLeadId) STATE_V854.leadsByMerittoId.set(cleanLow(fresh.merittoLeadId), fresh);
          STATE_V854.leadsOrdered.unshift(fresh);
        }
        // On-demand Meritto B2B live single-mobile reconciliation if still missing and valid 10-digit Indian mobile
        if (qDigits.length === 10 && /^[6-9]\d{9}$/.test(qDigits) && !STATE_V854.leadsByMob.has(qDigits)) {
          const cfgM = STATE_V854.merittoB2bConfig;
          if (cfgM && cfgM.accessKey && cfgM.secretKey && cfgM.merittoSubdomain && STATE_V854.merittoSyncEnabledV12158 !== false) {
            try {
              const mResp = await callMerittoB2bApiV855(cfgM, '/lead/v1/list', {
                page: 1,
                per_page: 5,
                search: { mobile: qDigits }
              });
              const mRows = (mResp && (mResp.data || (mResp.leads) || (mResp.data && mResp.data.leads))) || [];
              if (Array.isArray(mRows)) {
                for (const rawM of mRows) {
                  const up = upsertMappedFranchiseLeadV855(rawM, {
                    autoAssignIfEmpty: false,
                    sourceFallback: 'Meritto B2B Live',
                    actorLabel: 'Meritto Live Reconciler',
                    dry: false
                  });
                  if (up && up.lead) await persistLeadToPgV854(pool, up.lead, false, { activity: false, path: 'meritto-live-reconciler' });
                }
              }
            } catch (_eMerMob) {}
          }
        }
      }
    }

    const bucket = cleanStr(req.query.bucket || acl.defaultBucket || 'ALL_ACTIVE').toUpperCase();
    const stageF = cleanStr(req.query.stage || 'ALL');
    // v12.1.43: multi-stage (stage=A||B) — single value behaves exactly as before
    const stageListV12143 = stageF === 'ALL' ? [] : stageF.split('||').map(x => cleanStr(x)).filter(x => x && x !== 'ALL');
    const subStageF = cleanStr(req.query.subStage || 'ALL');
    const ownerF = cleanStr(req.query.owner || 'ALL');
    const sourceF = cleanStr(req.query.source || 'ALL');
    const stateF = cleanStr(req.query.state || 'ALL');
    const terrF = cleanStr(req.query.territoryStatus || 'ALL');
    const modelF = cleanStr(req.query.model || 'ALL');
    const datePreset = cleanStr(req.query.datePreset || 'ALL').toUpperCase();
    let dateFrom = cleanStr(req.query.dateFrom || '');
    let dateTo = cleanStr(req.query.dateTo || '');
    const followUpFilter = cleanStr(req.query.followUpFilter || 'ALL').toUpperCase();
    // v12.1.46: default = SMART (My Leads First 5-tier); NEWEST / AI_SCORE / FOLLOWUP_DUE / LATEST_CALLED stay as secondary options.
    const sortBy = cleanStr(req.query.sortBy || 'SMART').toUpperCase();
    const page = Math.max(1, parseInt(req.query.page || '1', 10) || 1);
    // v12.1.46: 50 | 100 | 200 selector (cap raised 100 → 200).
    const pageSize = Math.min(200, Math.max(10, parseInt(req.query.pageSize || '50', 10) || 50));
    const todayYmd = todayIstYmdV854();
    const addDaysYmdLocal = (baseYmd, delta) => {
      const dt = new Date(baseYmd + 'T00:00:00Z');
      dt.setUTCDate(dt.getUTCDate() + delta);
      return dt.toISOString().slice(0, 10);
    };
    const next7Ymd = addDaysYmdLocal(todayYmd, 7);
    if (datePreset === 'TODAY' || datePreset === 'ASSIGNED_TODAY') {
      dateFrom = todayYmd; dateTo = todayYmd;
    } else if (datePreset === 'LAST_7_DAYS') {
      dateFrom = addDaysYmdLocal(todayYmd, -6); dateTo = todayYmd;
    } else if (datePreset === 'YESTERDAY') {
      dateFrom = addDaysYmdLocal(todayYmd, -1); dateTo = dateFrom;
    } else if (datePreset === 'LAST_30_DAYS') {
      dateFrom = addDaysYmdLocal(todayYmd, -29); dateTo = todayYmd;
    } else if (datePreset === 'THIS_MONTH') {
      dateFrom = todayYmd.slice(0, 7) + '-01'; dateTo = todayYmd;
    } else if (datePreset === 'LAST_MONTH') {
      const firstThis = new Date(todayYmd.slice(0, 7) + '-01T00:00:00Z');
      const lastPrev = new Date(firstThis.getTime() - 86400000);
      const prevYm = lastPrev.toISOString().slice(0, 7);
      dateFrom = prevYm + '-01';
      dateTo = lastPrev.toISOString().slice(0, 10);
    }

    // v12.1.35 P0: 100% DIRECT POSTGRESQL SSOT READS (ZERO RAM DRIFT ACROSS --min-instances=2, TRUE COUNT(*) + LIMIT/OFFSET, IST DATES, NEWEST-FIRST!)
    if (pool && typeof pool.query === 'function' && terrF === 'ALL') {
      try {
        const viewerRosterMemPg = resolveStrictFiveRosterMemberV12126(viewer.email) || resolveStrictFiveRosterMemberV12126(acl.ownerCanonicalName);
        const viewerAliasesPg = viewerRosterMemPg
          ? Array.from(new Set([cleanLow(viewerRosterMemPg.email), cleanLow(viewerRosterMemPg.name), ...(viewerRosterMemPg.aliases || []).map(cleanLow)]))
          : [cleanLow(viewer.email)];

        // v12.1.40 STRICT MERITTO-ONLY RULE (same definition as /api/v12128/franchise-leads/pg-page)
        const baseConds = [`COALESCE(is_canary, FALSE) = FALSE`, `(${require('./samyak_v12140_cross_view_ssot_engine').FRAN_MERITTO_SQL})`];
        const baseWhereParams = [];
        const addBaseParam = (val) => { baseWhereParams.push(val); return `$${baseWhereParams.length}`; };

        if (!acl.canViewAllOwners && qDigits.length < 6) {
          const pAl = addBaseParam(viewerAliasesPg);
          baseConds.push(`(COALESCE(TRIM(owner_email), '') = '' OR LOWER(TRIM(COALESCE(owner_name, ''))) IN ('', 'unassigned') OR LOWER(TRIM(COALESCE(owner_email, ''))) = ANY(${pAl}::text[]) OR LOWER(TRIM(COALESCE(owner_name, ''))) = ANY(${pAl}::text[]))`);
        }
        const baseWhere = baseConds.join(' AND ');

        const aggParams = [...baseWhereParams, todayYmd, next7Ymd, viewerAliasesPg];
        const pToday = `$${baseWhereParams.length + 1}`;
        const pNext7 = `$${baseWhereParams.length + 2}`;
        const pViewerAl = `$${baseWhereParams.length + 3}`;
        const ownerParams = [...baseWhereParams, todayYmd];
        const pOwnerToday = `$${baseWhereParams.length + 1}`;

        const aggSql = `
          SELECT
            COUNT(*)::int AS all_vault,
            COUNT(*) FILTER (WHERE stage NOT IN ('Never','NumberIssue','Misrouted'))::int AS all_active,
            COUNT(*) FILTER (WHERE stage NOT IN ('Never','NumberIssue') AND (LOWER(TRIM(COALESCE(owner_email,''))) = ANY(${pViewerAl}::text[]) OR LOWER(TRIM(COALESCE(owner_name,''))) = ANY(${pViewerAl}::text[])))::int AS mine_cnt,
            COUNT(*) FILTER (WHERE stage = 'HighInterest')::int AS hot_cnt,
            COUNT(*) FILTER (WHERE stage IN ('Interested','Good Lead'))::int AS interested_cnt,
            COUNT(*) FILTER (WHERE stage NOT IN ('Never','NumberIssue','Misrouted') AND (stage = 'Untouched' OR COALESCE(call_count,0) = 0 OR LOWER(TRIM(COALESCE(owner_name,''))) IN ('','unassigned')))::int AS untouched_cnt,
            COUNT(*) FILTER (WHERE stage NOT IN ('Never','NumberIssue','Misrouted','DealDone') AND NULLIF(next_follow_up,'') IS NOT NULL AND next_follow_up <= ${pToday})::int AS today_overdue_cnt,
            COUNT(*) FILTER (WHERE stage NOT IN ('Never','NumberIssue','DealDone') AND NULLIF(next_follow_up,'') IS NOT NULL AND next_follow_up >= ${pToday} AND next_follow_up <= ${pNext7})::int AS next7_cnt,
            COUNT(*) FILTER (WHERE stage NOT IN ('Never','NumberIssue','Misrouted') AND (COALESCE(proposal_sent_count,0) > 0 OR COALESCE(sub_stage,'') ~* '(proposal|zoom|visit|loi)'))::int AS prop_zoom_cnt,
            COUNT(*) FILTER (WHERE stage IN ('Average','Later','NotPicked'))::int AS nurture_cnt,
            COUNT(*) FILTER (WHERE stage NOT IN ('Never','NumberIssue','Misrouted','DealDone') AND COALESCE(owner_active,TRUE) = FALSE)::int AS legacy_cnt,
            COUNT(*) FILTER (WHERE stage = 'DealDone')::int AS deal_done_cnt,
            COUNT(*) FILTER (WHERE stage = 'Misrouted')::int AS misrouted_cnt,
            COUNT(*) FILTER (WHERE stage IN ('Never','NumberIssue'))::int AS cold_archive_cnt,
            COUNT(*) FILTER (WHERE stage NOT IN ('Never','NumberIssue','Misrouted') AND (
              TO_CHAR(COALESCE(assigned_at, created_at, updated_at) AT TIME ZONE 'Asia/Kolkata', 'YYYY-MM-DD') = ${pToday}
              OR lead_date = ${pToday}
            ))::int AS assigned_today_cnt
          FROM franchise_b2b_leads_v854
          WHERE ${baseWhere}
        `;
        const [aggRes, ownerRes, stageRes, sourceRes, stateRes] = await Promise.all([
          pool.query(aggSql, aggParams),
          pool.query(`
            SELECT
              COALESCE(NULLIF(TRIM(owner_name), ''), 'Unassigned') AS owner_name,
              COALESCE(MAX(NULLIF(TRIM(owner_email), '')), '') AS owner_email,
              BOOL_OR(COALESCE(owner_active, TRUE)) AS owner_active,
              COUNT(*)::int AS total_all,
              COUNT(*) FILTER (WHERE stage NOT IN ('Never','NumberIssue'))::int AS total_active,
              COUNT(*) FILTER (WHERE stage = 'HighInterest')::int AS hot_count,
              COUNT(*) FILTER (WHERE stage IN ('Interested','Good Lead'))::int AS interested_count,
              COUNT(*) FILTER (WHERE stage NOT IN ('Never','NumberIssue') AND (stage = 'Untouched' OR COALESCE(call_count,0) = 0))::int AS untouched_count,
              COUNT(*) FILTER (WHERE stage NOT IN ('Never','NumberIssue','DealDone') AND NULLIF(next_follow_up,'') IS NOT NULL AND next_follow_up <= ${pOwnerToday})::int AS overdue_followups,
              COUNT(*) FILTER (WHERE stage NOT IN ('Never','NumberIssue') AND COALESCE(proposal_sent_count,0) > 0)::int AS proposals_sent,
              COUNT(*) FILTER (WHERE stage = 'DealDone')::int AS deals_closed,
              COUNT(*) FILTER (WHERE stage NOT IN ('Never','NumberIssue') AND (TO_CHAR(COALESCE(assigned_at, created_at, updated_at) AT TIME ZONE 'Asia/Kolkata', 'YYYY-MM-DD') = ${pOwnerToday} OR lead_date = ${pOwnerToday}))::int AS assigned_today_count
            FROM franchise_b2b_leads_v854
            WHERE ${baseWhere}
            GROUP BY 1
          `, ownerParams),
          pool.query(`SELECT COALESCE(NULLIF(TRIM(stage),''),'Untouched') AS name, COUNT(*)::int AS count FROM franchise_b2b_leads_v854 WHERE ${baseWhere} GROUP BY 1 ORDER BY count DESC`, baseWhereParams),
          pool.query(`SELECT COALESCE(NULLIF(TRIM(source),''),'Meritto B2B') AS name, COUNT(*)::int AS count FROM franchise_b2b_leads_v854 WHERE ${baseWhere} GROUP BY 1 ORDER BY count DESC`, baseWhereParams),
          pool.query(`SELECT TRIM(state) AS name, COUNT(*)::int AS count FROM franchise_b2b_leads_v854 WHERE ${baseWhere} AND NULLIF(TRIM(state),'') IS NOT NULL GROUP BY 1 ORDER BY count DESC LIMIT 36`, baseWhereParams)
        ]);

        const ag = (aggRes.rows && aggRes.rows[0]) || {};
        const pgBucketCounts = {
          ALL_ACTIVE: ag.all_active || 0,
          MINE: ag.mine_cnt || 0,
          ASSIGNED_TODAY: ag.assigned_today_cnt || 0,
          HOT: ag.hot_cnt || 0,
          INTERESTED: ag.interested_cnt || 0,
          UNTOUCHED: ag.untouched_cnt || 0,
          TODAY_OVERDUE: ag.today_overdue_cnt || 0,
          DUE_FOLLOWUP: ag.today_overdue_cnt || 0,
          NEXT_7_DAYS_FU: ag.next7_cnt || 0,
          PROPOSAL_ZOOM: ag.prop_zoom_cnt || 0,
          NURTURE_LATER: ag.nurture_cnt || 0,
          LEGACY_REASSIGN: ag.legacy_cnt || 0,
          DEAL_DONE: ag.deal_done_cnt || 0,
          MISROUTED: ag.misrouted_cnt || 0,
          COLD_ARCHIVE: ag.cold_archive_cnt || 0,
          ALL_9429: ag.all_vault || 0
        };

        // Build filtered WHERE clause for exact SELECT COUNT(*) + LIMIT/OFFSET pagination!
        const fConds = [...baseConds];
        const fParams = [...baseWhereParams];
        const addF = (val) => { fParams.push(val); return `$${fParams.length}`; };
        const effectiveBucketPg = (isMobileLookup || (q && q.length >= 4 && bucket === 'ALL_ACTIVE')) ? 'ALL_9429' : bucket;

        if (effectiveBucketPg === 'COLD_ARCHIVE') {
          fConds.push(`stage IN ('Never','NumberIssue')`);
        } else if (effectiveBucketPg === 'MISROUTED') {
          fConds.push(`stage = 'Misrouted'`);
        } else if (effectiveBucketPg === 'DEAL_DONE') {
          fConds.push(`stage = 'DealDone'`);
        } else if (effectiveBucketPg === 'MINE') {
          const pMe = addF(viewerAliasesPg);
          fConds.push(`stage NOT IN ('Never','NumberIssue') AND (LOWER(TRIM(COALESCE(owner_email,''))) = ANY(${pMe}::text[]) OR LOWER(TRIM(COALESCE(owner_name,''))) = ANY(${pMe}::text[]))`);
        } else if (effectiveBucketPg === 'ASSIGNED_TODAY') {
          const pTd = addF(todayYmd);
          fConds.push(`stage NOT IN ('Never','NumberIssue','Misrouted') AND (TO_CHAR(COALESCE(assigned_at, created_at, updated_at) AT TIME ZONE 'Asia/Kolkata', 'YYYY-MM-DD') = ${pTd} OR lead_date = ${pTd})`);
        } else if (effectiveBucketPg !== 'ALL_9429') {
          fConds.push(`stage NOT IN ('Never','NumberIssue','Misrouted')`);
          if (effectiveBucketPg === 'HOT') fConds.push(`stage = 'HighInterest'`);
          else if (effectiveBucketPg === 'INTERESTED') fConds.push(`stage IN ('Interested','Good Lead')`);
          else if (effectiveBucketPg === 'UNTOUCHED') fConds.push(`(stage = 'Untouched' OR COALESCE(call_count,0) = 0 OR LOWER(TRIM(COALESCE(owner_name,''))) IN ('','unassigned'))`);
          else if (effectiveBucketPg === 'TODAY_OVERDUE') { const pTd = addF(todayYmd); fConds.push(`stage <> 'DealDone' AND NULLIF(next_follow_up,'') IS NOT NULL AND next_follow_up <= ${pTd}`); }
          else if (effectiveBucketPg === 'PROPOSAL_ZOOM') fConds.push(`(COALESCE(proposal_sent_count,0) > 0 OR COALESCE(sub_stage,'') ~* '(proposal|zoom|visit|loi)')`);
          else if (effectiveBucketPg === 'NURTURE_LATER') fConds.push(`stage IN ('Average','Later','NotPicked')`);
          else if (effectiveBucketPg === 'LEGACY_REASSIGN') fConds.push(`COALESCE(owner_active,TRUE) = FALSE AND stage <> 'DealDone'`);
        }

        if (!isMobileLookup) {
          if (stageListV12143.length > 1) { const p = addF(stageListV12143); fConds.push(`stage = ANY(${p}::text[])`); }
          else if (stageF !== 'ALL') { const p = addF(stageListV12143[0] || stageF); fConds.push(`stage = ${p}`); }
          if (subStageF !== 'ALL') { const p = addF(subStageF); fConds.push(`sub_stage = ${p}`); }
          if (ownerF !== 'ALL') {
            const ownMem = resolveStrictFiveRosterMemberV12126(ownerF);
            if (ownMem) {
              const p = addF([cleanLow(ownMem.email), cleanLow(ownMem.name), ...(ownMem.aliases || []).map(cleanLow)]);
              fConds.push(`(LOWER(TRIM(COALESCE(owner_email,''))) = ANY(${p}::text[]) OR LOWER(TRIM(COALESCE(owner_name,''))) = ANY(${p}::text[]))`);
            } else {
              const p = addF(cleanLow(ownerF));
              fConds.push(`(LOWER(TRIM(COALESCE(owner_name,''))) = ${p} OR LOWER(TRIM(COALESCE(owner_email,''))) = ${p})`);
            }
          }
          if (sourceF !== 'ALL') {
            const sfLow = cleanLow(sourceF);
            if (sfLow === 'meta ads') {
              fConds.push(`(LOWER(COALESCE(source,'')) IN ('meta ads','meta franchise ads','facebook','fb ads') OR LOWER(COALESCE(source_tabs,'')) LIKE '%meta ads%')`);
            } else {
              const p = addF(sfLow);
              fConds.push(`LOWER(COALESCE(source,'')) = ${p}`);
            }
          }
          if (stateF !== 'ALL') { const p = addF(cleanLow(stateF)); fConds.push(`LOWER(TRIM(COALESCE(state,''))) = ${p}`); }
          if (modelF !== 'ALL') { const p = addF(modelF); fConds.push(`COALESCE(franchise_model,'UNIT_FOFO') = ${p}`); }
          if (dateFrom) {
            const pDf = addF(dateFrom);
            fConds.push(`(TO_CHAR(COALESCE(assigned_at, created_at, updated_at) AT TIME ZONE 'Asia/Kolkata', 'YYYY-MM-DD') >= ${pDf} OR COALESCE(lead_date,'') >= ${pDf})`);
          }
          if (dateTo) {
            const pDt = addF(dateTo);
            fConds.push(`(TO_CHAR(COALESCE(assigned_at, created_at, updated_at) AT TIME ZONE 'Asia/Kolkata', 'YYYY-MM-DD') <= ${pDt} OR (NULLIF(lead_date,'') IS NOT NULL AND lead_date <= ${pDt}))`);
          }
          // v12.1.70: compare the DATE part only (a follow-up saved with a time "YYYY-MM-DD HH:MM" still counts as that day).
          const fuDayV12170 = `LEFT(NULLIF(next_follow_up,''), 10)`;
          const fuRangeV12170 = FU_RANGE_V12170(followUpFilter, todayYmd, addDaysYmdLocal, cleanStr(req.query.fuFrom || ''), cleanStr(req.query.fuTo || ''));
          if (followUpFilter === 'DUE_FOLLOWUP') { const p = addF(todayYmd); fConds.push(`stage NOT IN ('DealDone','Never') AND ${fuDayV12170} IS NOT NULL AND ${fuDayV12170} <= ${p}`); }
          else if (followUpFilter === 'OVERDUE_ONLY' || followUpFilter === 'OVERDUE') { const p = addF(todayYmd); fConds.push(`stage NOT IN ('DealDone','Never') AND ${fuDayV12170} IS NOT NULL AND ${fuDayV12170} < ${p}`); }
          else if (followUpFilter === 'TODAY_ONLY' || followUpFilter === 'TODAY') { const p = addF(todayYmd); fConds.push(`stage <> 'DealDone' AND ${fuDayV12170} = ${p}`); }
          else if (followUpFilter === 'NEXT_7_DAYS') { const p1 = addF(todayYmd); const p2 = addF(next7Ymd); fConds.push(`stage NOT IN ('DealDone','Never') AND ${fuDayV12170} >= ${p1} AND ${fuDayV12170} <= ${p2}`); }
          else if (fuRangeV12170) {
            // Dev (Portal Issues › Franchise R103): Yesterday / Last 7 / 15 / 30 days / custom range — follow-up DATE inside the window.
            const p1 = addF(fuRangeV12170.from); const p2 = addF(fuRangeV12170.to);
            fConds.push(`${fuDayV12170} IS NOT NULL AND ${fuDayV12170} >= ${p1} AND ${fuDayV12170} <= ${p2}`);
          }
        }

        if (q) {
          if (qDigits.length >= 4) {
            const pDig = addF(`%${qDigits}%`);
            const pTxt = addF(`%${q}%`);
            fConds.push(`(mobile_10 LIKE ${pDig} OR COALESCE(alt_mobile,'') LIKE ${pDig} OR COALESCE(investor_name,'') ILIKE ${pTxt} OR COALESCE(lead_id,'') ILIKE ${pTxt} OR COALESCE(city,'') ILIKE ${pTxt})`);
          } else {
            const pTxt = addF(`%${q}%`);
            fConds.push(`(COALESCE(lead_id,'') ILIKE ${pTxt} OR COALESCE(meritto_lead_id,'') ILIKE ${pTxt} OR COALESCE(investor_name,'') ILIKE ${pTxt} OR COALESCE(email,'') ILIKE ${pTxt} OR COALESCE(city,'') ILIKE ${pTxt} OR COALESCE(state,'') ILIKE ${pTxt} OR COALESCE(campaign,'') ILIKE ${pTxt} OR COALESCE(owner_name,'') ILIKE ${pTxt} OR COALESCE(notes_summary,'') ILIKE ${pTxt})`);
          }
        }

        const fWhere = fConds.join(' AND ');
        // v12.1.43 P0-2: default = newly added / recently worked first (GREATEST(last_activity_at, updated_at, created_at))
        await intakeGuardV12143.ensureFranchiseActivityColumnV12143(pool);
        let orderSql = intakeGuardV12143.FRANCHISE_ACTIVITY_ORDER_SQL_V12143;
        if (sortBy === 'AI_SCORE') orderSql = `COALESCE(ai_score, 0) DESC, COALESCE(assigned_at, created_at, updated_at) DESC`;
        else if (sortBy === 'FOLLOWUP_DUE') orderSql = `COALESCE(NULLIF(next_follow_up,''), '9999-99-99') ASC, COALESCE(assigned_at, created_at, updated_at) DESC`;
        else if (sortBy === 'LATEST_CALLED') orderSql = `COALESCE(NULLIF(last_called,''), lead_date, '') DESC, updated_at DESC`;
        else if (sortBy === 'SMART_PRIORITY') orderSql = `CASE WHEN stage = 'HighInterest' THEN 1 ELSE 0 END DESC, COALESCE(ai_score, 0) DESC, COALESCE(assigned_at, created_at, updated_at) DESC`;
        const fallbackOrderSqlV12146 = orderSql;
        let smartExtraParamsV12146 = [];
        if (sortBy === 'SMART') {
          // v12.1.46 Track A: is_mine DESC → T1 due/overdue → T2 fresh untouched < 24 h → T3 talked ≤ 7 d → T4 hot → T5 recency.
          const salesV12146 = require('./samyak_v12146_sales_cockpit_engine');
          const K12146 = salesV12146.KINDS_V12146.franchise;
          const pAlV12146 = `$${fParams.length + 1}`;
          const pTodayV12146 = `$${fParams.length + 2}`;
          smartExtraParamsV12146 = [viewerAliasesPg, todayYmd];
          orderSql = salesV12146.orderSqlV12146(K12146, 'SMART', salesV12146.mineSqlV12146(K12146, pAlV12146), salesV12146.tierSqlV12146(K12146, pTodayV12146));
        }

        const cntRes = await pool.query(`SELECT COUNT(*)::int AS cnt FROM franchise_b2b_leads_v854 WHERE ${fWhere}`, fParams);
        const totalMatchedPg = Number((cntRes.rows && cntRes.rows[0] && cntRes.rows[0].cnt) || 0);
        const totalPagesPg = Math.max(1, Math.ceil(totalMatchedPg / pageSize));
        const safePagePg = Math.min(page, totalPagesPg);
        const offsetPg = (safePagePg - 1) * pageSize;

        let pageParams = [...fParams, ...smartExtraParamsV12146, pageSize, offsetPg];
        let rowsRes;
        try {
          rowsRes = await pool.query(
            `SELECT * FROM franchise_b2b_leads_v854 WHERE ${fWhere} ORDER BY ${orderSql} LIMIT $${pageParams.length - 1} OFFSET $${pageParams.length}`,
            pageParams
          );
        } catch (eSmartV12146) {
          // v12.1.46: before migration v12146/001 is applied (columns / functions missing) fall back to the v12.1.43 order.
          if (!smartExtraParamsV12146.length || !['42703', '42883'].includes(eSmartV12146 && eSmartV12146.code)) throw eSmartV12146;
          pageParams = [...fParams, pageSize, offsetPg];
          rowsRes = await pool.query(
            `SELECT * FROM franchise_b2b_leads_v854 WHERE ${fWhere} ORDER BY ${fallbackOrderSqlV12146} LIMIT $${pageParams.length - 1} OFFSET $${pageParams.length}`,
            pageParams
          );
        }

        const slicePg = (rowsRes.rows || []).map(r => {
          const mob = cleanMob10V854(r.mobile_10);
          const rosterMem = resolveStrictFiveRosterMemberV12126(r.owner_email) || resolveStrictFiveRosterMemberV12126(r.owner_name);
          const assignedIso = r.assigned_at ? new Date(r.assigned_at).toISOString() : (r.created_at ? new Date(r.created_at).toISOString() : '');
          const assignedIstYmd = assignedIso ? new Date(new Date(assignedIso).getTime() + 19800000).toISOString().slice(0, 10) : (r.lead_date || '');
          const ldObj = {
            leadId: r.lead_id,
            merittoLeadId: r.meritto_lead_id || '',
            leadDate: r.lead_date || assignedIstYmd || todayYmd,
            assignedAt: assignedIso,
            assignedAtIst: assignedIstYmd,
            createdAt: r.created_at ? new Date(r.created_at).toISOString() : assignedIso,
            lastActivityAt: r.last_activity_at ? new Date(r.last_activity_at).toISOString() : '',
            updatedAt: r.updated_at ? new Date(r.updated_at).toISOString() : '',
            investorName: r.investor_name || 'Franchise Prospect',
            mobile10: mob,
            altMobile: cleanMob10V854(r.alt_mobile),
            email: r.email || '',
            city: r.city || '',
            state: r.state || '',
            locality: r.locality || '',
            pinCode: r.pin_code || '',
            stage: r.stage || 'Untouched',
            subStage: r.sub_stage || '',
            merittoRawStage: r.meritto_raw_stage || r.stage || '',
            merittoScore: r.meritto_score || '',
            verificationStatus: r.verification_status || '',
            source: r.source || 'Meritto B2B',
            merittoRawSource: r.meritto_raw_source || r.source || '',
            secondarySource: r.secondary_source || '',
            tertiarySource: r.tertiary_source || '',
            medium: r.medium || '',
            campaign: r.campaign || '',
            ownerName: rosterMem ? rosterMem.name : (r.owner_name || 'Unassigned'),
            ownerEmail: rosterMem ? rosterMem.email : (r.owner_email || ''),
            ownerActive: r.owner_active !== false,
            merittoRawOwner: r.meritto_raw_owner || '',
            counselledBy: r.counselled_by || '',
            createdBy: r.created_by || '',
            lastCalled: r.last_called || '',
            nextFollowUp: r.next_follow_up || '',
            followUpStatus: r.follow_up_status || '',
            budgetSlab: r.budget_slab || '',
            spaceReady: r.space_ready || '',
            occupation: r.occupation || '',
            howSoon: r.how_soon || '',
            franchiseModel: r.franchise_model || 'UNIT_FOFO',
            targetBranch: r.target_branch || '',
            isHotTab: r.stage === 'HighInterest',
            aiScore: Number(r.ai_score || 65),
            callCount: Number(r.call_count || 0),
            outboundCalls: Number(r.outbound_calls || 0),
            inboundCalls: Number(r.inbound_calls || 0),
            proposalSentCount: Number(r.proposal_sent_count || 0),
            zoomScheduledAt: r.zoom_scheduled_at || '',
            convertedDealId: r.converted_deal_id || '',
            notesSummary: r.notes_summary || '',
            timeline: Array.isArray(r.timeline_json) ? r.timeline_json : [],
            customFields: (r.custom_fields_json && typeof r.custom_fields_json === 'object') ? r.custom_fields_json : {},
            sourceTabs: r.source_tabs || 'PostgreSQL SSOT',
            updatedAtIst: r.updated_at ? new Date(new Date(r.updated_at).getTime() + 19800000).toISOString().slice(0, 19).replace('T', ' ') + ' IST' : nowIstStrV854()
          };
          return Object.assign(serializeLeadRowForClientV854(ldObj, samyakV780), {
            assignedAt: assignedIso,
            assignedAtIst: assignedIstYmd,
            createdAt: ldObj.createdAt,
            // v12.1.46 "Who Talked Last" (trigger-maintained; empty before migration v12146/001)
            lastTalkedBy: r.last_talked_by || '',
            lastTalkedAt: r.last_talked_at ? new Date(r.last_talked_at).toISOString() : '',
            lastTalkedChannel: r.last_talked_channel || '',
            lastTalkedTemp: r.last_talked_temp || '',
            firstResponseAt: r.first_response_at ? new Date(r.first_response_at).toISOString() : ''
          });
        });

        // Build BDM scorecard directly from PG GROUP BY (100% consistent across --min-instances=2!)
        const bdmMapPg = new Map();
        for (const tm of ACTIVE_TEAM_LIST_V854) {
          if (/BDM|Franchise Head|Caller/i.test(tm.role)) {
            bdmMapPg.set(tm.name, {
              ownerName: tm.name, ownerEmail: tm.email, role: tm.role, isActiveStaff: true,
              totalActive: 0, hotCount: 0, interestedCount: 0, untouchedCount: 0,
              overdueFollowUps: 0, proposalsSent: 0, dealsClosed: 0, assignedTodayCount: 0
            });
          }
        }
        const ownersFacetPg = [];
        for (const orow of (ownerRes.rows || [])) {
          ownersFacetPg.push({ name: orow.owner_name, count: orow.total_all });
          const ex = bdmMapPg.get(orow.owner_name) || {
            ownerName: orow.owner_name,
            ownerEmail: orow.owner_email || '',
            role: orow.owner_name === 'Unassigned' ? 'Franchise Team' : (orow.owner_active ? 'Franchise Team' : 'Former Meritto B2B Caller'),
            isActiveStaff: Boolean(orow.owner_active && orow.owner_name !== 'Unassigned'),
            totalActive: 0, hotCount: 0, interestedCount: 0, untouchedCount: 0,
            overdueFollowUps: 0, proposalsSent: 0, dealsClosed: 0, assignedTodayCount: 0
          };
          ex.totalActive = orow.total_active || 0;
          ex.hotCount = orow.hot_count || 0;
          ex.interestedCount = orow.interested_count || 0;
          ex.untouchedCount = orow.untouched_count || 0;
          ex.overdueFollowUps = orow.overdue_followups || 0;
          ex.proposalsSent = orow.proposals_sent || 0;
          ex.dealsClosed = orow.deals_closed || 0;
          ex.assignedTodayCount = orow.assigned_today_count || 0;
          bdmMapPg.set(orow.owner_name, ex);
        }
        const bdmScorecardPg = Array.from(bdmMapPg.values())
          .map(bm => ({ ...bm, incentiveCalc: computeIncentiveForClosuresV854(bm.dealsClosed) }))
          .sort((a, b) => (a.isActiveStaff !== b.isActiveStaff ? (a.isActiveStaff ? -1 : 1) : b.totalActive - a.totalActive));

        const srcListPg = (sourceRes.rows || []).map(x => ({ name: x.name, count: x.count }));
        for (const reqSrc of (samyakV930.CANONICAL_NEW_SOURCES_V930 || ['FA', 'FSE', 'RE'])) {
          if (!srcListPg.some(s => s.name === reqSrc)) srcListPg.push({ name: reqSrc, count: 0 });
        }

        const cfgPg = STATE_V854.merittoB2bConfig;
        return res.json({
          ok: true,
          version: 'v12.1.35-FRANCHISE-PG-SSOT',
          pgSsot: true,
          sortBy,
          todayIstYmd: todayYmd,
          acl,
          bucket,
          page: safePagePg,
          pageSize,
          totalMatched: totalMatchedPg,
          totalPages: totalPagesPg,
          showingFrom: totalMatchedPg ? offsetPg + 1 : 0,
          showingTo: Math.min(totalMatchedPg, offsetPg + slicePg.length),
          bucketCounts: pgBucketCounts,
          items: slicePg,
          facets: {
            stages: (stageRes.rows || []).map(x => ({ name: x.name, count: x.count })),
            owners: ownersFacetPg.sort((a, b) => b.count - a.count),
            sources: srcListPg.sort((a, b) => b.count - a.count),
            states: (stateRes.rows || []).map(x => ({ name: x.name, count: x.count })),
            subStages: (seedB2bV854.masterDropdowns && seedB2bV854.masterDropdowns.subStages) || [],
            activeTeam: ROUND_ROBIN_BDMS_V854.map(m => ({ name: m.name, email: m.email, role: 'Franchise BDM' }))
          },
          roundRobin11AmPool: await getEligible11AmRoundRobinPoolV12126(pool).catch(() => ({ eligible: [], reason: 'UNKNOWN' })),
          savedMappings: STATE_V854.savedMappings,
          merittoTargetFieldCatalog: {
            leads: merittoMapperV855.MERITTO_LEADS_TARGET_FIELDS_V855,
            timeline: merittoMapperV855.MERITTO_TIMELINE_TARGET_FIELDS_V855
          },
          bdmScorecard: bdmScorecardPg,
          incentivePolicy: seedB2bV854.incentivePolicyMar2026,
          franchiseModels: seedB2bV854.franchiseModels,
          onboardingHandoffQueue: STATE_V854.onboardingHandoffQueue.slice(0, 30),
          waTemplates: Array.from(samyakV930.STATE_V930.waTemplatesById.values()),
          automations5Stage: Array.from(samyakV930.STATE_V930.automationsById.values()),
          collateralDocs: samyakV930.STATE_V930.collateralDocs,
          merittoB2bSyncStatus: {
            entityName: cfgPg.accountName,
            mouRef: cfgPg.mouRef,
            contractExpiryDate: cfgPg.contractExpiryDate,
            annualSavingsExGstRs: 126000,
            merittoSubdomain: cfgPg.merittoSubdomain,
            hasApiKeys: Boolean(cfgPg.accessKey && cfgPg.secretKey),
            maskedAccessKey: cfgPg.accessKey ? `${cfgPg.accessKey.slice(0, 6)}••••${cfgPg.accessKey.slice(-4)}` : '',
            autoRoundRobin: cfgPg.autoRoundRobin,
            coexistenceStatus: cfgPg.coexistenceStatus,
            lastSyncIst: cfgPg.lastSyncIst,
            lastSyncSummary: cfgPg.lastSyncSummary,
            totalImportedBatches: cfgPg.totalImportedBatches,
            totalTimelineEventsStitched: cfgPg.totalTimelineEventsStitched || 0,
            coldFaDataVaultCount: 45674,
            webhooks: {
              merittoB2bLiveUrl: 'https://portal.samyakinfotech.com/api/v854/franchise-leads/webhooks/meritto-b2b',
              directAdsAndIvrUrl: 'https://portal.samyakinfotech.com/api/v854/franchise-leads/webhooks/direct-ad-intake'
            }
          }
        });
      } catch (errPgSsot) {
        console.warn('[v12.1.35 FRANCHISE_PG_SSOT_FALLBACK]', errPgSsot && errPgSsot.message);
      }
    }

    const bucketCounts = {
      ALL_ACTIVE: 0,
      MINE: 0,
      HOT: 0,
      INTERESTED: 0,
      UNTOUCHED: 0,
      TODAY_OVERDUE: 0,
      DUE_FOLLOWUP: 0,
      NEXT_7_DAYS_FU: 0,
      PROPOSAL_ZOOM: 0,
      NURTURE_LATER: 0,
      LEGACY_REASSIGN: 0,
      DEAL_DONE: 0,
      MISROUTED: 0,
      COLD_ARCHIVE: 0,
      ALL_9429: STATE_V854.leadsOrdered.filter(x => !(x && (x.is_canary || x.isCanary))).length
    };

    const ownersSet = new Map();
    const sourcesSet = new Map();
    const statesSet = new Map();
    const stagesSet = new Map();
    const bdmMatrixMap = new Map();

    for (const tm of ACTIVE_TEAM_LIST_V854) {
      if (/BDM|Franchise Head|Caller/i.test(tm.role)) {
        bdmMatrixMap.set(tm.name, {
          ownerName: tm.name,
          ownerEmail: tm.email,
          role: tm.role,
          isActiveStaff: true,
          totalActive: 0,
          hotCount: 0,
          interestedCount: 0,
          untouchedCount: 0,
          overdueFollowUps: 0,
          proposalsSent: 0,
          dealsClosed: 0
        });
      }
    }

    const viewerRosterMem = resolveStrictFiveRosterMemberV12126(viewer.email) || resolveStrictFiveRosterMemberV12126(acl.ownerCanonicalName);
    const isLeadVisibleToViewer = (ld) => {
      if (acl.canViewAllOwners) return true;
      // Mobile Lookup Override (All 5): searching a mobile number (>=6 digits) shows full matching lead regardless of current owner!
      if (qDigits.length >= 6) return true;
      const ownLow = cleanLow(ld.ownerName);
      const ownEmLow = cleanLow(ld.ownerEmail);
      if (!ownLow || ownLow === 'unassigned') return true;
      if (viewerRosterMem && (ownLow === cleanLow(viewerRosterMem.name) || ownEmLow === cleanLow(viewerRosterMem.email))) return true;
      return ownEmLow === cleanLow(viewer.email);
    };

    const matched = [];
    for (const ld of STATE_V854.leadsOrdered) {
      const isCanaryRow = Boolean(ld && (ld.is_canary || ld.isCanary));
      const canSeeRow = isLeadVisibleToViewer(ld);
      if (!isCanaryRow && canSeeRow) {
        for (const bk of ['ALL_ACTIVE', 'MINE', 'HOT', 'INTERESTED', 'UNTOUCHED', 'TODAY_OVERDUE', 'PROPOSAL_ZOOM', 'NURTURE_LATER', 'LEGACY_REASSIGN', 'DEAL_DONE', 'MISROUTED', 'COLD_ARCHIVE']) {
          if (matchesBucketV854(ld, bk, viewer.email, todayYmd)) bucketCounts[bk]++;
        }
        if (ld.nextFollowUp && ld.nextFollowUp <= todayYmd && ld.stage !== 'DealDone' && ld.stage !== 'Never') bucketCounts.DUE_FOLLOWUP++;
        if (ld.nextFollowUp && ld.nextFollowUp >= todayYmd && ld.nextFollowUp <= next7Ymd && ld.stage !== 'DealDone' && ld.stage !== 'Never') bucketCounts.NEXT_7_DAYS_FU++;
      }

      if (!canSeeRow) continue;

      const isArch = ld.stage === 'Never' || ld.stage === 'NumberIssue';
      stagesSet.set(ld.stage, (stagesSet.get(ld.stage) || 0) + 1);
      if (ld.ownerName) ownersSet.set(ld.ownerName, (ownersSet.get(ld.ownerName) || 0) + 1);
      if (ld.source) sourcesSet.set(ld.source, (sourcesSet.get(ld.source) || 0) + 1);
      if (ld.state) statesSet.set(ld.state, (statesSet.get(ld.state) || 0) + 1);

      if (!isArch && !isCanaryRow) {
        const bKey = ld.ownerName || 'Unassigned';
        if (!bdmMatrixMap.has(bKey)) {
          bdmMatrixMap.set(bKey, {
            ownerName: bKey,
            ownerEmail: ld.ownerEmail || '',
            role: ld.ownerActive ? 'Franchise Team' : 'Former Meritto B2B Caller (Reassign Ready)',
            isActiveStaff: Boolean(ld.ownerActive && bKey !== 'Unassigned'),
            totalActive: 0,
            hotCount: 0,
            interestedCount: 0,
            untouchedCount: 0,
            overdueFollowUps: 0,
            proposalsSent: 0,
            dealsClosed: 0
          });
        }
        const bm = bdmMatrixMap.get(bKey);
        bm.totalActive++;
        if (ld.stage === 'HighInterest' || ld.isHotTab) bm.hotCount++;
        if (ld.stage === 'Interested' || ld.stage === 'Good Lead') bm.interestedCount++;
        if (ld.stage === 'Untouched' || Number(ld.callCount || 0) === 0) bm.untouchedCount++;
        if (ld.nextFollowUp && ld.nextFollowUp <= todayYmd && ld.stage !== 'DealDone') bm.overdueFollowUps++;
        if (Number(ld.proposalSentCount || 0) > 0) bm.proposalsSent++;
        if (ld.stage === 'DealDone') bm.dealsClosed++;
      }

      // v12.1.26 P0: Mobile search MUST scan 100% of All Vault (including Cold/Archived and all owners) regardless of active bucket chip!
      const effectiveBucket = (isMobileLookup || (q && q.length >= 4 && bucket === 'ALL_ACTIVE')) ? 'ALL_9429' : bucket;
      if (!matchesBucketV854(ld, effectiveBucket, viewer.email, todayYmd)) continue;

      if (!isMobileLookup) {
        if (stageListV12143.length && !stageListV12143.includes(ld.stage)) continue;
        if (subStageF !== 'ALL' && ld.subStage !== subStageF) continue;
        if (ownerF !== 'ALL' && ld.ownerName !== ownerF) continue;
        if (sourceF !== 'ALL') {
          const sfLow = cleanLow(sourceF);
          const ldSrcLow = cleanLow(ld.source);
          const isMetaMatch = sfLow === 'meta ads' && (
            ldSrcLow === 'meta ads' ||
            ldSrcLow === 'meta franchise ads' ||
            ldSrcLow === 'facebook' ||
            ldSrcLow === 'fb ads' ||
            cleanLow(ld.sourceTabs).includes('meta ads')
          );
          if (ldSrcLow !== sfLow && !isMetaMatch) continue;
        }
        if (stateF !== 'ALL' && cleanLow(ld.state) !== cleanLow(stateF)) continue;
        if (modelF !== 'ALL' && (ld.franchiseModel || 'UNIT_FOFO') !== modelF) continue;
        if (dateFrom && (!ld.leadDate || ld.leadDate < dateFrom)) continue;
        if (dateTo && (!ld.leadDate || ld.leadDate > dateTo)) continue;
        if (followUpFilter === 'DUE_FOLLOWUP' && !(ld.nextFollowUp && ld.nextFollowUp <= todayYmd && ld.stage !== 'DealDone' && ld.stage !== 'Never')) continue;
        if (followUpFilter === 'OVERDUE_ONLY' && !(ld.nextFollowUp && ld.nextFollowUp < todayYmd && ld.stage !== 'DealDone' && ld.stage !== 'Never')) continue;
        if (followUpFilter === 'TODAY_ONLY' && !(ld.nextFollowUp && ld.nextFollowUp === todayYmd && ld.stage !== 'DealDone')) continue;
        if (followUpFilter === 'NEXT_7_DAYS' && !(ld.nextFollowUp && ld.nextFollowUp >= todayYmd && ld.nextFollowUp <= next7Ymd && ld.stage !== 'DealDone' && ld.stage !== 'Never')) continue;
      }

      if (q) {
        const ldMob = cleanStr(ld.mobile10).replace(/\D/g, '');
        const ldAlt = cleanStr(ld.altMobile).replace(/\D/g, '');
        const mobMatch = qDigits.length >= 4 && (
          (ldMob && (ldMob === qDigits || ldMob.includes(qDigits) || (qDigits.length === 4 && ldMob.endsWith(qDigits)))) ||
          (ldAlt && (ldAlt === qDigits || ldAlt.includes(qDigits)))
        );
        const textBlob = cleanLow(`${ld.leadId} ${ld.merittoLeadId || ''} ${ld.investorName} ${ld.email} ${ld.city} ${ld.state} ${ld.locality} ${ld.campaign} ${ld.source} ${ld.merittoRawSource || ''} ${ld.ownerName} ${ld.merittoRawOwner || ''} ${ld.notesSummary} ${ld.targetBranch}`);
        if (!mobMatch && !textBlob.includes(q)) continue;
      }

      if (terrF !== 'ALL') {
        const tr = evaluateTerritoryForCityV854(ld.city, ld.state, samyakV780);
        if (tr.status !== terrF) continue;
      }

      matched.push(ld);
    }

    matched.sort((a, b) => {
      if (sortBy === 'AI_SCORE') return (b.aiScore || 0) - (a.aiScore || 0);
      if (sortBy === 'NEWEST') {
        // v12.1.43 P0-2: mirror of GREATEST(last_activity_at, updated_at, created_at) DESC
        const dAct = intakeGuardV12143.franchiseActivityKeyV12143(b) - intakeGuardV12143.franchiseActivityKeyV12143(a);
        if (dAct !== 0) return dAct;
        return String(b.leadDate || '').localeCompare(String(a.leadDate || ''));
      }
      if (sortBy === 'FOLLOWUP_DUE') {
        const fa = a.nextFollowUp || '9999-99-99';
        const fb = b.nextFollowUp || '9999-99-99';
        return fa.localeCompare(fb);
      }
      if (sortBy === 'LATEST_CALLED') {
        return String(b.lastCalled || b.leadDate || '').localeCompare(String(a.lastCalled || a.leadDate || ''));
      }
      const hotDiff = (b.isHotTab ? 1 : 0) - (a.isHotTab ? 1 : 0);
      if (hotDiff !== 0) return hotDiff;
      const scDiff = (b.aiScore || 0) - (a.aiScore || 0);
      if (Math.abs(scDiff) >= 8) return scDiff;
      return String(b.lastCalled || b.leadDate || '').localeCompare(String(a.lastCalled || a.leadDate || ''));
    });

    const totalMatched = matched.length;
    const totalPages = Math.max(1, Math.ceil(totalMatched / pageSize));
    const safePage = Math.min(page, totalPages);
    const startIdx = (safePage - 1) * pageSize;
    const slice = matched.slice(startIdx, startIdx + pageSize).map(ld => serializeLeadRowForClientV854(ld, samyakV780));

    const bdmScorecard = Array.from(bdmMatrixMap.values())
      .map(bm => ({
        ...bm,
        incentiveCalc: computeIncentiveForClosuresV854(bm.dealsClosed)
      }))
      .sort((a, b) => {
        if (a.isActiveStaff !== b.isActiveStaff) return a.isActiveStaff ? -1 : 1;
        return b.totalActive - a.totalActive;
      });

    const cfg = STATE_V854.merittoB2bConfig;
    return res.json({
      ok: true,
      version: 'v8.5.5-FRANCHISE-MERITTO-1TO1-MAPPER-AND-TIMELINE',
      acl,
      bucket,
      page: safePage,
      pageSize,
      totalMatched,
      totalPages,
      showingFrom: totalMatched ? startIdx + 1 : 0,
      showingTo: Math.min(totalMatched, startIdx + slice.length),
      bucketCounts,
      items: slice,
      facets: {
        stages: Array.from(stagesSet.entries()).sort((a, b) => b[1] - a[1]).map(([name, count]) => ({ name, count })),
        owners: Array.from(ownersSet.entries()).sort((a, b) => b[1] - a[1]).map(([name, count]) => ({ name, count })),
        sources: (() => {
          for (const reqSrc of (samyakV930.CANONICAL_NEW_SOURCES_V930 || ['FA', 'FSE', 'RE'])) {
            if (!sourcesSet.has(reqSrc)) sourcesSet.set(reqSrc, 0);
          }
          return Array.from(sourcesSet.entries()).sort((a, b) => b[1] - a[1]).map(([name, count]) => ({ name, count }));
        })(),
        states: Array.from(statesSet.entries()).filter(x => x[0]).sort((a, b) => b[1] - a[1]).slice(0, 36).map(([name, count]) => ({ name, count })),
        subStages: (seedB2bV854.masterDropdowns && seedB2bV854.masterDropdowns.subStages) || [],
        activeTeam: ROUND_ROBIN_BDMS_V854.map(m => ({ name: m.name, email: m.email, role: 'Franchise BDM' }))
      },
      roundRobin11AmPool: await getEligible11AmRoundRobinPoolV12126(pool).catch(() => ({ eligible: [], reason: 'UNKNOWN' })),
      savedMappings: STATE_V854.savedMappings,
      merittoTargetFieldCatalog: {
        leads: merittoMapperV855.MERITTO_LEADS_TARGET_FIELDS_V855,
        timeline: merittoMapperV855.MERITTO_TIMELINE_TARGET_FIELDS_V855
      },
      bdmScorecard,
      incentivePolicy: seedB2bV854.incentivePolicyMar2026,
      franchiseModels: seedB2bV854.franchiseModels,
      onboardingHandoffQueue: STATE_V854.onboardingHandoffQueue.slice(0, 30),
      waTemplates: Array.from(samyakV930.STATE_V930.waTemplatesById.values()),
      automations5Stage: Array.from(samyakV930.STATE_V930.automationsById.values()),
      collateralDocs: samyakV930.STATE_V930.collateralDocs,
      merittoB2bSyncStatus: {
        entityName: cfg.accountName,
        mouRef: cfg.mouRef,
        contractExpiryDate: cfg.contractExpiryDate,
        annualSavingsExGstRs: 126000,
        merittoSubdomain: cfg.merittoSubdomain,
        hasApiKeys: Boolean(cfg.accessKey && cfg.secretKey),
        maskedAccessKey: cfg.accessKey ? `${cfg.accessKey.slice(0, 6)}••••${cfg.accessKey.slice(-4)}` : '',
        autoRoundRobin: cfg.autoRoundRobin,
        coexistenceStatus: cfg.coexistenceStatus,
        lastSyncIst: cfg.lastSyncIst,
        lastSyncSummary: cfg.lastSyncSummary,
        totalImportedBatches: cfg.totalImportedBatches,
        totalTimelineEventsStitched: cfg.totalTimelineEventsStitched || 0,
        coldFaDataVaultCount: 45674,
        webhooks: {
          merittoB2bLiveUrl: 'https://portal.samyakinfotech.com/api/v854/franchise-leads/webhooks/meritto-b2b',
          directAdsAndIvrUrl: 'https://portal.samyakinfotech.com/api/v854/franchise-leads/webhooks/direct-ad-intake'
        }
      }
    });
  });

  startMerittoRollingAutoSyncDaemonV9995(getPool);

  // B. 360° SINGLE INVESTOR DRAWER + ALL MERITTO CUSTOM FIELDS + FULL LIVE TIMELINE
  app.get('/api/v854/franchise-leads/:leadId/360', async (req, res) => {
    const pool = typeof getPool === 'function' ? getPool() : null;
    await ensureV854FranchiseB2bTables(pool);
    const viewer = getViewer(req);
    const acl = resolveFranchiseB2bAclV854(viewer);
    if (!acl.allowed) return res.status(403).json({ ok: false, error: 'Restricted to Franchise Sales Team & Leadership.' });

    const lid = cleanStr(req.params.leadId);
    const lead = STATE_V854.leadsById.get(lid) || STATE_V854.leadsByMerittoId.get(cleanLow(lid)) || STATE_V854.leadsByMob.get(cleanMob10V854(lid));
    if (!lead) return res.status(404).json({ ok: false, error: 'Franchise lead not found.' });

    const dry = isSanityDryRunV854(req, req.query || {});
    const skipLive = dry || cleanStr(req.query && req.query.skipLiveSync) === '1' || !pool;
    const forceLive = cleanStr(req.query && req.query.forceMerittoSync) === '1';
    if (!skipLive) {
      const needsLiveFetch = forceLive || (!lead._lastMeritto360SyncMs && (!lead.merittoLeadId || (lead.timeline || []).length <= 2));
      if (needsLiveFetch && _merittoQueueDepthV9995 === 0) {
        await Promise.race([
          syncSingleLeadTimelineFromMerittoV9995(pool, lead, { force: forceLive, dry: false }),
          sleepMsV9995(8500)
        ]).catch(() => {});
      } else if (!lead._lastMeritto360SyncMs) {
        setImmediate(() => {
          syncSingleLeadTimelineFromMerittoV9995(pool, lead, { force: false, dry: false }).catch(() => {});
        });
      }
    }

    const territory = evaluateTerritoryForCityV854(lead.city, lead.state, samyakV780);
    const onbAcl = (samyakV780 && typeof samyakV780.resolveStrictOnboardingAclV780 === 'function')
      ? samyakV780.resolveStrictOnboardingAclV780(viewer)
      : { canEdit: acl.isCmd };

    return res.json({
      ok: true,
      lead: {
        ...serializeLeadRowForClientV854(lead, samyakV780),
        customFields: lead.customFields || {},
        timeline: lead.timeline && lead.timeline.length > 0
          ? lead.timeline
          : [{ ts: `${lead.leadDate} 10:00 IST`, type: 'LEAD_REGISTERED', actor: 'Meritto B2B', stage: lead.stage, note: lead.notesSummary }]
      },
      territoryFull: territory,
      canDirectCreateOnboardingDeal: Boolean(onbAcl && onbAcl.canEdit),
      franchiseModels: seedB2bV854.franchiseModels || [],
      battlecard: seedB2bV854.battlecard || [],
      faqs: seedB2bV854.faqs || [],
      waTemplates: Array.from(samyakV930.STATE_V930.waTemplatesById.values()),
      collateralDocs: samyakV930.STATE_V930.collateralDocs,
      canonicalSources: samyakV930.CANONICAL_NEW_SOURCES_V930,
      helplines: ['74138.50777', '74138.10777'],
      merittoDirectSyncV9995: {
        active: Boolean(STATE_V854.merittoB2bConfig.accessKey && STATE_V854.merittoB2bConfig.secretKey),
        merittoLeadId: lead.merittoLeadId || '',
        lastSyncedMs: lead._lastMeritto360SyncMs || 0
      }
    });
  });

  // B2. 1-CLICK FORCE LIVE MERITTO 360° TIMELINE & CUSTOM FIELDS SYNC FOR A SINGLE CLIENT
  app.post('/api/v854/franchise-leads/:leadId/sync-meritto-live', async (req, res) => {
    const pool = typeof getPool === 'function' ? getPool() : null;
    await ensureV854FranchiseB2bTables(pool);
    const viewer = getViewer(req);
    const acl = resolveFranchiseB2bAclV854(viewer);
    if (!acl.allowed) return res.status(403).json({ ok: false, error: 'Restricted to Franchise Sales Team & Leadership.' });

    const lid = cleanStr(req.params.leadId);
    const lead = STATE_V854.leadsById.get(lid) || STATE_V854.leadsByMerittoId.get(cleanLow(lid)) || STATE_V854.leadsByMob.get(cleanMob10V854(lid));
    if (!lead) return res.status(404).json({ ok: false, error: 'Franchise lead not found.' });

    const dry = isSanityDryRunV854(req, req.body || {});
    if (dry) {
      return res.json({
        ok: true,
        dryRun: true,
        leadId: lead.leadId,
        merittoLeadId: lead.merittoLeadId || '',
        timelineCount: (lead.timeline || []).length,
        message: 'Dry-run single-lead Meritto 360° live sync endpoint verified.'
      });
    }

    const syncOut = await syncSingleLeadTimelineFromMerittoV9995(pool, lead, { force: true, dry: false });
    return res.json({
      ok: true,
      leadId: lead.leadId,
      merittoLeadId: lead.merittoLeadId || syncOut.merittoLeadId || '',
      synced: syncOut.synced,
      fetchedEventsCount: syncOut.fetchedEventsCount || 0,
      addedEvents: syncOut.addedEvents || 0,
      totalTimelineCount: (lead.timeline || []).length,
      lead: {
        ...serializeLeadRowForClientV854(lead, samyakV780),
        customFields: lead.customFields || {},
        timeline: lead.timeline || []
      }
    });
  });

  // C. TERRITORY & BATTLECARD REFERENCE CATALOG
  app.get('/api/v854/franchise-territory-catalog', async (req, res) => {
    const viewer = getViewer(req);
    const acl = resolveFranchiseB2bAclV854(viewer);
    if (!acl.allowed) return res.status(403).json({ ok: false, error: 'Restricted to Franchise Sales Team & Leadership.' });
    const q = cleanLow(req.query.q || '');
    const cities = (seedB2bV854.cityCapacity || [])
      .filter(c => !q || cleanLow(`${c.city} ${c.state}`).includes(q))
      .slice(0, 120)
      .map(c => ({
        ...c,
        liveRadar: evaluateTerritoryForCityV854(c.city, c.state, samyakV780)
      }));
    return res.json({
      ok: true,
      totalCitiesIndexed: (seedB2bV854.cityCapacity || []).length,
      cities,
      runningTakeoverQuotes: seedB2bV854.runningTakeoverQuotes || [],
      franchiseModels: seedB2bV854.franchiseModels || [],
      battlecard: seedB2bV854.battlecard || [],
      faqs: seedB2bV854.faqs || []
    });
  });

  // D. 45-SECOND AUDITED SINGLE-LEAD PHONE UNMASK
  app.post('/api/v854/franchise-leads/unmask', async (req, res) => {
    const pool = typeof getPool === 'function' ? getPool() : null;
    await ensureV854FranchiseB2bTables(pool);
    const viewer = getViewer(req);
    const acl = resolveFranchiseB2bAclV854(viewer);
    if (!acl.allowed) return res.status(403).json({ ok: false, error: 'Phone reveal restricted to Franchise Sales Team & CMD.' });

    const body = req.body || {};
    const dry = isSanityDryRunV854(req, body);
    const lead = STATE_V854.leadsById.get(cleanStr(body.leadId));
    if (!lead) return res.status(404).json({ ok: false, error: 'Franchise lead not found.' });

    const ts = nowIstStrV854();
    if (pool && !dry) {
      await pool.query(
        `INSERT INTO franchise_b2b_unmask_audit_v854 (lead_id, actor_email, actor_name, purpose, unmasked_at_ist)
         VALUES ($1,$2,$3,$4,$5)`,
        [lead.leadId, viewer.email, acl.ownerCanonicalName, cleanStr(body.purpose || 'COUNSELOR_CALL_45S'), ts]
      ).catch(() => {});
      await pool.query(
        `INSERT INTO portal_audit_log (actor_email, actor_role, branch_code, action_type, target_entity, target_id, detail)
         VALUES ($1,$2,'HQ','UNMASK_FRANCHISE_B2B_PHONE','FRANCHISE_B2B_LEAD',$3,$4::jsonb)`,
        [viewer.email, viewer.role || 'Franchise Team', lead.leadId, JSON.stringify({ purpose: body.purpose || 'CALL', ts })]
      ).catch(() => {});
      // v12.1.43 P0-2: a WhatsApp message / click is a write action -> pin lead to Row 1 (last_activity_at = NOW())
      if (/WHATSAPP/i.test(cleanStr(body.purpose))) {
        intakeGuardV12143.touchLeadActivityV12143(lead);
        await intakeGuardV12143.bumpFranchiseLeadActivityPgV12143(pool, { leadId: lead.leadId, mobile10: lead.mobile10 });
      }
    }

    return res.json({
      ok: true,
      leadId: lead.leadId,
      mobile10: lead.mobile10,
      altMobile: lead.altMobile || '',
      telHref: `tel:+91${lead.mobile10}`,
      expiresInSeconds: 45,
      auditedAtIst: ts
    });
  });

  // E. CREATE / QUICK-ADD NEW FRANCHISE B2B LEAD
  app.post('/api/v854/franchise-leads/create', async (req, res) => {
    const pool = typeof getPool === 'function' ? getPool() : null;
    await ensureV854FranchiseB2bTables(pool);
    const viewer = getViewer(req);
    const acl = resolveFranchiseB2bAclV854(viewer);
    if (!acl.allowed) return res.status(403).json({ ok: false, error: 'Restricted to Franchise Sales Team & CMD.' });

    const body = req.body || {};
    const dry = isSanityDryRunV854(req, body);
    const mob = cleanMob10V854(body.mobile || body.mobile10 || body.phone);
    if (!mob) return res.status(400).json({ ok: false, error: 'Valid 10-digit Indian mobile number is required.' });

    const up = applyMappedMerittoLeadRowV855(
      {
        'Registered Name': body.investorName || body.name || 'Franchise Prospect',
        'Registered Mobile': mob,
        'Registered Email': body.email || '',
        City: body.city || '',
        State: body.state || '',
        Locality: body.locality || '',
        'Lead Stage': body.stage || 'Untouched',
        'Lead Sub Stage': body.subStage || '',
        'Lead Owner': body.ownerName || acl.ownerCanonicalName,
        'Primary Traffic Source': body.source || 'Direct Portal Entry',
        'Lead Medium': body.medium || '',
        'Lead Campaign': body.campaign || '',
        Budget: body.budgetSlab || '',
        Space: body.spaceReady || '',
        Occupation: body.occupation || '',
        'Followup Date': body.nextFollowUp || '',
        Notes: body.note || body.notes || ''
      },
      { autoAssignIfEmpty: true, sourceFallback: body.source || 'Direct Portal Entry', actorLabel: acl.ownerCanonicalName, dry }
    );

    let autoFired = null;
    if (up.lead && up.status === 'INSERTED_NEW') {
      autoFired = samyakV930.fireLeadLifecycleAutomationHookV930('NEW_LEAD_DAY0', up.lead, { actor: acl.ownerCanonicalName, dry });
    }
    if (up.lead && !dry) {
      const prCreate = await persistLeadToPgV854(pool, up.lead, dry, { path: '/api/v854/franchise-leads/create' });
      if (prCreate && prCreate.ok === false) {
        return res.status(500).json({ ok: false, code: 'FRANCHISE_LEAD_NOT_SAVED_V12143', error: 'Lead could not be saved to PostgreSQL (dead-lettered for recovery). Please retry.', detail: prCreate.error });
      }
    }

    return res.json({
      ok: true,
      outcome: up.status,
      deduplicated: up.status === 'UPDATED_MERGED',
      automationTriggered: autoFired,
      lead: up.lead ? serializeLeadRowForClientV854(up.lead, samyakV780) : null
    });
  });

  // F. MERITTO-STYLE CALL / STAGE / FOLLOW-UP / QUALIFICATION DISPOSITION + MANUAL TIMELINE APPEND
  app.post('/api/v854/franchise-leads/disposition', async (req, res) => {
    const pool = typeof getPool === 'function' ? getPool() : null;
    await ensureV854FranchiseB2bTables(pool);
    const viewer = getViewer(req);
    const acl = resolveFranchiseB2bAclV854(viewer);
    if (!acl.allowed) return res.status(403).json({ ok: false, error: 'Restricted to Franchise Sales Team & CMD.' });

    const body = req.body || {};
    const dry = isSanityDryRunV854(req, body);
    const lead = STATE_V854.leadsById.get(cleanStr(body.leadId));
    if (!lead) return res.status(404).json({ ok: false, error: 'Franchise lead not found.' });

    const tsNow = cleanStr(body.customEventTimestamp)
      ? normalizeDateOrTsV855(body.customEventTimestamp, true)
      : nowIstStrV854();
    const todayYmd = todayIstYmdV854();
    const nextStage = body.stage ? normalizeStageInputV854(body.stage, body.note) : lead.stage;
    const nextSubStage = body.subStage ? cleanStr(body.subStage) : inferSubStageV854(nextStage, '', body.note || lead.notesSummary);
    const noteText = cleanStr(body.note || body.comment);
    const logCall = body.logCall !== false;

    const target = dry ? JSON.parse(JSON.stringify(lead)) : lead;
    target.stage = nextStage;
    target.subStage = nextSubStage;
    if (body.city !== undefined && cleanStr(body.city)) target.city = cleanStr(body.city);
    if (body.state !== undefined && cleanStr(body.state)) target.state = cleanStr(body.state);
    if (body.email !== undefined && cleanStr(body.email)) target.email = cleanStr(body.email);
    if (body.source !== undefined && cleanStr(body.source)) target.source = cleanStr(body.source);
    if (body.medium !== undefined && cleanStr(body.medium)) target.medium = cleanStr(body.medium);
    if (body.campaign !== undefined && cleanStr(body.campaign)) target.campaign = cleanStr(body.campaign);
    if (body.budgetSlab !== undefined) target.budgetSlab = cleanStr(body.budgetSlab);
    if (body.spaceReady !== undefined) target.spaceReady = cleanStr(body.spaceReady);
    if (body.occupation !== undefined && cleanStr(body.occupation)) target.occupation = cleanStr(body.occupation);
    if (body.howSoon !== undefined && cleanStr(body.howSoon)) target.howSoon = cleanStr(body.howSoon);
    if (body.franchiseModel !== undefined && cleanStr(body.franchiseModel)) target.franchiseModel = cleanStr(body.franchiseModel);
    if (body.targetBranch !== undefined) target.targetBranch = cleanStr(body.targetBranch);
    if (body.zoomScheduledAt !== undefined) target.zoomScheduledAt = cleanStr(body.zoomScheduledAt);
    if (body.nextFollowUp !== undefined) target.nextFollowUp = cleanStr(body.nextFollowUp).slice(0, 16);
    if (body.ownerName && cleanStr(body.ownerName)) {
      const ow = normalizeOwnerInputV854(body.ownerName);
      target.ownerName = ow.ownerName;
      target.ownerEmail = ow.ownerEmail;
      target.ownerActive = ow.ownerActive;
    } else if (target.ownerName === 'Unassigned' || !target.ownerActive) {
      if (BDM_CALLER_EMAILS_V854.has(cleanLow(viewer.email))) {
        target.ownerName = acl.ownerCanonicalName;
        target.ownerEmail = cleanLow(viewer.email);
        target.ownerActive = true;
      }
    }

    if (logCall) {
      target.lastCalled = todayYmd;
      target.callCount = Number(target.callCount || 0) + 1;
    }
    const eventNote = noteText || `Updated stage to ${nextStage} (${nextSubStage})${target.nextFollowUp ? ` · Next Follow-Up: ${target.nextFollowUp}` : ''}`;
    target.notesSummary = eventNote;
    const mergedTl = mergeAndSortTimelineV855(target.timeline, [{
      ts: tsNow,
      type: cleanStr(body.eventType) || (logCall ? 'CALL_DISPOSITION' : 'STAGE_UPDATE'),
      actor: cleanStr(body.actorOverride) || acl.ownerCanonicalName,
      stage: nextStage,
      subStage: nextSubStage,
      nextFollowUp: target.nextFollowUp || '',
      callDuration: cleanStr(body.callDuration || ''),
      recordingUrl: cleanStr(body.recordingUrl || ''),
      note: eventNote
    }]);
    target.timeline = mergedTl.timeline;
    target.aiScore = computeAiDealScoreV854(target);
    target.updatedAtIst = tsNow;

    let neverAuto = null;
    if (nextStage === 'Never') {
      neverAuto = samyakV930.fireLeadLifecycleAutomationHookV930('AFTER_NEVER_STAGE', target, { actor: acl.ownerCanonicalName, dry });
    }
    if (!dry) {
      await persistLeadToPgV854(pool, target, dry);
    }

    return res.json({
      ok: true,
      dryRun: dry,
      automationTriggered: neverAuto,
      autoStampedLastCalled: target.lastCalled,
      lead: {
        ...serializeLeadRowForClientV854(target, samyakV780),
        customFields: target.customFields || {},
        timeline: target.timeline.slice(0, 50)
      }
    });
  });

  // G. ZERO-METS (₹0 COST) 1-CLICK WHATSAPP & EMAIL OFFICIAL PROPOSAL SENDER
  app.post('/api/v854/franchise-leads/send-proposal', async (req, res) => {
    const pool = typeof getPool === 'function' ? getPool() : null;
    await ensureV854FranchiseB2bTables(pool);
    const viewer = getViewer(req);
    const acl = resolveFranchiseB2bAclV854(viewer);
    if (!acl.allowed) return res.status(403).json({ ok: false, error: 'Restricted to Franchise Sales Team & CMD.' });

    const body = req.body || {};
    const dry = isSanityDryRunV854(req, body);
    const lead = STATE_V854.leadsById.get(cleanStr(body.leadId));
    if (!lead) return res.status(404).json({ ok: false, error: 'Franchise lead not found.' });

    const modelCode = cleanStr(body.franchiseModel || lead.franchiseModel || 'UNIT_FOFO').toUpperCase();
    const channel = cleanStr(body.channel || 'WHATSAPP').toUpperCase();
    const cityLabel = lead.city || 'your city';

    let modelPitch = 'Unit Franchise (FOFO): ₹13L–₹15L total setup (₹5L One-Time Non-Renewable Franchise Fee), 600–900 sq.ft., 11% Early-Pay Royalty (≤3rd), ₹2.5L–₹3.12L/mo projected steady profit';
    if (modelCode === 'FOCO_MANAGED') {
      modelPitch = 'FOCO Company-Operated Model: ₹31 Lacs One-Time Fee (3-Yr Mutually Renewable without Fee), HO runs Hiring/Sales/Faculty/Ops, ₹35,000/mo Min Guarantee or 10% Revenue / 25% Profit share';
    } else if (modelCode === 'MASTER_FRANCHISE') {
      modelPitch = 'Regional / State Master Franchise: ₹75 Lacs investment, 1,200–1,800 sq.ft. Regional Flagship Hub + Sub-Franchise Expansion Overrides';
    } else if (modelCode === 'RUNNING_TAKEOVER') {
      modelPitch = 'Running Operational Branch Takeover: Day-1 positive student cashflow & active batches (₹25L / ₹51L / ₹1.01Cr tiered centres without infra)';
    }

    const customOrTplText = cleanStr(body.customMessage)
      ? cleanStr(body.customMessage)
      : (cleanStr(body.templateId) ? samyakV930.renderWaTemplateForLeadV930(cleanStr(body.templateId), lead, acl.ownerCanonicalName) : '');
    const msgText = customOrTplText || [
      `Namaste ${lead.investorName} Ji,`,
      `Greetings from *Samyak Computer Classes (Samyak IT Solutions Pvt. Ltd. — Est. 2013 | 150+ Branches | Direct On-Paper NSDC, NIELIT & Tally Partner | ISO 9001:2015)*!`,
      ``,
      `Thank you for discussing the Samyak Franchise opportunity for *${cityLabel}*. Key highlights of our *${modelPitch}*:`,
      `• 177+ Job-Ready IT, AI/Data Science, CAD, Accounting & Govt-Recognized Courses`,
      `• 200+ On-Roll PF/ESI HQ Support Team (Centralized Admissions CRM, Faculty Hiring, Exams & Digital Marketing)`,
      `• 21+ Multi-Center Repeat Franchise Partners across India`,
      ``,
      `Let us schedule your 1-on-1 Zoom ROI & Territory Walkthrough today.`,
      `Warm Regards,`,
      `*${acl.ownerCanonicalName}*`,
      `Samyak Franchise Expansion Desk | 74138.50777 & 74138.10777`
    ].join('\n');

    const waUrl = `https://wa.me/91${lead.mobile10}?text=${encodeURIComponent(msgText)}`;
    const mailtoUrl = lead.email
      ? `mailto:${encodeURIComponent(lead.email)}?subject=${encodeURIComponent(`Samyak 150+ Branches Franchise Proposal & ROI — ${cityLabel}`)}&body=${encodeURIComponent(msgText)}`
      : '';

    const tsNow = nowIstStrV854();
    const target = dry ? JSON.parse(JSON.stringify(lead)) : lead;
    target.proposalSentCount = Number(target.proposalSentCount || 0) + 1;
    target.franchiseModel = modelCode;
    if (['Untouched', 'NotPicked'].includes(target.stage)) target.stage = 'Interested';
    target.subStage = 'Proposal & ROI Shared';
    target.lastCalled = todayIstYmdV854();
    target.notesSummary = `Sent ${modelCode} Official Proposal & ROI Deck via ${channel} (₹0 METs cost).`;
    target.timeline = mergeAndSortTimelineV855(target.timeline, [{
      ts: tsNow,
      type: 'PROPOSAL_SHARED_ZERO_METS',
      actor: acl.ownerCanonicalName,
      stage: target.stage,
      note: target.notesSummary
    }]).timeline;
    target.aiScore = computeAiDealScoreV854(target);

    if (!dry) {
      await persistLeadToPgV854(pool, target, dry);
    }

    return res.json({
      ok: true,
      metsCreditsBurned: 0,
      channel,
      modelCode,
      whatsappLaunchUrl: waUrl,
      mailtoLaunchUrl: mailtoUrl,
      messagePreview: msgText,
      lead: serializeLeadRowForClientV854(target, samyakV780)
    });
  });

  // H. MANAGER BULK REASSIGN / ROUND-ROBIN / BULK STAGE UPDATE
  app.post('/api/v854/franchise-leads/bulk-action', async (req, res) => {
    const pool = typeof getPool === 'function' ? getPool() : null;
    await ensureV854FranchiseB2bTables(pool);
    const viewer = getViewer(req);
    const acl = resolveFranchiseB2bAclV854(viewer);
    if (!acl.allowed || !acl.canBulkManage) {
      return res.status(403).json({
        ok: false,
        error: 'Bulk Reassignment & Round-Robin Distribution is restricted to CMD, Sub-Admin, Girish Goyal, Monika Sain, Dev Rathore, and Komal Rathore.'
      });
    }

    const body = req.body || {};
    const dry = isSanityDryRunV854(req, body);
    const action = cleanStr(body.action || 'BULK_REASSIGN_OWNER').toUpperCase();
    const leadIds = Array.isArray(body.leadIds) ? body.leadIds.map(cleanStr).filter(Boolean) : [];
    const fromOwner = cleanStr(body.fromOwner || '');

    let targets = [];
    const loadMissingFromPgByIds = async (ids) => {
      if (!pool || !ids.length) return [];
      const r = await pool.query(
        `SELECT * FROM franchise_b2b_leads_v854 WHERE lead_id = ANY($1::text[])`,
        [ids]
      ).catch(() => ({ rows: [] }));
      return (r.rows || []).map(row => {
        const mem = STATE_V854.leadsById.get(row.lead_id);
        if (mem) return mem;
        const hydrated = {
          leadId: row.lead_id,
          mobile10: cleanStr(row.mobile_10),
          altMobile: cleanStr(row.alt_mobile || ''),
          investorName: cleanStr(row.investor_name || ''),
          email: cleanStr(row.email || ''),
          city: cleanStr(row.city || ''),
          state: cleanStr(row.state || ''),
          locality: cleanStr(row.locality || ''),
          leadDate: cleanStr(row.lead_date || ''),
          stage: cleanStr(row.stage || 'Untouched'),
          subStage: cleanStr(row.sub_stage || ''),
          source: cleanStr(row.source || ''),
          medium: cleanStr(row.medium || ''),
          campaign: cleanStr(row.campaign || ''),
          ownerName: cleanStr(row.owner_name || 'Unassigned'),
          ownerEmail: cleanStr(row.owner_email || ''),
          ownerActive: row.owner_active !== false,
          lastCalled: cleanStr(row.last_called || ''),
          nextFollowUp: cleanStr(row.next_follow_up || ''),
          budgetSlab: cleanStr(row.budget_slab || ''),
          spaceReady: cleanStr(row.space_ready || ''),
          franchiseModel: cleanStr(row.franchise_model || ''),
          targetBranch: cleanStr(row.target_branch || ''),
          aiScore: Number(row.ai_score || 50),
          callCount: Number(row.call_count || 0),
          notesSummary: cleanStr(row.notes_summary || ''),
          timeline: Array.isArray(row.timeline_json) ? row.timeline_json : [],
          merittoLeadId: cleanStr(row.meritto_lead_id || '')
        };
        STATE_V854.leadsById.set(hydrated.leadId, hydrated);
        return hydrated;
      });
    };

    if (leadIds.length > 0) {
      const memHits = leadIds.map(id => STATE_V854.leadsById.get(id)).filter(Boolean);
      const missingIds = leadIds.filter(id => !STATE_V854.leadsById.has(id));
      const pgHits = missingIds.length ? await loadMissingFromPgByIds(missingIds) : [];
      targets = memHits.concat(pgHits);
    } else if (fromOwner) {
      if (pool) {
        const rf = await pool.query(
          `SELECT lead_id FROM franchise_b2b_leads_v854
            WHERE LOWER(COALESCE(owner_name,'')) LIKE $1
              AND COALESCE(stage,'') NOT IN ('Never','NumberIssue','DealDone','Deal Done')
            LIMIT 500`,
          [`%${cleanLow(fromOwner)}%`]
        ).catch(() => ({ rows: [] }));
        targets = await loadMissingFromPgByIds((rf.rows || []).map(x => x.lead_id));
      }
      if (!targets.length) {
        targets = STATE_V854.leadsOrdered.filter(ld =>
          ld.ownerName === fromOwner && ld.stage !== 'Never' && ld.stage !== 'NumberIssue' && ld.stage !== 'DealDone'
        );
      }
    } else if (action === 'ROUND_ROBIN_UNASSIGNED') {
      if (pool) {
        const ru = await pool.query(
          `SELECT lead_id FROM franchise_b2b_leads_v854
            WHERE (TRIM(COALESCE(owner_name,'')) = '' OR LOWER(owner_name) = 'unassigned' OR LOWER(COALESCE(owner_email,'')) = '')
              AND LOWER(COALESCE(stage,'')) NOT IN ('never','numberissue','dealdone','deal done','cold','junk')
            ORDER BY updated_at DESC NULLS LAST LIMIT $1`,
          [Math.min(500, Number(body.maxCount || 250) || 250)]
        ).catch(() => ({ rows: [] }));
        targets = await loadMissingFromPgByIds((ru.rows || []).map(x => x.lead_id));
      }
      if (!targets.length) {
        targets = STATE_V854.leadsOrdered.filter(ld =>
          (!isStrictFiveRosterOwnerV12126(ld.ownerName, ld.ownerEmail) || cleanLow(ld.ownerName) === 'unassigned') &&
          ['HighInterest', 'Interested', 'Good Lead', 'Untouched'].includes(ld.stage)
        ).slice(0, Number(body.maxCount || 250));
      }
    }

    // Round-Robin distributes ONLY unassigned leads; explicit BULK_REASSIGN_OWNER cleanly reassigns ANY lead (assigned or unassigned)!
    if (action === 'ROUND_ROBIN_DISTRIBUTE' || action === 'ROUND_ROBIN_UNASSIGNED') {
      if (!fromOwner) {
        targets = targets.filter(ld => !isStrictFiveRosterOwnerV12126(ld.ownerName, ld.ownerEmail) || cleanLow(ld.ownerName) === 'unassigned');
      }
    }

    if (targets.length === 0) {
      return res.status(400).json({ ok: false, error: 'No matching Franchise leads selected for action.' });
    }

    // v12.1.26: 11:00 AM IST Login-Gated Round-Robin Pool (strictly those among the 5 who logged in by 11:00 AM IST today)
    let rrPoolInfo = null;
    if (action === 'ROUND_ROBIN_DISTRIBUTE' || action === 'ROUND_ROBIN_UNASSIGNED') {
      rrPoolInfo = await getEligible11AmRoundRobinPoolV12126(pool, {
        nowHhmmIst: body._testNowHhmmIst || '',
        dateIst: body._testDateIst || ''
      });
      if (!rrPoolInfo.eligible || rrPoolInfo.eligible.length === 0) {
        return res.json({
          ok: true,
          dryRun: dry,
          action,
          updatedCount: 0,
          keptUnassignedCount: targets.length,
          distribution: {},
          roundRobinPoolStatus: rrPoolInfo,
          message: rrPoolInfo.reason === 'BEFORE_11AM_IST'
            ? 'Round-Robin opens at 11:00 AM IST — leads remain Unassigned until 11:00 AM IST.'
            : '0 of the 5 Franchise BDMs logged in by 11:00 AM IST today — leads remain Unassigned.'
        });
      }
    }

    const tsNow = nowIstStrV854();
    let updatedCount = 0;
    const distribution = {};

    // v12.1.60 (Gate 179, TKT-2026-1084): BULK_REASSIGN_OWNER may name SEVERAL BDMs (toOwners[]) — the selected leads are then
    // dealt round-robin across exactly those BDMs, in the order picked. Every name must be one of the 5-BDM roster (400 otherwise).
    let multiOwnersV12160 = null;
    if (action === 'BULK_REASSIGN_OWNER' && Array.isArray(body.toOwners) && body.toOwners.length) {
      const seenV12160 = new Set();
      multiOwnersV12160 = [];
      for (const nm of body.toOwners.slice(0, 5)) {
        const m = resolveStrictFiveRosterMemberV12126(nm);
        if (!m) return res.status(400).json({ ok: false, code: 'BULK_MULTI_OWNER_INVALID_V12160', error: 'Every selected owner must be one of the 5 Franchise BDMs: Dev, Komal, Karan, Gautam, or Shilpa.' });
        if (!seenV12160.has(cleanLow(m.email))) { seenV12160.add(cleanLow(m.email)); multiOwnersV12160.push(m); }
      }
    }
    let multiIdxV12160 = 0;

    for (const ld of targets) {
      if (action === 'BULK_REASSIGN_OWNER') {
        const rosterTarget = multiOwnersV12160 ? multiOwnersV12160[(multiIdxV12160++) % multiOwnersV12160.length] : resolveStrictFiveRosterMemberV12126(body.toOwner);
        if (!rosterTarget) {
          return res.status(400).json({ ok: false, error: 'Target owner must be one of the 5 Franchise BDMs: Dev, Komal, Karan, Gautam, or Shilpa.' });
        }
        if (!dry) {
          ld.ownerName = rosterTarget.name;
          ld.ownerEmail = rosterTarget.email;
          ld.ownerActive = true;
          ld.timeline = mergeAndSortTimelineV855(ld.timeline, [{
            ts: tsNow,
            type: 'BULK_REASSIGNED',
            actor: acl.ownerCanonicalName,
            stage: ld.stage,
            note: multiOwnersV12160 ? `Round-robin assigned to ${rosterTarget.name} (1 of ${multiOwnersV12160.length} selected BDMs) by ${acl.ownerCanonicalName}.` : `Manually assigned to ${rosterTarget.name} by ${acl.ownerCanonicalName}.`
          }]).timeline;
          await persistLeadToPgV854(pool, ld, dry);
        }
        distribution[rosterTarget.name] = (distribution[rosterTarget.name] || 0) + 1;
        updatedCount++;
      } else if (action === 'ROUND_ROBIN_DISTRIBUTE' || action === 'ROUND_ROBIN_UNASSIGNED') {
        const rr = nextRoundRobinOwnerV854(rrPoolInfo.eligible);
        if (!rr) continue;
        if (!dry) {
          ld.ownerName = rr.name;
          ld.ownerEmail = rr.email;
          ld.ownerActive = true;
          ld.timeline = mergeAndSortTimelineV855(ld.timeline, [{
            ts: tsNow,
            type: 'ROUND_ROBIN_ASSIGNED',
            actor: acl.ownerCanonicalName,
            stage: ld.stage,
            note: `Auto-distributed via 11:00 AM IST Login-Gated Round-Robin to ${rr.name}.`
          }]).timeline;
          await persistLeadToPgV854(pool, ld, dry);
        }
        distribution[rr.name] = (distribution[rr.name] || 0) + 1;
        updatedCount++;
      } else if (action === 'BULK_STAGE_UPDATE') {
        const stg = normalizeStageInputV854(body.stage || 'Interested', '');
        if (!dry) {
          ld.stage = stg;
          ld.subStage = inferSubStageV854(stg, body.subStage || '', '');
          ld.aiScore = computeAiDealScoreV854(ld);
          ld.timeline = mergeAndSortTimelineV855(ld.timeline, [{
            ts: tsNow,
            type: 'BULK_STAGE_MOVE',
            actor: acl.ownerCanonicalName,
            stage: stg,
            note: `Bulk stage updated to ${stg} by ${acl.ownerCanonicalName}.`
          }]).timeline;
          await persistLeadToPgV854(pool, ld, dry);
        }
        updatedCount++;
      }
    }

    if (!dry) await persistMerittoB2bConfigV854(pool, dry);
    return res.json({
      ok: true,
      dryRun: dry,
      action,
      updatedCount,
      distribution,
      roundRobinPoolStatus: rrPoolInfo
    });
  });

  // v12.1.26: Record Daily First Login (IST) & Inspect 11:00 AM IST Eligible Pool
  app.post('/api/v854/franchise-leads/record-login', async (req, res) => {
    const pool = typeof getPool === 'function' ? getPool() : null;
    await ensureV854FranchiseB2bTables(pool);
    const viewer = getViewer(req);
    const body = req.body || {};
    const targetEmail = cleanLow(body.memberEmail || viewer.email);
    const rec = await recordFranchiseDailyLoginV12126(pool, targetEmail, body.loginHhmmIst || '');
    return res.json({ ok: true, recorded: rec, pool: await getEligible11AmRoundRobinPoolV12126(pool, { nowHhmmIst: body.nowHhmmIst || '' }) });
  });

  app.get('/api/v854/franchise-leads/11am-pool', async (req, res) => {
    const pool = typeof getPool === 'function' ? getPool() : null;
    await ensureV854FranchiseB2bTables(pool);
    const viewer = getViewer(req);
    const acl = resolveFranchiseB2bAclV854(viewer);
    if (!acl.allowed) return res.status(403).json({ ok: false, error: 'Restricted to Franchise Team & CMD.' });
    const poolInfo = await getEligible11AmRoundRobinPoolV12126(pool, { nowHhmmIst: cleanStr(req.query.nowHhmmIst || '') });
    return res.json({ ok: true, roster: ROUND_ROBIN_BDMS_V854, ...poolInfo });
  });

  // v12.1.26: Direct Mobile / Lead-ID lookup for Chat 10777 double-click -> Open Lead 360°
  app.get('/api/v854/franchise-leads/lookup', async (req, res) => {
    const pool = typeof getPool === 'function' ? getPool() : null;
    await ensureV854FranchiseB2bTables(pool);
    const viewer = getViewer(req);
    const acl = resolveFranchiseB2bAclV854(viewer);
    if (!acl.allowed) return res.status(403).json({ ok: false, error: 'Restricted to Franchise Team & CMD.' });
    const lid = cleanStr(req.query.leadId || '');
    const mob10 = cleanMob10V854(req.query.mobile || req.query.phone || lid);
    let lead = (lid && (STATE_V854.leadsById.get(lid) || STATE_V854.leadsByMerittoId.get(cleanLow(lid)))) || (mob10 && STATE_V854.leadsByMob.get(mob10)) || null;
    if (!lead && mob10 && pool && typeof pool.query === 'function') {
      const r = await pool.query(`SELECT * FROM franchise_b2b_leads_v854 WHERE mobile_10 = $1 OR alt_mobile = $1 LIMIT 1`, [mob10]).catch(() => ({ rows: [] }));
      if (r.rows && r.rows[0]) {
        const row = r.rows[0];
        lead = {
          leadId: row.lead_id, mobile10: mob10, investorName: row.investor_name,
          city: row.city || '', state: row.state || '', stage: row.stage || 'Untouched',
          ownerName: row.owner_name || 'Unassigned', ownerEmail: row.owner_email || '',
          source: row.source || 'Meritto B2B', notesSummary: row.notes_summary || '',
          timeline: Array.isArray(row.timeline_json) ? row.timeline_json : []
        };
      }
    }
    if (!lead) return res.status(404).json({ ok: false, error: 'Lead not found in Franchise Vault.' });
    return res.json({ ok: true, lead: serializeLeadRowForClientV854(lead, samyakV780) });
  });

  // I. 1-CLICK CONVERT WON LEAD -> PHASE-1 FRANCHISE LOI & ONBOARDING DEAL
  app.post('/api/v854/franchise-leads/convert-onboarding', async (req, res) => {
    const pool = typeof getPool === 'function' ? getPool() : null;
    await ensureV854FranchiseB2bTables(pool);
    const viewer = getViewer(req);
    const acl = resolveFranchiseB2bAclV854(viewer);
    if (!acl.allowed) return res.status(403).json({ ok: false, error: 'Restricted to Franchise Sales Team & CMD.' });

    const body = req.body || {};
    const dry = isSanityDryRunV854(req, body);
    const lead = STATE_V854.leadsById.get(cleanStr(body.leadId));
    if (!lead) return res.status(404).json({ ok: false, error: 'Franchise lead not found.' });

    const stateCode = cleanStr(body.stateCode || (lead.state || 'RJ').slice(0, 2)).toUpperCase() || 'IN';
    const cityClean = cleanStr(body.city || lead.city || 'New City');
    const localityClean = cleanStr(body.locality || lead.locality || 'Main Center');
    const branchCode = cleanStr(body.branchCode) || `${stateCode} - ${cityClean} - ${localityClean}`;
    const totalContracted = Number(body.totalContracted || 750000);
    const paidAmt = Number(body.paidAmt || 100000);
    const feeTier = cleanStr(body.feeTier || (totalContracted >= 1000000 ? 'Metro / Flagship' : 'Non-Metro'));
    const pin = cleanStr(body.pin || lead.pinCode || '302001');

    const onbAcl = (samyakV780 && typeof samyakV780.resolveStrictOnboardingAclV780 === 'function')
      ? samyakV780.resolveStrictOnboardingAclV780(viewer)
      : { canEdit: acl.isCmd };

    const tsNow = nowIstStrV854();
    if (onbAcl && onbAcl.canEdit) {
      const dealId = `ONB-2026-${Math.floor(400 + Math.random() * 590)}`;
      const deal = {
        id: dealId,
        sourceLeadId: lead.leadId,
        branchCode,
        partnerName: cleanStr(body.partnerName || lead.investorName),
        gmail: cleanLow(body.gmail || lead.email || ''),
        mobileMasked: maskMobV854(lead.mobile10),
        pin,
        feeTier,
        dealOwner: lead.ownerName !== 'Unassigned' ? lead.ownerName : acl.ownerCanonicalName,
        totalContracted,
        paidAmt,
        phase: paidAmt >= totalContracted ? 'PHASE_2_PRE_INAUGURATION_38PT' : 'PHASE_1_LOI_INTAKE',
        checks: { L1: true, L2: paidAmt > 0 },
        isLiveInStudentPortal: false,
        createdAtIst: tsNow
      };

      if (!dry) {
        if (samyakV780 && samyakV780.STATE_V780 && Array.isArray(samyakV780.STATE_V780.onboardingDeals)) {
          samyakV780.STATE_V780.onboardingDeals.unshift(deal);
        }
        lead.stage = 'DealDone';
        lead.subStage = 'LOI / Deal Closed';
        lead.convertedDealId = dealId;
        lead.targetBranch = branchCode;
        lead.notesSummary = `Converted directly into Phase-1 Franchise Onboarding (${dealId} · ${branchCode} · Token ₹${paidAmt.toLocaleString('en-IN')}).`;
        lead.timeline = mergeAndSortTimelineV855(lead.timeline, [{
          ts: tsNow,
          type: 'CONVERTED_TO_PHASE1_ONBOARDING',
          actor: acl.ownerCanonicalName,
          stage: 'DealDone',
          note: lead.notesSummary
        }]).timeline;
        lead.aiScore = 99;
        await persistLeadToPgV854(pool, lead, dry);
      }

      return res.json({
        ok: true,
        mode: 'DIRECT_PHASE1_ONBOARDING_CREATED',
        deal,
        lead: serializeLeadRowForClientV854(lead, samyakV780)
      });
    }

    const handoff = {
      handoffId: `LOI-REQ-${Date.now().toString().slice(-6)}`,
      leadId: lead.leadId,
      branchCode,
      partnerName: cleanStr(body.partnerName || lead.investorName),
      gmail: cleanLow(body.gmail || lead.email || ''),
      pin,
      feeTier,
      totalContracted,
      paidAmt,
      submittedBy: acl.ownerCanonicalName,
      submittedAtIst: tsNow,
      status: 'PENDING_CMD_DEV_KOMAL_APPROVAL'
    };
    if (!dry) {
      STATE_V854.onboardingHandoffQueue.unshift(handoff);
      lead.stage = 'DealDone';
      lead.subStage = 'LOI & Token Discussion';
      lead.targetBranch = branchCode;
      lead.notesSummary = `LOI Handoff (${handoff.handoffId} · ${branchCode}) queued for Phase-1 Onboarding activation by CMD / Dev / Komal.`;
      lead.timeline = mergeAndSortTimelineV855(lead.timeline, [{
        ts: tsNow,
        type: 'LOI_HANDOFF_QUEUED',
        actor: acl.ownerCanonicalName,
        stage: 'DealDone',
        note: lead.notesSummary
      }]).timeline;
      lead.aiScore = 99;
      await persistLeadToPgV854(pool, lead, dry);
    }

    return res.json({
      ok: true,
      mode: 'QUEUED_FOR_PHASE1_ONBOARDING_ACL',
      handoff,
      message: 'Marked DealDone & queued for 1-click Phase-1 Onboarding activation by CMD, Dev Rathore, or Komal Rathore.',
      lead: serializeLeadRowForClientV854(lead, samyakV780)
    });
  });

  // J. 1-CLICK MISROUTED LEAD RESCUE -> B2C STUDENT LEADS CRM OR SMART HIRING TALENTOS
  app.post('/api/v854/franchise-leads/reroute-misrouted', async (req, res) => {
    const pool = typeof getPool === 'function' ? getPool() : null;
    await ensureV854FranchiseB2bTables(pool);
    const viewer = getViewer(req);
    const acl = resolveFranchiseB2bAclV854(viewer);
    if (!acl.allowed) return res.status(403).json({ ok: false, error: 'Restricted to Franchise Sales Team & CMD.' });

    const body = req.body || {};
    const dry = isSanityDryRunV854(req, body);
    const lead = STATE_V854.leadsById.get(cleanStr(body.leadId));
    if (!lead) return res.status(404).json({ ok: false, error: 'Franchise lead not found.' });

    const dest = cleanStr(body.destination || 'TO_STUDENT_B2C').toUpperCase();
    const tsNow = nowIstStrV854();

    if (dest === 'TO_HIRING_TALENTOS') {
      const candId = `TAL-B2B-${lead.leadId.replace(/\D/g, '') || Date.now().toString().slice(-5)}`;
      if (pool && !dry) {
        await pool.query(
          `INSERT INTO hiring_talentos (candidate_id, candidate_name, mobile_e164, email, role_applied, target_branch, pipeline_stage, notes)
           VALUES ($1,$2,$3,$4,$5,$6,'APPLIED',$7)
           ON CONFLICT (candidate_id) DO NOTHING`,
          [candId, lead.investorName, '+91' + lead.mobile10, lead.email || '', cleanStr(body.roleApplied || 'IT Trainer / Counselor'), lead.city || 'Head Office', `Rerouted from Franchise B2B Lead ${lead.leadId}: ${lead.notesSummary}`]
        ).catch(() => {});
      }
      if (!dry) {
        lead.stage = 'Misrouted';
        lead.subStage = 'Trainer / Job Enquiry';
        lead.notesSummary = `Rerouted to Smart Hiring TalentOS (${candId}) by ${acl.ownerCanonicalName}.`;
        lead.timeline = mergeAndSortTimelineV855(lead.timeline, [{ ts: tsNow, type: 'REROUTED_TO_HIRING', actor: acl.ownerCanonicalName, stage: 'Misrouted', note: lead.notesSummary }]).timeline;
        await persistLeadToPgV854(pool, lead, dry);
      }
      return res.json({ ok: true, destination: dest, targetRecordId: candId, lead: serializeLeadRowForClientV854(lead, samyakV780) });
    }

    const extId = `STU-FROM-${lead.leadId}`;
    const targetBranch = cleanStr(body.targetBranch) || evaluateTerritoryForCityV854(lead.city, lead.state, samyakV780).activeBranches[0] || 'RJ - Jaipur - Corporate Office (Sodala)';
    if (pool && !dry) {
      await pool.query(
        `INSERT INTO leads_crm (external_lead_id, source_channel, student_name, mobile_e164, email, branch_code, course_interest, lead_stage, notes)
         VALUES ($1,'FRANCHISE_MISROUTE_RESCUE',$2,$3,$4,$5,$6,'NEW',$7)
         ON CONFLICT (external_lead_id) DO NOTHING`,
        [extId, lead.investorName, '+91' + lead.mobile10, lead.email || '', targetBranch, cleanStr(body.courseInterest || 'Career Counseling'), `Rescued from B2B Franchise Ad Lead (${lead.city || 'India'}): ${lead.notesSummary}`]
      ).catch(() => {});
    }
    if (!dry) {
      lead.stage = 'Misrouted';
      lead.subStage = 'Student Course Enquiry';
      lead.notesSummary = `Rescued & pushed to Student Admissions CRM (${targetBranch} · ${extId}) by ${acl.ownerCanonicalName}.`;
      lead.timeline = mergeAndSortTimelineV855(lead.timeline, [{ ts: tsNow, type: 'REROUTED_TO_STUDENT_CRM', actor: acl.ownerCanonicalName, stage: 'Misrouted', note: lead.notesSummary }]).timeline;
      await persistLeadToPgV854(pool, lead, dry);
    }
    return res.json({ ok: true, destination: 'TO_STUDENT_B2C', targetBranch, targetRecordId: extId, lead: serializeLeadRowForClientV854(lead, samyakV780) });
  });

  // ==========================================================================
  // K1. v8.5.5 INTERACTIVE MERITTO 1-TO-1 MAPPER PREVIEW (.XLSX / .ZIP / .CSV)
  // ==========================================================================
  app.post('/api/v854/franchise-leads/preview-meritto-import', async (req, res) => {
    const pool = typeof getPool === 'function' ? getPool() : null;
    await ensureV854FranchiseB2bTables(pool);
    const viewer = getViewer(req);
    const acl = resolveFranchiseB2bAclV854(viewer);
    if (!acl.allowed || !acl.canImportMeritto) {
      return res.status(403).json({ ok: false, error: 'Meritto B2B Mapper is restricted to CMD, Sub-Admin & Franchise Managers.' });
    }

    const body = req.body || {};
    const importType = cleanStr(body.importType || 'LEADS').toUpperCase();
    const parsed = merittoMapperV855.parseMerittoUploadPayloadV855({
      fileName: body.fileName || '',
      base64Data: body.base64Data || '',
      csvText: body.csvText || '',
      sheetName: body.sheetName || ''
    });

    if (!parsed.headers.length || !parsed.rows.length) {
      return res.status(400).json({ ok: false, error: 'No non-empty headers/rows detected in the uploaded file. Choose a valid Meritto .xlsx, .csv, .tsv, or .zip export.' });
    }

    const isTimeline = importType === 'TIMELINE';
    const savedColMap = isTimeline ? (STATE_V854.savedMappings.timelineColumnMap || {}) : (STATE_V854.savedMappings.columnMap || {});

    let usefulMappedCount = 0;
    let customPopulatedCount = 0;
    let emptyAutoSkippedCount = 0;
    let noiseAutoSkippedCount = 0;

    const columns = parsed.headers.map((hdr, idx) => {
      const samples = [];
      let nonEmptyCount = 0;
      for (let r = 0; r < parsed.rows.length; r++) {
        const v = cleanStr(parsed.rows[r][hdr]);
        if (v) {
          nonEmptyCount++;
          if (samples.length < 3 && !samples.includes(v.slice(0, 60))) samples.push(v.slice(0, 60));
        }
      }
      const isNoise = !isTimeline && merittoMapperV855.isLowValueMerittoNoiseHeaderV856(hdr);
      let autoSkipReason = '';
      let suggestedTarget = savedColMap[hdr] || (
        isTimeline
          ? merittoMapperV855.autoSuggestTimelineColumnV855(hdr)
          : merittoMapperV855.autoSuggestLeadColumnV855(hdr)
      );

      if (nonEmptyCount === 0 && !savedColMap[hdr]) {
        suggestedTarget = 'IGNORE_COLUMN';
        autoSkipReason = 'EMPTY_COLUMN';
        emptyAutoSkippedCount++;
      } else if (isNoise && !savedColMap[hdr]) {
        suggestedTarget = 'IGNORE_COLUMN';
        autoSkipReason = 'LOW_VALUE_TECH_OR_B2C_NOISE';
        noiseAutoSkippedCount++;
      } else if (suggestedTarget === 'CUSTOM_MERITTO_FIELD') {
        customPopulatedCount++;
      } else if (suggestedTarget !== 'IGNORE_COLUMN') {
        usefulMappedCount++;
      }

      return {
        index: idx,
        headerName: hdr,
        nonEmptyCount,
        fillPct: parsed.rows.length ? Math.round((nonEmptyCount / parsed.rows.length) * 100) : 0,
        sampleValues: samples,
        suggestedTarget,
        autoSkipReason
      };
    });

    // Detect if user uploaded a multi-row Timeline / Follow-Up / Telephony Call Log file into Step 1!
    let detectedMultiRowTimeline = false;
    if (!isTimeline && parsed.rows.length >= 2) {
      const mobCol = columns.find(c => c.suggestedTarget === 'mobile10');
      const idCol = columns.find(c => c.suggestedTarget === 'merittoLeadId');
      const seenKeys = new Set();
      let dupRows = 0;
      for (const r of parsed.rows) {
        const k = (mobCol && cleanMob10V854(r[mobCol.headerName])) || (idCol && cleanLow(r[idCol.headerName]));
        if (k) {
          if (seenKeys.has(k)) dupRows++;
          else seenKeys.add(k);
        }
      }
      const hdrJoined = parsed.headers.map(h => cleanLow(h)).join(' | ');
      const hasTlSignal = /recording|talktime|duration|activity type|event type|call status|followup remark|event description/i.test(hdrJoined);
      if (dupRows > 0 && (hasTlSignal || dupRows >= Math.ceil(parsed.rows.length * 0.2))) {
        detectedMultiRowTimeline = true;
      }
    }

    // Estimate how many rows have real business data/activity (remarks, follow-ups, calls, meetings, or non-untouched stage)
    let usefulRowsEstimate = 0;
    if (!isTimeline) {
      for (const r of parsed.rows) {
        const hasNote = Boolean(pickMerittoRawMetaV856(r, ['leadremark', 'previouscomments', 'eventremark', 'notes', 'comments', 'remark']));
        const hasCalls = (parseInt(pickMerittoRawMetaV856(r, ['totaloutbound', 'totalinbound', 'totalcampaign', 'followupcount', 'notescount', 'stagechangecount']), 10) || 0) > 0;
        const hasMeetOrFu = Boolean(pickMerittoRawMetaV856(r, ['firstmeetingdate', 'lastmeetingdate', 'leadfollowupdate', 'doyouhavespacemorethan500sqft']));
        const stgVal = cleanLow(pickMerittoRawMetaV856(r, ['leadstage', 'stage']));
        const nonUntouched = Boolean(stgVal && stgVal !== 'untouched' && stgVal !== 'new' && stgVal !== 'never' && stgVal !== 'numberissue');
        if (hasNote || hasCalls || hasMeetOrFu || nonUntouched) usefulRowsEstimate++;
      }
    }

    // Scan distinct Assigned To / Owners, Sources & Stages for interactive 1-to-1 value mapping!
    const ownerHeader = columns.find(c => c.suggestedTarget === (isTimeline ? 'actorName' : 'ownerName'));
    const sourceHeader = columns.find(c => c.suggestedTarget === 'source');
    const stageHeader = columns.find(c => c.suggestedTarget === (isTimeline ? 'stageAtEvent' : 'stage'));

    const ownerCounts = new Map();
    const sourceCounts = new Map();
    const stageCounts = new Map();

    for (const r of parsed.rows) {
      if (ownerHeader) {
        const ov = cleanStr(r[ownerHeader.headerName]) || 'Unassigned';
        ownerCounts.set(ov, (ownerCounts.get(ov) || 0) + 1);
      }
      if (sourceHeader) {
        const sv = cleanStr(r[sourceHeader.headerName]);
        if (sv) sourceCounts.set(sv, (sourceCounts.get(sv) || 0) + 1);
      }
      if (stageHeader) {
        const stv = cleanStr(r[stageHeader.headerName]);
        if (stv) stageCounts.set(stv, (stageCounts.get(stv) || 0) + 1);
      }
    }

    const distinctOwners = Array.from(ownerCounts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 50)
      .map(([rawOwner, count]) => {
        const savedTarget = (STATE_V854.savedMappings.ownerValueMap || {})[rawOwner];
        const autoObj = normalizeOwnerInputV854(rawOwner, null);
        return {
          rawOwner,
          count,
          suggestedPortalOwner: savedTarget || (autoObj.ownerActive && autoObj.ownerName !== 'Unassigned' ? autoObj.ownerName : (rawOwner === 'Unassigned' ? 'AUTO_ROUND_ROBIN' : 'KEEP_AS_IN_MERITTO')),
          autoDetectedActiveMatch: autoObj.ownerActive ? autoObj.ownerName : ''
        };
      });

    const distinctSources = Array.from(sourceCounts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 50)
      .map(([rawSource, count]) => ({
        rawSource,
        count,
        mappedSource: (STATE_V854.savedMappings.sourceValueMap || {})[rawSource] || rawSource // Verbatim by default!
      }));

    const distinctStages = Array.from(stageCounts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 35)
      .map(([rawStage, count]) => ({
        rawStage,
        count,
        mappedPortalStage: (STATE_V854.savedMappings.stageValueMap || {})[rawStage] || normalizeStageInputV854(rawStage, '', null)
      }));

    return res.json({
      ok: true,
      importType,
      sheets: parsed.sheets,
      activeSheet: parsed.activeSheet,
      totalRows: parsed.rows.length,
      detectedMultiRowTimeline,
      usefulRowsEstimate,
      columnSummary: {
        totalColumns: columns.length,
        usefulMappedCount,
        customPopulatedCount,
        emptyAutoSkippedCount,
        noiseAutoSkippedCount
      },
      columns,
      distinctOwners,
      distinctSources,
      distinctStages,
      portalStaffOptions: [
        ...ACTIVE_TEAM_LIST_V854.map(t => ({ value: t.name, label: `${t.name} (${t.role})` })),
        { value: 'KEEP_AS_IN_MERITTO', label: '📌 Keep Exact Meritto Assigned Name Verbatim' },
        { value: 'AUTO_ROUND_ROBIN', label: '⚖️ Auto Round-Robin Across 5 Active Franchise BDMs' },
        { value: 'Unassigned', label: '⚪ Leave Unassigned (0-Call Pool)' }
      ],
      portalStageOptions: ['HighInterest', 'Interested', 'Good Lead', 'Average', 'Later', 'NotPicked', 'Untouched', 'DealDone', 'Misrouted', 'NumberIssue', 'Never'],
      targetFieldCatalog: isTimeline
        ? merittoMapperV855.MERITTO_TIMELINE_TARGET_FIELDS_V855
        : merittoMapperV855.MERITTO_LEADS_TARGET_FIELDS_V855,
      sampleRawRows: parsed.rows.slice(0, 4)
    });
  });

  // ==========================================================================
  // K2. v8.5.5 COMMIT 1-TO-1 MAPPED MERITTO LEADS IMPORT (+ CUSTOM FIELDS & TIMELINE)
  // ==========================================================================
  async function executeMappedLeadsImportV855(req, res) {
    const pool = typeof getPool === 'function' ? getPool() : null;
    await ensureV854FranchiseB2bTables(pool);
    const viewer = getViewer(req);
    const acl = resolveFranchiseB2bAclV854(viewer);
    if (!acl.allowed || !acl.canImportMeritto) {
      return res.status(403).json({
        ok: false,
        error: 'Bulk Meritto B2B Import is restricted to CMD, Sub-Admin, Girish Goyal, Monika Sain, Dev Rathore, and Komal Rathore.'
      });
    }

    const body = req.body || {};
    const dry = isSanityDryRunV854(req, body);
    let rawObjects = [];
    if (Array.isArray(body.rows) && body.rows.length > 0) {
      rawObjects = body.rows;
    } else {
      const parsed = merittoMapperV855.parseMerittoUploadPayloadV855({
        fileName: body.fileName || '',
        base64Data: body.base64Data || '',
        csvText: body.csvText || '',
        sheetName: body.sheetName || ''
      });
      rawObjects = parsed.rows;
    }

    if (!rawObjects || rawObjects.length === 0) {
      return res.status(400).json({ ok: false, error: 'Provide a valid Meritto B2B .xlsx, .zip, .csv, or .tsv export file or pasted rows.' });
    }

    const columnMap = (body.columnMap && typeof body.columnMap === 'object') ? body.columnMap : null;
    const ownerValueMap = (body.ownerValueMap && typeof body.ownerValueMap === 'object') ? body.ownerValueMap : null;
    const sourceValueMap = (body.sourceValueMap && typeof body.sourceValueMap === 'object') ? body.sourceValueMap : null;
    const stageValueMap = (body.stageValueMap && typeof body.stageValueMap === 'object') ? body.stageValueMap : null;

    if (!dry && body.saveMappingsAsDefault !== false) {
      if (columnMap) Object.assign(STATE_V854.savedMappings.columnMap, columnMap);
      if (ownerValueMap) Object.assign(STATE_V854.savedMappings.ownerValueMap, ownerValueMap);
      if (sourceValueMap) Object.assign(STATE_V854.savedMappings.sourceValueMap, sourceValueMap);
      if (stageValueMap) Object.assign(STATE_V854.savedMappings.stageValueMap, stageValueMap);
    }

    let inserted = 0;
    let updated = 0;
    let skipped = 0;
    let skippedNoActivity = 0;
    let timelineEventsAdded = 0;
    let firstMappedSample = null;
    const autoRR = body.autoRoundRobinUnassigned !== false;
    const onlyUsefulRows = Boolean(body.onlyUsefulRows);
    const batchSource = cleanStr(body.sourceLabel || (body.fileName ? `Meritto B2B (${body.fileName})` : 'Meritto B2B Export'));

    for (const obj of rawObjects.slice(0, 25000)) {
      const r = applyMappedMerittoLeadRowV855(obj, {
        columnMap,
        ownerValueMap,
        sourceValueMap,
        stageValueMap,
        autoAssignIfEmpty: autoRR,
        onlyUsefulRows,
        sourceFallback: batchSource,
        actorLabel: `${acl.ownerCanonicalName} (Meritto Import)`,
        dry
      });
      if (r.lead && !firstMappedSample) {
        firstMappedSample = {
          ...serializeLeadRowForClientV854(r.lead, samyakV780),
          customFields: r.lead.customFields || {},
          timeline: (r.lead.timeline || []).slice(0, 20)
        };
      }
      if (r.status === 'INSERTED_NEW') {
        inserted++;
        timelineEventsAdded += Number(r.timelineAdded || 0);
        if (!dry && r.lead) await persistLeadToPgV854(pool, r.lead, dry, { activity: false, path: 'meritto-bulk-import' });
      } else if (r.status === 'UPDATED_MERGED') {
        updated++;
        timelineEventsAdded += Number(r.timelineAdded || 0);
        if (!dry && r.lead) await persistLeadToPgV854(pool, r.lead, dry, { activity: false, path: 'meritto-bulk-import' });
      } else if (r.status === 'SKIPPED_NO_ACTIVITY_DATA') {
        skippedNoActivity++;
      } else {
        skipped++;
      }
    }

    if (!dry) {
      STATE_V854.merittoB2bConfig.totalImportedBatches = Number(STATE_V854.merittoB2bConfig.totalImportedBatches || 1) + 1;
      STATE_V854.merittoB2bConfig.totalTimelineEventsStitched = Number(STATE_V854.merittoB2bConfig.totalTimelineEventsStitched || 0) + timelineEventsAdded;
      STATE_V854.merittoB2bConfig.lastSyncIst = nowIstStrV854();
      STATE_V854.merittoB2bConfig.lastSyncSummary = `Mapped & imported ${rawObjects.length} Meritto B2B rows (${inserted} new, ${updated} enriched, ${timelineEventsAdded} timeline events stitched) by ${acl.ownerCanonicalName}.`;
      await persistMerittoB2bConfigV854(pool, dry);
    }

    return res.json({
      ok: true,
      dryRun: dry,
      totalRowsParsed: rawObjects.length,
      insertedNew: inserted,
      updatedMerged: updated,
      skippedInvalidMobile: skipped,
      skippedNoActivityData: skippedNoActivity,
      timelineEventsStitched: timelineEventsAdded,
      sampleMappedLead: firstMappedSample,
      totalVaultLeadsNow: STATE_V854.leadsOrdered.length,
      summary: `Processed ${rawObjects.length} Meritto B2B rows: ${inserted} new leads added, ${updated} existing leads enriched (100% custom fields & source/owner mapped), ${timelineEventsAdded} timeline events built, ${skipped} invalid rows skipped.`
    });
  }

  app.post('/api/v854/franchise-leads/commit-meritto-import', executeMappedLeadsImportV855);
  app.post('/api/v854/franchise-leads/import-meritto-dump', executeMappedLeadsImportV855);

  // ==========================================================================
  // K3. v8.5.5 MULTI-ROW MERITTO TIMELINE / FOLLOW-UPS / NOTES / CALL LOGS STITCHER
  // ==========================================================================
  app.post('/api/v854/franchise-leads/import-meritto-timeline', async (req, res) => {
    const pool = typeof getPool === 'function' ? getPool() : null;
    await ensureV854FranchiseB2bTables(pool);
    const viewer = getViewer(req);
    const acl = resolveFranchiseB2bAclV854(viewer);
    if (!acl.allowed || !acl.canImportMeritto) {
      return res.status(403).json({ ok: false, error: 'Meritto Timeline Importer is restricted to CMD, Sub-Admin & Franchise Managers.' });
    }

    const body = req.body || {};
    const dry = isSanityDryRunV854(req, body);
    let rawObjects = [];
    if (Array.isArray(body.rows) && body.rows.length > 0) {
      rawObjects = body.rows;
    } else {
      const parsed = merittoMapperV855.parseMerittoUploadPayloadV855({
        fileName: body.fileName || '',
        base64Data: body.base64Data || '',
        csvText: body.csvText || '',
        sheetName: body.sheetName || ''
      });
      rawObjects = parsed.rows;
    }

    if (!rawObjects || rawObjects.length === 0) {
      return res.status(400).json({ ok: false, error: 'Provide a valid Meritto Activity / Follow-Up / Notes / Call Logs file (.xlsx, .zip, .csv, .tsv) or pasted rows.' });
    }

    const colMap = (body.columnMap && typeof body.columnMap === 'object') ? body.columnMap : null;
    const ownerMap = Object.assign({}, STATE_V854.savedMappings.ownerValueMap || {}, body.ownerValueMap || {});
    if (!dry && colMap) {
      Object.assign(STATE_V854.savedMappings.timelineColumnMap, colMap);
    }

    const createStubIfMissing = body.createStubIfMissing !== false;
    let eventsStitched = 0;
    let leadsTouchedSet = new Set();
    let stubsCreated = 0;
    let unmatchedSkipped = 0;
    let sampleStitchedTimeline = null;
    const dryClonesByKey = new Map();

    for (const row of rawObjects.slice(0, 25000)) {
      const ex = { extraMeta: [] };
      for (const hdr of Object.keys(row)) {
        const v = cleanStr(row[hdr]);
        if (!v) continue;
        const tgt = (colMap && colMap[hdr]) || STATE_V854.savedMappings.timelineColumnMap[hdr] || merittoMapperV855.autoSuggestTimelineColumnV855(hdr);
        if (tgt === 'IGNORE_COLUMN') continue;
        if (tgt === 'CUSTOM_MERITTO_FIELD') {
          ex.extraMeta.push(`${hdr}: ${v}`);
        } else if (tgt === 'eventNote' && ex.eventNote) {
          ex.eventNote = `${ex.eventNote} | ${v}`;
        } else if (!ex[tgt]) {
          ex[tgt] = v;
        }
      }

      const merId = cleanStr(ex.merittoLeadId);
      const mob = cleanMob10V854(ex.mobile10);
      let lead = (merId && STATE_V854.leadsByMerittoId.get(cleanLow(merId))) || (mob && STATE_V854.leadsByMob.get(mob)) || null;

      if (!lead && mob && createStubIfMissing) {
        const stubRes = applyMappedMerittoLeadRowV855(
          {
            'Lead ID': merId,
            'Registration Date': ex.eventTimestamp || '',
            'Registered Name': ex.investorName || 'Meritto Activity Lead',
            'Registered Mobile': mob,
            'Lead Owner': ex.actorName || '',
            'Lead Stage': ex.stageAtEvent || 'Average'
          },
          { ownerValueMap: ownerMap, sourceFallback: 'Meritto Timeline Export', actorLabel: acl.ownerCanonicalName, dry }
        );
        lead = stubRes.lead;
        if (lead) stubsCreated++;
      }

      if (!lead) {
        unmatchedSkipped++;
        continue;
      }

      let target = lead;
      if (dry) {
        const dKey = lead.leadId || mob || merId;
        if (!dryClonesByKey.has(dKey)) dryClonesByKey.set(dKey, JSON.parse(JSON.stringify(lead)));
        target = dryClonesByKey.get(dKey);
      }
      const evTs = normalizeDateOrTsV855(ex.eventTimestamp, true) || nowIstStrV854();
      const evYmd = normalizeDateOrTsV855(ex.eventTimestamp, false);
      const rawActor = cleanStr(ex.actorName);
      const mappedActorObj = rawActor ? normalizeOwnerInputV854(rawActor, ownerMap) : null;
      const actorDisplay = (mappedActorObj && mappedActorObj.ownerName !== 'Unassigned')
        ? mappedActorObj.ownerName.replace(/^Legacy\s*-\s*/i, '')
        : (rawActor || 'Meritto B2B Activity');

      let evType = cleanStr(ex.eventType).toUpperCase().replace(/\s+/g, '_') || 'MERITTO_ACTIVITY';
      if (/WHATSAPP_INBOUND|WA_REPLY/i.test(evType)) evType = 'WHATSAPP_INBOUND';
      else if (/OUTBOUND|OBD|DIAL/i.test(evType)) evType = 'OUTBOUND_CALL';
      else if (/INBOUND|IBD|IVR/i.test(evType)) evType = 'INBOUND_CALL';
      else if (/STAGE/i.test(evType)) evType = 'STAGE_CHANGE';
      else if (/FOLLOW/i.test(evType)) evType = 'FOLLOWUP_LOG';
      else if (/NOTE|REMARK|COMMENT/i.test(evType)) evType = 'MERITTO_NOTE';
      else if (/WHATSAPP|WA|EMAIL|SMS/i.test(evType)) evType = 'COMMUNICATION_SENT';
      else if (ex.recordingUrl || ex.callDuration) evType = 'TELEPHONY_CALL_LOG';

      const noteBody = [
        cleanStr(ex.eventNote),
        ex.callDuration ? `Duration: ${ex.callDuration}s` : '',
        ex.extraMeta.slice(0, 4).join(' · ')
      ].filter(Boolean).join(' · ') || `${evType} logged in Meritto${ex.stageAtEvent ? ` (${ex.stageAtEvent})` : ''}`;

      const merged = mergeAndSortTimelineV855(target.timeline, [{
        ts: evTs,
        type: evType,
        actor: actorDisplay,
        stage: cleanStr(ex.stageAtEvent) || target.stage,
        nextFollowUp: normalizeDateOrTsV855(ex.nextFollowUp, false),
        callDuration: cleanStr(ex.callDuration),
        recordingUrl: cleanStr(ex.recordingUrl),
        note: noteBody
      }]);

      target.timeline = merged.timeline;
      if (merged.added > 0) {
        eventsStitched += merged.added;
        if (evYmd && (!target.lastCalled || evYmd > target.lastCalled) && /CALL|FOLLOW|NOTE/i.test(evType)) {
          target.lastCalled = evYmd;
        }
        if (/CALL/i.test(evType)) {
          target.callCount = Number(target.callCount || 0) + 1;
          if (evType === 'INBOUND_CALL') target.inboundCalls = Number(target.inboundCalls || 0) + 1;
          else target.outboundCalls = Number(target.outboundCalls || 0) + 1;
        }
        if (ex.nextFollowUp) {
          const nfu = normalizeDateOrTsV855(ex.nextFollowUp, false);
          if (nfu && (!target.nextFollowUp || nfu > target.nextFollowUp)) target.nextFollowUp = nfu;
        }
        if (target.timeline[0] && target.timeline[0].note) {
          target.notesSummary = target.timeline[0].note.slice(0, 280);
        }
      }
      leadsTouchedSet.add(target.leadId);
      sampleStitchedTimeline = target.timeline.slice(0, 15);
    }

    if (!dry) {
      for (const lid of leadsTouchedSet) {
        const ld = STATE_V854.leadsById.get(lid);
        if (ld) await persistLeadToPgV854(pool, ld, false, { activity: false, path: 'meritto-timeline-import' });
      }
      STATE_V854.merittoB2bConfig.totalTimelineEventsStitched = Number(STATE_V854.merittoB2bConfig.totalTimelineEventsStitched || 0) + eventsStitched;
      STATE_V854.merittoB2bConfig.lastSyncIst = nowIstStrV854();
      STATE_V854.merittoB2bConfig.lastSyncSummary = `Stitched ${eventsStitched} historical Meritto timeline/call-log events across ${leadsTouchedSet.size} leads (${stubsCreated} new stubs created).`;
      await persistMerittoB2bConfigV854(pool, false);
    }

    return res.json({
      ok: true,
      dryRun: dry,
      totalRowsParsed: rawObjects.length,
      eventsStitched,
      leadsEnriched: leadsTouchedSet.size,
      stubsCreated,
      unmatchedSkipped,
      sampleStitchedTimeline,
      summary: `Stitched ${eventsStitched} chronological Meritto timeline events across ${leadsTouchedSet.size} investor leads (${stubsCreated} new leads created, ${unmatchedSkipped} rows without Lead ID/Mobile skipped).`
    });
  });

  // L. SEPARATE MERITTO_B2B_FRANCHISE API KEY VAULT & DEEP LEADS + CALL-LOGS PULLER
  app.post('/api/v854/franchise-leads/meritto-b2b-sync', async (req, res) => {
    const pool = typeof getPool === 'function' ? getPool() : null;
    await ensureV854FranchiseB2bTables(pool);
    const viewer = getViewer(req);
    const acl = resolveFranchiseB2bAclV854(viewer);
    if (!acl.allowed || !acl.canImportMeritto) {
      return res.status(403).json({ ok: false, error: 'Meritto B2B API Configuration & Puller is restricted to CMD & Franchise Managers.' });
    }

    const body = req.body || {};
    const dry = isSanityDryRunV854(req, body);
    const cfg = STATE_V854.merittoB2bConfig;

    if (!dry) {
      if (body.merittoSubdomain !== undefined) cfg.merittoSubdomain = cleanStr(body.merittoSubdomain);
      if (cleanStr(body.accessKey)) cfg.accessKey = cleanStr(body.accessKey);
      if (cleanStr(body.secretKey)) cfg.secretKey = cleanStr(body.secretKey);
      if (body.autoRoundRobin !== undefined) cfg.autoRoundRobin = Boolean(body.autoRoundRobin);
      if (cleanStr(body.coexistenceStatus)) cfg.coexistenceStatus = cleanStr(body.coexistenceStatus);
    }

    const ak = cleanStr(body.accessKey || cfg.accessKey);
    const sk = cleanStr(body.secretKey || cfg.secretKey);

    if (body.saveConfigOnly || !ak || !sk) {
      if (!dry) await persistMerittoB2bConfigV854(pool, dry);
      return res.json({
        ok: true,
        awaitingApiKeys: !(ak && sk),
        configSaved: !dry,
        message: (ak && sk)
          ? 'Meritto B2B Franchise credentials saved. Click Pull Live Meritto B2B Leads + Call Timeline to fetch all pages.'
          : 'Separate Franchise Meritto B2B connector is READY. Use the 1-to-1 Visual .XLSX/.CSV/.ZIP Mapper above (or paste B2B API keys here).',
        merittoB2bSyncStatus: {
          hasApiKeys: Boolean(ak && sk),
          merittoSubdomain: cfg.merittoSubdomain,
          autoRoundRobin: cfg.autoRoundRobin,
          coexistenceStatus: cfg.coexistenceStatus,
          lastSyncIst: cfg.lastSyncIst,
          lastSyncSummary: cfg.lastSyncSummary
        }
      });
    }

    if (dry) {
      return res.json({ ok: true, dryRun: true, message: 'Dry-run Meritto B2B API pull check verified.' });
    }

    const lookbackDays = Math.min(29, Math.max(1, Number(body.lookbackDays || 7)));
    const maxLeadPages = Math.min(15, Math.max(1, Number(body.maxPages || 3)));
    const maxActivityPages = Math.min(20, Math.max(1, Number(body.maxActivityPages || 4)));
    const pullRes = await runMerittoWindowPullV9995(pool, { lookbackDays, maxLeadPages, maxActivityPages });
    return res.json(pullRes);
  });

  // M. DEDICATED LIVE WEBHOOKS (PRESERVING 100% OF MERITTO PAYLOAD FIELDS + TIMELINE!)
  async function handleIncomingFranchiseWebhookV854(req, res, defaultSource) {
    const pool = typeof getPool === 'function' ? getPool() : null;
    await ensureV854FranchiseB2bTables(pool);
    const body = req.body || {};
    const dry = isSanityDryRunV854(req, body);

    const payload = (body.data && typeof body.data === 'object' && !Array.isArray(body.data)) ? body.data : body;
    const up = applyMappedMerittoLeadRowV855(payload, {
      autoAssignIfEmpty: STATE_V854.merittoB2bConfig.autoRoundRobin,
      sourceFallback: cleanStr(payload.source || payload.lead_source || payload.primary_traffic_source || '') || defaultSource,
      actorLabel: defaultSource,
      dry
    });

    const hookPath = cleanStr(req.path || req.originalUrl || defaultSource);
    if (up.status === 'SKIPPED_NO_VALID_MOBILE') {
      if (!dry) {
        await intakeGuardV12143.recordIntakeDeadLetterV12143(pool, { path: hookPath, source: defaultSource, stage: 'VALIDATION_NO_MOBILE', error: 'Missing valid 10-digit mobile', payload });
      }
      return res.status(400).json({ ok: false, error: 'Missing valid 10-digit mobile in Franchise webhook payload.' });
    }
    if (!dry && up.lead) {
      const prHook = await persistLeadToPgV854(pool, up.lead, dry, { path: hookPath, source: defaultSource });
      if (prHook && prHook.ok === false) {
        // 5xx so Meta / Meritto retry; the payload is already dead-lettered for recovery.
        return res.status(500).json({ ok: false, deadLettered: true, error: 'Franchise lead could not be persisted; dead-lettered for recovery.' });
      }
      intakeGuardV12143.recordIntakeSuccessV12143(hookPath, defaultSource);
    }
    return res.json({
      ok: true,
      dryRun: dry,
      outcome: up.status,
      leadId: up.lead ? up.lead.leadId : '',
      merittoLeadId: up.lead ? up.lead.merittoLeadId : '',
      assignedOwner: up.lead ? up.lead.ownerName : ''
    });
  }

  app.post('/api/v854/franchise-leads/webhooks/meritto-b2b', (req, res) =>
    handleIncomingFranchiseWebhookV854(req, res, 'Meritto B2B Webhook')
  );
  app.post('/api/v854/franchise-leads/webhooks/direct-ad-intake', (req, res) =>
    handleIncomingFranchiseWebhookV854(req, res, 'Direct Franchise Ad / 74138.50777 IVR')
  );

  // v12.1.43 P0-1: Franchise intake-health signal (FB / WA silent > 24h or any dead-letter in 24h -> ALERT).
  app.get('/api/v12143/franchise-intake/health', async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const viewer = getViewer(req);
    const acl = resolveFranchiseB2bAclV854(viewer);
    if (!acl.allowed) return res.status(403).json({ ok: false, error: 'Franchise intake health is restricted to the Franchise B2B Team, Admins & CMD.' });
    const pool = typeof getPool === 'function' ? getPool() : null;
    const health = await intakeGuardV12143.computeIntakeHealthV12143(pool);
    return res.json(Object.assign({ ok: true, version: 'v12.1.43' }, health, { healthy: health.ok }));
  });

  // N. RESTRICTED FULL BACKUP CSV EXPORT (CMD, GIRISH & MONIKA ONLY!)
  app.get('/api/v854/franchise-leads/export.csv', async (req, res) => {
    const pool = typeof getPool === 'function' ? getPool() : null;
    await ensureV854FranchiseB2bTables(pool);
    const viewer = getViewer(req);
    const acl = resolveFranchiseB2bAclV854(viewer);
    if (!acl.allowed || !acl.canExportCsv) {
      return res.status(403).json({
        ok: false,
        error: 'Bulk Franchise Investor CSV Export is restricted to CMD (Manish Mittal), Girish Goyal, and Monika Sain.'
      });
    }

    const escCsv = (v) => {
      const s = cleanStr(v).replace(/"/g, '""');
      return /[",\n\r]/.test(s) ? `"${s}"` : s;
    };
    const cols = [
      'Lead_ID', 'Meritto_Lead_ID', 'Lead_Date', 'Investor_Name', 'Mobile_10', 'Alt_Mobile', 'Email',
      'City', 'State', 'Locality', 'Pin_Code', 'Stage', 'Sub_Stage', 'Meritto_Raw_Stage', 'Meritto_Score',
      'Primary_Source', 'Secondary_Source', 'Medium', 'Campaign',
      'Portal_Assigned_Owner', 'Owner_Email', 'Meritto_Original_Owner', 'Counselled_By',
      'Last_Called', 'Next_Follow_Up', 'Budget_Slab', 'Space_Ready', 'Occupation', 'How_Soon',
      'Franchise_Model', 'AI_Score', 'Call_Count', 'Proposals_Sent', 'Timeline_Count', 'Latest_Note', 'Custom_Meritto_Fields_JSON'
    ];
    const lines = [cols.join(',')];
    for (const ld of STATE_V854.leadsOrdered) {
      lines.push([
        ld.leadId, ld.merittoLeadId, ld.leadDate, ld.investorName, ld.mobile10, ld.altMobile, ld.email,
        ld.city, ld.state, ld.locality, ld.pinCode, ld.stage, ld.subStage, ld.merittoRawStage, ld.merittoScore,
        ld.source, ld.secondarySource, ld.medium, ld.campaign,
        ld.ownerName, ld.ownerEmail, ld.merittoRawOwner, ld.counselledBy,
        ld.lastCalled, ld.nextFollowUp, ld.budgetSlab, ld.spaceReady, ld.occupation, ld.howSoon,
        ld.franchiseModel, ld.aiScore, ld.callCount, ld.proposalSentCount, (ld.timeline || []).length,
        ld.notesSummary, Object.keys(ld.customFields || {}).length ? JSON.stringify(ld.customFields) : ''
      ].map(escCsv).join(','));
    }

    if (pool) {
      await pool.query(
        `INSERT INTO portal_audit_log (actor_email, actor_role, branch_code, action_type, target_entity, target_id, detail)
         VALUES ($1,$2,'HQ','EXPORT_FRANCHISE_B2B_CSV','FRANCHISE_B2B_VAULT','ALL',$3::jsonb)`,
        [viewer.email, viewer.role || 'Admin', JSON.stringify({ count: STATE_V854.leadsOrdered.length, ts: nowIstStrV854() })]
      ).catch(() => {});
    }

    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="Samyak_Franchise_B2B_Leads_${todayIstYmdV854()}.csv"`);
    return res.status(200).send(lines.join('\n'));
  });
}

async function ingestExternalFranchiseLeadV854(pool, rawPayload, opts = {}) {
  await ensureV854FranchiseB2bTables(pool);
  const p = (rawPayload && typeof rawPayload === 'object') ? rawPayload : {};
  const dry = Boolean(opts.dry);
  const defaultSource = cleanStr(opts.defaultSource || p.source || 'Meta Ads Sheet');
  const mob = cleanMob10V854(p.mobile || p.mobile10 || p.phone || p.phone_number || p['Registered Mobile'] || '');
  if (!mob) return { ok: false, status: 'SKIPPED_NO_VALID_MOBILE', lead: null };
  const mapped = {
    'Registered Name': cleanStr(p.full_name || p.investorName || p.name || p['Registered Name'] || 'Franchise Prospect'),
    'Registered Mobile': mob,
    'Registered Email': cleanStr(p.email || p['Registered Email'] || ''),
    City: cleanStr(p.city || p.City || ''),
    State: cleanStr(p.state || p.State || ''),
    Locality: cleanStr(p.locality || p.preferred_city || ''),
    // v12.1.43: a re-inquiry (Meta sheet / WA 10777) must never reset a worked lead's stage to Untouched.
    'Lead Stage': cleanStr(p.stage || ''),
    'Lead Sub Stage': cleanStr(p.subStage || ''),
    'Primary Traffic Source': cleanStr(p.source || defaultSource || 'Meta Ads'),
    'Lead Medium': cleanStr(p.platform || p.medium || 'Facebook Ads'),
    'Lead Campaign': cleanStr(p.campaign || p.campaign_name || '3 Franchisee Leads Campaign'),
    Space: cleanStr(p.has_500_sqft || p.spaceReady || ''),
    Notes: cleanStr(p.notes || p.ref_code || (p.lead_id ? ('Meta Lead ID: ' + p.lead_id) : ''))
  };
  const up = applyMappedMerittoLeadRowV855(mapped, {
    autoAssignIfEmpty: STATE_V854.merittoB2bConfig.autoRoundRobin,
    sourceFallback: defaultSource,
    actorLabel: defaultSource,
    dry
  });
  let persisted = { ok: true };
  if (!dry && up && up.lead) {
    persisted = await persistLeadToPgV854(pool, up.lead, dry, { path: cleanStr(opts.path || 'ingestExternalFranchiseLeadV854'), source: defaultSource });
    if (persisted && persisted.ok !== false) intakeGuardV12143.recordIntakeSuccessV12143(cleanStr(opts.path || ''), defaultSource);
  }
  return {
    ok: Boolean(up && up.lead) && !(persisted && persisted.ok === false),
    status: (persisted && persisted.ok === false) ? 'PG_PERSIST_FAILED_DEADLETTERED' : (up ? up.status : 'FAILED'),
    error: persisted && persisted.ok === false ? persisted.error : '',
    lead: up ? up.lead : null
  };
}

// ============================================================================
// v12.1.58 (Gate 177): 1 Real Person = 1 Clean Row
//  • sanitizeLeadEmailV12158 — a lead's own email may never be a staff / owner / brand address (the v12.1.43
//    recovery and the Meritto owner-column mapping leaked e.g. the BDM's own address into lead.email).
//  • syncLeadFromPgRowV12158 — PG row is the canonical record: rebuild the in-memory lead from it and re-index
//    every key (lead_id, mobile, MID) so List (PG) === Inline 360° === ↗ New Tab always show the same person.
// ============================================================================
const STAFF_EMAILS_V12158 = new Set(
  ACTIVE_TEAM_LIST_V854.map(m => cleanLow(m && m.email))
    .concat(ROUND_ROBIN_BDMS_V854.flatMap(m => [cleanLow(m.email), ...(m.aliases || []).map(cleanLow)]))
    .filter(Boolean)
);
function registerStaffEmailsV12158(list) {
  for (const e of list || []) { const v = cleanLow(e); if (v && v.includes('@')) STAFF_EMAILS_V12158.add(v); }
  return STAFF_EMAILS_V12158.size;
}
function isStaffOrBrandEmailV12158(email, ownerEmail) {
  const e = cleanLow(email);
  if (!e) return false;
  if (/@samyakinfotech\.com$/.test(e)) return true;
  if (ownerEmail && e === cleanLow(ownerEmail)) return true;
  return STAFF_EMAILS_V12158.has(e);
}
function sanitizeLeadEmailV12158(lead) {
  if (!lead) return '';
  if (isStaffOrBrandEmailV12158(lead.email, lead.ownerEmail)) lead.email = '';
  return lead.email || '';
}
function syncLeadFromPgRowV12158(r) {
  if (!r || !r.lead_id) return null;
  const mob = cleanMob10V854(r.mobile_10);
  const prev = STATE_V854.leadsById.get(r.lead_id) || null;
  const tl = Array.isArray(r.timeline_json) ? r.timeline_json : [];
  const cf = (r.custom_fields_json && typeof r.custom_fields_json === 'object') ? r.custom_fields_json : {};
  const lead = {
    leadId: r.lead_id,
    merittoLeadId: r.meritto_lead_id || '',
    leadDate: r.lead_date || todayIstYmdV854(),
    investorName: r.investor_name || 'Franchise Prospect',
    mobile10: mob,
    altMobile: cleanMob10V854(r.alt_mobile),
    email: isStaffOrBrandEmailV12158(r.email, r.owner_email) ? '' : (r.email || ''),
    city: r.city || '', state: r.state || '', locality: r.locality || '', pinCode: r.pin_code || '',
    stage: r.stage || 'Untouched', subStage: r.sub_stage || '',
    merittoRawStage: r.meritto_raw_stage || r.stage || 'Untouched', merittoScore: r.meritto_score || '',
    verificationStatus: r.verification_status || '',
    source: r.source || 'Meritto B2B', merittoRawSource: r.meritto_raw_source || r.source || '',
    secondarySource: r.secondary_source || '', tertiarySource: r.tertiary_source || '',
    medium: r.medium || '', campaign: r.campaign || '',
    ownerName: r.owner_name || 'Unassigned', ownerEmail: r.owner_email || '', ownerActive: r.owner_active !== false,
    merittoRawOwner: r.meritto_raw_owner || '', counselledBy: r.counselled_by || '', createdBy: r.created_by || '',
    lastCalled: r.last_called || '', nextFollowUp: r.next_follow_up || '', followUpStatus: r.follow_up_status || '',
    budgetSlab: r.budget_slab || '', spaceReady: r.space_ready || '', occupation: r.occupation || '', howSoon: r.how_soon || '',
    franchiseModel: r.franchise_model || 'UNIT_FOFO', targetBranch: r.target_branch || '',
    isHotTab: r.stage === 'HighInterest',
    callCount: Number(r.call_count || 0), outboundCalls: Number(r.outbound_calls || 0), inboundCalls: Number(r.inbound_calls || 0),
    proposalSentCount: Number(r.proposal_sent_count || 0), zoomScheduledAt: r.zoom_scheduled_at || '',
    convertedDealId: r.converted_deal_id || '', notesSummary: r.notes_summary || '',
    timeline: tl, customFields: cf, sourceTabs: r.source_tabs || 'PostgreSQL SSOT',
    aiScore: Number(r.ai_score || 0) || 65,
    lastActivityAt: r.last_activity_at || null, updatedAt: r.updated_at || null, createdAt: r.created_at || null,
    updatedAtIst: nowIstStrV854()
  };
  if (prev && prev._lastMeritto360SyncMs) lead._lastMeritto360SyncMs = prev._lastMeritto360SyncMs;
  // Drop every stale alias that pointed at a DIFFERENT person (the List ≠ Detail root cause).
  const staleByMob = mob ? STATE_V854.leadsByMob.get(mob) : null;
  for (const old of [prev, staleByMob]) {
    if (!old || old === lead) continue;
    if (old.leadId && old.leadId !== lead.leadId && STATE_V854.leadsById.get(old.leadId) === old && old.mobile10 === mob) STATE_V854.leadsById.delete(old.leadId);
    if (old.mobile10 && old.mobile10 !== mob && STATE_V854.leadsByMob.get(old.mobile10) === old) STATE_V854.leadsByMob.delete(old.mobile10);
    if (old.merittoLeadId && STATE_V854.leadsByMerittoId.get(cleanLow(old.merittoLeadId)) === old) STATE_V854.leadsByMerittoId.delete(cleanLow(old.merittoLeadId));
  }
  STATE_V854.leadsById.set(lead.leadId, lead);
  if (mob) STATE_V854.leadsByMob.set(mob, lead);
  if (lead.merittoLeadId) STATE_V854.leadsByMerittoId.set(cleanLow(lead.merittoLeadId), lead);
  const arr = STATE_V854.leadsOrdered;
  let idx = -1;
  for (let i = 0; i < arr.length; i++) { const x = arr[i]; if (x === prev || x === staleByMob || (x && x.leadId === lead.leadId)) { idx = i; break; } }
  if (idx >= 0) arr[idx] = lead; else arr.unshift(lead);
  // a second stale copy (same mobile, other object) must not linger in the ordered list
  for (let i = arr.length - 1; i >= 0; i--) { const x = arr[i]; if (i !== idx && x && x !== lead && (x.leadId === lead.leadId || (mob && x.mobile10 === mob))) arr.splice(i, 1); }
  return lead;
}

module.exports = {
  FU_RANGE_V12170,
  sanitizeLeadEmailV12158,
  isStaffOrBrandEmailV12158,
  registerStaffEmailsV12158,
  syncLeadFromPgRowV12158,
  STATE_V854,
  MERITTO_OWNER_UUID_MAP_V9995,
  cleanMerittoActivityHtmlV9995,
  parseMerittoActivityLogV9995,
  normalizeOwnerInputV854,
  ensureV854FranchiseB2bTables,
  purgeSanityProbesV854,
  resolveFranchiseB2bAclV854,
  resolveStrictFiveRosterMemberV12126,
  ROUND_ROBIN_BDMS_V854,
  evaluateTerritoryForCityV854,
  ingestExternalFranchiseLeadV854,
  mountV854FranchiseB2bRoutes,
  // v12.1.74d: test hook only (Gate 193 P26) — the upsert with the keepOwner guard.
  __persistLeadToPgOnceForTestV854: persistLeadToPgOnceV854,
  // v12.1.77 (Gate 195 W): one retry on a pool timeout before the dead-letter.
  isTransientPoolTimeoutV12177,
  persistLeadToPgV854
};
