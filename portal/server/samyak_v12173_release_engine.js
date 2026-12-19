'use strict';
/**
 * ============================================================================
 * SAMYAK ONE PORTAL v12.1.73 (Gate 192) — Zero-Wait Approvals · Ask Kanha "Samyak Brain" · Samyak Pulse · CMD tab
 * ============================================================================
 * TRACK A  Approvals hub with 3 tabs (Act Now / Waiting on Others / Done & Auto-Approved), single-owner routing,
 *          CMD sees only genuine Red items. Structured Old → New correction form: it only QUEUES a correction through
 *          the v76 RAISE_NEW path (money fields always stay PENDING for Accounts → CMD; nothing is applied here).
 * TRACK B  173 micro-SOPs (samyak_v12173_kanha_sops.js) answered in front of the Kanha brain for "How do I…" questions,
 *          read-only role-scoped live line (never salary / Partner / MM Vault), Open Screen / Show Me How, and
 *          Helpful / Didn't Answer → kanha_feedback_gaps.
 * TRACK C  Samyak Pulse on the portal login: policy (Practice / Strict, 4 per-employee modes, per-branch radius + office
 *          IP allowlist), server IST clock, double-tap shield, unlimited In → Out pairs, Travel / Field mode, quiet
 *          device-fingerprint buddy-punch detector, face consent + enrollment + match with a signed random liveness
 *          challenge. Embeddings are AES-256-GCM encrypted in PG; no raw photo is stored; no API returns an embedding.
 * TRACK D  CMD-only overview (403 for everyone else): Pulse Practice / Strict, Cloud Auto-Fixer ON/OFF + cadence (PG),
 *          compact Yes / No cards for genuine Red CMD approvals.
 * Money: this engine never writes student, fee, receipt, ledger, settlement, custodian or cash tables, and never
 * touches dues / paid / cash calculation code. Corrections are forwarded (HTTP 307) to the v76 desk unchanged.
 * ============================================================================
 */

const crypto = require('crypto');
const SOPS = require('./samyak_v12173_kanha_sops');

const VER_V12173 = 'v12.1.73';
const GATE_V12173 = 192;

function cleanStr(v) { return v == null ? '' : String(v).replace(/\u0000/g, '').trim(); }
function cleanLow(v) { return cleanStr(v).toLowerCase(); }
function num(v) { const n = Number(v); return Number.isFinite(n) ? n : 0; }
function hasPool(p) { return Boolean(p && typeof p.query === 'function'); }
async function safeRows(pool, sql, params) { try { return (await pool.query(sql, params || [])).rows || []; } catch (_e) { return []; } }
function istNowParts(ms) {
  const d = new Date((ms || Date.now()) + 19800000);
  return { ymd: d.toISOString().slice(0, 10), hhmm: d.toISOString().slice(11, 16), minutes: d.getUTCHours() * 60 + d.getUTCMinutes() };
}
function istLabel(ms) { const p = istNowParts(ms); return `${p.ymd} ${p.hhmm} IST`; }
function viewerOf(req, deps) { try { return require('./samyak_v12144_mega_release_engine').resolveViewerV12144(req, deps); } catch (_e) { return null; } }

// ============================================================================
// Schema (idempotent, additive). New tables + a WIDENING of three pulse_attendance_punches checks (source may be
// PORTAL, seq up to 400, PORTAL evidence). Old revisions never write PORTAL, so both revisions stay valid.
// ============================================================================
const SCHEMA_SQL_V12173 = [
  `CREATE TABLE IF NOT EXISTS kanha_feedback_gaps (
     gap_id BIGSERIAL PRIMARY KEY, created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), asked_by TEXT NOT NULL, role_group TEXT,
     question TEXT NOT NULL, matched_sop TEXT, verdict TEXT NOT NULL CHECK (verdict IN ('HELPFUL', 'MISSED')), note TEXT,
     status TEXT NOT NULL DEFAULT 'OPEN' CHECK (status IN ('OPEN', 'TAUGHT', 'IGNORED')))`,
  `CREATE INDEX IF NOT EXISTS kanha_feedback_gaps_created_v12173 ON kanha_feedback_gaps (created_at DESC)`,
  `CREATE TABLE IF NOT EXISTS pulse_face_consents_v12173 (
     consent_id BIGSERIAL PRIMARY KEY, employee_code TEXT NOT NULL, email TEXT NOT NULL, consent_version TEXT NOT NULL,
     language TEXT NOT NULL DEFAULT 'hinglish', accepted BOOLEAN NOT NULL, ua_hash TEXT, created_at TIMESTAMPTZ NOT NULL DEFAULT NOW())`,
  `CREATE INDEX IF NOT EXISTS pulse_face_consents_code_v12173 ON pulse_face_consents_v12173 (employee_code, created_at DESC)`,
  `CREATE TABLE IF NOT EXISTS pulse_face_enrollments_v12173 (
     employee_code TEXT PRIMARY KEY, email TEXT NOT NULL, embedding_enc TEXT NOT NULL, embedding_iv TEXT NOT NULL,
     embedding_tag TEXT NOT NULL, key_version INT NOT NULL DEFAULT 1, model TEXT NOT NULL, samples INT NOT NULL DEFAULT 1,
     consent_id BIGINT, consent_at TIMESTAMPTZ NOT NULL, enrolled_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
     updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), active BOOLEAN NOT NULL DEFAULT TRUE, reset_by TEXT, reset_at TIMESTAMPTZ)`,
  `CREATE TABLE IF NOT EXISTS pulse_punch_checks_v12173 (
     check_id BIGSERIAL PRIMARY KEY, created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), employee_code TEXT NOT NULL, email TEXT,
     punch_id BIGINT, punch_type TEXT, policy_mode TEXT NOT NULL, employee_mode TEXT, device_kind TEXT,
     result TEXT NOT NULL CHECK (result IN ('PASS', 'FLAG', 'BLOCK', 'EXEMPT')), flags TEXT[] NOT NULL DEFAULT '{}',
     quiet_flags TEXT[] NOT NULL DEFAULT '{}', face_distance NUMERIC, liveness_ok BOOLEAN, liveness_challenge TEXT,
     challenge_hash TEXT, gps_accuracy_m NUMERIC, distance_m NUMERIC, ip_hash TEXT, fingerprint_hash TEXT,
     travel_purpose TEXT, queued_ms BIGINT, hr_reviewed_by TEXT, hr_reviewed_at TIMESTAMPTZ, hr_note TEXT)`,
  `CREATE UNIQUE INDEX IF NOT EXISTS pulse_punch_checks_challenge_v12173 ON pulse_punch_checks_v12173 (challenge_hash) WHERE challenge_hash IS NOT NULL`,
  `CREATE INDEX IF NOT EXISTS pulse_punch_checks_code_v12173 ON pulse_punch_checks_v12173 (employee_code, created_at DESC)`,
  `CREATE INDEX IF NOT EXISTS pulse_punch_checks_fp_v12173 ON pulse_punch_checks_v12173 (fingerprint_hash, created_at DESC)`
];
const PUNCH_CHECKS_V12173 = [
  { name: 'pulse_attendance_punches_source_check', want: "source = ANY (ARRAY['ESS'::text, 'HR_MANUAL'::text, 'REGULARIZATION'::text, 'PORTAL'::text])", marker: "'PORTAL'",
    sql: `CHECK (source IN ('ESS', 'HR_MANUAL', 'REGULARIZATION', 'PORTAL'))` },
  { name: 'pulse_attendance_punches_seq_no_check', marker: '400', sql: 'CHECK (seq_no IS NULL OR (seq_no >= 1 AND seq_no <= 400))' },
  { name: 'pulse_punch_portal_evidence_v12173', marker: 'v12173', sql: `CHECK (status <> 'ACCEPTED' OR source <> 'PORTAL' OR (device_info ? 'v12173'))` }
];
let schemaPromiseV12173 = null;
async function ensureSchemaV12173(pool) {
  if (!hasPool(pool)) return { ok: false };
  if (schemaPromiseV12173) return schemaPromiseV12173;
  schemaPromiseV12173 = (async () => {
    const out = { ok: true, tables: 0, checks: [] };
    let client = null; let db = pool;
    try {
      client = typeof pool.connect === 'function' ? await pool.connect() : null;
      db = client || pool;
      await db.query(`SELECT pg_advisory_lock(hashtext('samyak-v12173-schema'))`);
      for (const s of SCHEMA_SQL_V12173) { await db.query(s); out.tables += 1; }
      const exists = await db.query(`SELECT to_regclass('pulse_attendance_punches') IS NOT NULL AS ok`);
      if (exists.rows[0] && exists.rows[0].ok) {
        for (const c of PUNCH_CHECKS_V12173) {
          const cur = await db.query(`SELECT pg_get_constraintdef(oid) AS d FROM pg_constraint WHERE conrelid = 'pulse_attendance_punches'::regclass AND conname = $1`, [c.name]);
          const d = cur.rows[0] ? cur.rows[0].d : '';
          if (d && d.includes(c.marker)) { out.checks.push(`${c.name}:ok`); continue; }
          await db.query('BEGIN');
          try {
            await db.query(`SET LOCAL lock_timeout = '3s'`);
            if (d) await db.query(`ALTER TABLE pulse_attendance_punches DROP CONSTRAINT ${c.name}`);
            await db.query(`ALTER TABLE pulse_attendance_punches ADD CONSTRAINT ${c.name} ${c.sql} NOT VALID`);
            await db.query('COMMIT');
            out.checks.push(`${c.name}:widened`);
          } catch (e) {
            await db.query('ROLLBACK').catch(() => {});
            out.checks.push(`${c.name}:skipped(${cleanStr(e && e.message).slice(0, 60)})`);
          }
        }
      }
    } catch (e) {
      out.ok = false; out.error = cleanStr(e && e.message).slice(0, 160);
      // Retry after a 60 s cool-down (never a DDL attempt per request; never a cached rejection).
      const t = setTimeout(() => { schemaPromiseV12173 = null; }, 60000); if (t.unref) t.unref();
    } finally {
      await db.query(`SELECT pg_advisory_unlock(hashtext('samyak-v12173-schema'))`).catch(() => {});
      if (client) client.release();
    }
    return out;
  })();
  return schemaPromiseV12173;
}

// ============================================================================
// Settings (samyak_v12168_settings key / value_json — PG, shared by every instance)
// ============================================================================
async function getSettingV12173(pool, key, dflt) {
  const r = await safeRows(pool, `SELECT value_json FROM samyak_v12168_settings WHERE setting_key = $1`, [key]);
  return r[0] && r[0].value_json != null ? r[0].value_json : dflt;
}
async function putSettingV12173(pool, key, value, by) {
  await pool.query(`INSERT INTO samyak_v12168_settings (setting_key, value_json, updated_by) VALUES ($1, $2::jsonb, $3)
    ON CONFLICT (setting_key) DO UPDATE SET value_json = EXCLUDED.value_json, updated_by = EXCLUDED.updated_by, updated_at = NOW()`, [key, JSON.stringify(value), cleanStr(by) || 'system']);
}

// ============================================================================
// TRACK A — Approvals hub: 3 tabs, single owner
// ============================================================================
const HUB_TABS_V12173 = Object.freeze(['act', 'waiting', 'done']);
const OWNER_LABEL_V12173 = Object.freeze({ CMD: 'CMD', SHANKAR: 'Shankar (Accounts)', MONIKA: 'Monika (Operations)', MEGHNA: 'Meghna (Admin)', RAKESH: 'Rakesh (HR)', PRIYANKA: 'Priyanka (Partner Support)', PARTNER_SUPPORT: 'Girish & Priyanka (Partner Support)', GIRISH: 'Girish (Partner Support)' });

/** Genuine Red for CMD: items only CMD may decide (CMD queue, Partner fee reductions, Tier-3, CMD-stage staff payments). */
function isGenuineCmdRedV12173(item) {
  if (!item) return false;
  return Boolean(item.owner === 'CMD' || item.partnerFeeReduction || item.tier === 3);
}

/** Money corrections are verified by Accounts (Shankar) or CMD — never by Operations. */
function canActOnV12173(item, v) {
  if (!item || !v) return false;
  if (item.source === 'CORRECTIONS' && item.owner === 'SHANKAR') return Boolean(v.isAccounts || v.isCmd);
  if (item.salary) return Boolean(v.isCmd || cleanStr(v.named).toUpperCase() === 'RAKESH');
  return true;
}

/** 'ACT' | 'WAITING' | null. Every item has exactly one owner (item.owner). */
function routeItemV12173(item, v) {
  const h = require('./samyak_v12163_approvals_hub');
  if (!item || !v) return null;
  if (require('./samyak_v12176_partner_scope').isOffHoQueueItemV12176(item)) return null; // v12.1.76: Partner / JV off HO queues
  const named = cleanStr(v.named).toUpperCase();
  const salaryOk = v.isCmd || named === 'RAKESH';
  if (item.salary && !salaryOk) return null;
  if (named === 'PRIYANKA' && !v.isCmd && item.ownership && item.ownership !== 'PARTNER') return null;
  if (v.isCmd) return isGenuineCmdRedV12173(item) ? 'ACT' : 'WAITING';
  const keys = new Set(h.ownerKeysForViewerV12163(v));
  const raisedByMe = Boolean(item.submitter && cleanLow(item.submitter) === cleanLow(v.email));
  if (keys.has(item.owner) && !raisedByMe && canActOnV12173(item, v)) return 'ACT';
  const team = Boolean(v.isSubAdmin || ['MONIKA', 'MEGHNA'].includes(named));
  if (raisedByMe || team || keys.has(item.owner)) return 'WAITING';
  return null;
}

function projectHubItemV12173(item, route, v) {
  const o = Object.assign({}, item);
  delete o.submitter;
  o.ownerLabel = OWNER_LABEL_V12173[o.owner] || o.ownerLabel || o.owner;
  o.tab = route === 'ACT' ? 'act' : 'waiting';
  if (o.salary && !(v.isCmd || cleanStr(v.named).toUpperCase() === 'RAKESH')) o.amountRs = null;
  if (route !== 'ACT') {
    o.waitingOn = o.ownerLabel;
    o.how = Object.assign({}, o.how || {}, { actions: [] });
    delete o.nativeAction; delete o.nativeBody;
  }
  return o;
}

const HUB_CACHE_V12173 = { at: 0, data: null, pending: null };
async function pendingItemsV12173(pool, deps, fresh) {
  if (!fresh && HUB_CACHE_V12173.data && Date.now() - HUB_CACHE_V12173.at < 15000) return HUB_CACHE_V12173.data;
  if (HUB_CACHE_V12173.pending) return HUB_CACHE_V12173.pending;
  HUB_CACHE_V12173.pending = require('./samyak_v12163_approvals_hub').loadPendingV12163(pool, deps)
    .then((d) => { HUB_CACHE_V12173.data = d; HUB_CACHE_V12173.at = Date.now(); return d; })
    .finally(() => { HUB_CACHE_V12173.pending = null; });
  return HUB_CACHE_V12173.pending;
}
function invalidateHubV12173() { HUB_CACHE_V12173.at = 0; }

async function hubForViewerV12173(pool, deps, v, opts = {}) {
  const h = require('./samyak_v12163_approvals_hub');
  const data = await pendingItemsV12173(pool, deps, opts.fresh);
  const act = []; const waiting = [];
  for (const it of data.items || []) {
    const r = routeItemV12173(it, v);
    if (r === 'ACT') act.push(projectHubItemV12173(it, r, v));
    else if (r === 'WAITING') waiting.push(projectHubItemV12173(it, r, v));
  }
  const order = { RED: 0, AMBER: 1, GREEN: 2 };
  const sorter = (a, b) => (order[a.risk] - order[b.risk]) || (num(a.createdMs) - num(b.createdMs));
  act.sort(sorter); waiting.sort(sorter);
  let done = [];
  if (opts.tab === 'done' || opts.withDone) {
    done = h.feedForViewerV12163(await h.loadHistoryV12163(pool, deps, Date.now() - 7 * 86400000), v)
      .map((f) => { const o = Object.assign({}, f); if (o.salary && !(v.isCmd || cleanStr(v.named).toUpperCase() === 'RAKESH')) o.amountRs = null; return o; });
  }
  return { act, waiting, done, errors: data.errors || [] };
}

// ---------------------------------------------------------------- Structured correction form (queue only)
const CORRECTION_FIELDS_V12173 = Object.freeze([
  { id: 'STUDENT_NAME', label: 'Student Name', money: false, column: 'student_name' },
  { id: 'MOBILE', label: 'Mobile Number', money: false, column: 'mobile_raw', masked: true },
  { id: 'EMAIL', label: 'Email', money: false, column: 'email' },
  { id: 'COURSE', label: 'Course', money: false, column: 'course_name' },
  { id: 'COUNSELOR', label: 'Lead Added By / Counselor', money: false, column: 'counselor_name' },
  { id: 'FACULTY', label: 'Faculty / Trainer', money: false, column: 'faculty_name' },
  { id: 'ADMISSION_DATE', label: 'Admission Date', money: false, column: 'admission_date' },
  { id: 'BATCH_START', label: 'Batch Start Date', money: false, column: 'batch_start_date' },
  { id: 'FATHER_NAME', label: "Father's Name", money: false },
  { id: 'ADDRESS', label: 'Address', money: false },
  { id: 'DOB', label: 'Date of Birth', money: false },
  { id: 'TOTAL_FEE', label: 'Total Course Fees', money: true, column: 'gross_booked_fee' },
  { id: 'DISCOUNT', label: 'Discount Amount', money: true, column: 'discount_amount' },
  { id: 'PAID', label: 'Received / Paid Fees', money: true, column: 'total_paid' },
  { id: 'REFUND', label: 'Refund Amount', money: true }
  // Admission Status is not on this form: the v76 classifier gates it only for 'cancel', so cancellations keep their own desk.
]);
const MONEY_CATEGORY_V12173 = 'Fee / Financial Adjustment';

/** Validates the structured form. Returns { ok, error, field, body } — body is exactly what v76 RAISE_NEW receives. */
function validateCorrectionV12173(input, viewer) {
  const b = input || {};
  const field = CORRECTION_FIELDS_V12173.find((f) => f.id === cleanStr(b.fieldId).toUpperCase());
  if (!field) return { ok: false, error: 'Choose which field is wrong.' };
  const enrolmentId = cleanStr(b.enrolmentId).toUpperCase();
  if (!/^[A-Z0-9][A-Z0-9-]{3,40}$/.test(enrolmentId)) return { ok: false, error: 'Enter a valid Student ID.' };
  const oldValue = cleanStr(b.oldValue).slice(0, 300);
  const newValue = cleanStr(b.newValue).slice(0, 300);
  if (!newValue) return { ok: false, error: 'Write the correct (New) value.' };
  if (cleanLow(oldValue) === cleanLow(newValue)) return { ok: false, error: 'Old and New value are the same — nothing to correct.' };
  const reason = cleanStr(b.reason).slice(0, 600);
  if (reason.length < 10) return { ok: false, error: 'Write a short reason (10+ characters).' };
  if (field.money) {
    const digits = newValue.replace(/[₹,\s]/g, '');
    if (!/^\d+(\.\d{1,2})?$/.test(digits)) return { ok: false, error: 'Money values must be numbers (₹).' };
    if (!cleanStr(b.proofDataUrl) && !cleanStr(b.proofUrl)) return { ok: false, error: 'Money corrections need a proof (receipt / slip scan).' };
  }
  const body = {
    action: 'RAISE_NEW', enrolmentId, studentName: cleanStr(b.studentName).slice(0, 120), branch: cleanStr(b.branch).slice(0, 120),
    fieldLabel: field.label, category: field.money ? MONEY_CATEGORY_V12173 : 'Profile / Batch / UTR Fix', oldValue, newValue,
    reason: `[v12.1.73 structured] ${reason}`, structuredV12173: true
  };
  if (cleanStr(b.proofDataUrl)) body.proofDataUrl = cleanStr(b.proofDataUrl);
  if (cleanStr(b.proofUrl)) body.proofUrl = cleanStr(b.proofUrl);
  // Defence in depth: the v76 classifier must keep every money field gated (never auto-applied).
  try {
    const cls = require('./samyak_v760_rbac_isolation_certs_and_sync_engine').classifyCorrectionAutoApproveV793({
      fieldLabel: body.fieldLabel, category: body.category, reason: body.reason, oldValue, newValue, branch: body.branch, actorIsPartner: Boolean(viewer && viewer.isPartner) });
    if (field.money && (!cls.isMoneyMutation || cls.autoApprove)) return { ok: false, error: 'Money corrections must stay in the Accounts queue (blocked).' };
  } catch (_e) { /* classifier unavailable → v76 still applies its own gates */ }
  return { ok: true, field, body };
}

// ============================================================================
// TRACK B — Ask Kanha SOP brain
// ============================================================================
function roleGroupV12173(v) {
  if (!v) return 'ANON';
  if (v.isCmd) return 'CMD';
  if (v.isPartner) return 'PARTNER';
  if (v.isSubAdmin) return 'ADMIN';
  if (v.isAccounts) return 'ACCOUNTS';
  if (v.isHr) return 'HR';
  return 'STAFF';
}
async function withTimeoutV12173(p, ms, dflt) {
  let t;
  try { return await Promise.race([p, new Promise((r) => { t = setTimeout(() => r(dflt), ms); })]); } catch (_e) { return dflt; } finally { clearTimeout(t); }
}
async function employeeForEmailV12173(pool, email) {
  const r = await safeRows(pool, `/*q:v12173-emp*/ SELECT * FROM pulse_employees WHERE LOWER(TRIM(email)) = $1 AND status = 'ACTIVE' ORDER BY employee_code LIMIT 1`, [cleanLow(email)]);
  return r[0] || null;
}
/** One read-only sentence for the SOP's domain, scoped to the viewer. Never salary, Partner data or MM Vault. */
async function groundingV12173(sop, v, pool, deps) {
  if (!sop || !v || v.isPartner || !hasPool(pool)) return '';
  try {
    if (sop.domain === 'Approvals' || sop.id === 'COR-03' || sop.id === 'COR-11') {
      const hub = await hubForViewerV12173(pool, deps, v, {});
      return `Abhi aapke "Act Now" mein ${hub.act.length} item${hub.act.length === 1 ? '' : 's'} aur "Waiting on Others" mein ${hub.waiting.length} hain.`;
    }
    if (sop.domain === 'Corrections') {
      const r = await safeRows(pool, `/*q:v12173-kg-corr*/ SELECT COUNT(*)::int AS n FROM samyak_corrections_queue_v760 WHERE LOWER(requester_email) = $1 AND UPPER(status) = 'PENDING'`, [cleanLow(v.realEmail || v.email)]);
      const n = num(r[0] && r[0].n);
      return n ? `Aapki ${n} correction request${n === 1 ? '' : 's'} abhi pending hai.` : 'Aapki koi correction request pending nahi hai.';
    }
    if (sop.pulse) {
      const emp = await employeeForEmailV12173(pool, v.realEmail || v.email);
      if (!emp) return 'Aapka email abhi Samyak Pulse mein linked nahi hai — HR (Rakesh) se link karwaiye.';
      const r = await safeRows(pool, `/*q:v12173-kg-pulse*/ SELECT punch_type, effective_ts FROM pulse_attendance_punches WHERE employee_code = $1 AND work_date = $2::date AND status = 'ACCEPTED' ORDER BY seq_no`, [emp.employee_code, istNowParts().ymd]);
      if (!r.length) return 'Aaj aapka koi punch abhi tak nahi hai.';
      const last = r[r.length - 1];
      return `Aaj aapke ${r.length} punch hain — aakhri ${last.punch_type} ${istNowParts(new Date(last.effective_ts).getTime()).hhmm} IST par.`;
    }
    if (sop.domain === 'Certificates' && Array.isArray(v.allowedBranches) && v.allowedBranches.length && !(v.isCmd || v.isSubAdmin)) {
      const r = await safeRows(pool, `/*q:v12173-kg-cert*/ SELECT COUNT(*)::int AS n FROM mumbai_certificates_v34 WHERE queue_stage IN ('ADMIN_QUEUE', 'BRANCH_QUEUE', 'HOLD') AND (branch = ANY($1::text[]) OR branch_canon = ANY($1::text[]))`, [v.allowedBranches]);
      return `Aapki branch ke ${num(r[0] && r[0].n)} certificates abhi queue / hold mein hain.`;
    }
  } catch (_e) { return ''; }
  return '';
}
/** Should the SOP answer this question (vs. the live Kanha brain)? */
function sopDecisionV12173(question, v) {
  const m = SOPS.matchSopV12173(question, v);
  if (!m) return null;
  const howto = SOPS.isHowToV12173(question);
  if ((howto && m.score >= 3) || m.score >= 8) return m;
  return null;
}
function sopPayloadV12173(m, grounding) {
  const sop = m.sop;
  const reply = SOPS.formatSopReplyV12173(sop) + (grounding ? `\n\n📍 ${grounding}` : '');
  return {
    ok: true, version: VER_V12173, language: 'hinglish', intent: 'SOP_V12173', reply, answer: reply,
    sopV12173: { id: sop.id, domain: sop.domain, title: sop.title, steps: sop.steps, screen: sop.screen, form: sop.form || '', grounding: grounding || '', score: m.score, alsoAsked: m.runnerUp },
    uiActions: [], actions: [], directAction: null, metrics: {}
  };
}

// ============================================================================
// TRACK C — Samyak Pulse
// ============================================================================
const PULSE_EMP_MODES_V12173 = Object.freeze(['STANDARD', 'MOBILE_ONLY', 'FIELD', 'EXEMPT']);
const TRAVEL_PURPOSES_V12173 = Object.freeze(['Bank', 'Client visit', 'Govt office', 'Event / Seminar', 'Branch visit', 'Other']);
const CHALLENGES_V12173 = Object.freeze(['BLINK', 'TURN_LEFT', 'TURN_RIGHT']);
const CONSENT_VERSION_V12173 = 'PULSE-FACE-CONSENT-v1';
const CONSENT_TEXT_V12173 = Object.freeze({
  hinglish: 'Samyak Pulse attendance ke liye aapka chehra sirf match kiya jaayega. Koi photo save nahi hoti — sirf ek encrypted number-code (face embedding) rakha jaata hai, jo sirf HR aur Admins ke system mein hai. Yeh kabhi logs ya Sheets mein nahi jaata. Aap kabhi bhi HR (Rakesh) se ise hatwa sakte hain.',
  english: 'Samyak Pulse uses your face only to match attendance punches. No photo is stored — only an encrypted face embedding (a number code), accessible to the HR and Admin system only. It never goes to logs or Sheets. You can ask HR (Rakesh) to remove it at any time.'
});
const DEFAULT_POLICY_V12173 = Object.freeze({
  mode: 'PRACTICE', doubleTapSec: 90, gpsAccuracyM: 35, geofenceRadiusM: 30, faceMaxDistance: 0.5, faceRequired: true,
  branches: {}, employees: {}
});
const MOCK_CAMERA_RE_V12173 = /(virtual|obs|manycam|snap ?camera|xsplit|droidcam|epoccam|iriun|camtwist|vcam|ndi|mmhmm|chromacam|splitcam|youcam|fake)/i;

function normalizePolicyV12173(p) {
  const s = Object.assign({}, DEFAULT_POLICY_V12173, p || {});
  s.mode = cleanStr(s.mode).toUpperCase() === 'STRICT' ? 'STRICT' : 'PRACTICE';
  s.doubleTapSec = Math.min(120, Math.max(60, Math.round(num(s.doubleTapSec) || 90)));
  s.gpsAccuracyM = Math.min(35, Math.max(10, Math.round(num(s.gpsAccuracyM) || 35)));
  s.geofenceRadiusM = Math.min(30, Math.max(25, Math.round(num(s.geofenceRadiusM) || 30)));
  s.faceMaxDistance = Math.min(0.6, Math.max(0.35, num(s.faceMaxDistance) || 0.5));
  s.faceRequired = s.faceRequired !== false;
  const branches = {};
  for (const [name, b] of Object.entries(s.branches || {})) {
    if (!cleanStr(name)) continue;
    const ips = (Array.isArray(b && b.ips) ? b.ips : String((b && b.ips) || '').split(/[\s,]+/)).map(cleanStr).filter((x) => /^\d{1,3}(\.\d{1,3}){3}(\/\d{1,2})?$/.test(x)).slice(0, 20);
    branches[cleanStr(name)] = { radiusM: Math.min(30, Math.max(25, Math.round(num(b && b.radiusM) || s.geofenceRadiusM))), ips, laptopAllowed: !(b && b.laptopAllowed === false) };
  }
  s.branches = branches;
  const employees = {};
  for (const [code, m] of Object.entries(s.employees || {})) {
    const mode = cleanStr(m).toUpperCase();
    if (/^SMYK[0-9]{3,}$/.test(cleanStr(code).toUpperCase()) && PULSE_EMP_MODES_V12173.includes(mode) && mode !== 'STANDARD') employees[cleanStr(code).toUpperCase()] = mode;
  }
  s.employees = employees;
  return s;
}
async function loadPolicyV12173(pool) { return normalizePolicyV12173(await getSettingV12173(pool, 'pulse_policy_v12173', null)); }

function canManagePulseV12173(v) { return Boolean(v && (v.isCmd || v.isSubAdmin || v.isHr || cleanStr(v.named).toUpperCase() === 'RAKESH')); }
function pulseExemptViewerV12173(v) { return Boolean(v && (v.isCmd || v.isSubAdmin)); }

function ipv4ToIntV12173(ip) { const p = cleanStr(ip).split('.').map(Number); if (p.length !== 4 || p.some((x) => !(x >= 0 && x <= 255))) return null; return ((p[0] << 24) >>> 0) + (p[1] << 16) + (p[2] << 8) + p[3]; }
function ipAllowedV12173(ip, list) {
  const x = ipv4ToIntV12173(ip);
  if (x == null) return false;
  for (const e of list || []) {
    const [base, bits] = cleanStr(e).split('/');
    const b = ipv4ToIntV12173(base);
    if (b == null) continue;
    const n = bits == null ? 32 : Math.min(32, Math.max(0, Number(bits)));
    const mask = n === 0 ? 0 : ((0xFFFFFFFF << (32 - n)) >>> 0);
    if (((x & mask) >>> 0) === ((b & mask) >>> 0)) return true;
  }
  return false;
}
function clientIpV12173(req) {
  const cf = cleanStr(req.headers && req.headers['cf-connecting-ip']);
  if (cf) return cf;
  const xff = cleanStr(req.headers && req.headers['x-forwarded-for']).split(',')[0];
  return cleanStr(xff) || cleanStr(req.ip || (req.socket && req.socket.remoteAddress)).replace(/^::ffff:/, '');
}
function deviceKindV12173(req, claimed) {
  const ua = cleanStr(req.headers && req.headers['user-agent']);
  if (/Mobi|Android|iPhone|iPad|iPod/i.test(ua)) return 'MOBILE';
  return cleanStr(claimed).toUpperCase() === 'MOBILE' ? 'MOBILE' : 'LAPTOP';
}

// ---------------------------------------------------------------- crypto (HKDF-derived keys; no key is ever logged)
function rootSecretV12173() { return cleanStr(process.env.SAMYAK_FACE_EMBED_KEY) || cleanStr(process.env.SAMYAK_SESSION_HMAC_SECRET); }
let EPHEMERAL_V12173 = null;
function deriveKeyV12173(info) {
  let ikm = rootSecretV12173();
  if (!ikm) { if (!EPHEMERAL_V12173) EPHEMERAL_V12173 = crypto.randomBytes(32).toString('hex'); ikm = EPHEMERAL_V12173; }
  return Buffer.from(crypto.hkdfSync('sha256', Buffer.from(ikm), Buffer.from('samyak-pulse-v12173'), Buffer.from(info), 32));
}
function faceKeyAvailableV12173() { return Boolean(rootSecretV12173()); }
function encryptEmbeddingV12173(desc) {
  const f = Float32Array.from(desc);
  const iv = crypto.randomBytes(12);
  const c = crypto.createCipheriv('aes-256-gcm', deriveKeyV12173('face-embedding-v1'), iv);
  const enc = Buffer.concat([c.update(Buffer.from(f.buffer)), c.final()]);
  return { enc: enc.toString('base64'), iv: iv.toString('base64'), tag: c.getAuthTag().toString('base64'), keyVersion: 1 };
}
function decryptEmbeddingV12173(row) {
  const d = crypto.createDecipheriv('aes-256-gcm', deriveKeyV12173('face-embedding-v1'), Buffer.from(row.embedding_iv, 'base64'));
  d.setAuthTag(Buffer.from(row.embedding_tag, 'base64'));
  const buf = Buffer.concat([d.update(Buffer.from(row.embedding_enc, 'base64')), d.final()]);
  return Array.from(new Float32Array(buf.buffer, buf.byteOffset, buf.length / 4));
}
function validDescriptorV12173(d) { return Array.isArray(d) && d.length === 128 && d.every((x) => Number.isFinite(Number(x)) && Math.abs(Number(x)) < 5); }
function euclidV12173(a, b) { let s = 0; for (let i = 0; i < a.length; i += 1) { const t = Number(a[i]) - Number(b[i]); s += t * t; } return Math.sqrt(s); }
function meanDescriptorV12173(list) { const out = new Array(128).fill(0); for (const d of list) for (let i = 0; i < 128; i += 1) out[i] += Number(d[i]) / list.length; return out; }
function hmacHexV12173(info, s) { return crypto.createHmac('sha256', deriveKeyV12173(info)).update(String(s)).digest('hex').slice(0, 32); }

// ---------------------------------------------------------------- signed random liveness challenge (stateless; single use via PG unique index)
function issueChallengeV12173(code, nowMs) {
  const payload = { c: cleanStr(code).toUpperCase(), ch: CHALLENGES_V12173[crypto.randomInt(0, CHALLENGES_V12173.length)], exp: (nowMs || Date.now()) + 120000, n: crypto.randomBytes(8).toString('hex') };
  const b = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const sig = crypto.createHmac('sha256', deriveKeyV12173('liveness-challenge-v1')).update(b).digest('base64url');
  return { token: `${b}.${sig}`, challenge: payload.ch, expiresInSec: 120 };
}
function verifyChallengeV12173(token, code, nowMs) {
  const [b, sig] = cleanStr(token).split('.');
  if (!b || !sig) return { ok: false, reason: 'NO_CHALLENGE' };
  const want = crypto.createHmac('sha256', deriveKeyV12173('liveness-challenge-v1')).update(b).digest('base64url');
  if (want.length !== sig.length || !crypto.timingSafeEqual(Buffer.from(want), Buffer.from(sig))) return { ok: false, reason: 'BAD_CHALLENGE' };
  let p = null;
  try { p = JSON.parse(Buffer.from(b, 'base64url').toString('utf8')); } catch (_e) { return { ok: false, reason: 'BAD_CHALLENGE' }; }
  if (cleanStr(p.c) !== cleanStr(code).toUpperCase()) return { ok: false, reason: 'BAD_CHALLENGE' };
  if (num(p.exp) < (nowMs || Date.now())) return { ok: false, reason: 'CHALLENGE_EXPIRED', challenge: p.ch };
  return { ok: true, challenge: p.ch, hash: crypto.createHash('sha256').update(cleanStr(token)).digest('hex') };
}

/**
 * Pure policy evaluation (Gate 192 tests this). Returns { flags, quiet, info, blocked, result, geo }.
 *  flags  = failed checks (block in STRICT, logged + HR-flagged in PRACTICE); quiet = never shown / never block;
 *  info   = informational markers (TRAVEL, QUEUED_LATE).
 */
function evaluatePunchPolicyV12173(ctx) {
  const c = ctx || {};
  const pol = normalizePolicyV12173(c.policy);
  const flags = []; const quiet = []; const info = [];
  const empMode = PULSE_EMP_MODES_V12173.includes(c.employeeMode) ? c.employeeMode : 'STANDARD';
  const exempt = Boolean(c.exemptViewer || empMode === 'EXEMPT');
  const travel = Boolean(c.travel && c.travel.on);
  const geo = { ok: false, distanceM: null, radiusM: null, branch: '', geofenceId: null, accuracyM: null };
  if (travel) {
    info.push('TRAVEL');
    if (!TRAVEL_PURPOSES_V12173.includes(cleanStr(c.travel.purpose))) flags.push('TRAVEL_PURPOSE_MISSING');
    if (empMode !== 'FIELD' && !exempt) flags.push('TRAVEL_NOT_ENABLED');
  } else if (c.deviceKind === 'LAPTOP') {
    if (empMode === 'MOBILE_ONLY') flags.push('LAPTOP_NOT_ALLOWED');
    const allowList = []; const laptopBranches = [];
    for (const g of c.geofences || []) {
      const b = pol.branches[cleanStr(g.branch)];
      if (b && b.laptopAllowed !== false) { allowList.push(...b.ips); laptopBranches.push(cleanStr(g.branch)); }
    }
    if (!allowList.length) flags.push('NO_OFFICE_IP_CONFIGURED');
    else if (!ipAllowedV12173(c.ip, allowList)) flags.push('IP_NOT_ALLOWED');
    else { geo.ok = true; geo.branch = laptopBranches[0] || ''; }
  } else {
    const lat = Number(c.gps && c.gps.lat); const lng = Number(c.gps && c.gps.lng);
    const acc = Number(c.gps && c.gps.accuracyM);
    if (c.gps && (c.gps.mockLocation === true || c.gps.mockLocation === 'true')) flags.push('MOCK_LOCATION');
    if (!c.gps || !Number.isFinite(lat) || !Number.isFinite(lng) || (lat === 0 && lng === 0)) flags.push('NO_GPS');
    else {
      geo.accuracyM = Number.isFinite(acc) ? acc : null;
      if (!Number.isFinite(acc) || acc <= 0 || acc > pol.gpsAccuracyM) flags.push('LOW_ACCURACY');
      const hav = require('./samyak_v12145_pulse_hrms_engine').haversineM;
      let best = null;
      for (const g of c.geofences || []) {
        const b = pol.branches[cleanStr(g.branch)];
        const radius = b ? b.radiusM : pol.geofenceRadiusM;
        const dist = hav(lat, lng, Number(g.lat), Number(g.lng));
        if (!best || dist - radius < best.dist - best.radius) best = { g, dist, radius };
      }
      if (!best) flags.push('NO_GEOFENCE_CONFIGURED');
      else {
        geo.distanceM = Math.round(best.dist * 10) / 10; geo.radiusM = best.radius; geo.branch = cleanStr(best.g.branch); geo.geofenceId = best.g.geofence_id || null;
        geo.ok = best.dist <= best.radius;
        if (!geo.ok) flags.push('OUTSIDE_GEOFENCE');
      }
    }
  }
  // Face + liveness
  const f = c.face || {};
  if (pol.faceRequired) {
    if (!c.enrolled) flags.push('FACE_NOT_ENROLLED');
    else if (!validDescriptorV12173(f.descriptor)) flags.push('FACE_MISSING');
    else if (!(num(c.faceDistance) <= pol.faceMaxDistance)) flags.push('FACE_MISMATCH');
    const live = f.liveness || {};
    if (!c.challenge || !c.challenge.ok) flags.push(c.challenge && c.challenge.reason ? c.challenge.reason : 'NO_CHALLENGE');
    else if (!(live.passed === true && cleanStr(live.challenge).toUpperCase() === c.challenge.challenge)) flags.push('LIVENESS_FAILED');
    if (c.challengeReplay) flags.push('CHALLENGE_REPLAY');
    if (f.camera && (f.camera.virtual === true || MOCK_CAMERA_RE_V12173.test(cleanStr(f.camera.label)))) flags.push('VIRTUAL_CAMERA');
    if (live.staticFrames === true) flags.push('STATIC_IMAGE');
  }
  if (c.buddyDevice) quiet.push('BUDDY_DEVICE');
  if (num(c.queuedMs) > 10 * 60000) info.push('QUEUED_LATE');
  const blocked = Boolean(!exempt && pol.mode === 'STRICT' && flags.length);
  const result = exempt ? 'EXEMPT' : (blocked ? 'BLOCK' : (flags.length ? 'FLAG' : 'PASS'));
  return { flags, quiet, info, blocked, result, geo, mode: pol.mode, employeeMode: empMode, exempt };
}

const FLAG_TEXT_V12173 = Object.freeze({
  TRAVEL_PURPOSE_MISSING: 'Travel ka purpose chuniye.', TRAVEL_NOT_ENABLED: 'Aapke liye Field / Travel mode ON nahi hai — HR (Rakesh) se ON karwaiye.',
  LAPTOP_NOT_ALLOWED: 'Aapke liye laptop punch allowed nahi hai — mobile se punch kariye.', NO_OFFICE_IP_CONFIGURED: 'Is branch ka office internet (IP) abhi Pulse mein set nahi hai — HR ko bataiye.',
  IP_NOT_ALLOWED: 'Laptop punch sirf branch office ke internet / Wi-Fi se hota hai.', MOCK_LOCATION: 'Fake / mock location pakdi gayi.',
  NO_GPS: 'Location ON kariye aur browser ko location permission dijiye.', LOW_ACCURACY: 'GPS accuracy kam hai — 5–10 second ruk kar khidki / gate ke paas se dobara try kariye.',
  NO_GEOFENCE_CONFIGURED: 'Aapki branch ka location abhi Pulse mein set nahi hai — HR ko bataiye.', OUTSIDE_GEOFENCE: 'Aap branch ke radius se bahar hain.',
  FACE_NOT_ENROLLED: 'Pehle face enrollment kariye (3 second).', FACE_MISSING: 'Chehra saaf nahi dikha — roshni mein camera ki taraf dekhiye.',
  FACE_MISMATCH: 'Chehra enrolled face se match nahi hua.', NO_CHALLENGE: 'Liveness check shuru nahi hua — dobara try kariye.',
  BAD_CHALLENGE: 'Liveness check valid nahi tha — dobara try kariye.', CHALLENGE_EXPIRED: 'Liveness check ka time nikal gaya — dobara try kariye.',
  LIVENESS_FAILED: 'Bataya gaya action (palak / sir ghumana) pakda nahi gaya.', CHALLENGE_REPLAY: 'Yeh liveness check pehle use ho chuka hai.',
  VIRTUAL_CAMERA: 'Virtual / software camera allowed nahi hai — asli camera use kariye.', STATIC_IMAGE: 'Photo ya screen jaisa lag raha hai — asli camera ke saamne aaiye.'
});
const EXC_REASON_MAP_V12173 = Object.freeze({ OUTSIDE_GEOFENCE: 'OUTSIDE_GEOFENCE', LOW_ACCURACY: 'LOW_ACCURACY', NO_GPS: 'NO_GPS', MOCK_LOCATION: 'MOCK_LOCATION', NO_GEOFENCE_CONFIGURED: 'NO_GEOFENCE_CONFIGURED' });

async function geofencesForEmpV12173(pool, emp) {
  const branches = [cleanStr(emp.branch), ...((emp.allowed_branches || []).map(cleanStr))].filter(Boolean);
  if (!branches.length) return [];
  return safeRows(pool, `/*q:v12173-geo*/ SELECT geofence_id, branch, lat, lng, radius_m FROM pulse_geofences WHERE active AND branch = ANY($1::text[])`, [branches]);
}
async function workDateForEmpV12173(pool, emp, nowMs) {
  const p = require('./samyak_v12145_pulse_hrms_engine');
  let shift = null;
  const ymd = istNowParts(nowMs).ymd;
  const a = await safeRows(pool, `/*q:v12173-shift*/ SELECT s.* FROM pulse_shift_assignments a JOIN pulse_shifts s ON s.shift_id = a.shift_id
     WHERE a.employee_code = $1 AND a.effective_from <= $2::date AND (a.effective_to IS NULL OR a.effective_to >= $2::date) ORDER BY a.effective_from DESC LIMIT 1`, [emp.employee_code, ymd]);
  if (a[0]) shift = p.normShiftV12145(a[0]);
  else if (emp.shift_id) { const s = await safeRows(pool, `/*q:v12173-shift2*/ SELECT * FROM pulse_shifts WHERE shift_id = $1`, [emp.shift_id]); shift = p.normShiftV12145(s[0]); }
  try { return p.workDateForV12145(nowMs, shift); } catch (_e) { return ymd; }
}
async function todayPunchesV12173(db, code, workDate) {
  const r = await db.query(`/*q:v12173-today*/ SELECT punch_id, punch_type, seq_no, source, effective_ts, server_ts, device_info FROM pulse_attendance_punches
     WHERE employee_code = $1 AND work_date = $2::date AND status = 'ACCEPTED' ORDER BY seq_no`, [code, workDate]);
  return r.rows || [];
}

// ============================================================================
// Routes
// ============================================================================
function mountV12173PreRoutes(app, deps = {}) {
  const getPool = typeof deps.getPool === 'function' ? deps.getPool : () => null;

  // ---- TRACK C: the separate Employee Code + DOB login is retired for everyone whose email is on file.
  const retire = async (req, res, next) => {
    try {
      const pool = getPool();
      const code = cleanStr(req.body && req.body.employeeCode).toUpperCase();
      if (!hasPool(pool) || !/^SMYK[0-9]{3,}$/.test(code)) return next();
      const r = await safeRows(pool, `/*q:v12173-ess-retire*/ SELECT email FROM pulse_employees WHERE employee_code = $1`, [code]);
      if (r[0] && cleanStr(r[0].email).includes('@')) {
        res.setHeader('Cache-Control', 'no-store');
        return res.status(410).json({ ok: false, code: 'PULSE_LOGIN_RETIRED_V12173', error: 'Samyak Pulse ab aapke portal login se chalta hai. portal.samyakinfotech.com par sign in karke "Samyak Pulse" kholiye.', portal: '/?pulse=1' });
      }
    } catch (_e) { /* fall through to the legacy path for unlinked employees */ }
    return next();
  };
  app.post(['/api/v12145/pulse/ess/login', '/api/v12145/pulse/ess/first-login', '/api/v12145/pulse/ess/forgot', '/api/v12145/pulse/ess/reset'], retire);
  app.get(['/pulse/ess', '/pulse/ess/'], (req, res, next) => {
    if (cleanStr(req.query && req.query.legacy) === '1') return next();
    res.setHeader('Cache-Control', 'no-store');
    if (cleanLow(req.samyakVerifiedEmail).includes('@')) return res.redirect(302, '/?pulse=1');
    res.type('html').send(`<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Samyak Pulse</title>
<style>body{font-family:system-ui,-apple-system,Segoe UI,sans-serif;background:#F6F4F0;color:#1f2937;display:flex;min-height:100vh;align-items:center;justify-content:center;margin:0}main{background:#fff;border-radius:18px;padding:28px;max-width:420px;box-shadow:0 10px 30px rgba(0,0,0,.08)}a.b{display:block;text-align:center;background:#059669;color:#fff;padding:14px;border-radius:12px;text-decoration:none;font-weight:700;margin:18px 0 10px}small a{color:#6b7280}</style></head>
<body><main><h1 style="margin:0 0 6px">🟢 Samyak Pulse</h1><p>Samyak Pulse ab aapke <b>portal login</b> se chalta hai — alag Employee Code / DOB login ki zaroorat nahi.</p><p>Samyak Pulse now uses your normal portal sign-in.</p>
<a class="b" href="/?pulse=1">Open Samyak Pulse in the portal</a><small>Portal login nahi hai? HR (Rakesh) se apna email Pulse mein link karwaiye. <a href="/pulse/ess?legacy=1">Old login (only for unlinked staff)</a></small></main></body></html>`);
  });

  // ---- TRACK B: SOP answers in front of the Kanha brain (same verified identity; Partner lock already ran).
  const kanhaSop = async (req, res, next) => {
    try {
      const b = req.body || {}; const q = req.query || {};
      const question = cleanStr(b.question || b.query || b.q || q.q || q.question);
      if (!question || question.length > 400) return next();
      const v = viewerOf(req, deps);
      if (!v) return next();
      const m = sopDecisionV12173(question, v);
      if (!m) return next();
      const grounding = await withTimeoutV12173(groundingV12173(m.sop, v, getPool(), deps), 1500, '');
      res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, private');
      return res.json(sopPayloadV12173(m, grounding));
    } catch (_e) { return next(); }
  };
  app.post(['/api/kanha/chat', '/api/v12115/kanha/ask'], kanhaSop);
  app.get('/api/v12115/kanha/ask', kanhaSop);
}

function mountV12173Routes(app, deps = {}) {
  const getPool = typeof deps.getPool === 'function' ? deps.getPool : () => null;
  const need = (req, res, opts = {}) => {
    res.setHeader('Cache-Control', 'no-store');
    const v = viewerOf(req, deps);
    if (!v) { res.status(401).json({ ok: false, code: 'AUTH_REQUIRED_V12173', error: 'Sign in required.' }); return null; }
    if (opts.noPartner && v.isPartner) { res.status(403).json({ ok: false, code: 'PARTNER_FORBIDDEN_V12173', error: 'Not available for partner accounts.' }); return null; }
    if (opts.allow && !opts.allow(v)) { res.status(403).json({ ok: false, code: opts.code || 'FORBIDDEN_V12173', error: opts.msg || 'Not available for your role.' }); return null; }
    const pool = getPool();
    if (!hasPool(pool)) { res.status(503).json({ ok: false, error: 'Database unavailable.' }); return null; }
    return { v, pool };
  };
  const guard = (fn, opts) => async (req, res) => {
    const c = need(req, res, opts);
    if (!c) return undefined;
    try { return await fn(req, res, c.v, c.pool); } catch (e) {
      if (e && e.http) return res.status(e.http).json({ ok: false, code: e.code, error: cleanStr(e.message) });
      console.error('[V12173_ROUTE_ERR]', req.method, req.path, cleanStr(e && e.message).slice(0, 160));
      return res.status(500).json({ ok: false, error: `v12.1.73: ${cleanStr(e && e.message).slice(0, 160)}` });
    }
  };
  const cmdOnly = { allow: (v) => v.isCmd, code: 'CMD_ONLY_V12173', msg: 'This tab is for CMD only.' };

  app.get('/api/v12173/status', guard(async (req, res, v, pool) => {
    const pol = await loadPolicyV12173(pool);
    return res.json({ ok: true, version: VER_V12173, gate: GATE_V12173, sops: SOPS.sopCountsV12173(), pulse: { mode: pol.mode }, isCmd: Boolean(v.isCmd), cmdTab: Boolean(v.isCmd), roleGroup: roleGroupV12173(v) });
  }));

  // ---------------------------------------------------------------- TRACK A
  app.get('/api/v12173/approvals/hub', guard(async (req, res, v, pool) => {
    const tab = HUB_TABS_V12173.includes(cleanStr(req.query.tab)) ? cleanStr(req.query.tab) : 'act';
    const hub = await hubForViewerV12173(pool, deps, v, { tab, fresh: req.query.fresh === '1', withDone: tab === 'done' });
    const list = tab === 'act' ? hub.act : (tab === 'waiting' ? hub.waiting : hub.done);
    return res.json({
      ok: true, version: VER_V12173, tab, isCmd: Boolean(v.isCmd), counts: { act: hub.act.length, waiting: hub.waiting.length, done: tab === 'done' ? hub.done.length : null, red: hub.act.filter((i) => i.risk === 'RED').length },
      items: list.slice(0, 300), truncated: list.length > 300, sourcesUnavailable: hub.errors,
      note: v.isCmd ? 'CMD sees only genuine Red items in Act Now (CMD queue, Partner fee reductions, Tier-3). Everything else is in Waiting on Others.' : ''
    });
  }, { noPartner: true }));
  app.post('/api/v12173/approvals/invalidate', guard(async (req, res) => { invalidateHubV12173(); return res.json({ ok: true }); }, { noPartner: true }));

  app.get('/api/v12173/corrections/fields', guard(async (req, res) => res.json({ ok: true, fields: CORRECTION_FIELDS_V12173.map((f) => ({ id: f.id, label: f.label, money: f.money })), moneyNote: 'Money fields are only queued: Accounts (Shankar) verifies; nothing is applied by this form.' })));
  app.get('/api/v12173/corrections/current', guard(async (req, res, v, pool) => {
    const id = cleanStr(req.query.enrolmentId).toUpperCase();
    if (!/^[A-Z0-9][A-Z0-9-]{3,40}$/.test(id)) return res.status(400).json({ ok: false, error: 'Enter a valid Student ID.' });
    const r = await safeRows(pool, `/*q:v12173-corr-cur*/ SELECT enrollment_id, branch_code, student_name, mobile_last4, email, course_name, counselor_name, faculty_name,
        admission_date, batch_start_date, gross_booked_fee, discount_amount, total_paid FROM admissions WHERE UPPER(enrollment_id) = $1 LIMIT 1`, [id]);
    if (!r[0]) return res.status(404).json({ ok: false, error: 'Student ID not found.' });
    const a = r[0];
    const allowed = v.isCmd || v.isSubAdmin || v.isAccounts || v.isAudit || (v.allowedBranches || []).some((b) => cleanLow(b) === cleanLow(a.branch_code));
    if (!allowed) return res.status(403).json({ ok: false, code: 'BRANCH_SCOPE_V12173', error: 'This student is not in your branches.' });
    const fmtD = (d) => (d ? new Date(d).toISOString().slice(0, 10) : '');
    const values = {
      STUDENT_NAME: cleanStr(a.student_name), MOBILE: a.mobile_last4 ? `******${cleanStr(a.mobile_last4)}` : '', EMAIL: cleanStr(a.email), COURSE: cleanStr(a.course_name),
      COUNSELOR: cleanStr(a.counselor_name), FACULTY: cleanStr(a.faculty_name), ADMISSION_DATE: fmtD(a.admission_date), BATCH_START: fmtD(a.batch_start_date),
      TOTAL_FEE: a.gross_booked_fee == null ? '' : String(Math.round(num(a.gross_booked_fee))), DISCOUNT: a.discount_amount == null ? '' : String(Math.round(num(a.discount_amount))),
      PAID: a.total_paid == null ? '' : String(Math.round(num(a.total_paid)))
    };
    return res.json({ ok: true, enrolmentId: cleanStr(a.enrollment_id), studentName: cleanStr(a.student_name), branch: cleanStr(a.branch_code), values });
  }));
  // Validate, then forward the SAME body (HTTP 307) to the v76 desk, which owns RBAC, maker-checker and money gates.
  app.post('/api/v12173/corrections/raise', (req, res, next) => {
    res.setHeader('Cache-Control', 'no-store');
    const v = viewerOf(req, deps);
    if (!v) return res.status(401).json({ ok: false, code: 'AUTH_REQUIRED_V12173', error: 'Sign in required.' });
    const chk = validateCorrectionV12173(req.body, v);
    if (!chk.ok) return res.status(400).json({ ok: false, code: 'CORRECTION_INVALID_V12173', error: chk.error });
    const b = req.body || {};
    for (const k of ['action', 'fieldLabel', 'category']) {
      if (cleanStr(b[k]) !== cleanStr(chk.body[k])) return res.status(400).json({ ok: false, code: 'CORRECTION_BODY_MISMATCH_V12173', error: `Form out of date (${k}) — reload and try again.`, expected: { action: chk.body.action, fieldLabel: chk.body.fieldLabel, category: chk.body.category } });
    }
    invalidateHubV12173();
    return res.redirect(307, '/api/v76/corrections/act');
  });

  // ---------------------------------------------------------------- TRACK B
  app.get('/api/v12173/kanha/sop', guard(async (req, res, v, pool) => {
    const q = cleanStr(req.query.q);
    if (!q) return res.status(400).json({ ok: false, error: 'Ask a question.' });
    const m = SOPS.matchSopV12173(q, v);
    if (!m) return res.json({ ok: true, matched: false });
    const grounding = await withTimeoutV12173(groundingV12173(m.sop, v, pool, deps), 1500, '');
    return res.json(Object.assign({ matched: true }, sopPayloadV12173(m, grounding)));
  }));
  app.get('/api/v12173/kanha/sops', guard(async (req, res, v) => res.json({ ok: true, counts: SOPS.sopCountsV12173(), sops: SOPS.SOPS_V12173.filter((s) => SOPS.audienceOkV12173(s, v)).map((s) => ({ id: s.id, domain: s.domain, title: s.title, screen: s.screen })) })));
  app.post('/api/v12173/kanha/feedback', guard(async (req, res, v, pool) => {
    const b = req.body || {};
    const verdict = cleanStr(b.verdict).toUpperCase() === 'HELPFUL' ? 'HELPFUL' : 'MISSED';
    const question = cleanStr(b.question).slice(0, 400);
    if (!question) return res.status(400).json({ ok: false, error: 'question is required.' });
    await ensureSchemaV12173(pool);
    const r = await pool.query(`INSERT INTO kanha_feedback_gaps (asked_by, role_group, question, matched_sop, verdict, note) VALUES ($1, $2, $3, $4, $5, $6) RETURNING gap_id`,
      [cleanLow(v.realEmail || v.email), roleGroupV12173(v), question, cleanStr(b.sopId).slice(0, 20) || null, verdict, cleanStr(b.note).slice(0, 400) || null]);
    return res.json({ ok: true, gapId: Number(r.rows[0].gap_id), verdict, thanks: verdict === 'HELPFUL' ? 'Dhanyavaad! 🙏' : 'Noted — Kanha team ise sikhayegi. 🙏' });
  }));
  app.get('/api/v12173/kanha/gaps', guard(async (req, res, v, pool) => {
    const rows = await safeRows(pool, `SELECT gap_id, created_at, role_group, question, matched_sop, verdict, status FROM kanha_feedback_gaps ORDER BY created_at DESC LIMIT 200`);
    return res.json({ ok: true, items: rows, misses: rows.filter((r) => r.verdict === 'MISSED').length });
  }, { allow: (v) => v.isCmd || v.isSubAdmin, msg: 'For CMD and Admins.' }));

  // ---------------------------------------------------------------- TRACK C
  const pulseCtx = async (v, pool) => {
    await ensureSchemaV12173(pool);
    const emp = await employeeForEmailV12173(pool, v.realEmail || v.email);
    return { emp, policy: await loadPolicyV12173(pool) };
  };
  app.get('/api/v12173/pulse/me', guard(async (req, res, v, pool) => {
    const { emp, policy } = await pulseCtx(v, pool);
    const exempt = pulseExemptViewerV12173(v);
    if (!emp) return res.json({ ok: true, linked: false, exempt, policyMode: policy.mode, message: exempt ? 'CMD / Superadmins are exempt from Pulse.' : 'Your email is not linked in Samyak Pulse yet — ask HR (Rakesh) to add it.' });
    const nowMs = Date.now();
    const wd = await workDateForEmpV12173(pool, emp, nowMs);
    const today = await todayPunchesV12173(pool, emp.employee_code, wd);
    const enr = await safeRows(pool, `SELECT enrolled_at, consent_at FROM pulse_face_enrollments_v12173 WHERE employee_code = $1 AND active`, [emp.employee_code]);
    const consent = await safeRows(pool, `SELECT created_at FROM pulse_face_consents_v12173 WHERE employee_code = $1 AND accepted ORDER BY created_at DESC LIMIT 1`, [emp.employee_code]);
    const empMode = policy.employees[emp.employee_code] || 'STANDARD';
    const last = today[today.length - 1];
    return res.json({
      ok: true, linked: true, version: VER_V12173, serverTimeIst: istLabel(nowMs), exempt: exempt || empMode === 'EXEMPT',
      employee: { code: emp.employee_code, name: cleanStr(emp.full_name), branch: cleanStr(emp.branch) },
      policy: { mode: policy.mode, employeeMode: empMode, doubleTapSec: policy.doubleTapSec, gpsAccuracyM: policy.gpsAccuracyM, travelPurposes: TRAVEL_PURPOSES_V12173, faceRequired: policy.faceRequired },
      face: { enrolled: Boolean(enr[0]), consented: Boolean(consent[0]), consentVersion: CONSENT_VERSION_V12173, consentText: CONSENT_TEXT_V12173, keyReady: faceKeyAvailableV12173() },
      today: { workDate: wd, punches: today.map((p) => ({ type: p.punch_type, at: istNowParts(new Date(p.effective_ts).getTime()).hhmm, source: p.source, travel: Boolean(p.device_info && p.device_info.travel) })), next: today.length % 2 === 0 ? 'IN' : 'OUT', lastAtMs: last ? new Date(last.server_ts).getTime() : null }
    });
  }, { noPartner: true }));
  app.get('/api/v12173/pulse/challenge', guard(async (req, res, v, pool) => {
    const { emp } = await pulseCtx(v, pool);
    if (!emp) return res.status(404).json({ ok: false, code: 'PULSE_NOT_LINKED_V12173', error: 'Your email is not linked in Samyak Pulse yet — ask HR (Rakesh).' });
    return res.json(Object.assign({ ok: true }, issueChallengeV12173(emp.employee_code)));
  }, { noPartner: true }));
  app.post('/api/v12173/pulse/consent', guard(async (req, res, v, pool) => {
    const { emp } = await pulseCtx(v, pool);
    if (!emp) return res.status(404).json({ ok: false, code: 'PULSE_NOT_LINKED_V12173', error: 'Your email is not linked in Samyak Pulse yet — ask HR (Rakesh).' });
    const b = req.body || {};
    if (b.accepted !== true) return res.status(400).json({ ok: false, error: 'Consent is needed for face attendance. Without it, ask HR for another method.' });
    const lang = cleanStr(b.language).toLowerCase() === 'english' ? 'english' : 'hinglish';
    const r = await pool.query(`INSERT INTO pulse_face_consents_v12173 (employee_code, email, consent_version, language, accepted, ua_hash) VALUES ($1, $2, $3, $4, TRUE, $5) RETURNING consent_id, created_at`,
      [emp.employee_code, cleanLow(v.realEmail || v.email), CONSENT_VERSION_V12173, lang, hmacHexV12173('ua-hash', cleanStr(req.headers['user-agent']))]);
    return res.json({ ok: true, consentId: Number(r.rows[0].consent_id), at: istLabel(new Date(r.rows[0].created_at).getTime()), version: CONSENT_VERSION_V12173 });
  }, { noPartner: true }));
  app.post('/api/v12173/pulse/enroll', guard(async (req, res, v, pool) => {
    const { emp } = await pulseCtx(v, pool);
    if (!emp) return res.status(404).json({ ok: false, code: 'PULSE_NOT_LINKED_V12173', error: 'Your email is not linked in Samyak Pulse yet — ask HR (Rakesh).' });
    if (!faceKeyAvailableV12173()) return res.status(503).json({ ok: false, code: 'FACE_KEY_MISSING_V12173', error: 'Face enrollment is not configured on the server yet.' });
    const consent = await safeRows(pool, `SELECT consent_id, created_at FROM pulse_face_consents_v12173 WHERE employee_code = $1 AND accepted ORDER BY created_at DESC LIMIT 1`, [emp.employee_code]);
    if (!consent[0]) return res.status(409).json({ ok: false, code: 'CONSENT_REQUIRED_V12173', error: 'Accept the consent screen first.' });
    const b = req.body || {};
    const ch = verifyChallengeV12173(b.challengeToken, emp.employee_code);
    if (!ch.ok) return res.status(400).json({ ok: false, code: ch.reason, error: FLAG_TEXT_V12173[ch.reason] || 'Liveness check failed.' });
    const live = b.liveness || {};
    if (!(live.passed === true && cleanStr(live.challenge).toUpperCase() === ch.challenge)) return res.status(422).json({ ok: false, code: 'LIVENESS_FAILED', error: FLAG_TEXT_V12173.LIVENESS_FAILED });
    if (b.camera && (b.camera.virtual === true || MOCK_CAMERA_RE_V12173.test(cleanStr(b.camera.label)))) return res.status(422).json({ ok: false, code: 'VIRTUAL_CAMERA', error: FLAG_TEXT_V12173.VIRTUAL_CAMERA });
    const list = (Array.isArray(b.descriptors) ? b.descriptors : []).filter(validDescriptorV12173).slice(0, 12);
    if (list.length < 3) return res.status(422).json({ ok: false, code: 'FACE_SAMPLES', error: 'Chehra 3 second tak saaf dikhna chahiye — dobara try kariye.' });
    let maxD = 0;
    for (let i = 0; i < list.length; i += 1) for (let j = i + 1; j < list.length; j += 1) maxD = Math.max(maxD, euclidV12173(list[i], list[j]));
    if (maxD > 0.6) return res.status(422).json({ ok: false, code: 'FACE_INCONSISTENT', error: 'Samples alag-alag lage — ek hi insaan, seedha camera ki taraf, dobara try kariye.' });
    const used = await safeRows(pool, `SELECT 1 FROM pulse_punch_checks_v12173 WHERE challenge_hash = $1`, [ch.hash]);
    if (used[0]) return res.status(409).json({ ok: false, code: 'CHALLENGE_REPLAY', error: FLAG_TEXT_V12173.CHALLENGE_REPLAY });
    const e = encryptEmbeddingV12173(meanDescriptorV12173(list));
    await pool.query(`INSERT INTO pulse_face_enrollments_v12173 (employee_code, email, embedding_enc, embedding_iv, embedding_tag, key_version, model, samples, consent_id, consent_at)
        VALUES ($1, $2, $3, $4, $5, $6, 'face-api-1.7.15-resnet34-128d', $7, $8, $9)
      ON CONFLICT (employee_code) DO UPDATE SET email = EXCLUDED.email, embedding_enc = EXCLUDED.embedding_enc, embedding_iv = EXCLUDED.embedding_iv, embedding_tag = EXCLUDED.embedding_tag,
        key_version = EXCLUDED.key_version, model = EXCLUDED.model, samples = EXCLUDED.samples, consent_id = EXCLUDED.consent_id, consent_at = EXCLUDED.consent_at, updated_at = NOW(), active = TRUE, reset_by = NULL, reset_at = NULL`,
    [emp.employee_code, cleanLow(v.realEmail || v.email), e.enc, e.iv, e.tag, e.keyVersion, list.length, consent[0].consent_id, consent[0].created_at]);
    const pol = await loadPolicyV12173(pool);
    await pool.query(`INSERT INTO pulse_punch_checks_v12173 (employee_code, email, policy_mode, result, flags, liveness_ok, liveness_challenge, challenge_hash) VALUES ($1, $2, $3, 'PASS', '{ENROLLMENT}', TRUE, $4, $5)`,
      [emp.employee_code, cleanLow(v.realEmail || v.email), pol.mode, ch.challenge, ch.hash]);
    return res.json({ ok: true, enrolled: true, samples: list.length, message: 'Face enrolled ✓ — ab punch kar sakte hain.' });
  }, { noPartner: true }));

  app.post('/api/v12173/pulse/punch', guard(async (req, res, v, pool) => {
    const { emp, policy } = await pulseCtx(v, pool);
    if (!emp) return res.status(404).json({ ok: false, code: 'PULSE_NOT_LINKED_V12173', error: 'Your email is not linked in Samyak Pulse yet — ask HR (Rakesh) to add it.' });
    const b = req.body || {};
    const code = emp.employee_code;
    const email = cleanLow(v.realEmail || v.email);
    const nowMs = Date.now();
    const workDate = await workDateForEmpV12173(pool, emp, nowMs);
    const locked = await safeRows(pool, `SELECT is_locked FROM pulse_month_locks WHERE year_month = $1`, [workDate.slice(0, 7)]);
    if (locked[0] && locked[0].is_locked) return res.status(423).json({ ok: false, code: 'MONTH_LOCKED', error: `${workDate.slice(0, 7)} is locked by HR. Contact HR.` });
    const deviceKind = deviceKindV12173(req, b.deviceKind);
    const ip = clientIpV12173(req);
    const geofences = await geofencesForEmpV12173(pool, emp);
    const empMode = policy.employees[code] || 'STANDARD';
    // Face
    const face = b.face || {};
    let faceDistance = null; let enrolled = false;
    const enr = await safeRows(pool, `SELECT * FROM pulse_face_enrollments_v12173 WHERE employee_code = $1 AND active`, [code]);
    if (enr[0]) {
      enrolled = true;
      if (validDescriptorV12173(face.descriptor) && faceKeyAvailableV12173()) {
        try { faceDistance = Math.round(euclidV12173(decryptEmbeddingV12173(enr[0]), face.descriptor) * 1000) / 1000; } catch (_e) { faceDistance = null; }
      }
    }
    // Weak-signal retry queue: expiry is judged at the moment the punch was queued on the phone (max 30 min back).
    const queuedBackMs = b.queued === true ? Math.min(30 * 60000, Math.max(0, num(b.queuedMs))) : 0;
    const challenge = face.challengeToken ? verifyChallengeV12173(face.challengeToken, code, nowMs - queuedBackMs) : { ok: false, reason: 'NO_CHALLENGE' };
    let replay = false;
    if (challenge.ok) replay = Boolean((await safeRows(pool, `SELECT 1 FROM pulse_punch_checks_v12173 WHERE challenge_hash = $1`, [challenge.hash]))[0]);
    // Quiet buddy-punch detector: same device fingerprint used by another employee in the last 12 h.
    const fpHash = cleanStr(b.fingerprint) ? hmacHexV12173('device-fp', cleanStr(b.fingerprint).slice(0, 200)) : null;
    let buddy = false;
    if (fpHash) buddy = Boolean((await safeRows(pool, `SELECT 1 FROM pulse_punch_checks_v12173 WHERE fingerprint_hash = $1 AND employee_code <> $2 AND created_at > NOW() - INTERVAL '12 hours' LIMIT 1`, [fpHash, code]))[0]);
    const travel = b.travel && b.travel.on ? { on: true, purpose: cleanStr(b.travel.purpose).slice(0, 40) } : { on: false };
    const queuedMs = Math.max(0, Math.min(86400000, num(b.queuedMs)));
    const ev = evaluatePunchPolicyV12173({
      policy, employeeMode: empMode, exemptViewer: pulseExemptViewerV12173(v), deviceKind, ip, gps: { lat: b.lat, lng: b.lng, accuracyM: b.accuracyM, mockLocation: b.mockLocation },
      geofences, travel, face, enrolled, faceDistance, challenge, challengeReplay: replay, buddyDevice: buddy, queuedMs
    });
    const ipHash = ip ? hmacHexV12173('ip-hash', ip) : null;
    let finalType = '';
    const client = typeof pool.connect === 'function' ? await pool.connect() : null;
    const db = client || pool;
    try {
      await db.query('BEGIN');
      await db.query(`/*q:punch_lock*/ SELECT pg_advisory_xact_lock(hashtext($1))`, [`pulse-punch:${code}`]);
      const today = await todayPunchesV12173(db, code, workDate);
      const lastAny = await db.query(`/*q:v12173-last*/ SELECT punch_type, server_ts FROM pulse_attendance_punches WHERE employee_code = $1 AND status = 'ACCEPTED' ORDER BY server_ts DESC LIMIT 1`, [code]);
      const last = lastAny.rows[0];
      if (last && nowMs - new Date(last.server_ts).getTime() < policy.doubleTapSec * 1000) {
        await db.query('ROLLBACK');
        const ago = Math.round((nowMs - new Date(last.server_ts).getTime()) / 1000);
        return res.status(409).json({ ok: false, code: 'DOUBLE_TAP_V12173', error: `Aapka ${last.punch_type} ${ago} second pehle lag chuka hai ✓ (double-tap shield ${policy.doubleTapSec}s).`, alreadyRecorded: true });
      }
      const expected = today.length % 2 === 0 ? 'IN' : 'OUT';
      const type = cleanStr(b.type).toUpperCase() || expected;
      if (type !== expected) {
        await db.query('ROLLBACK');
        return res.status(409).json({ ok: false, code: 'SEQUENCE', error: expected === 'IN' ? 'Aap abhi OUT hain — pehle Punch In kariye.' : 'Aap pehle se IN hain — Punch Out kariye.', next: expected });
      }
      finalType = type;
      const deviceInfo = {
        v12173: true, deviceKind, policyMode: ev.mode, employeeMode: ev.employeeMode, flags: ev.flags, info: ev.info, travel: travel.on ? travel : undefined,
        faceDistance, liveness: challenge.ok ? challenge.challenge : null, queuedMs: queuedMs || undefined, ua: cleanStr(req.headers['user-agent']).slice(0, 120), branch: ev.geo.branch || undefined
      };
      let punchId = null; let seqNo = null;
      if (ev.blocked) {
        const ins = await db.query(`/*q:v12173-punch-reject*/ INSERT INTO pulse_attendance_punches (employee_code, work_date, punch_type, status, source, client_ts, lat, lng, accuracy_m, geofence_id, distance_m, geofence_ok, exception_reason, device_info, created_by)
            VALUES ($1, $2::date, $3, 'REJECTED', 'PORTAL', $4, $5, $6, $7, $8, $9, FALSE, $10, $11::jsonb, $12) RETURNING punch_id`,
        [code, workDate, type, b.clientTs && Number.isFinite(Date.parse(b.clientTs)) ? new Date(b.clientTs).toISOString() : null, Number.isFinite(Number(b.lat)) ? Number(b.lat) : null, Number.isFinite(Number(b.lng)) ? Number(b.lng) : null,
          Number.isFinite(Number(b.accuracyM)) ? Number(b.accuracyM) : null, ev.geo.geofenceId, ev.geo.distanceM, ev.flags.join(',').slice(0, 300), JSON.stringify(deviceInfo), email]);
        punchId = Number(ins.rows[0].punch_id);
      } else {
        seqNo = today.length + 1;
        const ins = await db.query(`/*q:v12173-punch-accept*/ INSERT INTO pulse_attendance_punches (employee_code, work_date, punch_type, seq_no, status, source, client_ts, lat, lng, accuracy_m, geofence_id, distance_m, geofence_ok, exception_reason, device_info, created_by)
            VALUES ($1, $2::date, $3, $4, 'ACCEPTED', 'PORTAL', $5, $6, $7, $8, $9, $10, $11, $12, $13::jsonb, $14) RETURNING punch_id, server_ts`,
        [code, workDate, type, seqNo, b.clientTs && Number.isFinite(Date.parse(b.clientTs)) ? new Date(b.clientTs).toISOString() : null, Number.isFinite(Number(b.lat)) ? Number(b.lat) : null, Number.isFinite(Number(b.lng)) ? Number(b.lng) : null,
          Number.isFinite(Number(b.accuracyM)) ? Number(b.accuracyM) : null, ev.geo.geofenceId, ev.geo.distanceM, Boolean(ev.geo.ok), ev.flags.length ? `PRACTICE: ${ev.flags.join(',')}`.slice(0, 300) : null, JSON.stringify(deviceInfo), email]);
        punchId = Number(ins.rows[0].punch_id);
      }
      await db.query(`INSERT INTO pulse_punch_checks_v12173 (employee_code, email, punch_id, punch_type, policy_mode, employee_mode, device_kind, result, flags, quiet_flags, face_distance, liveness_ok, liveness_challenge,
          challenge_hash, gps_accuracy_m, distance_m, ip_hash, fingerprint_hash, travel_purpose, queued_ms) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9::text[], $10::text[], $11, $12, $13, $14, $15, $16, $17, $18, $19, $20)`,
      [code, email, punchId, type, ev.mode, ev.employeeMode, deviceKind, ev.result, ev.flags, ev.quiet, faceDistance, Boolean(challenge.ok && !ev.flags.includes('LIVENESS_FAILED')), challenge.challenge || null,
        challenge.ok && !replay ? challenge.hash : null, Number.isFinite(Number(b.accuracyM)) ? Number(b.accuracyM) : null, ev.geo.distanceM, ipHash, fpHash, travel.on ? travel.purpose : null, queuedMs || null]);
      await db.query('COMMIT');
    } catch (e) {
      await db.query('ROLLBACK').catch(() => {});
      if (e && e.code === '23505') return res.status(409).json({ ok: false, code: 'DUPLICATE', error: 'Duplicate punch blocked.' });
      if (e && e.code === '23514') return res.status(409).json({ ok: false, code: 'RULE_VIOLATION', error: 'Blocked by an attendance data rule — HR has the details.' });
      throw e;
    } finally { if (client) client.release(); }
    // HR's existing exception desk also sees location failures (non-blocking, best effort).
    for (const f of ev.flags) {
      if (!EXC_REASON_MAP_V12173[f]) continue;
      await pool.query(`INSERT INTO pulse_geofence_exceptions (employee_code, punch_id, punch_type, reason, lat, lng, accuracy_m, nearest_geofence_id, distance_m, details) VALUES ($1, NULL, $2, $3, $4, $5, $6, $7, $8, $9::jsonb)`,
        [code, finalType === 'OUT' ? 'OUT' : 'IN', EXC_REASON_MAP_V12173[f], Number.isFinite(Number(b.lat)) ? Number(b.lat) : null, Number.isFinite(Number(b.lng)) ? Number(b.lng) : null,
          Number.isFinite(Number(b.accuracyM)) ? Number(b.accuracyM) : null, ev.geo.geofenceId, ev.geo.distanceM, JSON.stringify({ v12173: true, mode: ev.mode, practice: !ev.blocked })]).catch(() => {});
    }
    const msgs = ev.flags.map((f) => FLAG_TEXT_V12173[f] || f);
    if (ev.blocked) return res.status(403).json({ ok: false, code: 'PULSE_STRICT_BLOCK_V12173', error: msgs.join(' '), flags: ev.flags, mode: ev.mode });
    return res.status(201).json({
      ok: true, type: finalType, workDate, serverTimeIst: istLabel(Date.now()), mode: ev.mode, result: ev.result,
      practiceNotes: ev.mode === 'PRACTICE' && ev.flags.length ? msgs : [], travel: travel.on ? travel.purpose : null, branch: ev.geo.branch || ''
    });
  }, { noPartner: true }));

  // HR / Admin policy panel (CMD, Rakesh, Admins). Strict / Practice flips are CMD-only (below).
  app.get('/api/v12173/pulse/policy', guard(async (req, res, v, pool) => {
    await ensureSchemaV12173(pool);
    const pol = await loadPolicyV12173(pool);
    const emps = await safeRows(pool, `SELECT employee_code, full_name, branch, (COALESCE(email, '') LIKE '%@%') AS linked FROM pulse_employees WHERE status = 'ACTIVE' ORDER BY branch, full_name LIMIT 400`);
    const branches = await safeRows(pool, `SELECT DISTINCT branch FROM pulse_geofences WHERE active ORDER BY branch`);
    const enrolled = await safeRows(pool, `SELECT employee_code FROM pulse_face_enrollments_v12173 WHERE active`);
    const enr = new Set(enrolled.map((r) => r.employee_code));
    return res.json({
      ok: true, version: VER_V12173, policy: pol, modes: PULSE_EMP_MODES_V12173, canFlipMode: Boolean(v.isCmd),
      employees: emps.map((e) => ({ code: e.employee_code, name: cleanStr(e.full_name), branch: cleanStr(e.branch), linked: Boolean(e.linked), mode: pol.employees[e.employee_code] || 'STANDARD', faceEnrolled: enr.has(e.employee_code) })),
      branches: branches.map((b) => ({ branch: cleanStr(b.branch), radiusM: (pol.branches[cleanStr(b.branch)] || {}).radiusM || pol.geofenceRadiusM, ips: (pol.branches[cleanStr(b.branch)] || {}).ips || [], laptopAllowed: (pol.branches[cleanStr(b.branch)] || {}).laptopAllowed !== false })),
      counts: { active: emps.length, linked: emps.filter((e) => e.linked).length, unlinked: emps.filter((e) => !e.linked).length, faceEnrolled: enr.size }
    });
  }, { noPartner: true, allow: canManagePulseV12173, msg: 'Pulse policy is for CMD, Rakesh (HR) and Admins.' }));
  app.post('/api/v12173/pulse/policy', guard(async (req, res, v, pool) => {
    const cur = await loadPolicyV12173(pool);
    const b = req.body || {};
    const next = normalizePolicyV12173(Object.assign({}, cur, {
      doubleTapSec: b.doubleTapSec != null ? b.doubleTapSec : cur.doubleTapSec, gpsAccuracyM: b.gpsAccuracyM != null ? b.gpsAccuracyM : cur.gpsAccuracyM,
      geofenceRadiusM: b.geofenceRadiusM != null ? b.geofenceRadiusM : cur.geofenceRadiusM,
      branches: b.branches && typeof b.branches === 'object' ? Object.assign({}, cur.branches, b.branches) : cur.branches,
      employees: b.employees && typeof b.employees === 'object' ? Object.assign({}, cur.employees, b.employees) : cur.employees,
      mode: cur.mode
    }));
    await putSettingV12173(pool, 'pulse_policy_v12173', next, v.email);
    return res.json({ ok: true, policy: next });
  }, { noPartner: true, allow: canManagePulseV12173, msg: 'Pulse policy is for CMD, Rakesh (HR) and Admins.' }));
  const flipMode = guard(async (req, res, v, pool) => {
    const mode = cleanStr(req.body && req.body.mode).toUpperCase();
    if (!['PRACTICE', 'STRICT'].includes(mode)) return res.status(400).json({ ok: false, error: 'mode must be PRACTICE or STRICT.' });
    const cur = await loadPolicyV12173(pool);
    const next = Object.assign({}, cur, { mode, modeChangedAt: new Date().toISOString(), modeChangedBy: v.email });
    await putSettingV12173(pool, 'pulse_policy_v12173', next, v.email);
    return res.json({ ok: true, mode, at: istLabel(Date.now()) });
  }, cmdOnly);
  app.post('/api/v12173/pulse/mode', flipMode);
  app.get('/api/v12173/pulse/flags', guard(async (req, res, v, pool) => {
    await ensureSchemaV12173(pool);
    const rows = await safeRows(pool, `SELECT c.check_id, c.created_at, c.employee_code, e.full_name, e.branch, c.punch_type, c.policy_mode, c.device_kind, c.result, c.flags, c.quiet_flags, c.face_distance, c.distance_m, c.travel_purpose, c.hr_reviewed_by, c.hr_note
        FROM pulse_punch_checks_v12173 c LEFT JOIN pulse_employees e ON e.employee_code = c.employee_code
       WHERE (c.result IN ('FLAG', 'BLOCK') OR cardinality(c.quiet_flags) > 0) AND c.created_at > NOW() - INTERVAL '14 days' ORDER BY c.created_at DESC LIMIT 300`);
    return res.json({ ok: true, items: rows.map((r) => ({ id: Number(r.check_id), at: istLabel(new Date(r.created_at).getTime()), code: r.employee_code, name: cleanStr(r.full_name), branch: cleanStr(r.branch), type: r.punch_type, mode: r.policy_mode, device: r.device_kind, result: r.result, flags: r.flags, quietFlags: r.quiet_flags, faceDistance: r.face_distance == null ? null : Number(r.face_distance), distanceM: r.distance_m == null ? null : Number(r.distance_m), travel: r.travel_purpose, reviewedBy: r.hr_reviewed_by ? cleanStr(r.hr_reviewed_by).split('@')[0] : '', note: cleanStr(r.hr_note) })) });
  }, { noPartner: true, allow: canManagePulseV12173, msg: 'For HR and Admins.' }));
  app.post('/api/v12173/pulse/flags/:id/review', guard(async (req, res, v, pool) => {
    const r = await pool.query(`UPDATE pulse_punch_checks_v12173 SET hr_reviewed_by = $2, hr_reviewed_at = NOW(), hr_note = $3 WHERE check_id = $1 AND hr_reviewed_by IS NULL RETURNING check_id`, [num(req.params.id), v.email, cleanStr(req.body && req.body.note).slice(0, 300)]);
    if (!r.rowCount) return res.status(409).json({ ok: false, error: 'Already reviewed (or not found).' });
    return res.json({ ok: true, id: num(req.params.id), status: 'Reviewed' });
  }, { noPartner: true, allow: canManagePulseV12173, msg: 'For HR and Admins.' }));
  app.get('/api/v12173/pulse/face/roster', guard(async (req, res, v, pool) => {
    await ensureSchemaV12173(pool);
    const rows = await safeRows(pool, `SELECT f.employee_code, e.full_name, e.branch, f.enrolled_at, f.updated_at, f.consent_at, f.samples, f.active FROM pulse_face_enrollments_v12173 f LEFT JOIN pulse_employees e ON e.employee_code = f.employee_code ORDER BY f.updated_at DESC LIMIT 400`);
    return res.json({ ok: true, items: rows.map((r) => ({ code: r.employee_code, name: cleanStr(r.full_name), branch: cleanStr(r.branch), enrolledAt: istLabel(new Date(r.updated_at).getTime()), consentAt: istLabel(new Date(r.consent_at).getTime()), samples: r.samples, active: r.active })), note: 'Embeddings are encrypted and never shown.' });
  }, { noPartner: true, allow: canManagePulseV12173, msg: 'For HR and Admins.' }));
  app.post('/api/v12173/pulse/face/:code/reset', guard(async (req, res, v, pool) => {
    const r = await pool.query(`UPDATE pulse_face_enrollments_v12173 SET active = FALSE, reset_by = $2, reset_at = NOW() WHERE employee_code = $1 AND active RETURNING employee_code`, [cleanStr(req.params.code).toUpperCase(), v.email]);
    if (!r.rowCount) return res.status(404).json({ ok: false, error: 'No active enrollment.' });
    return res.json({ ok: true, code: cleanStr(req.params.code).toUpperCase(), status: 'Re-enrollment needed on next punch' });
  }, { noPartner: true, allow: canManagePulseV12173, msg: 'For HR and Admins.' }));

  // ---------------------------------------------------------------- TRACK D — CMD tab (403 for everyone else)
  app.get('/api/v12173/cmd/overview', guard(async (req, res, v, pool) => {
    const pol = await loadPolicyV12173(pool);
    const af = await getSettingV12173(pool, 'autofix_control', { enabled: true, cadenceMinutes: 120 });
    const hub = await hubForViewerV12173(pool, deps, v, { fresh: req.query.fresh === '1' });
    const transport = (() => { const e = process.env; if (cleanStr(e.RESEND_API_KEY)) return 'Resend'; if (cleanStr(e.ZOHO_SMTP_USER) && cleanStr(e.ZOHO_SMTP_PASS)) return 'Zoho Mail'; if (cleanStr(e.SENDGRID_API_KEY)) return 'SendGrid'; return ''; })();
    return res.json({
      ok: true, version: VER_V12173,
      pulse: { mode: pol.mode, changedAt: pol.modeChangedAt || null, changedBy: pol.modeChangedBy ? cleanStr(pol.modeChangedBy).split('@')[0] : null },
      autofix: { enabled: af.enabled !== false, cadenceMinutes: num(af.cadenceMinutes) || 120, lastRunAt: af.lastRunAt || null, cadences: [30, 60, 120, 240, 480, 1440] },
      red: hub.act.slice(0, 50).map((i) => ({ key: i.key, title: i.title, why: i.why, amountRs: i.amountRs, branch: i.branch, student: i.student, enrolmentId: i.enrolmentId, risk: i.risk, riskLabel: i.riskLabel, category: i.category, categoryLabel: i.categoryLabel, createdAtIst: i.createdAtIst, how: i.how, nativeAction: i.nativeAction, nativeBody: i.nativeBody, where: i.where, source: i.source })),
      counts: { red: hub.act.length, waitingOnTeam: hub.waiting.length },
      mail: { transport: transport || null, delivering: Boolean(transport), missingKeyName: transport ? null : 'RESEND_API_KEY' }
    });
  }, cmdOnly));
  app.post('/api/v12173/cmd/pulse-mode', flipMode);
  app.post('/api/v12173/cmd/autofix', guard(async (req, res, v, pool) => {
    const b = req.body || {};
    const cur = await getSettingV12173(pool, 'autofix_control', { enabled: true, cadenceMinutes: 120 });
    const cad = [30, 60, 120, 240, 480, 1440].includes(num(b.cadenceMinutes)) ? num(b.cadenceMinutes) : (num(cur.cadenceMinutes) || 120);
    const next = Object.assign({}, cur, { enabled: b.enabled === undefined ? cur.enabled !== false : b.enabled === true, cadenceMinutes: cad, changedAt: new Date().toISOString(), changedBy: v.email });
    await putSettingV12173(pool, 'autofix_control', next, v.email);
    return res.json({ ok: true, autofix: { enabled: next.enabled, cadenceMinutes: next.cadenceMinutes } });
  }, cmdOnly));
}

/** v12.1.68 batch worker gate: Auto-Fixer ON/OFF + cadence from PG (default ON, 120 min). */
async function autofixGateV12173(pool, nowMs) {
  const c = await getSettingV12173(pool, 'autofix_control', { enabled: true, cadenceMinutes: 120 });
  if (c && c.enabled === false) return { run: false, reason: 'OFF' };
  const cad = Math.max(30, num(c && c.cadenceMinutes) || 120) * 60000;
  const last = Date.parse(cleanStr(c && c.lastRunAt));
  if (Number.isFinite(last) && (nowMs || Date.now()) - last < cad) return { run: false, reason: 'CADENCE' };
  return { run: true, mark: async () => putSettingV12173(pool, 'autofix_control', Object.assign({}, c || {}, { lastRunAt: new Date(nowMs || Date.now()).toISOString() }), 'autofix-worker') };
}

function startV12173BootJobs(deps = {}) {
  const getPool = typeof deps.getPool === 'function' ? deps.getPool : () => null;
  if (cleanStr(process.env.SAMYAK_V12173_SCHEMA) === 'OFF') return;
  const t = setTimeout(async () => {
    const pool = getPool();
    if (!hasPool(pool)) return;
    const r = await ensureSchemaV12173(pool);
    console.log('[V12173_SCHEMA]', JSON.stringify({ ok: r.ok, tables: r.tables, checks: r.checks, error: r.error }));
  }, 4000);
  if (t.unref) t.unref();
}

module.exports = {
  VER_V12173, GATE_V12173, HUB_TABS_V12173, CORRECTION_FIELDS_V12173, PULSE_EMP_MODES_V12173, TRAVEL_PURPOSES_V12173, CHALLENGES_V12173,
  CONSENT_VERSION_V12173, CONSENT_TEXT_V12173, DEFAULT_POLICY_V12173, FLAG_TEXT_V12173, SCHEMA_SQL_V12173, PUNCH_CHECKS_V12173,
  isGenuineCmdRedV12173, canActOnV12173, routeItemV12173, projectHubItemV12173, hubForViewerV12173, validateCorrectionV12173,
  sopDecisionV12173, sopPayloadV12173, groundingV12173, roleGroupV12173,
  normalizePolicyV12173, evaluatePunchPolicyV12173, ipAllowedV12173, deviceKindV12173, clientIpV12173,
  encryptEmbeddingV12173, decryptEmbeddingV12173, issueChallengeV12173, verifyChallengeV12173, euclidV12173, meanDescriptorV12173, validDescriptorV12173,
  canManagePulseV12173, pulseExemptViewerV12173, ensureSchemaV12173, autofixGateV12173, getSettingV12173, putSettingV12173,
  mountV12173PreRoutes, mountV12173Routes, startV12173BootJobs
};
