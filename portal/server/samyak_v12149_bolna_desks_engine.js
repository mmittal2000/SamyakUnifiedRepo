'use strict';
/**
 * ============================================================================
 * SAMYAK ONE PORTAL v12.1.49 (Gate 167) — BOLNA AI 4-DESK CALLING ENGINE
 *                                         + OPTION 1 RECORDED CLICK-TO-CALL
 *
 *  Desk 1 franchise        (Priya)  — Franchise leads only; Franchise caller +91 79658 62944 / WA 74138.10777.
 *  Desk 2 student_lead     (Riya)   — 33 Brand-Owned hubs only (Partner / closed / unknown rejected).
 *  Desk 3 student_alumni   (Meera)  — 33 Brand-Owned hubs only.
 *  Desk 4 student_support  (Ananya) — every caller (branch category passed silently to the ticket).
 *
 *  Mounted BEFORE the v12.1.38 Priya engine so it can pre-route the shared /api/v12138/bolna/* paths:
 *  desks 2-4 are handled here, Desk 1 falls through (next()) to the proven v12.1.38 / v12.1.43 handlers.
 *  Recordings are NEVER downloaded or copied anywhere (no Drive / GCS): only the provider HTTPS URL,
 *  transcript and extracted JSON are stored in PostgreSQL and streamed by the browser via <audio controls>.
 *  No DDL at runtime — schema lives in migrations/v12149/001 (until it is applied, desks 2-4 stay
 *  unavailable and Desk 1 behaves exactly as v12.1.48).
 * ============================================================================
 */

const crypto = require('crypto');

const VER_V12149 = 'v12.1.49';

const DESKS_V12149 = Object.freeze({
  franchise: Object.freeze({ key: 'franchise', persona: 'Priya', label: 'Franchise Sales', agentId: 'e0e8596b-45ea-4456-910c-a44252534161', callerNumber: '+917965862944', transferTarget: '+917413889911', scope: 'FRANCHISE' }),
  student_lead: Object.freeze({ key: 'student_lead', persona: 'Riya', label: 'Student Leads', agentId: '584e8aea-c204-40d0-8eec-6b74ae85d030', callerNumber: '', transferTarget: '', scope: 'BRAND_OWNED' }),
  student_alumni: Object.freeze({ key: 'student_alumni', persona: 'Meera', label: 'Alumni & Students', agentId: '135916e5-251c-4f6c-9a93-ef21958e6574', callerNumber: '', transferTarget: '', scope: 'BRAND_OWNED' }),
  student_support: Object.freeze({ key: 'student_support', persona: 'Ananya', label: 'Student Support', agentId: '6562f182-4d19-40b6-8627-9576376bd22b', callerNumber: '', transferTarget: '', scope: 'ALL' })
});
const DESK_KEYS_V12149 = Object.freeze(Object.keys(DESKS_V12149));
// Franchise-only numbers: Bolna Franchise caller + Franchise WhatsApp 74138.10777. Student desks may never use them.
const FRANCHISE_ONLY_NUMBERS_V12149 = Object.freeze(['7965862944', '7413810777']);
const DAILY_CAP_DEFAULT_V12149 = 50;
const DAILY_CAP_MAX_V12149 = 2000;
const BATCH_MAX_V12149 = 1000;
const INBOUND_BUDGET_MS_V12149 = 150;
const AUTOPILOT_MAX_ATTEMPTS_V12149 = 3;
const AUTOPILOT_RETRY_GAP_HOURS_V12149 = 4;
const AUTOPILOT_PER_TICK_V12149 = 5;
const AUTOPILOT_DESKS_V12149 = Object.freeze(['franchise', 'student_lead']);
const ALUMNI_PURPOSES_V12149 = Object.freeze(['FEE_REMINDER', 'FEEDBACK', 'CERTIFICATE_UPDATE', 'ALUMNI_JOBS', 'GENERAL_CHECKIN']);
const BRANCH_CATEGORIES_V12149 = Object.freeze(['BRAND_OWNED', 'PARTNER_BRANCH', 'CLOSED_BRANCH', 'UNKNOWN']);
const AI_SUPPORT_REPORTER_EMAIL_V12149 = 'ai-support@samyakinfotech.com';
const TASK_SOURCE_V12149 = 'BOLNA_AI_V12149';

const SUPPORT_PRIORITY_V12149 = Object.freeze({
  ANGRY_URGENT: Object.freeze({ priority: 'P0', urgency: 'urgent_4h' }),
  UPSET: Object.freeze({ priority: 'P1', urgency: 'normal_48h' }),
  CALM_INFO: Object.freeze({ priority: 'P2', urgency: 'low_7d' })
});
const SUPPORT_DEPARTMENTS_V12149 = Object.freeze({
  FEES: Object.freeze({ label: 'Fees', roles: ['ACCOUNTS', 'DUE_DESK'] }),
  CERTIFICATE: Object.freeze({ label: 'Certificate', roles: ['CERTIFICATE_DESK'] }),
  ACADEMICS: Object.freeze({ label: 'Academics', roles: ['ACADEMICS'] }),
  PLACEMENT: Object.freeze({ label: 'Placement', roles: ['PLACEMENT'] }),
  TECH: Object.freeze({ label: 'Tech / Portal', roles: ['TECH'] }),
  BRANCH: Object.freeze({ label: 'Branch / Facility', roles: ['ADMIN'] }),
  OTHER: Object.freeze({ label: 'General', roles: ['ADMIN'] })
});

const TAG_RULES_V12149 = Object.freeze({
  franchise: [[/WRONG|STUDENT/, 'STUDENT_WRONG_NUMBER'], [/CALL_?BACK/, 'CALLBACK_NOW'], [/SPACE|REVERT/, 'CHECK_SPACE_AND_REVERT'], [/HOT/, 'HOT'], [/WARM/, 'WARM'], [/COLD/, 'COLD']],
  student_lead: [[/NOT_?INTEREST|WRONG/, 'NOT_INTERESTED_WRONG_NUMBER'], [/ALREADY|JOINED/, 'ALREADY_JOINED'], [/VISIT|HOT|BOOK/, 'HOT_VISIT_BOOKED'], [/WARM|INTEREST/, 'WARM_INTERESTED'], [/CALL_?BACK|LATER|BUSY/, 'CALLBACK_LATER'], [/COLD/, 'COLD_LATER']],
  student_alumni: [[/PTP|PROMIS|WILL_PAY|PAY_ON/, 'PTP_FEE_PROMISED'], [/SUPPORT|CALL_?BACK|COMPLAIN|ISSUE/, 'NEEDS_SUPPORT_CALLBACK'], [/UNHAPPY|NEGATIVE|BAD/, 'UNHAPPY_FEEDBACK'], [/HAPPY|POSITIVE|GOOD|SATISF/, 'HAPPY_FEEDBACK'], [/JOB|PLACEMENT|CAREER/, 'JOB_INTEREST'], [/NO_?RESP|NO_?ANSWER|BUSY/, 'NO_RESPONSE']],
  student_support: [[/ANGRY|URGENT|FURIOUS|ESCALAT/, 'ANGRY_URGENT'], [/UPSET|UNHAPPY|FRUSTRAT|ANNOY|SAD/, 'UPSET'], [/CALM|INFO|NEUTRAL|HAPPY/, 'CALM_INFO']]
});

// The 5 extracted fields shown in every drawer (label + Bolna extraction keys, first non-empty wins).
const FIELD_SPECS_V12149 = Object.freeze({
  franchise: [['Temperature', 'lead_temperature', 'temperature'], ['Next action', 'next_action', 'next_step'], ['City & area', 'city_and_area', 'city_area', 'city'], ['Space & budget', 'space_and_budget', 'budget', 'space'], ['Background', 'background_and_notes', 'background', 'notes']],
  student_lead: [['Course interest', 'course_interest', 'course'], ['Preferred branch', 'preferred_branch', 'branch', 'area'], ['Visit date', 'visit_date', 'visit_time', 'appointment'], ['Current status', 'current_status', 'education', 'occupation'], ['Objection / notes', 'objection', 'concern', 'notes']],
  student_alumni: [['Outcome', 'purpose_outcome', 'outcome', 'call_outcome'], ['Promised date', 'promised_payment_date', 'ptp_date', 'payment_date'], ['Rating', 'feedback_rating', 'rating'], ['Support issue', 'support_issue', 'issue'], ['Job interest', 'job_interest', 'career_interest']],
  student_support: [['Department', 'department', 'dept'], ['Issue', 'issue', 'issue_summary', 'problem'], ['Student name', 'student_name', 'caller_name', 'name'], ['Enrolment ID', 'enrolment_id', 'enrollment_id'], ['Urgency reason', 'urgency_reason', 'reason']]
});

const STUDENT_REDIRECT_NOTE_V12149 = 'Existing student — politely redirect to Student Helpline nine one zero five, one zero six, one zero five.';

// ---------------------------------------------------------------------------
// Pure helpers
// ---------------------------------------------------------------------------
function cleanStr(v) { return v == null ? '' : String(v).trim(); }
function cleanLow(v) { return cleanStr(v).toLowerCase(); }
function compactV12149(v) { return cleanLow(v).replace(/[^a-z0-9]/g, ''); }
function upperKey(v) { return cleanStr(v).toUpperCase().replace(/[^A-Z0-9]+/g, '_').replace(/^_+|_+$/g, ''); }
function newIdV12149(prefix) { return `${prefix}-${Date.now()}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`; }

/** Last 10 digits when they form a valid Indian mobile, else ''. */
function mobile10V12149(v) {
  const d = cleanStr(v).replace(/\D/g, '').slice(-10);
  return /^[6-9]\d{9}$/.test(d) ? d : '';
}

function timingSafeEqV12149(a, b) {
  const x = Buffer.from(String(a || ''), 'utf8');
  const y = Buffer.from(String(b || ''), 'utf8');
  if (!x.length || x.length !== y.length) return false;
  try { return crypto.timingSafeEqual(x, y); } catch (_e) { return false; }
}

function istPartsV12149(nowMs) {
  const d = new Date(Number(nowMs || Date.now()) + 19800000);
  const iso = d.toISOString();
  return { day: iso.slice(0, 10), hhmm: iso.slice(11, 16), minutes: d.getUTCHours() * 60 + d.getUTCMinutes(), stamp: `${iso.slice(0, 10)} ${iso.slice(11, 19)} IST` };
}

function hhmmToMinV12149(s) {
  const m = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(cleanStr(s));
  return m ? Number(m[1]) * 60 + Number(m[2]) : null;
}

function isWithinWindowV12149(startIst, endIst, nowMs) {
  const s = hhmmToMinV12149(startIst);
  const e = hhmmToMinV12149(endIst);
  if (s == null || e == null || s >= e) return false;
  const n = istPartsV12149(nowMs).minutes;
  return n >= s && n < e;
}

function safeHttpsUrlV12149(u) {
  const s = cleanStr(u).slice(0, 1000);
  return /^https:\/\/[^\s"'<>]+$/i.test(s) ? s : '';
}

function deskForAgentIdV12149(agentId, desks) {
  const a = cleanLow(agentId);
  if (!a) return '';
  for (const d of (Array.isArray(desks) ? desks : [])) {
    if (d && cleanLow(d.agentId) === a) return d.desk;
  }
  for (const k of DESK_KEYS_V12149) if (cleanLow(DESKS_V12149[k].agentId) === a) return k;
  return '';
}

function agentIdFromPayloadV12149(b) {
  const x = b || {};
  return cleanStr(x.agent_id || (x.agent && x.agent.id) || (x.context_details && x.context_details.agent_id) || x.agentId || '');
}

/** Bolna dashboard "Send test" pings carry no call identity: answer 200 and persist nothing. */
function isBolnaTestPingV12149(b) {
  const x = b || {};
  if (x.test === true || /^test/i.test(cleanStr(x.event || x.type))) return true;
  const tel = (x.telephony_data && typeof x.telephony_data === 'object') ? x.telephony_data : {};
  const hasIdentity = cleanStr(x.execution_id || x.id || x.call_id || x.callId) ||
    cleanStr(x.recipient_phone_number || x.from_number || x.user_number || tel.from_number || tel.to_number || x.mobile || x.phone) ||
    cleanStr(x.transcript);
  return !hasIdentity;
}

function isCompletedStatusV12149(status) {
  return /^(COMPLETED|ENDED|CALL_ENDED|CALL_COMPLETED|CALL_DISCONNECTED|DISCONNECTED)$/.test(upperKey(status));
}

function extractionValueV12149(v) {
  if (v == null) return '';
  if (typeof v === 'object') {
    if (v.value != null) return cleanStr(v.value);
    if (v.answer != null) return cleanStr(v.answer);
    return cleanStr(JSON.stringify(v));
  }
  return cleanStr(v);
}

/** Merge Bolna extracted_data / custom_extractions / extractions (object or [{key,value}]) into one flat map. */
function flattenExtractionsV12149(body) {
  const b = body || {};
  const flat = {};
  const absorb = (src, depth) => {
    if (!src || depth > 2) return;
    let obj = src;
    if (typeof obj === 'string') { try { obj = JSON.parse(obj); } catch (_e) { return; } }
    if (Array.isArray(obj)) {
      for (const it of obj) {
        if (!it || typeof it !== 'object') continue;
        const k = cleanLow(it.key || it.name || it.field || it.identifier).replace(/[\s-]+/g, '_');
        if (k) flat[k] = extractionValueV12149(it.value != null ? it.value : it.answer);
      }
      return;
    }
    if (typeof obj === 'object') {
      for (const [k, v] of Object.entries(obj)) {
        if (v && typeof v === 'object' && !Array.isArray(v) && v.value == null && v.answer == null) { absorb(v, depth + 1); continue; }
        flat[cleanLow(k).replace(/[\s-]+/g, '_')] = extractionValueV12149(v);
      }
    }
  };
  absorb(b.extracted_data, 0);
  absorb(b.custom_extractions, 0);
  absorb(b.extractions, 0);
  return flat;
}

function normalizeTagV12149(desk, raw) {
  const up = upperKey(raw);
  const rules = TAG_RULES_V12149[desk] || [];
  if (!up) return '';
  for (const [, tag] of rules) if (up === tag) return tag;
  for (const [re, tag] of rules) if (re.test(up)) return tag;
  return up.slice(0, 60);
}

function normalizeMoodV12149(raw) {
  const up = upperKey(raw);
  if (!up) return '';
  for (const [re, tag] of TAG_RULES_V12149.student_support) if (re.test(up)) return tag;
  return 'CALM_INFO';
}

function normalizeDepartmentV12149(raw) {
  const up = upperKey(raw);
  if (!up) return 'OTHER';
  if (SUPPORT_DEPARTMENTS_V12149[up]) return up;
  if (/FEE|PAY|EMI|REFUND|RECEIPT|DUE/.test(up)) return 'FEES';
  if (/CERT/.test(up)) return 'CERTIFICATE';
  if (/CLASS|BATCH|FACULTY|TRAINER|ACADEM|EXAM|COURSE|STUDY/.test(up)) return 'ACADEMICS';
  if (/JOB|PLACE|INTERN|CAREER/.test(up)) return 'PLACEMENT';
  if (/PORTAL|APP|LOGIN|LMS|TECH|WEBSITE|PASSWORD/.test(up)) return 'TECH';
  if (/BRANCH|CENTRE|CENTER|FACILITY|INFRA|STAFF/.test(up)) return 'BRANCH';
  return 'OTHER';
}

function supportPriorityV12149(mood) {
  return SUPPORT_PRIORITY_V12149[normalizeMoodV12149(mood) || 'CALM_INFO'] || SUPPORT_PRIORITY_V12149.CALM_INFO;
}

/** Promise-to-pay date: YYYY-MM-DD / DD-MM-YYYY / DD/MM/YYYY (2- or 4-digit year), today .. today+120 IST, else ''. */
function normalizePromiseDateV12149(raw, nowMs) {
  const s = cleanStr(raw);
  let y; let m; let d;
  let mm = /^(\d{4})-(\d{1,2})-(\d{1,2})/.exec(s);
  if (mm) { y = +mm[1]; m = +mm[2]; d = +mm[3]; } else {
    mm = /^(\d{1,2})[-/.](\d{1,2})[-/.](\d{2,4})$/.exec(s);
    if (!mm) return '';
    d = +mm[1]; m = +mm[2]; y = +mm[3]; if (y < 100) y += 2000;
  }
  const dt = new Date(Date.UTC(y, m - 1, d));
  if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== m - 1 || dt.getUTCDate() !== d) return '';
  const iso = dt.toISOString().slice(0, 10);
  const today = istPartsV12149(nowMs).day;
  const max = new Date(Date.parse(`${today}T00:00:00Z`) + 120 * 86400000).toISOString().slice(0, 10);
  return iso >= today && iso <= max ? iso : '';
}

/** Desk-aware outcome: tag, mood, department, promise date and the 5 drawer fields. */
function parseDeskOutcomeV12149(body, desk, nowMs) {
  const b = body || {};
  const flat = flattenExtractionsV12149(b);
  const pick = (...keys) => { for (const k of keys) { if (flat[k]) return flat[k]; } return ''; };
  const rawTag = pick('call_tag', 'ai_tag', 'lead_tag', 'outcome', 'call_outcome', 'disposition', 'lead_temperature', 'temperature', 'tag');
  const moodRaw = pick('mood', 'caller_mood', 'sentiment', 'emotion', 'priority');
  const mood = desk === 'student_support' ? (normalizeMoodV12149(moodRaw || rawTag) || 'CALM_INFO') : normalizeMoodV12149(moodRaw);
  const tag = desk === 'student_support' ? mood : normalizeTagV12149(desk, rawTag);
  const specs = FIELD_SPECS_V12149[desk] || [];
  const fields = specs.map(([label, ...keys]) => ({ label, value: pick(...keys).slice(0, 300) }));
  return {
    tag,
    mood,
    temperature: desk === 'franchise' ? normalizeTagV12149('franchise', pick('lead_temperature', 'temperature')) : '',
    outcome: normalizeTagV12149(desk, pick('call_outcome', 'outcome', 'ai_tag', 'call_tag', 'next_action')),
    department: normalizeDepartmentV12149(pick('department', 'dept', 'issue_department', 'category')),
    promisedPaymentDate: normalizePromiseDateV12149(pick('promised_payment_date', 'ptp_date', 'payment_date', 'promise_date'), nowMs),
    studentName: pick('student_name', 'caller_name', 'name').slice(0, 120),
    issue: pick('issue', 'issue_summary', 'problem', 'query', 'support_issue').slice(0, 1500),
    summary: cleanStr(b.summary || pick('summary', 'call_summary')).slice(0, 2000),
    fields
  };
}

/** Branch category (silent, internal): BRAND_OWNED | PARTNER_BRANCH | CLOSED_BRANCH | UNKNOWN. */
function branchCategoryV12149(branch, sets) {
  const k = compactV12149(branch);
  if (!k) return 'UNKNOWN';
  const s = sets || {};
  if (s.boHubs && s.boHubs.has(k)) return 'BRAND_OWNED';
  if (s.closed && s.closed.has(k)) return 'CLOSED_BRANCH';
  if (s.partners && s.partners.has(k)) return 'PARTNER_BRANCH';
  return 'UNKNOWN';
}

function isBrandOwnedBranchV12149(branch, sets) {
  return branchCategoryV12149(branch, sets) === 'BRAND_OWNED';
}

/** Validate one desk patch against the current row. Student desks may never carry a Franchise number. */
function normalizeDeskPatchV12149(desk, patch, prev) {
  if (!DESK_KEYS_V12149.includes(desk)) return { ok: false, error: `Unknown desk "${cleanStr(desk).slice(0, 30)}".` };
  const p = patch || {};
  const cur = prev || {};
  const out = {
    enabled: p.enabled !== undefined ? Boolean(p.enabled) : Boolean(cur.enabled),
    autopilotEnabled: p.autopilotEnabled !== undefined ? Boolean(p.autopilotEnabled) : (p.autopilot_enabled !== undefined ? Boolean(p.autopilot_enabled) : Boolean(cur.autopilotEnabled)),
    agentId: cleanLow(p.agentId !== undefined ? p.agentId : (p.agent_id !== undefined ? p.agent_id : (cur.agentId || DESKS_V12149[desk].agentId))),
    callerNumber: cur.callerNumber || '',
    dailyCap: Number(cur.dailyCap || DAILY_CAP_DEFAULT_V12149),
    windowStartIst: cleanStr(cur.windowStartIst || '10:00'),
    windowEndIst: cleanStr(cur.windowEndIst || '19:30')
  };
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/.test(out.agentId)) return { ok: false, error: `${DESKS_V12149[desk].label}: Agent ID must be a Bolna agent UUID.` };
  const rawCaller = p.callerNumber !== undefined ? p.callerNumber : p.caller_number;
  if (rawCaller !== undefined) {
    const s = cleanStr(rawCaller);
    if (!s) out.callerNumber = '';
    else {
      const m = mobile10V12149(s);
      if (!m) return { ok: false, error: `${DESKS_V12149[desk].label}: caller number must be a 10-digit Indian number.` };
      out.callerNumber = `+91${m}`;
    }
  }
  if (desk !== 'franchise' && FRANCHISE_ONLY_NUMBERS_V12149.includes(out.callerNumber.replace(/\D/g, '').slice(-10))) {
    return { ok: false, code: 'FRANCHISE_NUMBER_FORBIDDEN_V12149', error: `${DESKS_V12149[desk].label} can never dial from the Franchise number.` };
  }
  const rawCap = p.dailyCap !== undefined ? p.dailyCap : p.daily_cap;
  if (rawCap !== undefined) {
    const n = Math.round(Number(rawCap));
    if (!Number.isFinite(n) || n < 1) return { ok: false, error: `${DESKS_V12149[desk].label}: daily cap must be 1-${DAILY_CAP_MAX_V12149}.` };
    out.dailyCap = Math.min(DAILY_CAP_MAX_V12149, n);
  }
  const ws = p.windowStartIst !== undefined ? p.windowStartIst : p.window_start_ist;
  const we = p.windowEndIst !== undefined ? p.windowEndIst : p.window_end_ist;
  if (ws !== undefined) out.windowStartIst = cleanStr(ws);
  if (we !== undefined) out.windowEndIst = cleanStr(we);
  const s = hhmmToMinV12149(out.windowStartIst);
  const e = hhmmToMinV12149(out.windowEndIst);
  if (s == null || e == null || s >= e) return { ok: false, error: `${DESKS_V12149[desk].label}: calling window must be HH:MM-HH:MM with start before end.` };
  return { ok: true, value: out };
}

function presentDeskV12149(key, row, tableReady) {
  const def = DESKS_V12149[key];
  const r = row || {};
  const cap = Number(r.daily_cap || DAILY_CAP_DEFAULT_V12149);
  const today = Number(r.today_calls_count || 0);
  return {
    desk: key,
    persona: def.persona,
    label: def.label,
    scope: def.scope,
    agentId: cleanStr(r.agent_id || def.agentId),
    callerNumber: row ? cleanStr(r.caller_number) : def.callerNumber,
    transferTarget: row ? cleanStr(r.transfer_target) : def.transferTarget,
    enabled: Boolean(row && r.enabled),
    autopilotEnabled: Boolean(row && r.autopilot_enabled),
    autopilotSupported: AUTOPILOT_DESKS_V12149.includes(key),
    dailyCap: cap,
    windowStartIst: cleanStr(r.window_start_ist || '10:00'),
    windowEndIst: cleanStr(r.window_end_ist || '19:30'),
    todayCallsCount: today,
    remainingToday: Math.max(0, cap - today),
    updatedBy: cleanStr(r.updated_by),
    updatedAt: r.updated_at || null,
    configured: Boolean(tableReady && row)
  };
}

function buildSupportTicketTitleV12149({ department, studentName, mobile10 } = {}) {
  const dep = SUPPORT_DEPARTMENTS_V12149[normalizeDepartmentV12149(department)] || SUPPORT_DEPARTMENTS_V12149.OTHER;
  const who = cleanStr(studentName) || cleanStr(mobile10) || 'Unknown caller';
  return `[AI Support - ${dep.label}] ${who}`.slice(0, 180);
}

function buildSupportTicketDescriptionV12149(x = {}) {
  const pr = supportPriorityV12149(x.mood);
  const dep = SUPPORT_DEPARTMENTS_V12149[normalizeDepartmentV12149(x.department)] || SUPPORT_DEPARTMENTS_V12149.OTHER;
  return [
    `Priority: ${pr.priority} (${normalizeMoodV12149(x.mood) || 'CALM_INFO'}) · Department: ${dep.label} · Raised by AI ${cleanStr(x.persona) || 'Ananya'} (Bolna)`,
    `Caller: ${cleanStr(x.studentName) || 'Unknown'} (${cleanStr(x.mobile10) || 'no number'})${x.enrolmentId ? ` · Enrolment: ${cleanStr(x.enrolmentId)}` : ''}${x.branch ? ` · Branch: ${cleanStr(x.branch)}` : ''}`,
    `Branch category (internal): ${BRANCH_CATEGORIES_V12149.includes(x.branchCategory) ? x.branchCategory : 'UNKNOWN'}`,
    x.issue ? `Issue: ${cleanStr(x.issue).slice(0, 1500)}` : '',
    x.summary ? `AI call summary: ${cleanStr(x.summary).slice(0, 1500)}` : '',
    x.recordingUrl ? `Recording: ${x.recordingUrl}` : '',
    x.callId ? `Bolna call: ${cleanStr(x.callId)}` : ''
  ].filter(Boolean).join('\n').slice(0, 4000);
}

/** Franchise (Desk 1) follow-up task rule: HOT / WARM temperature or a CALLBACK_NOW / CHECK_SPACE_AND_REVERT outcome. */
function franchiseTaskDecisionV12149({ temperature, outcome } = {}) {
  const t = upperKey(temperature);
  const o = upperKey(outcome);
  if (t === 'HOT' || o === 'CALLBACK_NOW') return { create: true, priority: 'URGENT' };
  if (t === 'WARM' || o === 'CHECK_SPACE_AND_REVERT') return { create: true, priority: 'HIGH' };
  return { create: false, priority: '' };
}

function counselorTaskDecisionV12149(tag) {
  if (tag === 'HOT_VISIT_BOOKED') return { create: true, priority: 'URGENT' };
  if (tag === 'WARM_INTERESTED') return { create: true, priority: 'HIGH' };
  return { create: false, priority: '' };
}

function feeStatusTextV12149(balance) {
  const n = Number(balance);
  if (!Number.isFinite(n)) return 'UNKNOWN';
  if (n <= 0) return 'Fully paid';
  return `Balance due Rs ${Math.round(n).toLocaleString('en-IN')}`;
}

function newCallerVarsV12149() {
  return {
    caller_type: 'NEW_CALLER', lead_name: '', lead_city: '', notes: 'First-time caller.',
    student_name: '', enrolment_id: '', course_name: '', branch_name: '', city: '', course_interest: '',
    branch_category: 'UNKNOWN', fee_status: '', certificate_status: '', open_ticket_summary: 'None',
    franchise_lead_name: '', franchise_stage: '', franchise_owner: '', franchise_city: ''
  };
}

function cityFromBranchV12149(branch) {
  const parts = cleanStr(branch).split(/\s+-\s+|_/).map(cleanStr).filter(Boolean);
  return parts.length >= 2 ? parts[1] : '';
}

/** Flat Bolna variables (strings only). Legacy Priya keys (caller_type, lead_name, lead_city, notes) are kept. */
function buildInboundFlatVarsV12149({ fran, adm, lead, tickets, sets, branchNames } = {}) {
  const v = newCallerVarsV12149();
  const nameOf = (code) => (branchNames && branchNames.get(compactV12149(code))) || cleanStr(code);
  if (adm) {
    const br = cleanStr(adm.branch_code);
    v.student_name = cleanStr(adm.student_name).slice(0, 120);
    v.enrolment_id = cleanStr(adm.enrollment_id).slice(0, 48);
    v.course_name = cleanStr(adm.course_name).slice(0, 160);
    v.branch_name = nameOf(br).slice(0, 160);
    v.city = cityFromBranchV12149(v.branch_name || br).slice(0, 80);
    v.branch_category = branchCategoryV12149(br, sets);
    v.fee_status = feeStatusTextV12149(adm.balance_rs != null ? adm.balance_rs : adm.balance_due);
    v.certificate_status = cleanStr(adm.cert_stage) || (adm.cert_hold ? 'ON_HOLD' : 'NOT_APPLIED');
  } else if (lead) {
    const br = cleanStr(lead.branch_canon);
    v.student_name = cleanStr(lead.student_name).slice(0, 120);
    v.course_interest = cleanStr(lead.primary_course).slice(0, 160);
    v.branch_name = nameOf(br).slice(0, 160);
    v.city = (cleanStr(lead.city_or_pin) || cityFromBranchV12149(br)).slice(0, 80);
    v.branch_category = branchCategoryV12149(br, sets);
  }
  const t = Array.isArray(tickets) ? tickets : [];
  v.open_ticket_summary = t.length ? t.slice(0, 3).map((x) => `${cleanStr(x.ticket_id)} (${cleanStr(x.status)}): ${cleanStr(x.title).slice(0, 80)}`).join('; ') : 'None';
  if (fran) {
    v.franchise_lead_name = cleanStr(fran.investor_name).slice(0, 120);
    v.franchise_stage = cleanStr(fran.stage).slice(0, 60);
    v.franchise_owner = cleanStr(fran.owner_name).slice(0, 120);
    v.franchise_city = cleanStr(fran.city).slice(0, 120);
  }
  // Legacy Priya context (priority: Franchise lead > admitted student > student lead > new caller)
  if (fran) {
    Object.assign(v, { caller_type: 'FRANCHISE_LEAD', lead_name: v.franchise_lead_name, lead_city: v.franchise_city, notes: cleanStr(fran.notes_summary).slice(0, 600) });
    if (fran.last_summary) v.last_summary = cleanStr(fran.last_summary).slice(0, 600);
    v.stage = v.franchise_stage; v.owner = v.franchise_owner;
  } else if (adm || lead) {
    Object.assign(v, { caller_type: 'STUDENT', lead_name: v.student_name, lead_city: v.branch_name, notes: STUDENT_REDIRECT_NOTE_V12149 });
  }
  return v;
}

// ---------------------------------------------------------------------------
// Option 1: recorded human click-to-call adapter (Exotel / Tata Tele Smartflo / Vobiz) — env NAMES only
// ---------------------------------------------------------------------------
const CLICK2CALL_PROVIDERS_V12149 = Object.freeze(['exotel', 'tatatele', 'vobiz']);

function clickToCallConfigV12149(env) {
  const e = env || process.env;
  const provider = cleanLow(e.CLICK2CALL_PROVIDER).replace(/[^a-z]/g, '');
  const missing = ['CLICK2CALL_PROVIDER', 'CLICK2CALL_API_KEY', 'CLICK2CALL_API_SECRET', 'CLICK2CALL_CALLER_ID'].filter((k) => !cleanStr(e[k]));
  if (provider && !CLICK2CALL_PROVIDERS_V12149.includes(provider)) missing.push('CLICK2CALL_PROVIDER (exotel | tatatele | vobiz)');
  if (provider === 'exotel' && !cleanStr(e.CLICK2CALL_ACCOUNT_SID)) missing.push('CLICK2CALL_ACCOUNT_SID');
  return { provider, configured: missing.length === 0, missing };
}

function callbackTokenV12149(callId, secret) {
  return crypto.createHmac('sha256', String(secret || '')).update(`c2c:${cleanStr(callId)}`).digest('hex').slice(0, 40);
}

/** Provider request (pure). Shapes follow each provider's public click-to-call API; verify at activation. */
function buildClickToCallRequestV12149({ provider, env, agentMobile10, customerMobile10, callbackUrl, callId }) {
  const e = env || process.env;
  const key = cleanStr(e.CLICK2CALL_API_KEY);
  const secret = cleanStr(e.CLICK2CALL_API_SECRET);
  const callerId = cleanStr(e.CLICK2CALL_CALLER_ID);
  if (provider === 'exotel') {
    const host = cleanStr(e.CLICK2CALL_API_BASE || 'api.exotel.com').replace(/^https?:\/\//, '').replace(/\/+$/, '');
    const form = new URLSearchParams({ From: `0${agentMobile10}`, To: `0${customerMobile10}`, CallerId: callerId, Record: 'true', StatusCallback: callbackUrl, 'StatusCallbackEvents[0]': 'terminal', CustomField: callId });
    return { url: `https://${host}/v1/Accounts/${encodeURIComponent(cleanStr(e.CLICK2CALL_ACCOUNT_SID))}/Calls/connect.json`, method: 'POST', headers: { Authorization: `Basic ${Buffer.from(`${key}:${secret}`).toString('base64')}`, 'Content-Type': 'application/x-www-form-urlencoded' }, body: form.toString() };
  }
  if (provider === 'tatatele') {
    const base = cleanStr(e.CLICK2CALL_API_BASE || 'https://api-smartflo.tatateleservices.com').replace(/\/+$/, '');
    return { url: `${base}/v1/click_to_call`, method: 'POST', headers: { Authorization: key, 'Content-Type': 'application/json' }, body: JSON.stringify({ agent_number: agentMobile10, destination_number: customerMobile10, caller_id: callerId, async: 1, custom_identifier: callId, call_back_url: callbackUrl }) };
  }
  if (provider === 'vobiz') {
    const base = cleanStr(e.CLICK2CALL_API_BASE || 'https://api.vobiz.ai/api/v1').replace(/\/+$/, '');
    return { url: `${base}/Account/${encodeURIComponent(key)}/Call/`, method: 'POST', headers: { 'X-Auth-ID': key, 'X-Auth-Token': secret, 'Content-Type': 'application/json' }, body: JSON.stringify({ from: callerId, to: `91${agentMobile10}`, bridge_to: `91${customerMobile10}`, record: true, callback_url: callbackUrl, hangup_url: callbackUrl, custom_identifier: callId }) };
  }
  return null;
}

/** Normalise any provider's status callback (JSON or form) into { status, durationSec, recordingUrl, providerCallId }. */
function parseClickToCallCallbackV12149(body) {
  const b = body || {};
  const rec = b.RecordingUrl || b.recording_url || b.recordingUrl || b.RecordUrl || (Array.isArray(b.recordings) && b.recordings[0] && (b.recordings[0].url || b.recordings[0].recording_url)) || '';
  const dur = Number(b.ConversationDuration || b.DialCallDuration || b.Duration || b.duration || b.billsec || b.call_duration || 0);
  return {
    status: upperKey(b.Status || b.CallStatus || b.status || b.call_status || 'COMPLETED').slice(0, 40) || 'COMPLETED',
    durationSec: Number.isFinite(dur) && dur > 0 ? Math.round(dur) : 0,
    recordingUrl: safeHttpsUrlV12149(rec),
    providerCallId: cleanStr(b.CallSid || b.call_sid || b.call_id || b.uuid || b.CallUUID || '').slice(0, 120)
  };
}

async function defaultBolnaPostV12149(url, apiKey, payload) {
  const ctrl = typeof AbortController === 'function' ? new AbortController() : null;
  const t = ctrl ? setTimeout(() => ctrl.abort(), 10000) : null;
  try {
    const r = await fetch(url, { method: 'POST', headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' }, body: JSON.stringify(payload), signal: ctrl ? ctrl.signal : undefined });
    const raw = await r.text().catch(() => '');
    let json = null; try { json = JSON.parse(raw); } catch (_e) {}
    return { status: r.status, json, raw };
  } finally { if (t) clearTimeout(t); }
}

async function defaultHttpV12149(req) {
  const ctrl = typeof AbortController === 'function' ? new AbortController() : null;
  const t = ctrl ? setTimeout(() => ctrl.abort(), 10000) : null;
  try {
    const r = await fetch(req.url, { method: req.method, headers: req.headers, body: req.body, signal: ctrl ? ctrl.signal : undefined });
    const raw = await r.text().catch(() => '');
    let json = null; try { json = JSON.parse(raw); } catch (_e) {}
    return { status: r.status, json, raw };
  } finally { if (t) clearTimeout(t); }
}

function withTimeoutV12149(promise, ms, fallback) {
  let t = null;
  return Promise.race([
    Promise.resolve(promise).catch(() => fallback),
    new Promise((resolve) => { t = setTimeout(() => resolve(fallback), ms); })
  ]).finally(() => { if (t) clearTimeout(t); });
}

// ---------------------------------------------------------------------------
// Routes
// ---------------------------------------------------------------------------
function mountSamyakV12149BolnaDeskRoutes(app, deps = {}) {
  const getPool = typeof deps.getPool === 'function' ? deps.getPool : (() => null);
  const nowMs = typeof deps.nowMs === 'function' ? deps.nowMs : (() => Date.now());
  const env = deps.env || process.env;
  const bolnaPost = typeof deps.bolnaPostImpl === 'function' ? deps.bolnaPostImpl : defaultBolnaPostV12149;
  const httpImpl = typeof deps.httpImpl === 'function' ? deps.httpImpl : defaultHttpV12149;
  const sleep = typeof deps.sleep === 'function' ? deps.sleep : ((ms) => new Promise((r) => setTimeout(r, ms)));
  const lazy = (name, path) => { if (deps[name]) return deps[name]; try { return require(path); } catch (_e) { return null; } };
  const helpdesk = () => lazy('samyakV1219Helpdesk', './samyak_v1219_helpdesk_ticketing_engine');
  const leados = () => lazy('leadosV530', './leados_meritto_v530');
  const retailScope = typeof deps.retailScopeImpl === 'function' ? deps.retailScopeImpl : ((v) => { const m = lazy('samyakV12146', './samyak_v12146_sales_cockpit_engine'); return m && m.retailScopeV12146 ? m.retailScopeV12146(v) : { ok: false }; });
  const franchiseAcl = typeof deps.franchiseAclImpl === 'function' ? deps.franchiseAclImpl : ((v) => { const m = lazy('samyakV854', './samyak_v854_franchise_meritto_b2b_crm_engine'); try { return (m && m.resolveFranchiseB2bAclV854 && m.resolveFranchiseB2bAclV854(v)) || { allowed: false }; } catch (_e) { return { allowed: false }; } });

  const desksCache = { at: 0, value: null };
  const setsCache = { at: 0, value: null, pending: null };
  const batchJobs = new Map();
  let autopilotRunning = false;

  function actorV12149(req) {
    const email = cleanLow(req && req.samyakVerifiedEmail);
    if (!email || !email.includes('@')) return null;
    let v = null;
    try { v = deps.samyakV700 && deps.samyakV700.classifyViewerAccessV700 ? deps.samyakV700.classifyViewerAccessV700(email, '', email) : null; } catch (_e) { v = null; }
    const viewer = v ? Object.assign({}, v, { email }) : { email };
    const isCmd = Boolean(viewer.isEffectiveCmd);
    const isAdmin = Boolean(isCmd || viewer.isAdmin || viewer.isSubAdmin || viewer.isRealAuthSubAdmin);
    const isPartner = Boolean(viewer.isPartner);
    let fran = false; try { fran = Boolean(franchiseAcl(viewer).allowed); } catch (_e) { fran = false; }
    let retail = { ok: false }; try { retail = retailScope(viewer) || { ok: false }; } catch (_e) { retail = { ok: false }; }
    return { email, name: cleanStr(viewer.displayName || email), isCmd, isAdmin, isPartner, canFranchise: !isPartner && (isAdmin || fran), retail };
  }
  function canStudentBranch(a, branch) {
    if (!a || a.isPartner || !a.retail || !a.retail.ok) return false;
    if (a.retail.canSeeAll || a.isAdmin) return true;
    const k = compactV12149(branch);
    return Boolean(k) && (a.retail.allowed || []).some((b) => compactV12149(b) === k);
  }
  const deny = (res, status, code, error) => res.status(status).json({ ok: false, code, error });

  function webhookSecret() { return cleanStr(env.BOLNA_WEBHOOK_SECRET); }
  function providedSecret(req) {
    const h = req.headers || {};
    return cleanStr(h['x-bolna-webhook-secret'] || h['x-webhook-secret'] || String(h.authorization || '').replace(/^Bearer\s+/i, '') || (req.query && req.query.secret));
  }
  /** Fail-closed secret check for desk routes: 503 when no secret is configured, 401 when wrong. */
  function secretErr(req) {
    // v12.1.61: the v12161 webhook pre-route verified this execution with the Bolna API (Bolna sends no secret).
    if (req && req.samyakBolnaVerifiedV12161) return null;
    const sec = webhookSecret();
    if (!sec) return { status: 503, code: 'BOLNA_SECRET_NOT_CONFIGURED_V12149', error: 'Bolna webhook secret is not configured (503).' };
    if (!timingSafeEqV12149(providedSecret(req), sec)) return { status: 401, code: 'BOLNA_SECRET_INVALID_V12149', error: 'Invalid Bolna webhook secret (401).' };
    return null;
  }

  async function loadDesks(pool, { fresh } = {}) {
    if (!fresh && desksCache.value && nowMs() - desksCache.at < 5000) return desksCache.value;
    let rows = [];
    let tableReady = false;
    if (pool) {
      try {
        const r = await pool.query(`/*q:v12149-desks*/ SELECT d.*, COALESCE(c.n, 0)::int AS today_calls_count
            FROM samyak_v12149_bolna_desks d
            LEFT JOIN (SELECT desk, COUNT(*) AS n FROM samyak_v12138_bolna_calls
                        WHERE created_at >= (date_trunc('day', NOW() AT TIME ZONE 'Asia/Kolkata') AT TIME ZONE 'Asia/Kolkata')
                          AND initiated_by <> 'BOLNA_WEBHOOK' AND UPPER(status) = 'INITIATED'
                        GROUP BY desk) c ON c.desk = d.desk_key`);
        rows = (r && r.rows) || [];
        tableReady = true;
      } catch (_e) { tableReady = false; }
    }
    const byKey = new Map(rows.map((x) => [x.desk_key, x]));
    const value = { tableReady, desks: DESK_KEYS_V12149.map((k) => presentDeskV12149(k, byKey.get(k), tableReady)) };
    desksCache.value = value; desksCache.at = nowMs();
    return value;
  }
  const deskOf = (state, key) => state.desks.find((d) => d.desk === key);

  async function loadBranchSets(pool) {
    if (setsCache.value && nowMs() - setsCache.at < 10 * 60 * 1000) return setsCache.value;
    if (!pool) return setsCache.value || { boHubs: new Set(), partners: new Set(), closed: new Set(), names: new Map() };
    if (!setsCache.pending) {
      setsCache.pending = (async () => {
        const [h, p] = await Promise.all([
          pool.query(`/*q:v12149-hubs*/ SELECT branch_name FROM samyak_brand_owned_hubs_v12140 WHERE is_active`).catch(() => ({ rows: [] })),
          pool.query(`/*q:v12149-partners*/ SELECT branch_code, branch_name, current_status FROM samyak_partner_master_ssot_v12135`).catch(() => ({ rows: [] }))
        ]);
        const boHubs = new Set(); const partners = new Set(); const closed = new Set(); const names = new Map();
        for (const x of h.rows || []) { const k = compactV12149(x.branch_name); if (k) { boHubs.add(k); names.set(k, cleanStr(x.branch_name)); } }
        for (const x of p.rows || []) {
          const isClosed = /^\s*closed/i.test(cleanStr(x.current_status));
          for (const raw of [x.branch_code, x.branch_name]) {
            const k = compactV12149(raw);
            if (!k) continue;
            (isClosed ? closed : partners).add(k);
            if (!names.has(k) && cleanStr(x.branch_name)) names.set(k, cleanStr(x.branch_name));
          }
        }
        const value = { boHubs, partners, closed, names };
        if (boHubs.size) { setsCache.value = value; setsCache.at = nowMs(); }
        return value;
      })().finally(() => { setsCache.pending = null; });
    }
    return setsCache.pending;
  }
  setTimeout(() => { loadBranchSets(getPool()).catch(() => {}); }, 12000).unref?.();

  async function insertTask(pool, t) {
    const r = await pool.query(`/*q:v12149-task*/ INSERT INTO portal_tasks (task_id, title, description, priority, assignee_email, assignee_role, branch, due_date, created_by, source_type, source_ref, audit_log)
        VALUES ($1,$2,$3,$4,$5,$6,$7,$8::date,'system:bolna-v12149',$9,$10,'[]'::jsonb) ON CONFLICT DO NOTHING`,
      [newIdV12149('PT'), cleanStr(t.title).slice(0, 200), cleanStr(t.description).slice(0, 4000), t.priority, cleanLow(t.assigneeEmail), t.role, cleanStr(t.branch).slice(0, 160), istPartsV12149(nowMs()).day, TASK_SOURCE_V12149, t.ref]);
    return (r && r.rowCount) || 0;
  }

  async function createSupportTicket(pool, x) {
    const hd = helpdesk();
    if (!hd || typeof hd.createTicketWithLinkedTaskV1219 !== 'function') return { ok: false, error: 'helpdesk unavailable' };
    const pr = supportPriorityV12149(x.mood);
    const dep = normalizeDepartmentV12149(x.department);
    const out = await hd.createTicketWithLinkedTaskV1219({
      pool,
      samyakV1213: deps.samyakV1213 || null,
      input: {
        sourceSurface: 'portal', category: 'other', urgency: pr.urgency, branch: cleanStr(x.branch).slice(0, 160),
        title: buildSupportTicketTitleV12149({ department: dep, studentName: x.studentName, mobile10: x.mobile10 }),
        description: buildSupportTicketDescriptionV12149(Object.assign({}, x, { department: dep })),
        reporterName: cleanStr(x.studentName) || 'Caller (AI Support)', reporterEmail: AI_SUPPORT_REPORTER_EMAIL_V12149, reporterPhone: cleanStr(x.mobile10)
      }
    });
    const ticketId = out && out.ticket && out.ticket.ticketId;
    if (ticketId) {
      await pool.query(`/*q:v12149-ticket-roles*/ UPDATE samyak_v1219_tickets SET assigned_to_roles = ARRAY(SELECT DISTINCT unnest(assigned_to_roles || $2::text[])), updated_at = NOW() WHERE ticket_id = $1`,
        [ticketId, SUPPORT_DEPARTMENTS_V12149[dep].roles]).catch(() => {});
    }
    return { ok: Boolean(ticketId), ticketId, priority: pr.priority };
  }

  // ---- Webhook core for desks 2-4 -------------------------------------------------------------
  async function handleDeskWebhook(pool, desk, b) {
    const persona = DESKS_V12149[desk].persona;
    const execId = cleanStr(b.execution_id || b.id || b.call_id || b.callId);
    const callId = execId ? `BLN-${execId.slice(0, 64)}` : newIdV12149('BLN-WH');
    const ud = (b.context_details && b.context_details.recipient_data) || b.user_data || {};
    const tel = (b.telephony_data && typeof b.telephony_data === 'object') ? b.telephony_data : {};
    const isInbound = /inbound/i.test(cleanStr(tel.call_type || b.call_type || b.direction));
    const mobile10 = mobile10V12149(isInbound ? (tel.from_number || b.from_number || b.user_number) : (b.recipient_phone_number || tel.to_number || b.user_number)) || mobile10V12149(ud.mobile || b.mobile || b.phone);
    const status = upperKey(b.status || b.call_status || 'COMPLETED').slice(0, 40) || 'COMPLETED';
    const durationSec = Math.max(0, Math.round(Number(b.conversation_duration || b.duration_sec || b.duration || tel.duration || 0) || 0));
    const out = parseDeskOutcomeV12149(b, desk, nowMs());
    const summary = cleanStr(b.summary || out.summary || `AI ${persona} call ${status} (${durationSec}s)`).slice(0, 2000);
    const transcript = cleanStr(typeof b.transcript === 'string' ? b.transcript : (b.transcript ? JSON.stringify(b.transcript) : '')).slice(0, 12000);
    const recordingUrl = safeHttpsUrlV12149(b.recording_url || tel.recording_url);
    const purpose = upperKey(ud.purpose || '').slice(0, 60);
    const extracted = { desk, tag: out.tag, mood: out.mood, department: out.department, promisedPaymentDate: out.promisedPaymentDate, fields: out.fields, studentName: out.studentName, issue: out.issue };

    try {
    await pool.query(`/*q:v12149-call-upsert*/ INSERT INTO samyak_v12138_bolna_calls
        (call_id, lead_id, mobile_10, investor_name, city, caller_id, agent_id, initiated_by, status, duration_sec, summary, transcript, recording_url, bolna_execution_id, raw_payload_json,
         extracted_json, desk, call_summary, call_status, ai_tag, mood, purpose, created_at, updated_at)
       VALUES ($1,'',$2,$3,'','',$4,'BOLNA_WEBHOOK',$5,$6,$7,$8,$9,$10,$11::jsonb,$12::jsonb,$13,$7,$5,$14,$15,$16,NOW(),NOW())
       ON CONFLICT (call_id) DO UPDATE SET
         status = EXCLUDED.status, call_status = EXCLUDED.call_status, duration_sec = GREATEST(samyak_v12138_bolna_calls.duration_sec, EXCLUDED.duration_sec),
         summary = CASE WHEN EXCLUDED.summary <> '' THEN EXCLUDED.summary ELSE samyak_v12138_bolna_calls.summary END,
         call_summary = CASE WHEN EXCLUDED.call_summary <> '' THEN EXCLUDED.call_summary ELSE samyak_v12138_bolna_calls.call_summary END,
         transcript = CASE WHEN EXCLUDED.transcript <> '' THEN EXCLUDED.transcript ELSE samyak_v12138_bolna_calls.transcript END,
         recording_url = CASE WHEN EXCLUDED.recording_url <> '' THEN EXCLUDED.recording_url ELSE samyak_v12138_bolna_calls.recording_url END,
         ai_tag = CASE WHEN EXCLUDED.ai_tag <> '' THEN EXCLUDED.ai_tag ELSE samyak_v12138_bolna_calls.ai_tag END,
         mood = CASE WHEN EXCLUDED.mood <> '' THEN EXCLUDED.mood ELSE samyak_v12138_bolna_calls.mood END,
         extracted_json = EXCLUDED.extracted_json, raw_payload_json = EXCLUDED.raw_payload_json, desk = EXCLUDED.desk, updated_at = NOW()`,
      [callId.slice(0, 80), mobile10, cleanStr(out.studentName || ud.student_name || '').slice(0, 200), agentIdFromPayloadV12149(b).slice(0, 128) || DESKS_V12149[desk].agentId,
        status, durationSec, summary, transcript, recordingUrl, execId.slice(0, 120), JSON.stringify(b || {}), JSON.stringify(extracted), desk, out.tag.slice(0, 60), out.mood.slice(0, 40), purpose]);
    } catch (eSave) {
      // v12.1.61: a failed save is logged loudly (severity ERROR) and answered without crashing the webhook.
      console.error(`[Bolna Webhook] DB_SAVE_FAILED ${JSON.stringify({ desk, callId, error: cleanStr(eSave && eSave.message).slice(0, 200) })}`);
      return { ok: false, persisted: false, code: 'DB_SAVE_FAILED', desk, persona, callId, status };
    }

    const result = { ok: true, desk, persona, callId, status, durationSec, tag: out.tag, mood: out.mood, recordingStored: Boolean(recordingUrl), transcriptStored: Boolean(transcript), linkedEntityType: '', linkedEntityId: '', result: 'LOGGED' };
    // v12.1.74f (18-Dec-2026): Bolna sends "call-disconnected" first (no length, no summary yet) and "completed"
    // a few seconds later with both. Acting on the early event filed every support ticket as "(0s)" with no summary.
    // Wait for the full callback; an early event that already carries a length or a summary still counts.
    const earlyDisconnectV12174f = /^(CALL_DISCONNECTED|DISCONNECTED)$/.test(status) && durationSec === 0 && !cleanStr(b.summary || out.summary);
    const connected = !earlyDisconnectV12174f && isCompletedStatusV12149(status) && (durationSec >= 5 || Boolean(transcript) || Boolean(out.summary));
    if (!connected) { result.result = 'NOT_COMPLETED_YET'; return result; }
    // One delivery wins the side effects (Bolna retries / multiple status webhooks).
    const claim = await pool.query(`/*q:v12149-claim*/ UPDATE samyak_v12138_bolna_calls SET followup_ref = 'CLAIMED' WHERE call_id = $1 AND followup_ref = '' RETURNING call_id`, [callId.slice(0, 80)]);
    if (!claim || !(claim.rowCount || (claim.rows && claim.rows.length))) { result.result = 'ALREADY_PROCESSED'; return result; }

    const sets = await loadBranchSets(pool);
    let linkType = ''; let linkId = ''; let ref = 'DONE';
    try {
      if (desk === 'student_lead') {
        const lid = cleanStr(ud.lead_id || b.lead_id);
        const q = await pool.query(`/*q:v12149-lead-find*/ SELECT lead_id, student_name, mobile_10, branch_canon, is_brand_owned, owner_email, counselor_name, primary_course
            FROM mumbai_leados_leads_v530 WHERE ($1 <> '' AND lead_id = $1) OR ($2 <> '' AND (mobile_10 = $2 OR alt_mobile_10 = $2))
            ORDER BY (lead_id = $1) DESC, updated_at DESC NULLS LAST LIMIT 1`, [lid, mobile10]);
        const lead = q.rows && q.rows[0];
        if (!lead) result.result = 'NO_MATCHING_LEAD';
        else if (!(lead.is_brand_owned && isBrandOwnedBranchV12149(lead.branch_canon, sets))) { result.result = 'SKIPPED_NOT_BRAND_OWNED'; result.firewall = 'BLOCKED'; }
        else {
          linkType = 'STUDENT_LEAD'; linkId = lead.lead_id;
          const lo = leados();
          if (lo && typeof lo.appendLeadTimelineEventV530 === 'function') {
            await lo.appendLeadTimelineEventV530(pool, {
              leadId: lead.lead_id, mobile10: lead.mobile_10, eventType: 'VOICE_AI_CALL', channel: 'VOICE_AI',
              title: `🤖 AI Riya call · ${out.tag || status}`, detail: summary, recordingUrl,
              meta: { call_id: callId, desk, tag: out.tag, duration_sec: durationSec, fields: out.fields }, actorName: 'AI Riya', actorEmail: ''
            });
          }
          const terminal = out.tag === 'ALREADY_JOINED' ? 'AI: Already joined elsewhere' : (out.tag === 'NOT_INTERESTED_WRONG_NUMBER' ? 'AI: Not interested / wrong number' : '');
          await pool.query(`/*q:v12149-lead-tag*/ UPDATE mumbai_leados_leads_v530
              SET last_talked_temp = NULLIF($2, ''), last_recording_url = CASE WHEN $3 <> '' THEN $3 ELSE last_recording_url END,
                  sub_stage = CASE WHEN $4 <> '' THEN $4 ELSE sub_stage END,
                  custom_fields_json = COALESCE(custom_fields_json, '{}'::jsonb) || jsonb_build_object('ai_tag_v12149', $2::text, 'ai_notes_v12149', $5::text, 'ai_agent_v12149', 'AI Riya', 'ai_call_at_v12149', NOW()::text),
                  updated_at = NOW()
            WHERE lead_id = $1`, [lead.lead_id, out.tag, recordingUrl, terminal, summary.slice(0, 600)]);
          const dec = counselorTaskDecisionV12149(out.tag);
          if (dec.create) {
            const n = await insertTask(pool, { title: `🎯 ${out.tag === 'HOT_VISIT_BOOKED' ? 'Visit booked' : 'Interested'} by AI Riya — ${cleanStr(lead.student_name) || lead.mobile_10}`, description: `${summary}\nCourse: ${cleanStr(lead.primary_course) || '—'} · Lead ${lead.lead_id}${recordingUrl ? `\nRecording: ${recordingUrl}` : ''}`, priority: dec.priority, assigneeEmail: lead.owner_email, role: 'COUNSELOR', branch: lead.branch_canon, ref: `bolna:${callId}:counselor` });
            result.taskCreated = n > 0; ref = `TASK:${callId}`;
          }
          result.result = 'LEAD_UPDATED';
        }
      } else if (desk === 'student_alumni') {
        const eid = cleanStr(ud.enrollment_id || ud.enrolment_id);
        const sel = `SELECT enrollment_id, student_name, branch_code, course_name FROM admissions`;
        const q = eid
          ? await pool.query(`/*q:v12149-adm-id*/ ${sel} WHERE enrollment_id = $1 LIMIT 1`, [eid])
          : (mobile10 ? await pool.query(`/*q:v12149-adm-mob*/ ${sel} WHERE mobile_last4 = $2 AND right(regexp_replace(COALESCE(mobile_raw, ''), '\\D', '', 'g'), 10) = $1 ORDER BY created_at DESC NULLS LAST LIMIT 1`, [mobile10, mobile10.slice(-4)]) : { rows: [] });
        const st = q.rows && q.rows[0];
        if (!st) result.result = 'NO_MATCHING_STUDENT';
        else if (!isBrandOwnedBranchV12149(st.branch_code, sets)) { result.result = 'SKIPPED_NOT_BRAND_OWNED'; result.firewall = 'BLOCKED'; }
        else {
          linkType = 'STUDENT'; linkId = st.enrollment_id;
          const branchName = sets.names.get(compactV12149(st.branch_code)) || cleanStr(st.branch_code);
          const isPtp = out.tag === 'PTP_FEE_PROMISED' && Boolean(out.promisedPaymentDate);
          const nv = isPtp
            ? `expertConf=AI PTP · followUpDate=${out.promisedPaymentDate} · dueComments=AI Meera: ${summary.slice(0, 600)} · callRef=${callId}`
            : `aiTag=${out.tag || 'LOGGED'} · purpose=${purpose || 'GENERAL_CHECKIN'} · summary=${summary.slice(0, 600)} · callRef=${callId}${recordingUrl ? ` · recording=${recordingUrl}` : ''}`;
          await pool.query(`/*q:v12149-deptlog*/ INSERT INTO samyak_student_dept_log_v800 (ts_ist, dept, staff_name, enrolment_id, student_name, branch, field_updated, new_value, created_at)
              VALUES ($1,$2,'AI Meera',$3,$4,$5,'AI_CALL_V12149',$6,NOW())`,
            [istPartsV12149(nowMs()).stamp, isPtp ? 'DUE' : 'AI_CALL', cleanStr(st.enrollment_id).slice(0, 48), cleanStr(st.student_name).slice(0, 200), branchName.slice(0, 160), nv]);
          result.ptpRecorded = isPtp;
          if (out.tag === 'PTP_FEE_PROMISED' && !isPtp) result.note = 'PTP tag without a valid promised_payment_date (logged as AI call only).';
          if (out.tag === 'NEEDS_SUPPORT_CALLBACK') {
            const t = await createSupportTicket(pool, { persona: 'Meera', mood: out.mood || 'UPSET', department: out.department, studentName: st.student_name, mobile10, enrolmentId: st.enrollment_id, branch: branchName, branchCategory: 'BRAND_OWNED', issue: out.issue, summary, recordingUrl, callId });
            if (t.ok) { result.ticketId = t.ticketId; ref = `TICKET:${t.ticketId}`; }
          }
          result.result = 'STUDENT_LOGGED';
        }
      } else if (desk === 'student_support') {
        const eid = cleanStr(ud.enrollment_id || ud.enrolment_id || (out.fields[3] && out.fields[3].value));
        let st = null;
        if (eid) st = (await pool.query(`/*q:v12149-sup-adm-id*/ SELECT enrollment_id, student_name, branch_code FROM admissions WHERE enrollment_id = $1 LIMIT 1`, [eid])).rows[0] || null;
        if (!st && mobile10) st = (await pool.query(`/*q:v12149-sup-adm-mob*/ SELECT enrollment_id, student_name, branch_code FROM admissions WHERE mobile_last4 = $2 AND right(regexp_replace(COALESCE(mobile_raw, ''), '\\D', '', 'g'), 10) = $1 ORDER BY created_at DESC NULLS LAST LIMIT 1`, [mobile10, mobile10.slice(-4)])).rows[0] || null;
        let branch = st ? cleanStr(st.branch_code) : '';
        let name = st ? cleanStr(st.student_name) : out.studentName;
        if (!st && mobile10) {
          const l = (await pool.query(`/*q:v12149-sup-lead*/ SELECT student_name, branch_canon FROM mumbai_leados_leads_v530 WHERE mobile_10 = $1 OR alt_mobile_10 = $1 LIMIT 1`, [mobile10])).rows[0];
          if (l) { branch = cleanStr(l.branch_canon); name = name || cleanStr(l.student_name); }
        }
        const t = await createSupportTicket(pool, { persona: 'Ananya', mood: out.mood, department: out.department, studentName: name, mobile10, enrolmentId: st ? st.enrollment_id : '', branch: sets.names.get(compactV12149(branch)) || branch, branchCategory: branchCategoryV12149(branch, sets), issue: out.issue, summary, recordingUrl, callId });
        if (t.ok) { linkType = 'TICKET'; linkId = t.ticketId; ref = `TICKET:${t.ticketId}`; result.ticketId = t.ticketId; result.priority = t.priority; result.result = 'TICKET_CREATED'; }
        else result.result = 'TICKET_FAILED';
      }
    } catch (e) {
      // Release the claim so a Bolna retry / manual resend can finish the routing.
      console.error(`[Bolna Webhook] ROUTING_FAILED ${JSON.stringify({ desk, callId, error: cleanStr(e && e.message).slice(0, 200) })}`);
      await pool.query(`UPDATE samyak_v12138_bolna_calls SET followup_ref = '' WHERE call_id = $1 AND followup_ref = 'CLAIMED'`, [callId.slice(0, 80)]).catch(() => {});
      throw e;
    }
    await pool.query(`/*q:v12149-call-link*/ UPDATE samyak_v12138_bolna_calls SET linked_entity_type = $2, linked_entity_id = $3, followup_ref = $4, updated_at = NOW() WHERE call_id = $1`,
      [callId.slice(0, 80), linkType, cleanStr(linkId).slice(0, 80), ref.slice(0, 80)]);
    result.linkedEntityType = linkType; result.linkedEntityId = linkId;
    return result;
  }

  // ---- Desk 1 (Priya) after-hook: annotate the call row + follow-up Franchise task ------------
  async function afterFranchiseWebhook(pool, body, legacy) {
    if (!pool || !legacy || !legacy.ok || legacy.dryRun) return null;
    const out = parseDeskOutcomeV12149(body, 'franchise', nowMs());
    const temp = upperKey(legacy.leadTemperature || out.temperature);
    const callId = cleanStr(legacy.callId).slice(0, 80);
    const leadId = cleanStr(legacy.leadId);
    await pool.query(`/*q:v12149-fran-annotate*/ UPDATE samyak_v12138_bolna_calls
        SET desk = 'franchise', call_summary = LEFT(COALESCE(summary, ''), 2000), call_status = LEFT(COALESCE(status, ''), 40), ai_tag = $2,
            linked_entity_type = CASE WHEN $3 <> '' THEN 'FRANCHISE_LEAD' ELSE linked_entity_type END,
            linked_entity_id = CASE WHEN $3 <> '' THEN $3 ELSE linked_entity_id END,
            extracted_json = COALESCE(extracted_json, '{}'::jsonb) || jsonb_build_object('desk', 'franchise', 'fields', $4::jsonb, 'outcome', $5::text)
      WHERE call_id = $1`, [callId, (temp || out.outcome || '').slice(0, 60), leadId, JSON.stringify(out.fields), out.outcome]);
    const dec = franchiseTaskDecisionV12149({ temperature: temp, outcome: out.outcome });
    if (!leadId || !dec.create || !isCompletedStatusV12149(legacy.status)) return { taskCreated: false };
    const l = (await pool.query(`/*q:v12149-fran-lead*/ SELECT lead_id, investor_name, city, owner_email, mobile_10 FROM franchise_b2b_leads_v854 WHERE lead_id = $1`, [leadId])).rows[0];
    if (!l) return { taskCreated: false };
    const why = temp === 'HOT' || temp === 'WARM' ? temp : out.outcome;
    // v12.1.61: an Auto-Pilot / AI Nurture Pool dial that comes back HOT / WARM is stamped "🔥 AI Revived — HOT/WARM".
    const v161 = require('./samyak_v12161_release_engine');
    const execId = callId.startsWith('BLN-') ? callId.slice(4) : '';
    const dial = execId ? ((await pool.query(`/*q:v12161-dial-of-exec*/ SELECT purpose, initiated_by FROM samyak_v12138_bolna_calls WHERE bolna_execution_id = $1 AND call_id <> $2 ORDER BY created_at ASC LIMIT 1`, [execId, callId]).catch(() => ({ rows: [] }))).rows[0] || null) : null;
    const rev = v161.revivedDecisionV12161({ purpose: dial && dial.purpose, initiatedBy: dial && dial.initiated_by, temperature: temp });
    if (rev.revived) {
      const ev = { ts: istPartsV12149(nowMs()).stamp, type: 'AI_REVIVED', actor: 'AI Priya (Auto-Pilot / Nurture Pool)', stage: v161.REVIVED_LABEL_V12161, callId, note: `${v161.REVIVED_LABEL_V12161} · ${rev.temperature} · ${cleanStr(body && body.summary).slice(0, 300)}` };
      await pool.query(`/*q:v12161-revived*/ UPDATE franchise_b2b_leads_v854 SET ai_revived_at = NOW(), ai_revived_temp = $2,
          timeline_json = jsonb_build_array($3::jsonb) || COALESCE(timeline_json, '[]'::jsonb), updated_at = NOW(), last_activity_at = NOW() WHERE lead_id = $1`,
        [l.lead_id, rev.temperature, JSON.stringify(ev)]).catch((e) => console.error('[V12161_REVIVED_STAMP_ERR]', e && e.message));
    }
    const title = rev.revived
      ? `${v161.REVIVED_LABEL_V12161} — ${cleanStr(l.investor_name) || l.mobile_10} (${cleanStr(l.city) || 'city n/a'})`
      : `🔥 Franchise ${why} via AI Priya — ${cleanStr(l.investor_name) || l.mobile_10} (${cleanStr(l.city) || 'city n/a'})`;
    const n = await insertTask(pool, { title, description: `${cleanStr(body && body.summary) || 'AI call completed'}\nLead ${l.lead_id} · Next action: ${(out.fields[1] && out.fields[1].value) || '—'}`, priority: rev.revived ? 'URGENT' : dec.priority, assigneeEmail: l.owner_email, role: 'FRANCHISE_BDM', branch: 'Franchise', ref: `bolna:${callId}:franchise` });
    return { taskCreated: n > 0, revived: rev.revived };
  }

  // ---- Outbound dial (desk-aware) -------------------------------------------------------------
  async function dialDesk(pool, d, apiKey, x) {
    try { await require('./samyak_v12138_bolna_franchise_engine').ensureBolnaTablesV12138(pool); } catch (_e) { /* columns already exist */ }
    const callId = newIdV12149('BLN');
    let status = 'CONFIG_REQUIRED';
    let executionId = '';
    let summary = `AI ${d.persona} call not dialled (BOLNA_API_KEY missing).`;
    if (apiKey) {
      try {
        const payload = { agent_id: d.agentId, recipient_phone_number: `+91${x.mobile10}`, user_data: Object.assign({ desk: d.desk }, x.userData || {}) };
        if (d.callerNumber) payload.from_phone_number = d.callerNumber;
        const resp = await bolnaPost('https://api.bolna.ai/call', apiKey, payload);
        if (resp && resp.status >= 200 && resp.status < 300) {
          status = 'INITIATED';
          executionId = cleanStr((resp.json && (resp.json.execution_id || resp.json.call_id || resp.json.id)) || '');
          summary = `AI ${d.persona} call initiated${d.callerNumber ? ` from ${d.callerNumber}` : ''} (${executionId || callId}).`;
        } else {
          status = 'API_ERROR';
          summary = `Bolna API returned HTTP ${resp ? resp.status : 0}: ${cleanStr(resp && resp.raw).slice(0, 140)}`;
        }
      } catch (e) { status = 'API_ERROR'; summary = cleanStr(e && e.message) || 'Bolna call request failed'; }
    }
    await pool.query(`/*q:v12149-dial-log*/ INSERT INTO samyak_v12138_bolna_calls
        (call_id, lead_id, mobile_10, investor_name, city, caller_id, agent_id, initiated_by, status, summary, bolna_execution_id, batch_id, desk, purpose,
         linked_entity_type, linked_entity_id, attempt_no, call_summary, call_status, initiated_by_name, initiated_by_email, created_at, updated_at)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,'',$9,$18,$19,NOW(),NOW())`,
      [callId, d.desk === 'franchise' ? cleanStr(x.entityId) : '', x.mobile10, cleanStr(x.name).slice(0, 200), cleanStr(x.branch).slice(0, 120), cleanStr(d.callerNumber).slice(0, 32), d.agentId,
        cleanStr(x.initiatedBy).slice(0, 160), status, summary, executionId.slice(0, 120), cleanStr(x.batchId), d.desk, cleanStr(x.purpose).slice(0, 60), cleanStr(x.entityType), cleanStr(x.entityId).slice(0, 80), Number(x.attemptNo || 1),
        cleanStr(x.initiatedByName) || (/^AUTOPILOT/i.test(cleanStr(x.initiatedBy)) ? 'Auto-Pilot' : cleanStr(x.initiatedBy)), cleanStr(x.initiatedBy).includes('@') ? cleanLow(x.initiatedBy) : '']);
    desksCache.at = 0;
    return { callId, status, executionId, summary };
  }

  async function resolveStudentEntity(pool, desk, b, sets) {
    if (desk === 'student_lead') {
      const id = cleanStr(b.leadId || b.lead_id);
      if (!id) return { error: [400, 'LEAD_ID_REQUIRED', 'leadId is required for the Student Leads desk.'] };
      const r = (await pool.query(`/*q:v12149-call-lead-row*/ SELECT lead_id, student_name, mobile_10, branch_canon, is_brand_owned, primary_course FROM mumbai_leados_leads_v530 WHERE lead_id = $1`, [id])).rows[0];
      if (!r) return { error: [404, 'LEAD_NOT_FOUND', 'Lead not found.'] };
      if (!(r.is_brand_owned && isBrandOwnedBranchV12149(r.branch_canon, sets))) return { error: [403, 'NOT_BRAND_OWNED_V12149', 'AI Riya calls only leads of the 33 Brand-Owned hubs (Partner / closed branches are excluded).'] };
      return { entityType: 'STUDENT_LEAD', entityId: r.lead_id, mobile10: mobile10V12149(r.mobile_10), name: r.student_name, branch: r.branch_canon, userData: { lead_id: r.lead_id, student_name: cleanStr(r.student_name), course_interest: cleanStr(r.primary_course), branch_name: cleanStr(r.branch_canon) } };
    }
    if (desk === 'student_alumni') {
      const id = cleanStr(b.enrollmentId || b.enrolmentId || b.enrollment_id);
      if (!id) return { error: [400, 'ENROLMENT_ID_REQUIRED', 'enrollmentId is required for the Alumni & Students desk.'] };
      const r = (await pool.query(`/*q:v12149-call-stu-row*/ SELECT enrollment_id, student_name, mobile_raw, branch_code, course_name FROM admissions WHERE enrollment_id = $1`, [id])).rows[0];
      if (!r) return { error: [404, 'STUDENT_NOT_FOUND', 'Student not found.'] };
      if (!isBrandOwnedBranchV12149(r.branch_code, sets)) return { error: [403, 'NOT_BRAND_OWNED_V12149', 'AI Meera calls only students of the 33 Brand-Owned hubs (Partner / closed branches are excluded).'] };
      const purpose = ALUMNI_PURPOSES_V12149.includes(upperKey(b.purpose)) ? upperKey(b.purpose) : 'GENERAL_CHECKIN';
      return { entityType: 'STUDENT', entityId: r.enrollment_id, mobile10: mobile10V12149(r.mobile_raw), name: r.student_name, branch: r.branch_code, purpose, userData: { enrollment_id: r.enrollment_id, student_name: cleanStr(r.student_name), course_name: cleanStr(r.course_name), branch_name: sets.names.get(compactV12149(r.branch_code)) || cleanStr(r.branch_code), purpose } };
    }
    if (desk === 'student_support') {
      const id = cleanStr(b.ticketId || b.ticket_id);
      if (!id) return { error: [400, 'TICKET_ID_REQUIRED', 'ticketId is required for the Student Support desk.'] };
      const r = (await pool.query(`/*q:v12149-call-ticket-row*/ SELECT ticket_id, title, reporter_name, reporter_phone, branch, assigned_to_emails FROM samyak_v1219_tickets WHERE ticket_id = $1`, [id])).rows[0];
      if (!r) return { error: [404, 'TICKET_NOT_FOUND', 'Ticket not found.'] };
      return { entityType: 'TICKET', entityId: r.ticket_id, mobile10: mobile10V12149(r.reporter_phone), name: r.reporter_name, branch: r.branch, assignees: (r.assigned_to_emails || []).map(cleanLow), userData: { ticket_id: r.ticket_id, ticket_title: cleanStr(r.title).slice(0, 160), student_name: cleanStr(r.reporter_name) } };
    }
    return { error: [400, 'UNKNOWN_DESK', 'Unknown desk.'] };
  }

  function canCallEntity(a, desk, ent) {
    if (desk === 'student_support') return Boolean(a && !a.isPartner && (a.isAdmin || (a.retail && a.retail.ok && a.retail.canSeeAll) || (ent.assignees || []).includes(a.email)));
    return canStudentBranch(a, ent.branch);
  }

  // ======================= 1. Config (Desk table merged into the v12.1.38 config) ===================
  app.get('/api/v12138/bolna/config', async (req, res, next) => {
    const state = await loadDesks(getPool(), { fresh: true }).catch(() => ({ tableReady: false, desks: DESK_KEYS_V12149.map((k) => presentDeskV12149(k, null, false)) }));
    const orig = res.json.bind(res);
    res.json = (body) => orig(body && body.ok ? Object.assign({}, body, { desks: state.desks, desksTableReady: state.tableReady, deskVersion: VER_V12149 }) : body);
    return next();
  });

  app.post('/api/v12138/bolna/config', async (req, res, next) => {
    const b = req.body || {};
    if (!Array.isArray(b.desks)) return next();
    res.setHeader('Cache-Control', 'no-store');
    const a = actorV12149(req);
    if (!a) return deny(res, 401, 'LOGIN_REQUIRED', 'Login required.');
    if (!a.isAdmin) return deny(res, 403, 'BOLNA_ADMIN_ONLY', 'Bolna AI settings are restricted to CMD & Admins.');
    const pool = getPool();
    if (!pool) return deny(res, 503, 'DB_UNAVAILABLE', 'DB unavailable');
    const state = await loadDesks(pool, { fresh: true });
    if (!state.tableReady) return deny(res, 409, 'DESKS_NOT_MIGRATED_V12149', 'Bolna 4-desk table is not migrated yet (migration v12149/001).');
    const patches = [];
    for (const p of b.desks.slice(0, 4)) {
      const key = cleanStr(p && p.desk);
      const n = normalizeDeskPatchV12149(key, p, deskOf(state, key));
      if (!n.ok) return res.status(400).json({ ok: false, code: n.code || 'INVALID_DESK_CONFIG_V12149', error: n.error });
      patches.push([key, n.value]);
    }
    for (const [key, v] of patches) {
      await pool.query(`/*q:v12149-desk-save*/ UPDATE samyak_v12149_bolna_desks SET enabled = $2, autopilot_enabled = $3, agent_id = $4, caller_number = $5, daily_cap = $6, window_start_ist = $7, window_end_ist = $8, updated_by = $9, updated_at = NOW() WHERE desk_key = $1`,
        [key, v.enabled, v.autopilotEnabled && AUTOPILOT_DESKS_V12149.includes(key), v.agentId, v.callerNumber, v.dailyCap, v.windowStartIst, v.windowEndIst, a.email]);
      if (key === 'franchise') {
        // Keep the v12.1.38 Priya config (used by the classic single + bulk dialer) in step with Desk 1.
        await pool.query(`/*q:v12149-legacy-mirror*/ UPDATE samyak_v12138_bolna_config SET enabled = $1, agent_id = $2, caller_id = $3, working_start_ist = $4, working_end_ist = $5, updated_by = $6, updated_at = NOW() WHERE cfg_key = 'DEFAULT'`,
          [v.enabled, v.agentId, v.callerNumber || DESKS_V12149.franchise.callerNumber, v.windowStartIst, v.windowEndIst, a.email]).catch(() => {});
      }
    }
    const saved = await loadDesks(pool, { fresh: true });
    return res.json({ ok: true, desks: saved.desks, desksTableReady: saved.tableReady, saved: patches.map(([k]) => k) });
  });

  // Lightweight desk meta for drawer buttons (any signed-in staff; no numbers beyond what the UI shows).
  app.get('/api/v12138/bolna/desks-meta', async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const a = actorV12149(req);
    if (!a) return deny(res, 401, 'LOGIN_REQUIRED', 'Login required.');
    const state = await loadDesks(getPool());
    return res.json({ ok: true, tableReady: state.tableReady, alumniPurposes: ALUMNI_PURPOSES_V12149, canOverrideHours: a.isAdmin,
      desks: state.desks.map((d) => ({ desk: d.desk, persona: d.persona, label: d.label, enabled: d.enabled, withinHours: isWithinWindowV12149(d.windowStartIst, d.windowEndIst, nowMs()), windowStartIst: d.windowStartIst, windowEndIst: d.windowEndIst, remainingToday: d.remainingToday })) });
  });

  // ======================= 2. Unified post-call webhook router =====================================
  app.post('/api/v12138/bolna/webhook', async (req, res, next) => {
    const b = req.body || {};
    if (isBolnaTestPingV12149(b)) return res.status(200).json({ ok: true, testPing: true, persisted: false, version: VER_V12149 });
    const pool = getPool();
    const state = pool ? await loadDesks(pool).catch(() => ({ desks: [] })) : { desks: [] };
    const desk = deskForAgentIdV12149(agentIdFromPayloadV12149(b), state.desks);
    if (!desk || desk === 'franchise') {
      // Desk 1 keeps the proven v12.1.38/43 handler (secret, kit, inbound upsert); this wrapper adds the v12.1.49 annotation + task.
      const orig = res.json.bind(res);
      res.json = (body) => {
        const r = orig(body);
        if (pool && body && body.ok && !body.dryRun) afterFranchiseWebhook(pool, b, body).catch((e) => console.error('[V12149_FRAN_AFTER_ERR]', e && e.message));
        return r;
      };
      return next();
    }
    const err = secretErr(req);
    if (err) return res.status(err.status).json({ ok: false, code: err.code, error: err.error });
    if (!pool) return deny(res, 503, 'DB_UNAVAILABLE', 'DB unavailable');
    if (b.sanityDryRun || b.dryRun) return res.json({ ok: true, dryRun: true, desk, persona: DESKS_V12149[desk].persona, persisted: false });
    try {
      return res.json(await handleDeskWebhook(pool, desk, b));
    } catch (e) {
      console.error('[V12149_DESK_WEBHOOK_ERR]', desk, e && e.message);
      return res.status(500).json({ ok: false, code: 'DESK_WEBHOOK_FAILED_V12149', error: 'Desk webhook failed; Bolna will retry.' });
    }
  });

  // ======================= 3. Unified <150 ms silent inbound lookup (GET + POST) ===================
  async function lookupFlat(pool, mob) {
    if (!pool || !/^\d{10}$/.test(mob)) return newCallerVarsV12149();
    const one = (sql, params) => pool.query(sql, params).then((r) => (r && r.rows && r.rows[0]) || null).catch(() => null);
    const many = (sql, params) => pool.query(sql, params).then((r) => (r && r.rows) || []).catch(() => []);
    const [fran, adm, lead, tickets, sets] = await Promise.all([
      one(`/*q:v12149-in-fran*/ SELECT f.investor_name, f.city, f.stage, f.owner_name, f.notes_summary,
              (SELECT b.summary FROM samyak_v12138_bolna_calls b WHERE b.mobile_10 = f.mobile_10 AND b.initiated_by = 'BOLNA_WEBHOOK' AND COALESCE(b.summary, '') <> '' ORDER BY b.created_at DESC LIMIT 1) AS last_summary
            FROM franchise_b2b_leads_v854 f WHERE f.mobile_10 = $1 OR f.alt_mobile = $1 ORDER BY (f.mobile_10 = $1) DESC, f.updated_at DESC LIMIT 1`, [mob]),
      one(`/*q:v12149-in-adm*/ SELECT a.enrollment_id, a.student_name, a.course_name, a.branch_code, a.balance_due, p.balance_rs, p.cert_hold,
              (SELECT c.queue_stage FROM mumbai_certificates_v34 c WHERE c.enrollment_id = a.enrollment_id ORDER BY c.submit_ms DESC NULLS LAST LIMIT 1) AS cert_stage
            FROM admissions a LEFT JOIN samyak_v12148_student_pulse p ON p.enrollment_id = a.enrollment_id
           WHERE a.mobile_last4 = $2 AND right(regexp_replace(COALESCE(a.mobile_raw, ''), '\\D', '', 'g'), 10) = $1
           ORDER BY a.created_at DESC NULLS LAST LIMIT 1`, [mob, mob.slice(-4)]),
      one(`/*q:v12149-in-lead*/ SELECT student_name, branch_canon, city_or_pin, primary_course FROM mumbai_leados_leads_v530 WHERE mobile_10 = $1 OR alt_mobile_10 = $1 ORDER BY updated_at DESC NULLS LAST LIMIT 1`, [mob]),
      many(`/*q:v12149-in-tkt*/ SELECT ticket_id, title, status FROM samyak_v1219_tickets WHERE status IN ('OPEN', 'IN_PROGRESS', 'REOPENED') AND right(regexp_replace(COALESCE(reporter_phone, ''), '\\D', '', 'g'), 10) = $1 ORDER BY created_at DESC LIMIT 3`, [mob]),
      loadBranchSets(pool).catch(() => null)
    ]);
    return buildInboundFlatVarsV12149({ fran, adm, lead, tickets, sets: sets || undefined, branchNames: sets && sets.names });
  }
  const inboundLookup = async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const t0 = Date.now();
    const err = secretErr(req);
    if (err) return res.status(err.status).json({ ok: false, error: err.error });
    // v12.1.59 (Gate 178): strict per-agent domain isolation. agent_id selects ONE desk; only that desk's tables are
    // queried and only its whitelisted keys leave. Missing / unknown agent_id → { caller_type: 'UNKNOWN' } (fail closed).
    const iso = require('./samyak_v12159_release_engine');
    const { agentId, mobile, studentId } = iso.inboundParamsV12159(req);
    const pool = getPool();
    const state = pool ? await withTimeoutV12149(loadDesks(pool).catch(() => null), 40, null) : null;
    const desk = iso.deskForAgentV12159(agentId, state && state.desks);
    res.setHeader('X-Samyak-Desk', desk || 'NONE');
    if (!desk) { res.setHeader('X-Samyak-Lookup-Ms', String(Date.now() - t0)); return res.status(200).json(Object.assign({}, iso.UNKNOWN_CTX_V12159)); }
    const sets = await withTimeoutV12149(loadBranchSets(pool).catch(() => null), 60, null);
    const vars = await withTimeoutV12149(iso.lookupDeskIsolatedV12159(pool, desk, mobile, sets || setsCache.value || undefined, { studentId }), INBOUND_BUDGET_MS_V12149, null);
    res.setHeader('X-Samyak-Lookup-Ms', String(Date.now() - t0));
    return res.status(200).json(vars || iso.shapeForDeskV12159(desk, iso.UNKNOWN_CTX_V12159));
  };
  app.get('/api/v12138/bolna/webhook/inbound-lookup', inboundLookup);
  app.post('/api/v12138/bolna/webhook/inbound-lookup', inboundLookup);

  // Pre-transfer: Franchise (Priya) keeps the v12.1.43 Dev + Komal brief on 74138.10777; student / support desks
  // brief the Support Manager on the Retail sender only (never the Franchise WhatsApp) and log an in-portal alert.
  app.post('/api/v12138/bolna/webhook/pre-transfer', async (req, res, next) => {
    const b = req.body || {};
    const pool = getPool();
    const state = pool ? await withTimeoutV12149(loadDesks(pool), 300, { desks: [] }) : { desks: [] };
    const desk = deskForAgentIdV12149(agentIdFromPayloadV12149(b), state.desks) || (DESK_KEYS_V12149.includes(cleanStr(b.desk)) ? cleanStr(b.desk) : '');
    if (!desk || desk === 'franchise') return next();
    const err = secretErr(req);
    if (err) return res.status(err.status).json({ ok: false, error: err.error });
    const t0 = Date.now();
    const ctx = (b.context_details && b.context_details.recipient_data) || {};
    const mob = mobile10V12149(b.user_number || b.from_number || b.recipient_phone_number || ctx.mobile);
    const name = cleanStr(ctx.student_name || b.caller_name || '') || 'Caller';
    const brief = [`📞 LIVE TRANSFER from AI ${DESKS_V12149[desk].persona} (${DESKS_V12149[desk].label})`, `👤 ${name} (${mob || 'unknown'})`, `💬 ${cleanStr(b.summary || b.reason || 'Caller asked for a human').replace(/\s+/g, ' ').slice(0, 220)}`].join('\n');
    const recipients = cleanStr(env.BOLNA_SUPPORT_MANAGER_MOBILE).split(/[,\s]+/).map(mobile10V12149).filter(Boolean);
    const phoneId = cleanStr(env.WA_RETAIL_PHONE_ID); const token = cleanStr(env.WA_RETAIL_ACCESS_TOKEN);
    let alerts = [];
    if (!recipients.length) alerts = [{ ok: false, error: 'BOLNA_SUPPORT_MANAGER_MOBILE_NOT_CONFIGURED' }];
    else if (!phoneId || !token) alerts = recipients.map((m) => ({ to: `••••••${m.slice(-4)}`, ok: false, error: 'RETAIL_WA_NOT_CONFIGURED (WA_RETAIL_PHONE_ID / WA_RETAIL_ACCESS_TOKEN)' }));
    else {
      alerts = await withTimeoutV12149(Promise.all(recipients.map((m) => httpImpl({ url: `https://graph.facebook.com/v20.0/${encodeURIComponent(phoneId)}/messages`, method: 'POST', headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ messaging_product: 'whatsapp', to: `91${m}`, type: 'text', text: { body: brief } }) })
        .then((r) => ({ to: `••••••${m.slice(-4)}`, ok: Boolean(r && r.status >= 200 && r.status < 300) })).catch(() => ({ to: `••••••${m.slice(-4)}`, ok: false })))), 1500, recipients.map((m) => ({ to: `••••••${m.slice(-4)}`, ok: false, error: 'pending' })));
    }
    res.json({ ok: true, desk, event: cleanStr(b.event || 'pre_transfer'), alerts, elapsedMs: Date.now() - t0 });
    if (pool && !b.sanityDryRun) {
      const ref = `pre-transfer:${cleanStr(b.call_sid || b.execution_id || '') || `${mob}:${istPartsV12149(nowMs()).day}`}`;
      insertTask(pool, { title: `📞 Live transfer from AI ${DESKS_V12149[desk].persona} — ${name}`, description: brief, priority: 'URGENT', assigneeEmail: '', role: 'SUPPORT_MANAGER', branch: '', ref: ref.slice(0, 160) }).catch(() => {});
    }
    return undefined;
  });

  // ======================= 4. Single / bulk / autopilot calling ====================================
  app.post('/api/v12138/bolna/call-lead', async (req, res, next) => {
    const b = req.body || {};
    const desk = DESK_KEYS_V12149.includes(cleanStr(b.desk)) ? cleanStr(b.desk) : 'franchise';
    const a = actorV12149(req);
    if (!a) return deny(res, 401, 'LOGIN_REQUIRED', 'Login required.');
    const dryRun = Boolean(b.dryRun || b.sanityDryRun);
    const overrideHours = b.override_hours === true || b.overrideHours === true;
    if (overrideHours && !a.isAdmin) return deny(res, 403, 'OVERRIDE_HOURS_ADMIN_ONLY_V12149', 'Only CMD / Admins can call outside the calling window.');
    const pool = getPool();
    if (!pool) return deny(res, 503, 'DB_UNAVAILABLE', 'DB unavailable');
    const state = await loadDesks(pool, { fresh: true });
    const d = deskOf(state, desk);
    if (desk === 'franchise') {
      if (!dryRun && state.tableReady) {
        if (!overrideHours && !isWithinWindowV12149(d.windowStartIst, d.windowEndIst, nowMs())) return deny(res, 409, 'OUTSIDE_CALLING_WINDOW_V12149', `AI Priya calls run ${d.windowStartIst}-${d.windowEndIst} IST (Admins may override for a single test call).`);
        if (d.remainingToday <= 0) return deny(res, 429, 'DAILY_CAP_REACHED_V12149', `Desk 1 daily cap of ${d.dailyCap} calls reached.`);
      }
      return next();
    }
    if (!state.tableReady) return deny(res, 409, 'DESKS_NOT_MIGRATED_V12149', 'Bolna 4-desk table is not migrated yet.');
    const sets = await loadBranchSets(pool);
    const ent = await resolveStudentEntity(pool, desk, b, sets);
    if (ent.error) return deny(res, ent.error[0], ent.error[1], ent.error[2]);
    if (!canCallEntity(a, desk, ent)) return deny(res, 403, 'AI_CALL_NOT_ALLOWED_V12149', 'You cannot start AI calls for this record.');
    if (!ent.mobile10) return deny(res, 400, 'NO_VALID_MOBILE', 'This record has no valid 10-digit mobile number.');
    if (!dryRun) {
      if (!d.enabled) return deny(res, 409, 'DESK_PAUSED_V12149', `${d.label} desk (AI ${d.persona}) is paused in Admin → Rules → Bolna AI 4-Desk Engine.`);
      if (!overrideHours && !isWithinWindowV12149(d.windowStartIst, d.windowEndIst, nowMs())) return deny(res, 409, 'OUTSIDE_CALLING_WINDOW_V12149', `AI ${d.persona} calls run ${d.windowStartIst}-${d.windowEndIst} IST.`);
      if (d.remainingToday <= 0) return deny(res, 429, 'DAILY_CAP_REACHED_V12149', `${d.label} daily cap of ${d.dailyCap} calls reached.`);
    }
    if (dryRun) return res.json({ ok: true, dryRun: true, desk, persona: d.persona, status: 'DRY_RUN_VALIDATED', firewall: 'PASSED', entityType: ent.entityType, entityId: ent.entityId });
    const r = await dialDesk(pool, d, cleanStr(env.BOLNA_API_KEY), { mobile10: ent.mobile10, name: ent.name, branch: ent.branch, entityType: ent.entityType, entityId: ent.entityId, purpose: ent.purpose || '', initiatedBy: a.email, initiatedByName: a.name, userData: ent.userData });
    return res.json({ ok: true, desk, persona: d.persona, callId: r.callId, status: r.status, executionId: r.executionId, summary: r.summary, entityType: ent.entityType, entityId: ent.entityId, bolnaConfigured: Boolean(cleanStr(env.BOLNA_API_KEY)) });
  });

  async function runDeskBatch(pool, batchId, d, queue, actorEmail, actorName) {
    let initiated = 0; let failed = 0; let processed = 0; let finalStatus = 'COMPLETED'; let lastError = '';
    const apiKey = cleanStr(env.BOLNA_API_KEY);
    await pool.query(`UPDATE samyak_v12138_bolna_batches SET status = 'RUNNING', updated_at = NOW() WHERE batch_id = $1`, [batchId]).catch(() => {});
    for (const x of queue) {
      const st = await pool.query(`SELECT stop_requested FROM samyak_v12138_bolna_batches WHERE batch_id = $1`, [batchId]).catch(() => ({ rows: [] }));
      if (st.rows && st.rows[0] && st.rows[0].stop_requested) { finalStatus = 'STOPPED'; break; }
      const live = deskOf(await loadDesks(pool, { fresh: true }), d.desk);
      if (!live.enabled) { finalStatus = 'STOPPED'; lastError = 'Desk paused'; break; }
      if (!isWithinWindowV12149(live.windowStartIst, live.windowEndIst, nowMs())) { finalStatus = 'PAUSED_OUTSIDE_HOURS'; lastError = `Outside ${live.windowStartIst}-${live.windowEndIst} IST`; break; }
      if (live.remainingToday <= 0) { finalStatus = 'PAUSED_DAILY_CAP'; lastError = `Daily cap ${live.dailyCap} reached`; break; }
      const r = await dialDesk(pool, live, apiKey, Object.assign({}, x, { batchId, initiatedBy: actorEmail, initiatedByName: `${actorName || actorEmail} (Bulk)` })).catch(() => ({ status: 'API_ERROR' }));
      processed++; if (r.status === 'INITIATED') initiated++; else failed++;
      await pool.query(`UPDATE samyak_v12138_bolna_batches SET processed = $2, initiated = $3, failed = $4, updated_at = NOW() WHERE batch_id = $1`, [batchId, processed, initiated, failed]).catch(() => {});
      await sleep(1500);
    }
    await pool.query(`UPDATE samyak_v12138_bolna_batches SET status = $2, processed = $3, initiated = $4, failed = $5, last_error = $6, updated_at = NOW() WHERE batch_id = $1`, [batchId, finalStatus, processed, initiated, failed, lastError]).catch(() => {});
    return { finalStatus, processed, initiated, failed };
  }

  app.post('/api/v12138/bolna/call-batch', async (req, res, next) => {
    const b = req.body || {};
    const desk = DESK_KEYS_V12149.includes(cleanStr(b.desk)) ? cleanStr(b.desk) : 'franchise';
    const pool = getPool();
    if (desk === 'franchise') {
      if (pool) {
        const state = await loadDesks(pool, { fresh: true });
        if (state.tableReady) {
          const d = deskOf(state, 'franchise');
          if (d.remainingToday <= 0) return deny(res, 429, 'DAILY_CAP_REACHED_V12149', `Desk 1 daily cap of ${d.dailyCap} calls reached.`);
          req.body = Object.assign({}, b, { maxCount: Math.min(Number(b.maxCount) || BATCH_MAX_V12149, d.remainingToday) });
        }
      }
      return next();
    }
    const a = actorV12149(req);
    if (!a) return deny(res, 401, 'LOGIN_REQUIRED', 'Login required.');
    if (!a.isAdmin) return deny(res, 403, 'BOLNA_BATCH_ADMIN_ONLY_V12149', 'Bulk AI calling on student desks is restricted to CMD & Admins.');
    if (!pool) return deny(res, 503, 'DB_UNAVAILABLE', 'DB unavailable');
    if (desk === 'student_support') return deny(res, 400, 'SUPPORT_DESK_NO_BULK_V12149', 'Student Support (Ananya) answers inbound calls and ticket callbacks only.');
    const state = await loadDesks(pool, { fresh: true });
    if (!state.tableReady) return deny(res, 409, 'DESKS_NOT_MIGRATED_V12149', 'Bolna 4-desk table is not migrated yet.');
    const d = deskOf(state, desk);
    if (!d.enabled) return deny(res, 409, 'DESK_PAUSED_V12149', `${d.label} desk is paused.`);
    if (!isWithinWindowV12149(d.windowStartIst, d.windowEndIst, nowMs())) return deny(res, 409, 'OUTSIDE_CALLING_WINDOW_V12149', `AI ${d.persona} calls run ${d.windowStartIst}-${d.windowEndIst} IST.`);
    if (d.remainingToday <= 0) return deny(res, 429, 'DAILY_CAP_REACHED_V12149', `${d.label} daily cap of ${d.dailyCap} calls reached.`);
    const running = await pool.query(`SELECT batch_id FROM samyak_v12138_bolna_batches WHERE desk = $1 AND status IN ('QUEUED','RUNNING') AND updated_at > NOW() - INTERVAL '3 minutes' LIMIT 1`, [desk]).catch(() => ({ rows: [] }));
    if (running.rows && running.rows[0]) return deny(res, 409, 'BATCH_ALREADY_RUNNING', `Another ${d.label} batch is running (${running.rows[0].batch_id}).`);
    const ids = Array.from(new Set((Array.isArray(desk === 'student_lead' ? b.leadIds : b.enrollmentIds) ? (desk === 'student_lead' ? b.leadIds : b.enrollmentIds) : []).map(cleanStr).filter(Boolean))).slice(0, BATCH_MAX_V12149);
    if (!ids.length) return deny(res, 400, 'IDS_REQUIRED', desk === 'student_lead' ? 'Pass leadIds[] (max 1,000).' : 'Pass enrollmentIds[] (max 1,000).');
    const sets = await loadBranchSets(pool);
    const hubKeys = Array.from(sets.boHubs);
    const purpose = ALUMNI_PURPOSES_V12149.includes(upperKey(b.purpose)) ? upperKey(b.purpose) : 'GENERAL_CHECKIN';
    // Brand-Owned firewall at SQL: only the 33 active hubs (compact name match) survive.
    const rows = desk === 'student_lead'
      ? (await pool.query(`/*q:v12149-batch-leads*/ SELECT lead_id AS id, student_name AS name, mobile_10 AS mob, branch_canon AS branch FROM mumbai_leados_leads_v530
            WHERE lead_id = ANY($1::text[]) AND is_brand_owned AND lower(regexp_replace(COALESCE(branch_canon, ''), '[^a-zA-Z0-9]', '', 'g')) = ANY($2::text[])
              AND COALESCE(custom_fields_json->>'ai_tag_v12149', '') NOT IN ('ALREADY_JOINED', 'NOT_INTERESTED_WRONG_NUMBER')`, [ids, hubKeys])).rows
      : (await pool.query(`/*q:v12149-batch-students*/ SELECT enrollment_id AS id, student_name AS name, mobile_raw AS mob, branch_code AS branch FROM admissions
            WHERE enrollment_id = ANY($1::text[]) AND lower(regexp_replace(COALESCE(branch_code, ''), '[^a-zA-Z0-9]', '', 'g')) = ANY($2::text[])`, [ids, hubKeys])).rows;
    const recent = new Set(((await pool.query(`SELECT DISTINCT mobile_10 FROM samyak_v12138_bolna_calls WHERE desk = $1 AND created_at > NOW() - INTERVAL '24 hours' AND initiated_by <> 'BOLNA_WEBHOOK'`, [desk]).catch(() => ({ rows: [] }))).rows || []).map((x) => x.mob || x.mobile_10));
    const seen = new Set(); const queue = []; const skip = { NOT_BRAND_OWNED_OR_NOT_FOUND: ids.length - rows.length, NO_VALID_MOBILE: 0, DUPLICATE_MOBILE: 0, CALLED_LAST_24H: 0 };
    for (const r of rows) {
      const m = mobile10V12149(r.mob);
      if (!m) { skip.NO_VALID_MOBILE++; continue; }
      if (seen.has(m)) { skip.DUPLICATE_MOBILE++; continue; }
      if (recent.has(m)) { skip.CALLED_LAST_24H++; continue; }
      seen.add(m);
      queue.push({ mobile10: m, name: r.name, branch: r.branch, entityType: desk === 'student_lead' ? 'STUDENT_LEAD' : 'STUDENT', entityId: r.id, purpose: desk === 'student_alumni' ? purpose : '',
        userData: desk === 'student_lead' ? { lead_id: r.id, student_name: cleanStr(r.name) } : { enrollment_id: r.id, student_name: cleanStr(r.name), purpose } });
    }
    const capped = queue.slice(0, d.remainingToday);
    const skipped = ids.length - capped.length;
    if (!capped.length) return res.status(400).json({ ok: false, code: 'NOTHING_TO_CALL', error: 'No callable records after the Brand-Owned firewall, de-duplication and 24h skip.', skipReasons: skip });
    const batchId = `BBATCH-${istPartsV12149(nowMs()).day.slice(2).replace(/-/g, '')}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
    await pool.query(`INSERT INTO samyak_v12138_bolna_batches (batch_id, status, total, skipped, concurrency, skip_reasons_json, created_by, desk, created_at, updated_at) VALUES ($1,'QUEUED',$2,$3,1,$4::jsonb,$5,$6,NOW(),NOW())`,
      [batchId, capped.length, skipped, JSON.stringify(Object.assign({}, skip, { OVER_DAILY_CAP: queue.length - capped.length })), a.email, desk]);
    const job = runDeskBatch(pool, batchId, d, capped, a.email, a.name).catch(async (e) => {
      await pool.query(`UPDATE samyak_v12138_bolna_batches SET status = 'FAILED', last_error = $2, updated_at = NOW() WHERE batch_id = $1`, [batchId, cleanStr(e && e.message).slice(0, 500)]).catch(() => {});
    }).finally(() => batchJobs.delete(batchId));
    batchJobs.set(batchId, job);
    return res.json({ ok: true, desk, batchId, total: capped.length, skipped, skipReasons: skip });
  });

  async function runAutopilotTick(pool) {
    if (autopilotRunning) return { ok: true, skipped: 'ALREADY_RUNNING' };
    autopilotRunning = true;
    try {
      const state = await loadDesks(pool, { fresh: true });
      if (!state.tableReady) return { ok: true, ran: [], note: 'DESKS_NOT_MIGRATED_V12149' };
      const apiKey = cleanStr(env.BOLNA_API_KEY);
      const ran = [];
      for (const key of AUTOPILOT_DESKS_V12149) {
        const d = deskOf(state, key);
        if (!d.enabled || !d.autopilotEnabled) { ran.push({ desk: key, dialed: 0, reason: 'AUTOPILOT_OFF' }); continue; }
        if (!isWithinWindowV12149(d.windowStartIst, d.windowEndIst, nowMs())) { ran.push({ desk: key, dialed: 0, reason: 'OUTSIDE_WINDOW' }); continue; }
        if (d.remainingToday <= 0) { ran.push({ desk: key, dialed: 0, reason: 'DAILY_CAP_REACHED' }); continue; }
        if (!apiKey) { ran.push({ desk: key, dialed: 0, reason: 'BOLNA_API_KEY_MISSING' }); continue; }
        const lim = Math.min(AUTOPILOT_PER_TICK_V12149, d.remainingToday);
        const hubKeys = key === 'student_lead' ? Array.from((await loadBranchSets(pool)).boHubs) : [];
        // Attempts = outbound dials on this desk in 7 days; a connected call (>= 15 s completed webhook row) ends the retries.
        const sql = key === 'franchise'
          ? `/*q:v12149-auto-fran*/ WITH c AS (
               SELECT f.lead_id AS id, f.mobile_10 AS mob, f.investor_name AS name, f.city AS branch, f.created_at,
                      (SELECT COUNT(*) FROM samyak_v12138_bolna_calls x WHERE x.mobile_10 = f.mobile_10 AND x.desk = 'franchise' AND x.initiated_by <> 'BOLNA_WEBHOOK' AND x.created_at > NOW() - INTERVAL '7 days')::int AS attempts,
                      (SELECT MAX(x.created_at) FROM samyak_v12138_bolna_calls x WHERE x.mobile_10 = f.mobile_10 AND x.desk = 'franchise') AS last_at,
                      EXISTS (SELECT 1 FROM samyak_v12138_bolna_calls x WHERE x.mobile_10 = f.mobile_10 AND x.desk = 'franchise' AND x.initiated_by = 'BOLNA_WEBHOOK' AND x.duration_sec >= 15) AS connected
                 FROM franchise_b2b_leads_v854 f
                WHERE f.created_at > NOW() - INTERVAL '7 days' AND f.mobile_10 ~ '^[6-9][0-9]{9}$'
                  AND NOT (LOWER(COALESCE(f.stage, '')) ~ '(deal\\s*done|won|signed|onboard|invalid|junk|duplicate|not\\s*interested|closed\\s*lost)'))
             SELECT * FROM c WHERE NOT connected AND attempts < $1 AND (last_at IS NULL OR last_at < NOW() - make_interval(hours => $2))
             ORDER BY (attempts = 0 AND created_at > NOW() - INTERVAL '30 minutes') DESC, created_at DESC LIMIT $3`
          : `/*q:v12149-auto-lead*/ WITH c AS (
               SELECT l.lead_id AS id, l.mobile_10 AS mob, l.student_name AS name, l.branch_canon AS branch, l.created_at,
                      (SELECT COUNT(*) FROM samyak_v12138_bolna_calls x WHERE x.mobile_10 = l.mobile_10 AND x.desk = 'student_lead' AND x.initiated_by <> 'BOLNA_WEBHOOK' AND x.created_at > NOW() - INTERVAL '7 days')::int AS attempts,
                      (SELECT MAX(x.created_at) FROM samyak_v12138_bolna_calls x WHERE x.mobile_10 = l.mobile_10 AND x.desk = 'student_lead') AS last_at,
                      EXISTS (SELECT 1 FROM samyak_v12138_bolna_calls x WHERE x.mobile_10 = l.mobile_10 AND x.desk = 'student_lead' AND x.initiated_by = 'BOLNA_WEBHOOK' AND x.duration_sec >= 15) AS connected
                 FROM mumbai_leados_leads_v530 l
                WHERE l.created_at > NOW() - INTERVAL '2 days' AND l.mobile_10 ~ '^[6-9][0-9]{9}$' AND l.is_brand_owned
                  AND lower(regexp_replace(COALESCE(l.branch_canon, ''), '[^a-zA-Z0-9]', '', 'g')) = ANY($4::text[])
                  AND COALESCE(l.stage, '') IN ('New', 'Fresh Enquiry') AND COALESCE(l.custom_fields_json->>'ai_tag_v12149', '') = '')
             SELECT * FROM c WHERE NOT connected AND attempts < $1 AND (last_at IS NULL OR last_at < NOW() - make_interval(hours => $2))
             ORDER BY (attempts = 0) DESC, created_at DESC LIMIT $3`;
        const params = key === 'franchise' ? [AUTOPILOT_MAX_ATTEMPTS_V12149, AUTOPILOT_RETRY_GAP_HOURS_V12149, lim] : [AUTOPILOT_MAX_ATTEMPTS_V12149, AUTOPILOT_RETRY_GAP_HOURS_V12149, lim, hubKeys];
        // v12.1.61 (Gate 180): Priya's Auto-Pilot dials ONLY AI Nurture Pool leads (cold / stale; never fresh < 48 h, hot stages,
        // human-touched in 7 days, AI-called in 48 h or >= 3 AI attempts).
        const cand = key === 'franchise'
          ? (((await pool.query(require('./samyak_v12161_release_engine').nurturePoolSqlV12161(), [lim])).rows) || []).map((x) => ({ id: x.lead_id, mob: x.mobile_10, name: x.investor_name, branch: x.city, attempts: x.ai_attempts }))
          : ((await pool.query(sql, params)).rows || []);
        let dialed = 0;
        for (const c of cand) {
          const m = mobile10V12149(c.mob);
          if (!m) continue;
          const r = await dialDesk(pool, d, apiKey, { mobile10: m, name: c.name, branch: c.branch, entityType: key === 'franchise' ? 'FRANCHISE_LEAD' : 'STUDENT_LEAD', entityId: c.id, attemptNo: Number(c.attempts || 0) + 1, initiatedBy: 'AUTOPILOT_V12149', initiatedByName: 'Auto-Pilot', purpose: key === 'franchise' ? 'AI_NURTURE' : '',
            userData: key === 'franchise' ? { lead_id: c.id, investor_name: cleanStr(c.name), city: cleanStr(c.branch) } : { lead_id: c.id, student_name: cleanStr(c.name) } });
          if (r.status === 'INITIATED') dialed++;
        }
        ran.push({ desk: key, candidates: cand.length, dialed });
      }
      return { ok: true, ran };
    } finally { autopilotRunning = false; }
  }

  app.post('/api/v12138/bolna/autopilot-tick', async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const err = secretErr(req);
    if (err) return res.status(err.status).json({ ok: false, error: err.error });
    const pool = getPool();
    if (!pool) return deny(res, 503, 'DB_UNAVAILABLE', 'DB unavailable');
    try { return res.json(Object.assign({ version: VER_V12149 }, await runAutopilotTick(pool))); }
    catch (e) { console.error('[V12149_AUTOPILOT_ERR]', e && e.message); return deny(res, 500, 'AUTOPILOT_FAILED_V12149', 'Autopilot tick failed.'); }
  });

  // ======================= Drawer feed: AI + human calls for one record =============================
  app.get('/api/v12138/bolna/entity-calls', async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const a = actorV12149(req);
    if (!a) return deny(res, 401, 'LOGIN_REQUIRED', 'Login required.');
    const type = upperKey(req.query && req.query.type);
    const id = cleanStr(req.query && req.query.id).slice(0, 80);
    const pool = getPool();
    if (!pool) return deny(res, 503, 'DB_UNAVAILABLE', 'DB unavailable');
    if (!id || !['FRANCHISE_LEAD', 'STUDENT_LEAD', 'STUDENT', 'TICKET'].includes(type)) return deny(res, 400, 'BAD_ENTITY', 'type (FRANCHISE_LEAD | STUDENT_LEAD | STUDENT | TICKET) and id are required.');
    if (type === 'FRANCHISE_LEAD') { if (!a.canFranchise) return deny(res, 403, 'FRANCHISE_ONLY', 'Franchise call logs are for the Franchise team, Admins & CMD.'); }
    else if (type === 'TICKET') {
      const t = (await pool.query(`SELECT assigned_to_emails FROM samyak_v1219_tickets WHERE ticket_id = $1`, [id])).rows[0];
      if (!t) return deny(res, 404, 'TICKET_NOT_FOUND', 'Ticket not found.');
      if (!canCallEntity(a, 'student_support', { assignees: (t.assigned_to_emails || []).map(cleanLow) })) return deny(res, 403, 'TICKET_FORBIDDEN', 'Not your ticket.');
    } else {
      const r = type === 'STUDENT_LEAD'
        ? (await pool.query(`SELECT branch_canon AS branch FROM mumbai_leados_leads_v530 WHERE lead_id = $1`, [id])).rows[0]
        : (await pool.query(`SELECT branch_code AS branch FROM admissions WHERE enrollment_id = $1`, [id])).rows[0];
      if (!r) return deny(res, 404, 'NOT_FOUND', 'Record not found.');
      if (!canStudentBranch(a, r.branch)) return deny(res, 403, 'BRANCH_FORBIDDEN', 'Outside your branch scope.');
    }
    let rows = [];
    try {
      rows = (await pool.query(`/*q:v12149-entity-calls*/ SELECT call_id, desk, initiated_by, initiated_by_name, status, call_status, duration_sec, created_at, recording_url, COALESCE(NULLIF(call_summary, ''), summary) AS summary,
              COALESCE(NULLIF(ai_tag, ''), lead_temperature) AS tag, mood, purpose, extracted_json, lead_temperature, next_action, city_and_area, space_and_budget, background_and_notes, LEFT(COALESCE(transcript, ''), 4000) AS transcript
            FROM samyak_v12138_bolna_calls
           WHERE (linked_entity_type = $1 AND linked_entity_id = $2) OR ($1 = 'FRANCHISE_LEAD' AND lead_id = $2)
           ORDER BY created_at DESC LIMIT 25`, [type, id])).rows || [];
    } catch (_e) {
      if (type === 'FRANCHISE_LEAD') rows = (await pool.query(`SELECT call_id, 'franchise' AS desk, initiated_by, status, status AS call_status, duration_sec, created_at, recording_url, summary, lead_temperature AS tag, '' AS mood, '' AS purpose, extracted_json, lead_temperature, next_action, city_and_area, space_and_budget, background_and_notes, LEFT(COALESCE(transcript, ''), 4000) AS transcript FROM samyak_v12138_bolna_calls WHERE lead_id = $1 ORDER BY created_at DESC LIMIT 25`, [id]).catch(() => ({ rows: [] }))).rows || [];
    }
    const calls = rows.map((r) => {
      const desk = DESK_KEYS_V12149.includes(r.desk) ? r.desk : 'franchise';
      const ex = (r.extracted_json && typeof r.extracted_json === 'object') ? r.extracted_json : {};
      const fields = Array.isArray(ex.fields) && ex.fields.length ? ex.fields : (desk === 'franchise'
        ? [['Temperature', r.lead_temperature], ['Next action', r.next_action], ['City & area', r.city_and_area], ['Space & budget', r.space_and_budget], ['Background', r.background_and_notes]].map(([label, value]) => ({ label, value: cleanStr(value) }))
        : []);
      return { callId: r.call_id, kind: 'AI', desk, persona: DESKS_V12149[desk].persona, direction: r.initiated_by === 'BOLNA_WEBHOOK' ? 'RESULT' : 'DIAL',
        triggeredBy: cleanStr(r.initiated_by_name) || (/^AUTOPILOT/i.test(cleanStr(r.initiated_by)) ? 'Auto-Pilot' : (r.initiated_by === 'BOLNA_WEBHOOK' ? '' : cleanStr(r.initiated_by))), status: cleanStr(r.call_status || r.status), durationSec: Number(r.duration_sec || 0), createdAt: r.created_at,
        recordingUrl: safeHttpsUrlV12149(r.recording_url), summary: cleanStr(r.summary).slice(0, 2000), tag: cleanStr(r.tag), mood: cleanStr(r.mood), purpose: cleanStr(r.purpose), fields, transcript: cleanStr(r.transcript) };
    });
    let human = [];
    if (type === 'TICKET') {
      human = ((await pool.query(`SELECT call_id, provider, status, duration_sec, recording_url, agent_email, created_at FROM samyak_v12149_human_calls WHERE ticket_id = $1 ORDER BY created_at DESC LIMIT 20`, [id]).catch(() => ({ rows: [] }))).rows || [])
        .map((h) => ({ callId: h.call_id, kind: 'HUMAN', provider: h.provider, status: h.status, durationSec: Number(h.duration_sec || 0), recordingUrl: safeHttpsUrlV12149(h.recording_url), agent: cleanStr(h.agent_email), createdAt: h.created_at }));
    }
    return res.json({ ok: true, type, id, calls, humanCalls: human, clickToCall: { configured: clickToCallConfigV12149(env).configured } });
  });

  // ======================= Option 1: recorded human click-to-call ==================================
  app.post('/api/v12138/telephony/call-student', async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const a = actorV12149(req);
    if (!a) return deny(res, 401, 'LOGIN_REQUIRED', 'Login required.');
    const b = req.body || {};
    const pool = getPool();
    if (!pool) return deny(res, 503, 'DB_UNAVAILABLE', 'DB unavailable');
    const ticketId = cleanStr(b.ticketId || b.ticket_id);
    if (!ticketId) return deny(res, 400, 'TICKET_ID_REQUIRED', 'ticketId is required.');
    const t = (await pool.query(`SELECT ticket_id, reporter_phone, assigned_to_emails FROM samyak_v1219_tickets WHERE ticket_id = $1`, [ticketId])).rows[0];
    if (!t) return deny(res, 404, 'TICKET_NOT_FOUND', 'Ticket not found.');
    if (!canCallEntity(a, 'student_support', { assignees: (t.assigned_to_emails || []).map(cleanLow) })) return deny(res, 403, 'TICKET_FORBIDDEN', 'Only the ticket assignees, Admins & CMD can call this student.');
    const customer = mobile10V12149(t.reporter_phone) || (a.isAdmin ? mobile10V12149(b.mobile) : '');
    if (!customer) return deny(res, 400, 'NO_VALID_MOBILE', 'This ticket has no valid student mobile number.');
    const cfg = clickToCallConfigV12149(env);
    if (!cfg.configured) return res.status(409).json({ ok: false, code: 'CLICK2CALL_NOT_CONFIGURED_V12149', toast: '📞 Recorded callback is not switched on yet — ask CMD to add the click-to-call provider keys in Cloud Run.', missing: cfg.missing });
    const agent = mobile10V12149(b.agentMobile);
    if (!agent) return deny(res, 400, 'AGENT_MOBILE_REQUIRED', 'Enter your 10-digit mobile — the provider rings you first, then bridges the student.');
    const callId = newIdV12149('HC');
    const base = cleanStr(env.PORTAL_PUBLIC_BASE_URL || 'https://portal.samyakinfotech.com').replace(/\/+$/, '');
    const callbackUrl = `${base}/api/v12138/telephony/callback-webhook?cid=${encodeURIComponent(callId)}&t=${callbackTokenV12149(callId, env.CLICK2CALL_API_SECRET)}`;
    await pool.query(`INSERT INTO samyak_v12149_human_calls (call_id, provider, ticket_id, linked_entity_type, linked_entity_id, agent_email, agent_mobile_last4, customer_mobile_10, status) VALUES ($1,$2,$3,'TICKET',$3,$4,$5,$6,'REQUESTED')`,
      [callId, cfg.provider, ticketId, a.email, agent.slice(-4), customer]);
    const reqObj = buildClickToCallRequestV12149({ provider: cfg.provider, env, agentMobile10: agent, customerMobile10: customer, callbackUrl, callId });
    let status = 'FAILED'; let providerCallId = ''; let note = '';
    try {
      const r = await httpImpl(reqObj);
      if (r && r.status >= 200 && r.status < 300) {
        status = 'INITIATED';
        const j = r.json || {};
        providerCallId = cleanStr((j.Call && j.Call.Sid) || j.call_id || j.request_uuid || j.uuid || j.id || '').slice(0, 120);
      } else note = `Provider HTTP ${r ? r.status : 0}`;
    } catch (e) { note = cleanStr(e && e.message).slice(0, 160) || 'Provider request failed'; }
    await pool.query(`UPDATE samyak_v12149_human_calls SET status = $2, provider_call_id = $3, updated_at = NOW() WHERE call_id = $1`, [callId, status, providerCallId]).catch(() => {});
    return res.status(status === 'INITIATED' ? 200 : 502).json({ ok: status === 'INITIATED', callId, provider: cfg.provider, status, toast: status === 'INITIATED' ? '📞 Your phone will ring first — the call is recorded and attaches to this ticket.' : `Call could not start (${note}).` });
  });

  const formParser = (() => { try { return require('express').urlencoded({ extended: false, limit: '64kb' }); } catch (_e) { return (_q, _s, n) => n(); } })();
  app.post('/api/v12138/telephony/callback-webhook', formParser, async (req, res) => {
    const cid = cleanStr(req.query && req.query.cid);
    const tok = cleanStr(req.query && req.query.t);
    const secret = cleanStr(env.CLICK2CALL_API_SECRET);
    if (!secret) return res.status(503).json({ ok: false, error: 'Click-to-call is not configured.' });
    if (!cid || !timingSafeEqV12149(tok, callbackTokenV12149(cid, secret))) return res.status(401).json({ ok: false, error: 'Invalid callback token.' });
    const pool = getPool();
    if (!pool) return res.status(503).json({ ok: false, error: 'DB unavailable' });
    const p = parseClickToCallCallbackV12149(req.body || {});
    const r = await pool.query(`UPDATE samyak_v12149_human_calls SET status = $2, duration_sec = GREATEST(duration_sec, $3), recording_url = CASE WHEN $4 <> '' THEN $4 ELSE recording_url END,
          provider_call_id = CASE WHEN provider_call_id = '' THEN $5 ELSE provider_call_id END, raw_payload_json = $6::jsonb, updated_at = NOW() WHERE call_id = $1 RETURNING ticket_id`,
      [cid, p.status, p.durationSec, p.recordingUrl, p.providerCallId, JSON.stringify(req.body || {})]);
    if (!r.rows || !r.rows[0]) return res.status(404).json({ ok: false, error: 'Unknown call.' });
    return res.json({ ok: true, callId: cid, recordingAttached: Boolean(p.recordingUrl) });
  });

  return { loadDesks, afterFranchiseWebhook, runAutopilotTick, handleDeskWebhook, lookupFlat };
}

/** Leader-locked in-process autopilot (every 30 s); off with SAMYAK_V12149_AUTOPILOT_WORKER=0. Desks start with autopilot OFF. */
function startV12149AutopilotWorker({ getPool, isLeader, mounted }) {
  if (cleanStr(process.env.SAMYAK_V12149_AUTOPILOT_WORKER) === '0' || !mounted || typeof mounted.runAutopilotTick !== 'function') return null;
  const timer = setInterval(async () => {
    try {
      const pool = getPool();
      if (!pool || (typeof isLeader === 'function' && !(await isLeader()))) return;
      await mounted.runAutopilotTick(pool);
    } catch (e) { console.error('[V12149_AUTOPILOT_WORKER_ERR]', e && e.message); }
  }, 30000);
  if (timer.unref) timer.unref();
  return timer;
}

module.exports = {
  VER_V12149,
  DESKS_V12149,
  DESK_KEYS_V12149,
  FRANCHISE_ONLY_NUMBERS_V12149,
  DAILY_CAP_DEFAULT_V12149,
  DAILY_CAP_MAX_V12149,
  INBOUND_BUDGET_MS_V12149,
  AUTOPILOT_MAX_ATTEMPTS_V12149,
  AUTOPILOT_RETRY_GAP_HOURS_V12149,
  ALUMNI_PURPOSES_V12149,
  BRANCH_CATEGORIES_V12149,
  SUPPORT_PRIORITY_V12149,
  SUPPORT_DEPARTMENTS_V12149,
  FIELD_SPECS_V12149,
  mobile10V12149,
  isWithinWindowV12149,
  deskForAgentIdV12149,
  isBolnaTestPingV12149,
  isCompletedStatusV12149,
  flattenExtractionsV12149,
  normalizeTagV12149,
  normalizeMoodV12149,
  normalizeDepartmentV12149,
  supportPriorityV12149,
  normalizePromiseDateV12149,
  parseDeskOutcomeV12149,
  branchCategoryV12149,
  isBrandOwnedBranchV12149,
  normalizeDeskPatchV12149,
  presentDeskV12149,
  buildSupportTicketTitleV12149,
  buildSupportTicketDescriptionV12149,
  franchiseTaskDecisionV12149,
  counselorTaskDecisionV12149,
  buildInboundFlatVarsV12149,
  newCallerVarsV12149,
  clickToCallConfigV12149,
  callbackTokenV12149,
  buildClickToCallRequestV12149,
  parseClickToCallCallbackV12149,
  safeHttpsUrlV12149,
  mountSamyakV12149BolnaDeskRoutes,
  startV12149AutopilotWorker
};
