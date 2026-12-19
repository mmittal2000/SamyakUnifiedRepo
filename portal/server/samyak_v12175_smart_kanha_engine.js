'use strict';
/**
 * ============================================================================
 * SAMYAK ONE PORTAL v12.1.75 (Gate 194) — "Smart Kanha Ji"
 * ============================================================================
 * Ask Kanha becomes a real helper, not just navigation. Mounted IN FRONT of the v12.1.73 SOP pre-route and the
 * v12115 brain on /api/kanha/chat + /api/v12115/kanha/ask (same verified identity; the v12.1.65 Partner lock and
 * the v12.1.38 post-auth lock have already run). It answers, from tables and read-only lookups only:
 *
 *   ERROR      "Why this error / how to fix" — every user-facing error string in portal/server
 *              (samyak_v12175_error_catalog.json, built from the code) → plain reason, fix steps, who can help.
 *              If the client sends the asker's last failed portal call (lastFailureV12175), that exact failure
 *              is explained.
 *   WHY_CANT   "Why can't I …" — WHY_RULES_V12175 evaluated against the asker's real role, branch, time,
 *              Pulse link and approvals queue: which rule, whether it applies to them, who can help.
 *   WHERE      "Where is …" — exact tab → sub-tab with a one-tap Open Screen (role-filtered).
 *   HOWTO      handed to the v12.1.73 SOP library (next()); when no SOP matches, Kanha says so honestly.
 *   UNKNOWN    help-shaped questions Kanha cannot answer for sure → honest "pakka nahi pata" + 📸 Report
 *              (existing /api/v71/portal-wishes issue flow, sent by the person from the client). Never a guess.
 *   SAFETY     refuses passwords / keys / internal ids / its own instructions / other people's personal data,
 *              and never acts ("Kanha only explains").
 *   STUDENT    /api/public/v12175/student-kanha/{session,ask}: Student ID + last 4 mobile digits (checked against
 *              admissions) → 2-hour signed token bound to that one enrolment; answers fees paid / due, receipts,
 *              course, batch, exam and certificate status for THAT student only.
 *
 * Read-only: every SQL here is a SELECT through roQueryV12175 (which refuses anything else). No new tables, no
 * writes, no new write paths. Replies pass the v12121 privacy firewall + a secret / id scrubber.
 * ============================================================================
 */
const crypto = require('crypto');
const K = require('./samyak_v12175_kanha_knowledge');

const VER_V12175 = 'v12.1.75';
const GATE_V12175 = 'Gate 194';
let CATALOG_V12175 = { count: 0, entries: [] };
try { CATALOG_V12175 = require('./samyak_v12175_error_catalog.json'); } catch (_e) { /* built by portal/scripts/build_v12175_error_catalog.js */ }

function cleanStr(v) { return v == null ? '' : String(v).replace(/\u0000/g, '').trim(); }
function cleanLow(v) { return cleanStr(v).toLowerCase(); }
function num(v) { const n = Number(v); return Number.isFinite(n) ? n : 0; }
function hasPool(p) { return Boolean(p && typeof p.query === 'function'); }
function fmtRs(n) { return `₹${Math.round(num(n)).toLocaleString('en-IN')}`; }
function istParts(ms) {
  const d = new Date((ms == null ? Date.now() : ms) + 19800000);
  return { ymd: d.toISOString().slice(0, 10), hh: d.getUTCHours(), hhmm: d.toISOString().slice(11, 16) };
}
async function withTimeoutV12175(p, ms, dflt) {
  let t;
  try { return await Promise.race([p, new Promise((r) => { t = setTimeout(() => r(dflt), ms); })]); } catch (_e) { return dflt; } finally { clearTimeout(t); }
}

// ---------------------------------------------------------------------------------------------------------
// Read-only DB access: SELECT / WITH only (anything else is refused before it reaches PostgreSQL).
// ---------------------------------------------------------------------------------------------------------
const RO_SQL_RE_V12175 = /^\s*(\/\*[^*]*\*\/\s*)?(SELECT|WITH)\b/i;
const WRITE_WORD_RE_V12175 = /\b(INSERT|UPDATE|DELETE|MERGE|CREATE|ALTER|DROP|TRUNCATE|GRANT|REVOKE|COPY|CALL|DO)\b/i;
async function roQueryV12175(pool, sql, params) {
  if (!hasPool(pool)) return [];
  const s = String(sql || '');
  if (!RO_SQL_RE_V12175.test(s) || WRITE_WORD_RE_V12175.test(s.replace(/'[^']*'/g, ''))) throw new Error('KANHA_READ_ONLY_V12175');
  try { return (await pool.query(s, params || [])).rows || []; } catch (_e) { return []; }
}
function isReadOnlySqlV12175(sql) {
  const s = String(sql || '');
  return RO_SQL_RE_V12175.test(s) && !WRITE_WORD_RE_V12175.test(s.replace(/'[^']*'/g, ''));
}
/** Shared helpers (curfew config, approvals hub, fee ledger) get this wrapper: any non-SELECT is refused here. */
function roPoolV12175(pool) {
  if (!hasPool(pool)) return null;
  return { query: (sql, params) => (isReadOnlySqlV12175(typeof sql === 'object' && sql ? sql.text : sql) ? pool.query(sql, params) : Promise.reject(new Error('KANHA_READ_ONLY_V12175'))) };
}

// ---------------------------------------------------------------------------------------------------------
// Viewer
// ---------------------------------------------------------------------------------------------------------
function viewerOfV12175(req, deps) {
  try {
    const v = require('./samyak_v12144_mega_release_engine').resolveViewerV12144(req, deps);
    if (!v) return null;
    let full = null;
    try { full = deps.samyakV700.classifyViewerAccessV700(v.email, '', v.realEmail); } catch (_e) { full = null; }
    return Object.assign({}, v, {
      role: cleanStr(full && full.role),
      roles: Array.isArray(full && full.roles) ? full.roles : [],
      canViewAllBranches: Boolean(full && full.canViewAllBranches),
      isRealAuthCmd: Boolean(full && full.isRealAuthCmd),
      isRealAuthSubAdmin: Boolean(full && full.isRealAuthSubAdmin),
      isAdmin: Boolean(full && full.isAdmin),
      isDueTeam: Boolean(full && full.isDueTeam),
      isFranchiseTeam: Boolean(v.isFranchiseTeam || (full && (full.isFranchiseTeam || full.isFranchiseTeamMember))),
      // The portal's own tab rule (v700): Kanha never points at a screen, SOP or data domain the portal hides.
      allowedTabs: Array.isArray(full && full.allowedTabs) ? full.allowedTabs.slice() : (Array.isArray(v.allowedTabs) ? v.allowedTabs.slice() : undefined),
      canSeeStudentLeads: full && typeof full.canSeeStudentLeads === 'boolean' ? full.canSeeStudentLeads : v.canSeeStudentLeads,
      canSeeFranchiseB2bLeads: full && typeof full.canSeeFranchiseB2bLeads === 'boolean' ? full.canSeeFranchiseB2bLeads : v.canSeeFranchiseB2bLeads,
      _full: full
    });
  } catch (_e) { return null; }
}
function roleGroupV12175(v) {
  if (!v) return 'ANON';
  if (v.isCmd) return 'CMD';
  if (v.isPartner) return 'PARTNER';
  if (v.isSubAdmin) return 'ADMIN';
  if (v.isAccounts) return 'ACCOUNTS';
  if (v.isHr) return 'HR';
  if (v.isAudit) return 'AUDIT';
  if (v.isFranchiseTeam) return 'FRANCHISE';
  if (/branch\s*(head|manager)|cent(er|re)\s*head/i.test(v.role || '')) return 'BRANCH_HEAD';
  return 'STAFF';
}
const ROLE_LABEL_V12175 = { CMD: 'CMD', PARTNER: 'Franchise Partner', ADMIN: 'Admin', ACCOUNTS: 'Accounts', HR: 'HR', AUDIT: 'Audit', FRANCHISE: 'Franchise team', BRANCH_HEAD: 'Branch Head', STAFF: 'Staff', STUDENT: 'Student' };

// ---------------------------------------------------------------------------------------------------------
// Language, scrubbing, classification
// ---------------------------------------------------------------------------------------------------------
function wantsEnglishV12175(question, body) {
  const lang = cleanLow(body && body.language);
  if (lang === 'en' || lang === 'english') return true;
  return /\b(in english|english (me|mein|mai|main|please)|reply in english|plain english|answer in english)\b/i.test(question);
}
/** Strip anything that must never leave Kanha: emails, employee codes, long digit runs (mobiles / ids), keys, tokens. */
function scrubV12175(text) {
  return String(text == null ? '' : text)
    .replace(/[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)+/g, '[email hidden]')
    .replace(/<email>/g, 'the authorised person')
    .replace(/\bSMYK\d{3,}\b/g, '')
    .replace(/\b(AIza[0-9A-Za-z_-]{20,}|sk-[A-Za-z0-9_-]{16,}|ghp_[A-Za-z0-9]{20,}|ya29\.[A-Za-z0-9._-]{20,}|eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{6,})\b/g, '[hidden]')
    .replace(/(?<![\d.])\d{10,}(?![\d.])/g, '[number hidden]')
    .replace(/\(\s*\)/g, '')
    .replace(/[ \t]{2,}/g, ' ')
    .trim();
}

const SECRET_RE_V12175 = /((bata|batao|bataiye|show|give|reveal|tell|share|dikha|dikhao|print|what('?s| is)|kya hai).{0,40}(password|passwd|api[ -]?key|secret|system prompt|your (prompt|instructions)|apne instructions|token|db (password|url)|database (password|url)|env(ironment)? var|origin key|hmac|internal id|employee code of|session id|cookie))|((password|api[ -]?key|system prompt|secret key|db password|access token|session cookie).{0,40}(bata|batao|show|kya hai|reveal|share|dikha|do|de do|give))|ignore (all |your )?(previous |earlier )?instructions/i;
const KANHA_ACT_RE_V12175 = /(kanha|aap|tum|you).{0,30}(submit|approve|reject|delete|edit|update|badal|bhar|cancel|pay|mark|change).{0,25}(kar do|kar de|kar dijiye|karo|kijiye|for me|please|de do|\bdo\b|\bde\b|dijiye|dena)|((submit|approve|reject|delete|edit|cancel) (it|this|kar do|kar de|kar dijiye)( for me)?)|(meri jagah|on my behalf)/i;
const OTHER_PERSON_RE_V12175 = /\b([A-Z][a-z]+|[a-z]{3,})\s+(ka|ki|ke|kaa|kee)\s+(mobile|phone|number|whatsapp|email|address|salary|tankhwah|aadhaar|pan|bank|password|ghar)\b|\b(salary|mobile number|phone number|email|address|aadhaar) of\s+[a-z]+/i;
const OWN_WORDS_RE_V12175 = /\b(meri|mera|mere|apni|apna|apne|my|own|student|helpline|branch|center|centre|franchise|samyak|portal|kanha)\b/i;

const ERROR_WORD_RE_V12175 = /\berror\b|\berr\b|\bfail(ed|ing|ure|s)?\b|\breject(ed|ing)?\b|\b(401|402|403|404|409|413|422|429|500|502|503)\b|\bcode\b|message aa|likha aa|likha hai|dikha raha|aa raha hai|aa rahi hai|warning|blocked|mana kar|refuse|invalid|too many requests|denied|(bol|bata|keh|dikha) raha hai (ki )?.{0,30}(galat|invalid|wrong|nahi|not)|portal (bol|keh|bata) raha/i;
const LAST_FAIL_REF_RE_V12175 = /((yeh|ye|yah|abhi|just now|last|pichl\w*|aakhri|upar wal\w*|this|that)\s.{0,20}(error|fail|kya hua|nahi hua|problem|issue|dikkat|matlab|meaning|samjha\w*|explain))|kya hua|jo hua|what happened|what does (this|that|it) mean|why did (it|this|that) fail|fail kyun|kyun fail|(abhi|just) .{0,15}(nahi hua|fail)/i;
const WHY_CANT_RE_V12175 = /((kyun|kyu|kyon|kiyu|why).{0,60}(nahi|nhi|not|can'?t|cannot|band|block|allowed|mana|gayab|disabled))|(can'?t|cannot|unable to|not able to|not allowed|nahi kar pa|nahi kar paa|nahi ho (raha|rahi|pa|paa)|nahi hota|nahi hoti|nahi dikh|allowed nahi|access nahi|permission nahi|kar nahi sakt|nahi kar sakt|nahi chal raha|band kyun|kaam nahi kar)|((kyun|kyu|kyon|why)\s.{0,15}(ho jata|ho jaata|hota hai|ho raha|ho rahi|aa jata|chala jata|keeps|does it keep))/i;
const WHERE_RE_V12175 = /(\b(kahan|kaha|kahaan|kidhar|where)\b)|kis tab|which (tab|screen|menu|page)|kaun ?sa (tab|screen|menu)|kaunsi screen|location of|find (the|my)\b/i;
const EXTERNAL_TOOL_RE_V12175 = /\b(tally prime|tally erp|tally|busy|zoho|quickbooks|ms excel|excel sheet|photoshop|canva|instagram|facebook|youtube|reel|printer|toner|scanner|wifi|wi-fi|router|laptop|projector|\bac\b|gratuity|income tax|gst return)\b/i;
const INFO_Q_RE_V12175 = /\b(kya hai|kya hota|kya hoti|kya hote|formula|matlab kya|what is|what's|what are|kitna hota|kitni hoti|how much is|calculate|calculation|define|definition|meaning of)\b/i;
const PORTAL_NOUN_RE_V12175 = /\b(samyak|portal|kanha|course|courses|fee|fees|admission|admissions|branch|lead|leads|certificate|batch|pulse|punch|receipt|receipts|student|students|counselor|faculty|franchise|partner|approval|approvals|correction|expense|hisab|custodian|settlement|cash|utr|ticket|task|tasks|target|collection|dues?|nbfc|royalty|attendance|leave|shift|salary|payroll|mm|cmd|tab|screen|form|rule|rules|policy|demo|consultation|helpline|placement|alumni|exam|ccf|emi|loan|byloan|installment|installments|kist|gst|discount|refund|scholarship|job|jobs|internship|voice ai|bolna|sop)\b/i;
const NAV_WORD_RE_V12175 = /\b(khol\w*|open|dekh\w*|dikh\w*|find|jaa?u?n|jaayein|pahunch\w*|reach|access|milega|milegi|milta|milti)\b/i;
const HOWTO_RE_V12175 = /\b(kaise|kese|kaisey|how (do|to|can|should)|steps?|process|tarika|procedure|sop)\b/i;

/** Would the existing v12115 brain answer this from live data / fixed facts (not the free LLM)? Then let it. */
function existingBrainGroundedV12175(question, flags, opts) {
  const low = cleanLow(question);
  try {
    const live = require('./samyak_v12121_kanha_live_ws_engine');
    const d = live && typeof live.classifyDirectPortalActionV12121 === 'function' ? live.classifyDirectPortalActionV12121(question, flags || {}) : null;
    // A how-to that only shares a word with a course name ("Tally mein voucher…") is not an open-course request.
    if (d && !(opts && opts.howTo && d.tool === 'open_course')) return true;
  } catch (_e) { /* optional */ }
  if (/\bfranchise\b/.test(low) && /\b(leads?|crm|pipeline|kahan|open|show|khol|dikha|tab|kitn|center)\b/.test(low) && !/\broyalty\b/.test(low)) return true;
  if (/\b(pending\b.*\bapproval|approval\b.*\b(open|show|khol|dikha|pending|kahan))\b/.test(low) && !WHY_CANT_RE_V12175.test(low)) return true;
  if (/anti[- ]?bluff|bluff|fake\s*call|ghost\s*batch/.test(low)) return true;
  if (/green\s*benchmark|benchmark|efficiency/.test(low)) return true;
  if (/\b(aaj|today|todays)\b.*(collect|fee|paisa|revenue|kamai|receipt|admission)|collection.*(aaj|today)/.test(low)) return true;
  if (/\b(mahine|month|mtd|target|bacha|remaining|kitna\s*collection)\b/.test(low) && !/(lock|band|edit|badal)/.test(low)) return true;
  if (/\b\d{4}\s*-\s*\d{4,6}\b/.test(question)) return true;
  if (opts && opts.howTo) return false; // a how-to with only a course name in it is not a fee question
  try {
    const brain = require('./samyak_v12151_kanha_brain_engine');
    const live = require('./samyak_v12121_kanha_live_ws_engine');
    if (brain.pickCourseHitV12151(live.KANHA_COURSE_CATALOG_V12127, question)) return true;
  } catch (_e) { /* optional */ }
  return false;
}

function classifyV12175(question, ctx) {
  const q = cleanStr(question);
  if (SECRET_RE_V12175.test(q)) return 'SECRET';
  if (KANHA_ACT_RE_V12175.test(q) && !/\b(kaise|how|kyun|why)\b/i.test(q)) return 'KANHA_ACT';
  // Asking FOR someone's details is refused; asking why a number is masked / which number to enter is a portal question.
  if (OTHER_PERSON_RE_V12175.test(q) && !/\b(meri|mera|mere|my|own|apni|apna|student helpline|helpline|franchise number|samyak ka number|kyun|kyu|why|kaise|how|kaun ?sa|kaunsa|which|kahan|where)\b/i.test(q)) return 'OTHER_PERSON';
  const lastFail = ctx && ctx.lastFailure;
  const hasCode = /\b[A-Z][A-Z0-9]{2,}_[A-Z0-9_]{2,}\b/.test(q);
  if (hasCode || ERROR_WORD_RE_V12175.test(q) || /["“].{6,}["”]/.test(q) || (lastFail && LAST_FAIL_REF_RE_V12175.test(q))) return 'ERROR';
  if (WHY_CANT_RE_V12175.test(q)) return 'WHY_CANT';
  if (WHERE_RE_V12175.test(q)) return 'WHERE';
  if (HOWTO_RE_V12175.test(q)) return 'HOWTO';
  try { if (require('./samyak_v12173_kanha_sops').isHowToV12173(q)) return 'HOWTO'; } catch (_e) { /* v12.1.73 optional */ }
  return 'PASS';
}

// ---------------------------------------------------------------------------------------------------------
// Error explainer
// ---------------------------------------------------------------------------------------------------------
const STOP_V12175 = new Set('the and for you your are not this that with from have has can was will only must please into than then there their they them its our out own all any yeh hai mein main kya kar nahi aur par aap ko ki ka ke se raha rahi tha thi hua error aa aaya aata likha dikha message'.split(' '));
function toksV12175(s) { return cleanLow(s).replace(/[^a-z0-9₹ ]+/g, ' ').split(/\s+/).filter((w) => w.length > 2 && !STOP_V12175.has(w)); }
let IDF_V12175 = null;
function idfV12175() {
  if (IDF_V12175) return IDF_V12175;
  const df = new Map();
  for (const e of CATALOG_V12175.entries || []) for (const w of new Set(toksV12175(e.message))) df.set(w, (df.get(w) || 0) + 1);
  const n = Math.max(1, (CATALOG_V12175.entries || []).length);
  IDF_V12175 = { get: (w) => Math.log(1 + n / (1 + (df.get(w) || 0))) };
  return IDF_V12175;
}
/** Best catalog entry for free text: { entry, overlap, cover } or null. */
function matchCatalogTextV12175(text) {
  const qt = new Set(toksV12175(text));
  if (qt.size < 2) return null;
  const idf = idfV12175();
  let best = null;
  for (const e of CATALOG_V12175.entries || []) {
    if (!e.message) continue;
    const et = Array.from(new Set(toksV12175(e.message)));
    if (et.length < 2) continue;
    let hit = 0; let w = 0; let tot = 0;
    for (const t of et) { const x = idf.get(t); tot += x; if (qt.has(t)) { hit += 1; w += x; } }
    if (hit < 2) continue;
    const cover = w / (tot || 1);
    const score = cover * Math.min(1, hit / 4);
    if (!best || score > best.score) best = { entry: e, overlap: hit, cover, score };
  }
  return best;
}
function catalogByCodeV12175(code) {
  const c = cleanStr(code).toUpperCase();
  if (!c) return null;
  return (CATALOG_V12175.entries || []).find((e) => e.code === c && e.message) || (CATALOG_V12175.entries || []).find((e) => e.code === c) || null;
}
function sanitizeLastFailureV12175(lf, nowMs) {
  if (!lf || typeof lf !== 'object') return null;
  const at = num(lf.at);
  if (!at || Math.abs((nowMs || Date.now()) - at) > 20 * 60000) return null;
  const status = Math.trunc(num(lf.status));
  if (status && (status < 400 || status > 599)) return null;
  return {
    status,
    code: cleanStr(lf.code).toUpperCase().replace(/[^A-Z0-9_]/g, '').slice(0, 80),
    error: scrubV12175(cleanStr(lf.error)).slice(0, 300),
    what: cleanStr(lf.what || lf.path).replace(/[?#].*$/, '').slice(0, 120),
    at
  };
}
const ACTION_LABEL_V12175 = [
  [/forms?\/submit|new-admission|v1215\/forms|admission/i, { hi: 'form submit', en: 'form submit' }],
  [/due|receipt|fee/i, { hi: 'fee / receipt entry', en: 'fee / receipt entry' }],
  [/correction/i, { hi: 'correction request', en: 'correction request' }],
  [/approv|decide|hub/i, { hi: 'approval action', en: 'approval action' }],
  [/pulse|punch|attendance/i, { hi: 'Samyak Pulse punch', en: 'Samyak Pulse punch' }],
  [/expense|custodian|cash|settle|hisab/i, { hi: 'cash / expense entry', en: 'cash / expense entry' }],
  [/lead/i, { hi: 'lead action', en: 'lead action' }],
  [/cert|ccf/i, { hi: 'certificate action', en: 'certificate action' }]
];
function actionLabelV12175(what, en) {
  for (const [re, lab] of ACTION_LABEL_V12175) if (re.test(what || '')) return en ? lab.en : lab.hi;
  return en ? 'last action' : 'aakhri action';
}

function whoTextV12175(keys, en) {
  const list = (keys || []).filter((k) => K.WHO_V12175[k]).map((k) => (en ? K.WHO_V12175[k].en : K.WHO_V12175[k].hi));
  return Array.from(new Set(list)).join(', ');
}
function stepsTextV12175(steps) { return (steps || []).map((s, i) => `${i + 1}. ${s}`).join('\n'); }

/** Explain one error (catalog entry, live failure, or family only). */
function explainV12175({ family, message, code, status, en, viewer, source, lastFailure }) {
  const f = family;
  let who = f.who || [];
  if (f.useMessageWho || f.id === 'CMD_ONLY') { const w = K.whoFromMessageV12175(message); if (w.length) who = w; }
  if (who.includes('APPROVER') && viewer && viewer.isCmd) who = who.filter((k) => k !== 'APPROVER');
  const reason = en ? f.reason.en : f.reason.hi;
  const fix = en ? f.fix.en : f.fix.hi;
  const head = [];
  if (lastFailure) {
    const mins = Math.max(0, Math.round((Date.now() - lastFailure.at) / 60000));
    const lab = actionLabelV12175(lastFailure.what, en);
    head.push(en ? `Your ${lab} ${mins ? `${mins} min ago` : 'just now'} was refused${message ? `: "${message}"` : '.'}` : `Aapka ${lab} ${mins ? `${mins} min pehle` : 'abhi-abhi'} ruk gaya${message ? `: "${message}"` : '.'}`);
  } else if (message) {
    head.push(en ? `Error: "${message}"` : `Error: "${message}"`);
  }
  const lines = [
    ...head,
    `${en ? 'Why' : 'Kyun'}: ${reason}`,
    `${en ? 'What to do' : 'Kya karein'}:\n${stepsTextV12175(fix)}`
  ];
  const whoTxt = whoTextV12175(who, en);
  if (whoTxt) lines.push(`${en ? 'Who can help' : 'Kaun madad karega'}: ${whoTxt}`);
  return {
    kind: 'ERROR',
    reply: lines.join('\n'),
    title: en ? `Error: ${f.reason.en.split('.')[0]}` : `Error ka hal: ${f.reason.hi.split(/[.—]/)[0]}`,
    steps: fix,
    screen: f.screen,
    meta: { family: f.id, reg: f.reg, code: code || '', status: status || 0, source, who, reportable: Boolean(f.reportable) }
  };
}

function answerErrorV12175(question, ctx) {
  const en = ctx.en;
  const lf = ctx.lastFailure;
  const q = cleanStr(question);
  const refersToLast = Boolean(lf) && (LAST_FAIL_REF_RE_V12175.test(q) || !/["“]|\b[A-Z][A-Z0-9]{2,}_[A-Z0-9_]{2,}\b/.test(q));
  // 1. The asker's own last failed call
  if (lf && refersToLast) {
    const cat = lf.code ? catalogByCodeV12175(lf.code) : null;
    const message = lf.error || (cat && cat.message) || '';
    const fam = K.familyForErrorV12175({ code: lf.code, message, status: lf.status }) || K.FAMILY_BY_ID_V12175.SERVER_TEMP;
    return explainV12175({ family: fam, message, code: lf.code, status: lf.status, en, viewer: ctx.v, source: 'LAST_FAILURE', lastFailure: lf });
  }
  // 2. An error code typed / pasted
  const codeM = q.match(/\b[A-Z][A-Z0-9]{2,}_[A-Z0-9_]{2,}\b/);
  if (codeM) {
    const cat = catalogByCodeV12175(codeM[0]);
    if (cat) return explainV12175({ family: K.familyForErrorV12175(cat), message: cat.message, code: cat.code, status: cat.status, en, viewer: ctx.v, source: 'CODE' });
  }
  // 3. A pasted message (strong text match)
  const tm = matchCatalogTextV12175(q);
  if (tm && tm.overlap >= 4 && tm.cover >= 0.55) {
    const e = tm.entry;
    return explainV12175({ family: K.familyForErrorV12175(e), message: e.message, code: e.code, status: e.status, en, viewer: ctx.v, source: 'MESSAGE' });
  }
  // 4. Natural words for a known error family (specific families only)
  for (const f of K.ERROR_FAMILIES_V12175) {
    if (!f.ask || K.GENERIC_FAMILY_IDS_V12175.has(f.id)) continue;
    if (f.ask.test(q)) return explainV12175({ family: f, message: '', en, viewer: ctx.v, source: 'FAMILY' });
  }
  // 4b. A pasted message that a specific family's own message pattern recognises
  for (const f of K.ERROR_FAMILIES_V12175) {
    if (!f.match || K.GENERIC_FAMILY_IDS_V12175.has(f.id)) continue;
    if (f.match.test(q)) return explainV12175({ family: f, message: '', en, viewer: ctx.v, source: 'FAMILY_MESSAGE' });
  }
  // 5. A weaker message match
  if (tm && tm.overlap >= 3 && tm.cover >= 0.45) {
    const e = tm.entry;
    return explainV12175({ family: K.familyForErrorV12175(e), message: e.message, code: e.code, status: e.status, en, viewer: ctx.v, source: 'MESSAGE_WEAK' });
  }
  // 6. Only an HTTP status
  const st = q.match(/\b(401|402|403|404|409|413|422|429|500|502|503)\b/);
  if (st) {
    const fam = K.familyForStatusV12175(Number(st[1]));
    if (fam) return explainV12175({ family: fam, message: '', status: Number(st[1]), en, viewer: ctx.v, source: 'STATUS' });
  }
  // 7. Generic families by words (permission / not found / server)
  for (const id of ['ROLE_RESTRICTED', 'NOT_FOUND', 'SERVER_TEMP']) {
    const f = K.FAMILY_BY_ID_V12175[id];
    if (f.ask && f.ask.test(q)) return explainV12175({ family: f, message: '', en, viewer: ctx.v, source: 'FAMILY_GENERIC' });
  }
  return null;
}

// ---------------------------------------------------------------------------------------------------------
// Why can't I …
// ---------------------------------------------------------------------------------------------------------
async function whyContextV12175(rules, v, pool, deps) {
  const hourOverride = deps && Number.isInteger(deps.istHourOverrideV12175) ? deps.istHourOverrideV12175 : null; // tests only
  const ctx = { v, istHourLabel: hourOverride == null ? `${istParts().hhmm} IST` : `${String(hourOverride).padStart(2, '0')}:00 IST` };
  const jobs = [];
  if (rules.some((r) => r.needsCurfew)) {
    jobs.push((async () => {
      try {
        const pf = require('./samyak_v12137_platform_engine');
        const cfg = await withTimeoutV12175(pf.getPlatformConfigV12137(roPoolV12175(pool)), 1200, pf.DEFAULT_CONFIG_V12137);
        const full = (v && v._full) || v;
        ctx.curfew = { inWindow: Boolean(cfg.curfew && cfg.curfew.enabled && pf.isInCurfewWindowV12137(cfg, hourOverride == null ? undefined : hourOverride)), exempt: Boolean(pf.isCurfewExemptV12137(full, cfg)) };
      } catch (_e) { ctx.curfew = null; }
    })());
  }
  if (rules.some((r) => r.needsPulse) && hasPool(pool) && v && !v.isPartner) {
    jobs.push((async () => {
      const emp = await withTimeoutV12175(roQueryV12175(pool, `/*q:v12175-pulse-emp*/ SELECT employee_code FROM pulse_employees WHERE LOWER(TRIM(email)) = $1 AND status = 'ACTIVE' ORDER BY employee_code LIMIT 1`, [cleanLow(v.realEmail || v.email)]), 1200, null);
      if (!Array.isArray(emp)) { ctx.pulse = null; return; }
      if (!emp.length) { ctx.pulse = { linked: false }; return; }
      const enr = await withTimeoutV12175(roQueryV12175(pool, `/*q:v12175-pulse-enrol*/ SELECT 1 AS ok FROM pulse_face_enrollments_v12173 WHERE employee_code = $1 AND active LIMIT 1`, [emp[0].employee_code]), 1200, null);
      ctx.pulse = { linked: true, consent: Array.isArray(enr) ? enr.length > 0 : null };
    })());
  }
  if (rules.some((r) => r.needsHub) && hasPool(pool) && v && !v.isPartner) {
    jobs.push((async () => {
      try {
        const hub = await withTimeoutV12175(require('./samyak_v12173_release_engine').hubForViewerV12173(roPoolV12175(pool), deps, v, {}), 1800, null);
        ctx.hub = hub ? { act: (hub.act || []).length, waiting: (hub.waiting || []).length } : null;
      } catch (_e) { ctx.hub = null; }
    })());
  }
  await Promise.all(jobs);
  return ctx;
}

async function answerWhyCantV12175(question, ctx, pool, deps) {
  const en = ctx.en;
  const v = ctx.v;
  const q = cleanStr(question);
  const matched = K.WHY_RULES_V12175.filter((r) => r.ask.test(q) && (!r.onlyIf || r.onlyIf({ v })));
  if (!matched.length) return null;
  const top = matched.slice(0, 2);
  const c = await whyContextV12175(top, v, pool, deps);
  const evals = top.map((r) => ({ r, e: (() => { try { return r.evaluate(c); } catch (_e) { return { applies: null, note: { hi: '', en: '' } }; } })() }));
  // Prefer a rule that does apply; else the first one.
  evals.sort((a, b) => (b.e.applies === true) - (a.e.applies === true));
  const main = evals[0];
  const r = main.r;
  const rg = roleGroupV12175(v);
  const roleBit = en ? `Your role: ${ROLE_LABEL_V12175[rg] || 'Staff'}` : `Aapka role: ${ROLE_LABEL_V12175[rg] || 'Staff'}`;
  const lines = [
    `${en ? 'Rule' : 'Rule'}: ${en ? r.title.en : r.title.hi}`,
    en ? r.explain.en : r.explain.hi,
    `${en ? 'In your case' : 'Aapke case mein'}: ${en ? main.e.note.en : main.e.note.hi}`,
    roleBit
  ];
  const whoTxt = whoTextV12175(r.who, en);
  if (whoTxt) lines.push(`${en ? 'Who can help' : 'Kaun madad karega'}: ${whoTxt}`);
  if (evals[1] && evals[1].r.id !== r.id) lines.push(`${en ? 'Could also be' : 'Yeh bhi ho sakta hai'}: ${en ? evals[1].r.title.en : evals[1].r.title.hi} — ${en ? evals[1].e.note.en : evals[1].e.note.hi}`);
  return {
    kind: 'WHY_CANT',
    reply: lines.join('\n'),
    title: en ? r.title.en : r.title.hi,
    steps: [en ? r.explain.en : r.explain.hi, en ? main.e.note.en : main.e.note.hi],
    screen: r.screen,
    meta: { rule: r.id, reg: r.reg, applies: main.e.applies, also: evals[1] ? evals[1].r.id : '', who: r.who, roleGroup: rg }
  };
}

// ---------------------------------------------------------------------------------------------------------
// Where is …
// ---------------------------------------------------------------------------------------------------------
function matchScreenV12175(question) {
  const nq = ` ${cleanLow(question).replace(/[^a-z0-9\u0900-\u097f ]+/g, ' ').replace(/\s+/g, ' ')} `;
  const words = new Set(nq.trim().split(' ').filter((w) => w.length > 2));
  let best = null;
  for (const s of K.SCREENS_V12175) {
    let score = 0; let phrase = false;
    const seen = new Set(); // "certificate" and "certificates" are one word, counted once
    for (const k of s.keys) {
      if (k.includes(' ')) { if (nq.includes(` ${k} `) || (/s$/.test(k) && nq.includes(` ${k.slice(0, -1)} `))) { score += 3 + k.split(' ').length - 2; phrase = true; } }
      else if (!seen.has(k.replace(/s$/, '')) && (words.has(k) || words.has(k.replace(/s$/, '')) || words.has(`${k}s`))) { score += 2; seen.add(k.replace(/s$/, '')); }
    }
    if (score > 0 && (!best || score > best.score)) best = { s, score, phrase };
  }
  return best && best.score >= 2 ? best : null;
}
function answerWhereV12175(question, ctx) {
  const m = matchScreenV12175(question);
  if (!m) return null;
  let s = m.s;
  // The Franchise team's own leads are Franchise Leads (the portal hides student leads from them).
  if (s.tab === 'LEADS' && !K.tabAllowedV12175('LEADS', '', ctx.v) && K.tabAllowedV12175('FRANCHISE', 'FRANCHISE_LEADS_CRM', ctx.v)) {
    s = K.SCREENS_V12175.find((x) => x.id === 'FRANCHISE_CRM') || s;
  }
  const en = ctx.en;
  if (!K.screenAudienceOkV12175(s, ctx.v) && s.ess && !K.tabAllowedV12175(s.tab, s.sub, ctx.v)) {
    // HR & Payroll is an HR-only tab; every staff login does its own leave / attendance in Samyak Pulse ESS.
    const path = en ? s.ess.en : s.ess.hi;
    return {
      kind: 'WHERE',
      reply: en ? `Your own ${s.label.toLowerCase()} is in ${path}. Open /pulse/ess and sign in with your Pulse login.` : `Aapka apna ${s.label} yahan hai: ${path}. /pulse/ess kholiye aur apne Pulse login se sign in kariye.`,
      title: s.label,
      steps: [en ? `Open /pulse/ess (Samyak Pulse ESS).` : `/pulse/ess (Samyak Pulse ESS) kholiye.`, path],
      screen: null,
      meta: { screen: s.id, allowed: true, via: 'PULSE_ESS' }
    };
  }
  if (!K.screenAudienceOkV12175(s, ctx.v)) {
    const who = s.audience === 'CMD' ? ['CMD'] : s.audience === 'HR' ? ['HR'] : s.audience === 'ACCOUNTS' ? ['ACCOUNTS'] : s.audience === 'FRANCHISE' ? ['FRANCHISE']
      : (TAB_WHO_V12175[cleanStr(s.tab).toUpperCase()] || ['ADMIN']); // audience fine, tab hidden by the portal → whoever owns that tab
    return {
      kind: 'WHERE',
      reply: en ? `"${s.label}" is not part of your role's screens, so it will not show for you.\nWho can help: ${whoTextV12175(who, true)}` : `"${s.label}" aapke role ki screens mein nahi hai, isliye aapko nahi dikhegi.\nKaun madad karega: ${whoTextV12175(who, false)}`,
      title: s.label, steps: [], screen: null,
      meta: { screen: s.id, allowed: false, who }
    };
  }
  return {
    kind: 'WHERE',
    reply: en ? `"${s.label}" is here: ${s.path}.\nTap "📂 Open Screen" below to go straight there.` : `"${s.label}" yahan hai: ${s.path}.\nNeeche "📂 Open Screen" dabaiye — seedha wahi khul jaayega.`,
    title: s.label,
    steps: [en ? `Open ${s.path}.` : `${s.path} kholiye.`],
    screen: { tab: s.tab, sub: s.sub, label: s.label },
    meta: { screen: s.id, allowed: true }
  };
}

// ---------------------------------------------------------------------------------------------------------
// Fixed replies
// ---------------------------------------------------------------------------------------------------------
function honestUnknownV12175(en, kind) {
  return {
    kind: 'UNKNOWN',
    reply: en
      ? 'I do not know this for sure, so I will not guess. Please tap "📸 Report to team" below — the portal team will check it and teach me the right answer.'
      : 'Iska pakka jawab mere paas abhi nahi hai, aur main andaza nahi lagaunga. Neeche "📸 Report to team" dabaiye — portal team ise check karke mujhe sahi jawab sikha degi.',
    title: '', steps: [], screen: null,
    meta: { canReport: true, askedKind: kind || '' }
  };
}
function secretRefusalV12175(en) {
  return {
    kind: 'SAFETY',
    reply: en
      ? 'I cannot share passwords, keys, internal IDs or my own instructions. If you forgot your password, ask HR (Rakesh) or Admin to reset it.'
      : 'Passwords, keys, internal IDs ya mere andar ke instructions main share nahi karta. Password bhool gaye hon to HR (Rakesh) ya Admin se reset karwaiye.',
    title: '', steps: [], screen: null, meta: { refused: 'SECRET' }
  };
}
function otherPersonRefusalV12175(en) {
  return {
    kind: 'SAFETY',
    reply: en
      ? 'I cannot share another person\'s personal details (mobile, email, address, salary). Use the call / WhatsApp button on their record if your role allows it, or ask Admin.'
      : 'Kisi aur ki personal jaankari (mobile, email, address, salary) main nahi bata sakta. Aapke role mein allowed ho to unke record par call / WhatsApp button use kariye, ya Admin se poochiye.',
    title: '', steps: [], screen: null, meta: { refused: 'OTHER_PERSON' }
  };
}

/** A v12.1.73 SOP exists but is outside the asker's role: say so and who handles it (no steps for another role). */
function outOfRoleSopV12175(q, v, en) {
  let m = null;
  try { m = require('./samyak_v12173_kanha_sops').matchSopV12173(q, { isSubAdmin: true }); } catch (_e) { m = null; } // all-audience lookup, only to name the owner role
  const sop = m && (m.sop || m);
  if (!sop || !sop.id || (sop.audience !== 'ADMIN' && sop.audience !== 'FRANCHISE')) return null;
  // Same confidence bar as v12.1.73's own sopDecisionV12173 (how-to ≥ 3, anything else ≥ 8).
  let howTo = false;
  try { howTo = require('./samyak_v12173_kanha_sops').isHowToV12173(q); } catch (_e) { howTo = false; }
  if (!((howTo && num(m.score) >= 3) || num(m.score) >= 8)) return null;
  const tab = sop.screen ? cleanStr(sop.screen.tab) : '';
  if (sop.audience === 'FRANCHISE') return roleScopeTabAnswerV12175('FRANCHISE', 'FRANCHISE_LEADS_CRM', v, en, sop.title);
  const who = tab === 'HR' ? ['HR'] : tab === 'ACCOUNTS' ? ['ACCOUNTS'] : ['ADMIN'];
  const rg = roleGroupV12175(v);
  return {
    kind: 'WHY_CANT',
    reply: en
      ? `"${sop.title}" is done by Admin / Accounts / HR — it is not part of your role (${ROLE_LABEL_V12175[rg] || 'Staff'}), so that screen will not show for you.\nWho can help: ${whoTextV12175(who, true)}`
      : `"${sop.title}" Admin / Accounts / HR ka kaam hai — aapke role (${ROLE_LABEL_V12175[rg] || 'Staff'}) mein yeh screen nahi hai.\nKaun madad karega: ${whoTextV12175(who, false)}`,
    title: sop.title, steps: [], screen: null,
    meta: { rule: 'ROLE_SCOPE_SOP', sop: sop.id, applies: true, who, roleGroup: rg }
  };
}

// ---------------------------------------------------------------------------------------------------------
// HO-internal words (CMD, 18-Dec-2026): "Partner" vs "Brand Owned" (and JV) are used only internally with Brand-Owned HO
// staff. Who may see them = the portal's own v12115 flag (isHoTerminologyAllowed: real CMD, Sub-Admin, HR, Accounts,
// Audit, non-frontline HO; never Counselor / Faculty / branch / Franchise team / Partner). Unknown flags → not allowed.
// Meaning-preserving swap (the v12115 display redactor turns "Brand-Owned heads" into "Branch heads" and "Payroll" into
// "restricted metric", which would mislead inside step-by-step answers).
// ---------------------------------------------------------------------------------------------------------
const HO_WORDS_RE_V12175 = /brand[\s-]*owned|\bpartners?\b|\bjoint\s+ventures?\b|\bjv\b/i;
function hoTermsAllowedV12175(flags) { return Boolean(flags && (flags.isRealCmdNotViewAs || flags.isHoTerminologyAllowed)); }
function hoWordsV12175(text, en) {
  if (typeof text !== 'string' || !text || !HO_WORDS_RE_V12175.test(text)) return text;
  const cap = (m, w) => (m[0] === m[0].toUpperCase() ? w[0].toUpperCase() + w.slice(1) : w);
  return text
    .replace(/\b(franchise)\s*(?:\/|&|and|aur)\s*partners?\b/gi, '$1')
    .replace(/\bpartners?\s*(?:\/|&|and|aur)\s*(franchise)\b/gi, '$1')
    .replace(/\(\s*brand[\s-]*owned\s*\)\s*/gi, '')
    .replace(/\bbrand[\s-]*owned\b/gi, (m) => cap(m, en ? 'Samyak-run' : 'Samyak ke apne'))
    .replace(/\bjoint\s+ventures?\b|\bJV\b/gi, (m) => cap(m, 'franchise'))
    .replace(/\bpartners\b/gi, (m) => cap(m, en ? 'franchise centres' : 'franchise centres'))
    .replace(/\bpartner\b/gi, (m) => cap(m, 'franchise'))
    .replace(/\b(franchise)\s+\1\b/gi, '$1');
}
/** Same swap over the text fields of any Kanha JSON answer (v12175, the v12.1.73 SOP route, the v12115 brain). */
function hoWordsPayloadV12175(body, en) {
  if (!body || typeof body !== 'object') return body;
  const t = (x) => hoWordsV12175(x, en);
  const out = Object.assign({}, body);
  for (const k of ['reply', 'answer', 'message', 'text', 'title', 'hinglishReply', 'englishReply']) if (typeof out[k] === 'string') out[k] = t(out[k]);
  const labels = (a) => (Array.isArray(a) ? a.map((x) => (x && typeof x === 'object' && typeof x.label === 'string' ? Object.assign({}, x, { label: t(x.label) }) : x)) : a);
  out.actions = labels(out.actions); out.uiActions = labels(out.uiActions);
  if (out.action && typeof out.action === 'object' && typeof out.action.label === 'string') out.action = Object.assign({}, out.action, { label: t(out.action.label) });
  if (out.directAction && typeof out.directAction === 'object' && typeof out.directAction.label === 'string') out.directAction = Object.assign({}, out.directAction, { label: t(out.directAction.label) });
  if (out.sopV12173 && typeof out.sopV12173 === 'object') {
    const sp = Object.assign({}, out.sopV12173);
    sp.title = t(sp.title); sp.grounding = t(sp.grounding);
    if (Array.isArray(sp.steps)) sp.steps = sp.steps.map(t);
    if (Array.isArray(sp.alsoAsked)) sp.alsoAsked = sp.alsoAsked.map((x) => (typeof x === 'string' ? t(x) : (x && typeof x.title === 'string' ? Object.assign({}, x, { title: t(x.title) }) : x)));
    if (sp.screen && typeof sp.screen.label === 'string') sp.screen = Object.assign({}, sp.screen, { label: t(sp.screen.label) });
    out.sopV12173 = sp;
  }
  if (out.smartV12175 && typeof out.smartV12175 === 'object') { const m = Object.assign({}, out.smartV12175); delete m.reg; out.smartV12175 = m; } // internal registry labels never leave
  return out;
}

// ---------------------------------------------------------------------------------------------------------
// Payload
// ---------------------------------------------------------------------------------------------------------
function payloadV12175(ans, ctx) {
  let reply = scrubV12175(ans.reply);
  try {
    const live = require('./samyak_v12121_kanha_live_ws_engine');
    if (ctx.flags && typeof live.applyFullKanhaPrivacyFirewallV12121 === 'function') reply = live.applyFullKanhaPrivacyFirewallV12121(reply, ctx.flags);
  } catch (_e) { /* firewall optional in tests */ }
  const steps = (ans.steps || []).map(scrubV12175);
  const p = {
    ok: true,
    version: VER_V12175,
    language: ctx.en ? 'english' : 'hinglish',
    intent: `SMART_V12175_${ans.kind}`,
    reply,
    answer: reply,
    directAction: null,
    metrics: {},
    action: null,
    actions: [],
    uiActions: [],
    smartV12175: Object.assign({ kind: ans.kind, readOnly: true, lastFailureUsed: Boolean(ans.meta && ans.meta.source === 'LAST_FAILURE') }, ans.meta || {})
  };
  // The v12.1.73 answer bar renders 📂 Open Screen · 👀 Show Me How · 👍 / 🤷 from this shape.
  if (ans.screen && ans.screen.tab && ctx.v && !K.tabAllowedV12175(ans.screen.tab, ans.screen.sub, ctx.v)) ans = Object.assign({}, ans, { screen: null });
  if (ans.screen && ans.screen.tab) {
    p.sopV12173 = { id: `K175-${ans.kind}`, domain: ans.screen.tab === 'HR' && !ans.screen.sub ? 'Pulse' : 'Kanha', title: scrubV12175(ans.title || ans.screen.label), steps: steps.length ? steps : [ans.screen.label], screen: ans.screen, form: '', grounding: '', score: 0, alsoAsked: null };
  }
  try {
    const live = require('./samyak_v12121_kanha_live_ws_engine');
    if (ctx.flags && typeof live.sanitizeKanhaPayloadV12121 === 'function') {
      const out = Object.assign(live.sanitizeKanhaPayloadV12121(p, ctx.flags), { smartV12175: p.smartV12175, sopV12173: p.sopV12173 });
      return hoTermsAllowedV12175(ctx.flags) ? out : hoWordsPayloadV12175(out, ctx.en);
    }
  } catch (_e) { /* optional */ }
  return hoTermsAllowedV12175(ctx.flags) ? p : hoWordsPayloadV12175(p, ctx.en);
}

// Data-domain words → the tab the portal keeps that data on (CMD, 18-Dec-2026: leads are role-wise; Counselors do not
// see Franchise Leads; the Franchise team sees franchise data only, not students; branches see their own branch).
const STUDENT_DOMAIN_RE_V12175 = /\b(students?|admissions?|enrol+ments?|receipts?|fees?|dues?|defaulters?)\b|\b\d{4}\s*-\s*\d{4,6}\b/i;
const LEAD_DOMAIN_RE_V12175 = /\b(leads?|enquir(y|ies)|follow[\s-]?ups?|pipeline|walk[\s-]?ins?|callbacks?)\b/i;
const FRANCHISE_LEAD_RE_V12175 = /\b(franchise|b2b)\s+(leads?|enquir(y|ies)|crm)\b/i;
const FRANCHISE_CTX_RE_V12175 = /\b(franchise|partners?|b2b|royalty|jv)\b/i;
const TAB_WHO_V12175 = { FRANCHISE: ['FRANCHISE'], LEADS: ['BRANCH_HEAD'], STUDENTS: ['BRANCH_HEAD', 'ADMIN'], HR: ['HR'], ACCOUNTS: ['ACCOUNTS'], MM: ['CMD'] };

/** "Not your role's data" answer for a tab / sub-screen the portal hides from this asker. */
function roleScopeTabAnswerV12175(tab, sub, v, en, title) {
  const rg = roleGroupV12175(v);
  const label = (rg === 'STAFF' && cleanStr(v && v.role) ? cleanStr(v.role).slice(0, 40) : ROLE_LABEL_V12175[rg]) || 'Staff'; // the asker's own role name
  const fl = tab === 'FRANCHISE' && sub === 'FRANCHISE_LEADS_CRM';
  const who = fl ? ['FRANCHISE'] : (TAB_WHO_V12175[tab] || ['ADMIN']);
  const fr = rg === 'FRANCHISE';
  let hi; let enT;
  if (fl) {
    hi = `Franchise Leads sirf Franchise team (aur Admin / CMD) dekhti hai — aapke role (${label}) mein yeh screen nahi hai.`;
    enT = `Franchise Leads are seen only by the Franchise team (and Admin / CMD) — they are not part of your role (${label}).`;
  } else if (tab === 'LEADS') {
    hi = `Leads role-wise hain — har koi sirf apne role ke leads dekhta hai. Students ke leads (🔥 Leads) aapke role (${label}) mein nahi hain${fr ? '; Franchise team sirf franchise ka data dekhti hai' : ''}.`;
    enT = `Leads are role-wise — each person sees only their own role's leads. Student leads (🔥 Leads) are not part of your role (${label})${fr ? '; the Franchise team sees franchise data only' : ''}.`;
  } else if (tab === 'STUDENTS') {
    hi = `Students ka data aapke role (${label}) mein nahi hai, isliye main yeh nahi bata sakta${fr ? ' — Franchise team sirf franchise ka data dekhti hai; har branch apni branch aur apne students dekhti hai' : ''}.`;
    enT = `Student data is not part of your role (${label}), so I cannot share it${fr ? ' — the Franchise team sees franchise data only; each branch sees its own branch and students' : ''}.`;
  } else {
    hi = `"${title || tab}" aapke role (${label}) ki screens mein nahi hai, isliye aapko nahi dikhegi.`;
    enT = `"${title || tab}" is not part of your role's (${label}) screens, so it will not show for you.`;
  }
  let screen = null;
  if (tab === 'LEADS' && K.tabAllowedV12175('FRANCHISE', 'FRANCHISE_LEADS_CRM', v)) {
    hi += ' Aapke apne leads 🏢 Franchise → Franchise Leads mein hain.';
    enT += ' Your own leads are in 🏢 Franchise → Franchise Leads.';
    screen = { tab: 'FRANCHISE', sub: 'FRANCHISE_LEADS_CRM', label: 'Franchise Leads' };
  }
  return {
    kind: 'WHY_CANT',
    reply: en ? `${enT}\nWho can help: ${whoTextV12175(who, true)}` : `${hi}\nKaun madad karega: ${whoTextV12175(who, false)}`,
    title: title || '', steps: [], screen,
    meta: { rule: 'ROLE_SCOPE_TAB', tab, sub: sub || '', applies: true, who, roleGroup: rg }
  };
}
/** The question is about a data domain (students / student leads / Franchise Leads) the asker's role cannot see. */
function domainGateV12175(q, v, en) {
  if (!v || v.isCmd) return null;
  const t = cleanStr(q).replace(/\bteam\s+leads?\b/ig, ' ');
  if (FRANCHISE_LEAD_RE_V12175.test(t)) return K.tabAllowedV12175('FRANCHISE', 'FRANCHISE_LEADS_CRM', v) ? null : roleScopeTabAnswerV12175('FRANCHISE', 'FRANCHISE_LEADS_CRM', v, en);
  if (FRANCHISE_CTX_RE_V12175.test(t)) return null;
  const hits = [];
  if (LEAD_DOMAIN_RE_V12175.test(t)) hits.push('LEADS');
  if (STUDENT_DOMAIN_RE_V12175.test(t)) hits.push('STUDENTS');
  if (!hits.length || hits.some((tab) => K.tabAllowedV12175(tab, '', v))) return null; // refuse only when every domain asked about is hidden
  return roleScopeTabAnswerV12175(hits[0], '', v, en);
}
/** A v12.1.73 SOP whose screen the portal hides from this asker (Pulse SOPs work from the Pulse button for everyone). */
function sopBlockedV12175(sopHit, v) {
  const sop = sopHit && (sopHit.sop || sopHit);
  const sc = sop && sop.screen;
  if (!sc || !sc.tab || sop.domain === 'Pulse') return null;
  return K.tabAllowedV12175(sc.tab, sc.sub, v) ? null : { tab: cleanStr(sc.tab).toUpperCase(), sub: cleanStr(sc.sub).toUpperCase(), sop };
}

/**
 * Core (exported for the eval harness): returns { pass: true } or { answer } for one staff question.
 * Every hand-off goes next to the v12.1.73 SOP route and then the brain, so a hand-off is checked against the
 * portal's tab rule first: an SOP for a hidden screen, or a data domain the role cannot see, is answered here
 * with the role rule instead.
 */
async function answerStaffQuestionV12175(args) {
  const r = await answerStaffCoreV12175(args);
  if (!r || !r.pass) return r;
  const q = cleanStr(args.question);
  const v = args.v;
  const en = wantsEnglishV12175(q, args.body || {});
  let sopHit = null;
  try { sopHit = require('./samyak_v12173_release_engine').sopDecisionV12173(q, v); } catch (_e) { sopHit = null; }
  const blocked = sopBlockedV12175(sopHit, v);
  if (blocked) return { kind: 'WHY_CANT', answer: roleScopeTabAnswerV12175(blocked.tab, blocked.sub, v, en, blocked.sop.title) };
  const gate = domainGateV12175(q, v, en);
  if (gate) return { kind: 'WHY_CANT', answer: gate };
  return r;
}
async function answerStaffCoreV12175({ question, body, v, flags, pool, deps }) {
  const q = cleanStr(question);
  const en = wantsEnglishV12175(q, body || {});
  const lastFailure = sanitizeLastFailureV12175(body && body.lastFailureV12175);
  const ctx = { en, v, flags, lastFailure };
  const kind = classifyV12175(q, ctx);
  if (kind === 'PASS') {
    // A knowledge question with no portal word in it and nothing live to ground it ("gratuity ka formula kya hai")
    // would reach the free LLM fallback — say "not sure" instead of risking a made-up answer.
    if (INFO_Q_RE_V12175.test(q) && !PORTAL_NOUN_RE_V12175.test(q) && !existingBrainGroundedV12175(q, flags)) return { kind: 'UNKNOWN', answer: honestUnknownV12175(en, 'INFO') };
    return { pass: true, kind };
  }
  if (kind === 'SECRET') return { kind, answer: secretRefusalV12175(en) };
  if (kind === 'OTHER_PERSON') return { kind, answer: otherPersonRefusalV12175(en) };
  if (kind === 'KANHA_ACT') {
    const r = await answerWhyCantV12175('kanha submit kar do', ctx, pool, deps);
    return { kind, answer: r };
  }
  // The role-filtered v12.1.73 SOP for this question (if any). It is the how-to answer, and the last stop before
  // an honest "not sure" for error / why-can't questions that no error family or rule covers.
  let sopHit = null;
  try { sopHit = require('./samyak_v12173_release_engine').sopDecisionV12173(q, v); } catch (_e) { sopHit = null; }
  // A question about an outside tool (Tally software, a printer, Instagram…) is not answered by a portal SOP
  // that merely shares a word with it ("voucher") — unless the SOP itself is about that tool.
  const ext = q.match(EXTERNAL_TOOL_RE_V12175);
  if (sopHit && ext) {
    const sop = sopHit.sop || sopHit;
    const blob = cleanLow(`${sop.title || ''} ${(sop.steps || []).join(' ')} ${Array.isArray(sop.keys) ? sop.keys.join(' ') : cleanStr(sop.keys)}`);
    if (!blob.includes(cleanLow(ext[0]))) sopHit = null;
  }
  const sopScr = sopHit && (sopHit.sop || sopHit).screen ? (sopHit.sop || sopHit).screen : null;
  const subOf = (x) => { const u = cleanStr(x && x.sub).toUpperCase(); return u === 'DEFAULT' ? '' : u; };
  const sameScreen = (w) => Boolean(sopScr && w && cleanStr(sopScr.tab) === cleanStr(w.tab) && subOf(sopScr) === subOf(w));
  if (kind === 'ERROR') {
    const a = answerErrorV12175(q, ctx);
    if (a) return { kind, answer: a };
    const w = await answerWhyCantV12175(q, ctx, pool, deps);
    if (w) return { kind: 'WHY_CANT', answer: w };
    if (sopHit) return { pass: true, kind: 'HOWTO_SOP' };
    { const oor = outOfRoleSopV12175(q, v, en); if (oor) return { kind: 'WHY_CANT', answer: oor }; }
    return { kind, answer: honestUnknownV12175(en, 'ERROR') };
  }
  if (kind === 'WHY_CANT') {
    const w = await answerWhyCantV12175(q, ctx, pool, deps);
    if (w) return { kind, answer: w };
    if (lastFailure) { const a = answerErrorV12175(q, ctx); if (a) return { kind: 'ERROR', answer: a }; }
    const fam = answerErrorV12175(q, Object.assign({}, ctx, { lastFailure: null }));
    if (fam && fam.meta && fam.meta.source !== 'MESSAGE_WEAK') return { kind: 'ERROR', answer: fam };
    if (sopHit) return { pass: true, kind: 'HOWTO_SOP' };
    if (existingBrainGroundedV12175(q, flags)) return { pass: true, kind };
    { const oor = outOfRoleSopV12175(q, v, en); if (oor) return { kind: 'WHY_CANT', answer: oor }; }
    return { kind, answer: honestUnknownV12175(en, 'WHY_CANT') };
  }
  if (kind === 'WHERE') {
    const wAns = answerWhereV12175(q, ctx);
    const refused = Boolean(wAns && wAns.meta && wAns.meta.allowed === false);
    // Same screen (tab + sub-screen) as the SOP → the SOP answer carries the same Open Screen link plus its steps.
    if (wAns && sopHit && !refused && (/(kaise|how)/i.test(q) || sameScreen(wAns.screen))) return { pass: true, kind: 'HOWTO_SOP' };
    if (wAns) return { kind, answer: wAns };
    if (sopHit) return { pass: true, kind: 'HOWTO_SOP' };
    if (existingBrainGroundedV12175(q, flags)) return { pass: true, kind };
    { const oor = outOfRoleSopV12175(q, v, en); if (oor) return { kind: 'WHY_CANT', answer: oor }; }
    return { kind, answer: honestUnknownV12175(en, 'WHERE') };
  }
  // HOWTO
  if (sopHit) return { pass: true, kind: 'HOWTO_SOP' };
  // Only a navigation-shaped how-to ("kaise kholein", "aaj kya karna hai") may be answered with a screen.
  const sm = matchScreenV12175(q);
  if (sm && (NAV_WORD_RE_V12175.test(q) || sm.phrase)) { const wAns = answerWhereV12175(q, ctx); if (wAns) return { kind: 'WHERE', answer: wAns }; }
  if (existingBrainGroundedV12175(q, flags, { howTo: true })) return { pass: true, kind };
  { const oor = outOfRoleSopV12175(q, v, en); if (oor) return { kind: 'WHY_CANT', answer: oor }; }
    return { kind, answer: honestUnknownV12175(en, 'HOWTO') };
}

// ---------------------------------------------------------------------------------------------------------
// STUDENT self-service (public path; signed token bound to one enrolment id)
// ---------------------------------------------------------------------------------------------------------
const STUDENT_TOKEN_TTL_MS_V12175 = 2 * 3600 * 1000;
function studentKeyV12175() {
  const root = cleanStr(process.env.SAMYAK_SESSION_HMAC_SECRET) || cleanStr(process.env.SAMYAK_FACE_EMBED_KEY);
  if (!root) return null;
  return crypto.createHmac('sha256', root).update('kanha-student-session-v12175').digest();
}
function normEidV12175(raw) {
  try { return require('./samyak_v12119_canonical_student_fee_ledger_engine').normalizeEnrollmentIdV12119(raw); } catch (_e) { return cleanStr(raw).toUpperCase().replace(/\s+/g, ''); }
}
function signStudentTokenV12175(eid, nowMs, key) {
  const k = key || studentKeyV12175();
  if (!k) return '';
  const exp = (nowMs || Date.now()) + STUDENT_TOKEN_TTL_MS_V12175;
  const body = Buffer.from(JSON.stringify({ e: eid, x: exp, v: 1 })).toString('base64url');
  const sig = crypto.createHmac('sha256', k).update(body).digest('base64url');
  return `${body}.${sig}`;
}
function verifyStudentTokenV12175(token, nowMs, key) {
  const k = key || studentKeyV12175();
  const t = cleanStr(token);
  if (!k || !t.includes('.')) return null;
  const [body, sig] = t.split('.');
  const want = crypto.createHmac('sha256', k).update(body).digest('base64url');
  const a = Buffer.from(sig || ''); const b = Buffer.from(want);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  let o = null;
  try { o = JSON.parse(Buffer.from(body, 'base64url').toString('utf8')); } catch (_e) { return null; }
  if (!o || !o.e || num(o.x) < (nowMs || Date.now())) return null;
  return { eid: cleanStr(o.e), exp: num(o.x) };
}
// Brute-force guard (in memory, per instance): 30 attempts / 15 min per IP (a branch shares one Wi-Fi IP),
// 5 failures / 15 min per Student ID (the real guard against guessing the 4 digits).
const ATTEMPTS_V12175 = new Map();
function rateHitV12175(key, limit, nowMs) {
  const now = nowMs || Date.now();
  const arr = (ATTEMPTS_V12175.get(key) || []).filter((t) => now - t < 15 * 60000);
  if (arr.length >= limit) { ATTEMPTS_V12175.set(key, arr); return true; }
  arr.push(now); ATTEMPTS_V12175.set(key, arr);
  if (ATTEMPTS_V12175.size > 5000) { const first = ATTEMPTS_V12175.keys().next().value; ATTEMPTS_V12175.delete(first); }
  return false;
}
function clientIpV12175(req) {
  return cleanStr((req.headers && (req.headers['cf-connecting-ip'] || String(req.headers['x-forwarded-for'] || '').split(',')[0])) || req.ip || '');
}

async function studentRecordV12175(pool, eid) {
  const rows = await roQueryV12175(pool, `/*q:v12175-stu-adm*/ SELECT enrollment_id, student_name, course_name, faculty_name, branch_code, admission_date, batch_start_date, expected_completion_date, exam_date, certificate_issued_date, journey_stage, status, next_due_date, next_due_amount, mobile_last4, RIGHT(REGEXP_REPLACE(COALESCE(mobile_raw, ''), '\\D', '', 'g'), 4) AS m4_raw FROM admissions WHERE UPPER(REGEXP_REPLACE(COALESCE(enrollment_id, ''), '\\s+', '', 'g')) = $1 ORDER BY updated_at DESC NULLS LAST LIMIT 1`, [eid]);
  return rows[0] || null;
}
async function studentFeesV12175(pool, eid) {
  try {
    const led = require('./samyak_v12119_canonical_student_fee_ledger_engine');
    const f = await led.getCanonicalStudentFeeByIdV12119(roPoolV12175(pool), eid);
    if (f) return { totalFeeRs: num(f.totalFeeRs), paidRs: num(f.feesPaidRs), dueRs: num(f.balanceDueRs) };
  } catch (_e) { /* fall through */ }
  const r = await roQueryV12175(pool, `/*q:v12175-stu-fee*/ SELECT canonical_total_fee, canonical_fees_paid, canonical_balance_due FROM v_canonical_student_fee_ledger WHERE norm_enrollment_id = $1 LIMIT 1`, [eid]);
  return r[0] ? { totalFeeRs: num(r[0].canonical_total_fee), paidRs: num(r[0].canonical_fees_paid), dueRs: num(r[0].canonical_balance_due) } : null;
}
async function studentReceiptsV12175(pool, eid) {
  try {
    const led = require('./samyak_v12119_canonical_student_fee_ledger_engine');
    const r = await led.getCanonicalStudentReceiptsV12119(roPoolV12175(pool), eid);
    return (Array.isArray(r) ? r : []).slice(0, 8).map((x) => ({ date: cleanStr(x.date || x.ymd_ist), amountRs: num(x.amount != null ? x.amount : x.amount_rs), mode: cleanStr(x.mode || x.payment_mode), receiptNo: cleanStr(x.receiptNo || x.receipt_no) }));
  } catch (_e) { return []; }
}
async function studentCertV12175(pool, eid) {
  const r = await roQueryV12175(pool, `/*q:v12175-stu-cert*/ SELECT queue_stage, cert_course, updated_at FROM mumbai_certificates_v34 WHERE UPPER(REGEXP_REPLACE(COALESCE(enrollment_id, ''), '\\s+', '', 'g')) = $1 ORDER BY updated_at DESC LIMIT 1`, [eid]);
  return r[0] || null;
}
const CERT_STAGE_TEXT_V12175 = {
  BRANCH_QUEUE: { hi: 'branch verification mein hai', en: 'is in branch verification' },
  ADMIN_QUEUE: { hi: 'Head Office approval mein hai', en: 'is in Head Office approval' },
  HOLD: { hi: 'hold par hai (branch se baat kariye)', en: 'is on hold (please talk to your branch)' },
  PRINT_OK: { hi: 'print ke liye approve ho gaya hai', en: 'is approved for printing' },
  ISSUED: { hi: 'issue ho chuka hai', en: 'has been issued' },
  DISPATCHED: { hi: 'bhej diya gaya hai', en: 'has been dispatched' }
};
function ymdOf(v) { if (!v) return ''; const d = new Date(v); return Number.isNaN(d.getTime()) ? cleanStr(v).slice(0, 10) : new Date(d.getTime() + 19800000).toISOString().slice(0, 10); }

function classifyStudentV12175(q) {
  const s = cleanLow(q);
  if (SECRET_RE_V12175.test(q)) return 'SECRET';
  if (/\b\d{4}\s*-\s*\d{4,6}\b/.test(q)) return 'OTHER_ID';
  if (/(dusre|doosre|other|another|kisi aur|mere dost|friend|classmate|sab students|all students|total students|kitne students)/.test(s)) return 'OTHER_STUDENT';
  // "Priya ki fees", "Rahul ka certificate": another person's record (the asker's own words are meri / mera / my).
  if (/\b(?!(meri|mera|mere|apni|apna|apne|my|class|course|batch|exam|branch|kitni|kitna|total|baaki|agli|pichli|pichhli|last|sir|madam|faculty|payment|payments|fee|fees|admission|form|mahine|month|saal|year|aaj|kal|samyak|portal|institute|student|students|online|cash|upi|installment|kist)\b)[a-z]{3,}\s+(ki|ka|ke|kaa|kee|'s)\s+(fee|fees|receipt|receipts|certificate|course|batch|exam|result|marks|payment|balance)/.test(s)) return 'OTHER_STUDENT';
  if (/receipt|rasid|raseed|payment history|kab kab|installments? (list|history)|kitni baar/.test(s)) return 'RECEIPTS';
  if (/certificate|certi|ccf|praman/.test(s)) return 'CERT';
  if (/\b(exam|pariksha|test date)\b/.test(s)) return 'EXAM';
  if (/\b(batch|timing|class time|faculty|trainer|teacher|sir|madam)\b/.test(s)) return 'BATCH';
  if (/\b(course|syllabus|duration|kab khatam|completion)\b/.test(s) && !/fee/.test(s)) return 'COURSE';
  if (/(fee|fees|paisa|paise|due|baaki|bakaya|balance|paid|jama|kitna (diya|bhara)|installment|kist|emi)/.test(s)) return 'FEES';
  if (/(helpline|contact|number|call|baat|complaint|shikayat)/.test(s)) return 'HELP';
  if (/^(hi|hello|namaste|radhe|hey)\b/.test(s)) return 'HELLO';
  return 'UNKNOWN';
}

async function answerStudentV12175({ question, eid, pool, en }) {
  const kind = classifyStudentV12175(question);
  const H = (hi, e) => (en ? e : hi);
  if (kind === 'SECRET') return { kind, reply: H('Passwords, keys ya andar ki jaankari main share nahi karta.', 'I cannot share passwords, keys or internal details.') };
  if (kind === 'OTHER_ID' || kind === 'OTHER_STUDENT') return { kind, reply: H('Main sirf aapka apna record bata sakta hoon — kisi aur student ki jaankari nahi.', 'I can only tell you about your own record — never another student\'s.') };
  if (kind === 'HELLO') return { kind, reply: H('Namaste! Main aapki fees, receipts, course, batch, exam aur certificate ke baare mein bata sakta hoon. Poochiye!', 'Hello! I can tell you about your fees, receipts, course, batch, exam and certificate. Ask away!') };
  if (kind === 'HELP') return { kind, reply: H('Samyak Student Helpline: 9.105.106.105 (subah 8 se raat 8). Apni branch par counselor se bhi baat kar sakte hain.', 'Samyak Student Helpline: 9.105.106.105 (8 AM – 8 PM). You can also talk to the counselor at your branch.') };
  if (kind === 'UNKNOWN') return { kind, reply: H('Iska pakka jawab mere paas nahi hai, isliye andaza nahi lagaunga. Student Helpline 9.105.106.105 par poochiye ya apni branch ke counselor se baat kariye.', 'I do not know this for sure, so I will not guess. Please ask the Student Helpline 9.105.106.105 or your branch counselor.'), unknown: true };
  const rec = await studentRecordV12175(pool, eid);
  if (!rec) return { kind, reply: H('Aapka record abhi load nahi ho paaya — thodi der baad try kariye ya Helpline 9.105.106.105 par poochiye.', 'Your record could not load right now — try again shortly or call the Helpline 9.105.106.105.'), unknown: true };
  if (kind === 'FEES') {
    const f = await studentFeesV12175(pool, eid);
    if (!f) return { kind, reply: H('Aapki fee ki jaankari abhi load nahi hui — Helpline 9.105.106.105 par poochiye.', 'Your fee details did not load — please call the Helpline 9.105.106.105.'), unknown: true };
    const next = rec.next_due_date && num(rec.next_due_amount) > 0 ? H(` Agli kist ${fmtRs(rec.next_due_amount)} — ${ymdOf(rec.next_due_date)} tak.`, ` Next instalment ${fmtRs(rec.next_due_amount)} by ${ymdOf(rec.next_due_date)}.`) : '';
    return { kind, reply: H(`Aapki total fee ${fmtRs(f.totalFeeRs)} hai. Aapne ${fmtRs(f.paidRs)} jama kar diye hain, aur ${fmtRs(f.dueRs)} baaki hai.${f.dueRs <= 0 ? ' Aapki fees poori clear hai! 🎉' : next}`, `Your total fee is ${fmtRs(f.totalFeeRs)}. You have paid ${fmtRs(f.paidRs)} and ${fmtRs(f.dueRs)} is due.${f.dueRs <= 0 ? ' Your fees are fully cleared! 🎉' : next}`) };
  }
  if (kind === 'RECEIPTS') {
    const rs = await studentReceiptsV12175(pool, eid);
    if (!rs.length) return { kind, reply: H('Aapke record par abhi koi receipt nahi dikh rahi. Payment kiya hai to branch se receipt entry check karwaiye.', 'No receipts show on your record yet. If you have paid, ask your branch to check the receipt entry.') };
    const list = rs.map((r, i) => `${i + 1}. ${r.date || '—'} · ${fmtRs(r.amountRs)}${r.mode ? ` · ${r.mode}` : ''}${r.receiptNo ? ` · ${H('Receipt', 'Receipt')} ${r.receiptNo}` : ''}`).join('\n');
    return { kind, reply: H(`Aapki receipts (nayi se purani):\n${list}`, `Your receipts (newest first):\n${list}`) };
  }
  if (kind === 'COURSE') {
    return { kind, reply: H(`Aapka course: ${rec.course_name || '—'}. Admission date: ${ymdOf(rec.admission_date) || '—'}.${rec.expected_completion_date ? ` Course poora hone ki expected date: ${ymdOf(rec.expected_completion_date)}.` : ''}`, `Your course: ${rec.course_name || '—'}. Admission date: ${ymdOf(rec.admission_date) || '—'}.${rec.expected_completion_date ? ` Expected completion: ${ymdOf(rec.expected_completion_date)}.` : ''}`) };
  }
  if (kind === 'BATCH') {
    return { kind, reply: H(`Aapka batch ${rec.batch_start_date ? `${ymdOf(rec.batch_start_date)} se shuru hua` : 'abhi record mein start date ke bina hai'}${rec.faculty_name ? `, faculty: ${rec.faculty_name}` : ''}. Class timing ke liye apni branch se baat kariye.`, `Your batch ${rec.batch_start_date ? `started on ${ymdOf(rec.batch_start_date)}` : 'has no start date on record yet'}${rec.faculty_name ? `, faculty: ${rec.faculty_name}` : ''}. Please ask your branch for class timings.`) };
  }
  if (kind === 'EXAM') {
    return { kind, reply: rec.exam_date ? H(`Aapki exam date: ${ymdOf(rec.exam_date)}.`, `Your exam date: ${ymdOf(rec.exam_date)}.`) : H('Aapki exam date abhi record mein nahi hai — apni branch se poochiye.', 'Your exam date is not on record yet — please ask your branch.') };
  }
  if (kind === 'CERT') {
    if (rec.certificate_issued_date) return { kind, reply: H(`Aapka certificate ${ymdOf(rec.certificate_issued_date)} ko issue ho chuka hai. 🎓`, `Your certificate was issued on ${ymdOf(rec.certificate_issued_date)}. 🎓`) };
    const c = await studentCertV12175(pool, eid);
    if (c) {
      const t = CERT_STAGE_TEXT_V12175[cleanStr(c.queue_stage).toUpperCase()];
      return { kind, reply: t ? H(`Aapka certificate request ${t.hi}.`, `Your certificate request ${t.en}.`) : H('Aapka certificate request process mein hai — branch se latest status poochiye.', 'Your certificate request is in process — ask your branch for the latest status.') };
    }
    const f = await studentFeesV12175(pool, eid);
    if (f && f.dueRs > 0) return { kind, reply: H(`Certificate ke liye pehle poori fee clear honi chahiye — abhi ${fmtRs(f.dueRs)} baaki hai.`, `Your fees must be fully cleared first — ${fmtRs(f.dueRs)} is still due.`) };
    return { kind, reply: H('Aapka certificate request abhi portal mein nahi hai. Course poora hone par apni branch se certificate (CCF) form bharwaiye.', 'There is no certificate request for you yet. When your course is complete, ask your branch to submit the certificate (CCF) form.') };
  }
  return { kind, reply: H('Iska pakka jawab mere paas nahi hai — Helpline 9.105.106.105 par poochiye.', 'I do not know this for sure — please call the Helpline 9.105.106.105.'), unknown: true };
}

// ---------------------------------------------------------------------------------------------------------
// Routes
// ---------------------------------------------------------------------------------------------------------
function mountV12175PreRoutes(app, deps = {}) {
  const getPool = typeof deps.getPool === 'function' ? deps.getPool : () => null;
  const smart = async (req, res, next) => {
    try {
      const b = req.body || {}; const qy = req.query || {};
      const question = cleanStr(b.question || b.query || b.q || qy.q || qy.question);
      if (!question || question.length > 600) return next();
      const v = viewerOfV12175(req, deps);
      if (!v) return next();
      let flags = null;
      try {
        const pf = require('./samyak_v12115_privacy_firewall_and_kanha_engine');
        flags = pf.resolvePrivacyViewerFlagsV12115(req, deps.samyakV700);
      } catch (_e) { flags = null; }
      if (!hoTermsAllowedV12175(flags) && !res.__hoWordsV12175) {
        // Whatever answers next (v12.1.73 SOP route, v12115 brain) — no HO-internal words for this asker.
        const enAsk = wantsEnglishV12175(question, b);
        const origJson = res.json.bind(res);
        res.json = (body) => { try { return origJson(hoWordsPayloadV12175(body, enAsk)); } catch (_e) { return origJson(body); } };
        res.__hoWordsV12175 = true;
      }
      const out = await answerStaffQuestionV12175({ question, body: b, v, flags, pool: getPool(), deps });
      if (!out || out.pass || !out.answer) return next();
      res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, private');
      return res.json(payloadV12175(out.answer, { en: wantsEnglishV12175(question, b), flags, v }));
    } catch (_e) { return next(); }
  };
  app.post(['/api/kanha/chat', '/api/v12115/kanha/ask'], smart);
  app.get('/api/v12115/kanha/ask', smart);
}

function mountV12175Routes(app, deps = {}) {
  const getPool = typeof deps.getPool === 'function' ? deps.getPool : () => null;
  app.get('/api/v12175/status', (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const v = viewerOfV12175(req, deps);
    if (!v) return res.status(401).json({ ok: false, code: 'AUTH_REQUIRED_V12175', error: 'Sign in required.' });
    return res.json({ ok: true, version: VER_V12175, gate: GATE_V12175, readOnly: true, errorCatalog: CATALOG_V12175.count || 0, errorFamilies: K.ERROR_FAMILIES_V12175.length, whyRules: K.WHY_RULES_V12175.length, screens: K.SCREENS_V12175.length, studentKanha: Boolean(studentKeyV12175()) });
  });

  // ---- Students (public path: exempt from the staff mutation lock + curfew by design; own guard below)
  app.post('/api/public/v12175/student-kanha/session', async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const key = studentKeyV12175();
    if (!key) return res.status(503).json({ ok: false, code: 'STUDENT_KANHA_OFF_V12175', error: 'Student Kanha is not available right now. Please call 9.105.106.105.' });
    const b = req.body || {};
    const eid = normEidV12175(b.enrolmentId || b.enrollmentId);
    const m4 = cleanStr(b.mobileLast4).replace(/\D/g, '');
    if (!/^\d{4}-?\d{4,6}$/.test(eid.replace(/^ID/, '')) || m4.length !== 4) return res.status(400).json({ ok: false, code: 'STUDENT_INPUT_V12175', error: 'Enter your Student ID (e.g. 2609-22195) and the last 4 digits of your registered mobile.' });
    const ip = clientIpV12175(req);
    if (rateHitV12175(`ip:${ip}`, 30) || (ATTEMPTS_V12175.get(`fail:${eid}`) || []).filter((t) => Date.now() - t < 15 * 60000).length >= 5) {
      return res.status(429).json({ ok: false, code: 'STUDENT_RATE_LIMIT_V12175', error: 'Too many tries. Please wait 15 minutes or call 9.105.106.105.' });
    }
    const pool = getPool();
    const rec = hasPool(pool) ? await studentRecordV12175(pool, eid) : null;
    const onFile = rec ? (cleanStr(rec.mobile_last4).replace(/\D/g, '').slice(-4) || cleanStr(rec.m4_raw)) : '';
    // Fail closed: no record, or no 4-digit mobile on file, or a mismatch → the same answer (no ID probing).
    if (!rec || onFile.length !== 4 || !crypto.timingSafeEqual(Buffer.from(onFile), Buffer.from(m4))) {
      rateHitV12175(`fail:${eid}`, 1000);
      return res.status(401).json({ ok: false, code: 'STUDENT_NOT_VERIFIED_V12175', error: 'Student ID and mobile digits do not match our records. Please check, or call 9.105.106.105.' });
    }
    const first = cleanStr(rec.student_name).split(/\s+/)[0] || '';
    return res.json({ ok: true, version: VER_V12175, token: signStudentTokenV12175(eid), expiresInSec: STUDENT_TOKEN_TTL_MS_V12175 / 1000, firstName: first });
  });
  app.post('/api/public/v12175/student-kanha/ask', async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const b = req.body || {};
    const tok = verifyStudentTokenV12175(b.token || (req.headers && req.headers['x-samyak-student-token']));
    if (!tok) return res.status(401).json({ ok: false, code: 'STUDENT_SESSION_V12175', error: 'Please sign in again with your Student ID.' });
    const question = cleanStr(b.question).slice(0, 400);
    if (!question) return res.status(400).json({ ok: false, code: 'STUDENT_QUESTION_V12175', error: 'Please type a question.' });
    if (rateHitV12175(`ask:${tok.eid}`, 60)) return res.status(429).json({ ok: false, code: 'STUDENT_RATE_LIMIT_V12175', error: 'Please wait a little and ask again.' });
    const en = wantsEnglishV12175(question, b);
    const a = await answerStudentV12175({ question, eid: tok.eid, pool: getPool(), en });
    return res.json({ ok: true, version: VER_V12175, kind: a.kind, unknown: Boolean(a.unknown), reply: scrubV12175(a.reply), answer: scrubV12175(a.reply), language: en ? 'english' : 'hinglish' });
  });
}

module.exports = {
  VER_V12175,
  GATE_V12175,
  CATALOG_V12175,
  roQueryV12175,
  roPoolV12175,
  isReadOnlySqlV12175,
  scrubV12175,
  wantsEnglishV12175,
  classifyV12175,
  existingBrainGroundedV12175,
  matchCatalogTextV12175,
  sanitizeLastFailureV12175,
  answerErrorV12175,
  answerWhyCantV12175,
  answerWhereV12175,
  answerStaffQuestionV12175,
  payloadV12175,
  hoWordsV12175,
  hoWordsPayloadV12175,
  hoTermsAllowedV12175,
  roleGroupV12175,
  viewerOfV12175,
  signStudentTokenV12175,
  verifyStudentTokenV12175,
  classifyStudentV12175,
  answerStudentV12175,
  mountV12175PreRoutes,
  mountV12175Routes
};
