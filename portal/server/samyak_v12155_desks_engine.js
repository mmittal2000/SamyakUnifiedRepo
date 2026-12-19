'use strict';
/**
 * v12.1.55 (Gate 174) — live desks data for the zero-earthquake shell.
 *
 *   GET  /api/v12155/cert-placement/phases   live Certificate + Placement phase counts and actionable queues
 *        Certificate phases: Applied → Branch Verification → On Hold → Rejected → Approved → Issued/Delivered
 *          (mumbai_certificates_v34.queue_stage + samyak_cert_intake_v12143.status)
 *        Placement phases:   Opted-In → Portfolio Ready → Mock Interview → Drive Shortlisted → Placed & Verified → Ambassador
 *          (alumni_profiles_v1180 / alumni_mock_interviews_v1180 / alumni_drive_applications_v1180 /
 *           alumni_placement_drives_v1180 / alumni_spotlights_referrals_v1180)
 *        Read-only. Admins see the network; everyone else only the branches in their own allowedBranches;
 *        Partners are filtered to their own centres the same way.
 *   GET  /api/v12155/courses/sheet-diff      CMD/Admin: diff "Samyak Smart Course & Fee Master 2026" (Master_Courses_2026
 *        + On_Demand_Courses) against mumbai_fees_catalog_v34 → parity counter + field-level changes. Read-only.
 *   POST /api/v12155/courses/resync          CMD/Admin: apply that diff (UPSERT by course_code inside one transaction;
 *        never deletes a course; body { dryRun: true } computes the same result and ROLLBACKs).
 *   GET  /api/v12155/wa-access               the caller's assigned WhatsApp numbers (+ the full matrix for Admin/CMD)
 *   PUT  /api/v12155/wa-access               Admin/CMD: { email, numbers: ['10777','retail','73777','25777'] }
 *   GET  /api/v12155/bolna/desk-calls?desk=  newest calls of one Bolna desk (masked mobile, inline recording URL);
 *        Riya / Meera / Ananya: Admin/CMD only; Priya: also the Franchise team.
 *
 * Identity is the verified cookie (req.samyakVerifiedEmail) only. No secrets are read or returned here; the
 * Sheets token comes from the existing direct-Google helper (service account / Cloud Run metadata).
 */

const VER = 'v12.1.55';
const FEES_SHEET_ID = '1iekh2TzXK7b1MWh3PpyiuJjWcjNbaDN0J5pTI_2U6N4';

// Multi-WA Access Matrix: the four official numbers (phone separation kept: Franchise vs Retail vs Support vs HR).
const WA_NUMBERS_V12155 = Object.freeze([
  Object.freeze({ key: '10777', label: 'Franchise', display: '74138.10777' }),
  Object.freeze({ key: 'retail', label: 'Student Enquiry', display: '9.105.106.105' }),
  Object.freeze({ key: '73777', label: 'Support', display: '74138.73777' }),
  Object.freeze({ key: '25777', label: 'HR / Placements', display: '74138.25777' })
]);
const WA_KEYS = new Set(WA_NUMBERS_V12155.map((n) => n.key));
const DESK_KEYS_V12155 = Object.freeze(['franchise', 'student_lead', 'student_alumni', 'student_support']);

const CERT_PHASES_V12155 = Object.freeze(['APPLIED', 'BRANCH_VERIFICATION', 'ON_HOLD', 'REJECTED', 'APPROVED', 'ISSUED']);
const CERT_PHASE_LABELS = Object.freeze({ APPLIED: 'Applied', BRANCH_VERIFICATION: 'Branch Verification', ON_HOLD: 'On Hold', REJECTED: 'Rejected', APPROVED: 'Approved', ISSUED: 'Issued / Delivered' });
const PLACEMENT_PHASES_V12155 = Object.freeze(['OPTED_IN', 'PORTFOLIO_READY', 'MOCK_INTERVIEW', 'DRIVE_SHORTLISTED', 'PLACED_VERIFIED', 'AMBASSADOR']);
const PLACEMENT_PHASE_LABELS = Object.freeze({ OPTED_IN: 'Opted-In', PORTFOLIO_READY: 'Portfolio Ready', MOCK_INTERVIEW: 'Mock Interview', DRIVE_SHORTLISTED: 'Drive Shortlisted', PLACED_VERIFIED: 'Placed & Verified', AMBASSADOR: 'Ambassador' });

const cleanStr = (v) => String(v == null ? '' : v).trim();
const cleanLow = (v) => cleanStr(v).toLowerCase();
const compact = (v) => cleanLow(v).replace(/[^a-z0-9]+/g, '');

/** Live queue_stage (mumbai_certificates_v34) → phase. ADMIN_QUEUE = HQ ready-to-issue = Approved. */
function certPhaseFromQueueStageV12155(stage) {
  const s = cleanStr(stage).toUpperCase();
  if (s === 'ISSUED' || s === 'DELIVERED' || s === 'HANDED_OVER') return 'ISSUED';
  if (s === 'ADMIN_QUEUE' || s === 'HQ_READY_TO_ISSUE' || s === 'APPROVED') return 'APPROVED';
  if (s === 'HOLD' || s === 'HOLD_QUEUE' || s === 'ON_HOLD') return 'ON_HOLD';
  if (s === 'BRANCH_QUEUE') return 'BRANCH_VERIFICATION';
  if (s === 'REJECTED') return 'REJECTED';
  return 'APPLIED';
}
/** Intake status (samyak_cert_intake_v12143.status) → phase. */
function certPhaseFromIntakeStatusV12155(status) {
  const s = cleanStr(status).toUpperCase();
  if (/REJECT/.test(s)) return 'REJECTED';
  if (/ISSUED|DELIVER|HANDED/.test(s)) return 'ISSUED';
  if (/APPROV/.test(s)) return 'APPROVED';
  if (/HOLD|HELD/.test(s)) return 'ON_HOLD';
  if (/BRANCH|VERIF/.test(s)) return 'BRANCH_VERIFICATION';
  return 'APPLIED';
}
/** Drive application stage → placement phase. */
function placementPhaseFromStageV12155(stage) {
  const s = cleanStr(stage).toUpperCase();
  if (/PLACED|HIRED|OFFER|JOINED|VERIFIED/.test(s)) return 'PLACED_VERIFIED';
  if (/SHORTLIST|INTERVIEW|SELECT/.test(s)) return 'DRIVE_SHORTLISTED';
  return 'PORTFOLIO_READY';
}

function viewerScopeV12155(deps, req) {
  const email = cleanLow(req && req.samyakVerifiedEmail);
  if (!email || !email.includes('@')) return null;
  let v = null;
  try { v = deps.samyakV700 && deps.samyakV700.classifyViewerAccessV700 ? deps.samyakV700.classifyViewerAccessV700(email, '', email) : null; } catch (_e) { v = null; }
  const viewer = v || {};
  const isCmd = Boolean(viewer.isEffectiveCmd);
  const isAdmin = Boolean(isCmd || viewer.isAdmin || viewer.isSubAdmin || viewer.isRealAuthSubAdmin);
  const branches = (Array.isArray(viewer.allowedBranches) ? viewer.allowedBranches : []).map(cleanStr).filter(Boolean);
  const seeAll = Boolean(isAdmin || (!viewer.isPartner && branches.some((b) => /^all\b/i.test(b))));
  const canFranchise = Boolean(!viewer.isPartner && (isAdmin || viewer.canSeeFranchiseB2bLeads));
  return { email, isCmd, isAdmin, isPartner: Boolean(viewer.isPartner), seeAll, canFranchise, branchKeys: branches.map(compact).filter(Boolean) };
}

function branchAllowedV12155(scope, branch) {
  if (scope.seeAll) return true;
  const k = compact(branch);
  if (!k) return false;
  return scope.branchKeys.some((b) => b === k || require('./samyak_v12178_branch_identity').scopeMatchV12178(k, b, () => k.includes(b) || b.includes(k))); // v12.1.78: area + city
}

async function safeRows(pool, sql, params) {
  try { const r = await pool.query(sql, params || []); return r.rows || []; } catch (e) {
    if (e && (e.code === '42P01' || e.code === '42703')) return []; // table/column not created yet on this DB
    throw e;
  }
}

async function computePhasesV12155(pool, scope) {
  const cert = {}; CERT_PHASES_V12155.forEach((p) => { cert[p] = { phase: p, label: CERT_PHASE_LABELS[p], count: 0, queue: [] }; });
  const placement = {}; PLACEMENT_PHASES_V12155.forEach((p) => { placement[p] = { phase: p, label: PLACEMENT_PHASE_LABELS[p], count: 0, queue: [] }; });

  // Certificates: aggregate by (stage, branch) so branch scoping never ships student rows the viewer cannot see.
  const stageRows = await safeRows(pool, `/*q:v12155-cert-phases*/ SELECT queue_stage, COALESCE(NULLIF(branch_canon,''), branch, '') AS branch, COUNT(*)::int AS n
     FROM mumbai_certificates_v34 GROUP BY 1, 2`);
  stageRows.forEach((r) => { if (branchAllowedV12155(scope, r.branch)) cert[certPhaseFromQueueStageV12155(r.queue_stage)].count += Number(r.n) || 0; });
  const queueRows = await safeRows(pool, `/*q:v12155-cert-queue*/ SELECT cert_uid, full_name, cert_course, COALESCE(NULLIF(branch_canon,''), branch, '') AS branch, queue_stage, submit_ms
     FROM mumbai_certificates_v34 WHERE queue_stage <> 'ISSUED' ORDER BY submit_ms ASC NULLS LAST LIMIT 600`);
  queueRows.forEach((r) => {
    if (!branchAllowedV12155(scope, r.branch)) return;
    const ph = cert[certPhaseFromQueueStageV12155(r.queue_stage)];
    if (ph.queue.length < 8) ph.queue.push({ id: cleanStr(r.cert_uid), name: cleanStr(r.full_name), course: cleanStr(r.cert_course), branch: cleanStr(r.branch), since: r.submit_ms ? new Date(Number(r.submit_ms)).toISOString().slice(0, 10) : '' });
  });
  const intake = await safeRows(pool, `/*q:v12155-cert-intake*/ SELECT app_id, full_name, course_name, COALESCE(NULLIF(branch_resolved,''), branch_claimed, '') AS branch, status, created_at
     FROM samyak_cert_intake_v12143 ORDER BY created_at ASC LIMIT 400`);
  intake.forEach((r) => {
    if (!branchAllowedV12155(scope, r.branch)) return;
    const ph = cert[certPhaseFromIntakeStatusV12155(r.status)];
    ph.count += 1;
    if (ph.phase !== 'ISSUED' && ph.queue.length < 8) ph.queue.push({ id: cleanStr(r.app_id), name: cleanStr(r.full_name), course: cleanStr(r.course_name), branch: cleanStr(r.branch), since: r.created_at ? new Date(r.created_at).toISOString().slice(0, 10) : '', source: 'INTAKE' });
  });

  // Placements
  // v12.1.67: per-row read so every phase count equals the items listed under it.
  const prof = await safeRows(pool, `/*q:v12155-plc-profiles*/ SELECT branch_code AS branch, COALESCE(NULLIF(student_name, ''), enrolment_id) AS student_name, course_completed,
       (jsonb_array_length(COALESCE(resume_bullets_json,'[]'::jsonb)) > 0) AS portfolio
     FROM alumni_profiles_v1180 WHERE dpdp_employer_consent ORDER BY updated_at DESC NULLS LAST LIMIT 4000`);
  prof.forEach((r) => {
    if (!branchAllowedV12155(scope, r.branch)) return;
    const row = { name: cleanStr(r.student_name), branch: cleanStr(r.branch), company: cleanStr(r.course_completed), drive: '' };
    placement.OPTED_IN.count += 1;
    if (placement.OPTED_IN.queue.length < 8) placement.OPTED_IN.queue.push(row);
    if (r.portfolio) { placement.PORTFOLIO_READY.count += 1; if (placement.PORTFOLIO_READY.queue.length < 8) placement.PORTFOLIO_READY.queue.push(row); }
  });
  // v12.1.67: one row per student (latest mock) feeds BOTH the count and the list, so the stage count always equals the
  // items shown under it (was: count from a GROUP BY, list never filled → "1" above "No open items").
  const mocks = await safeRows(pool, `/*q:v12155-plc-mocks*/ SELECT DISTINCT ON (m.enrolment_id) m.enrolment_id, COALESCE(p.branch_code, '') AS branch,
       COALESCE(NULLIF(p.student_name, ''), m.enrolment_id) AS student_name, m.course_track, m.score_pct, m.created_at
     FROM alumni_mock_interviews_v1180 m LEFT JOIN alumni_profiles_v1180 p ON p.enrolment_id = m.enrolment_id
     ORDER BY m.enrolment_id, m.created_at DESC LIMIT 2000`);
  mocks.forEach((r) => {
    if (!(scope.seeAll || branchAllowedV12155(scope, r.branch))) return;
    placement.MOCK_INTERVIEW.count += 1;
    if (placement.MOCK_INTERVIEW.queue.length < 8) placement.MOCK_INTERVIEW.queue.push({ name: cleanStr(r.student_name), branch: cleanStr(r.branch), company: cleanStr(r.course_track) || 'Mock interview', drive: r.score_pct != null ? `${Math.round(Number(r.score_pct))}%` : '' });
  });
  const apps = await safeRows(pool, `/*q:v12155-plc-apps*/ SELECT a.stage, a.branch_code AS branch, a.student_name, a.drive_id, d.company_name
     FROM alumni_drive_applications_v1180 a LEFT JOIN alumni_placement_drives_v1180 d ON d.drive_id = a.drive_id ORDER BY a.updated_at DESC LIMIT 2000`);
  apps.forEach((r) => {
    if (!branchAllowedV12155(scope, r.branch)) return;
    const ph = placement[placementPhaseFromStageV12155(r.stage)];
    ph.count += 1;
    if (ph.queue.length < 8) ph.queue.push({ name: cleanStr(r.student_name), branch: cleanStr(r.branch), company: cleanStr(r.company_name), drive: cleanStr(r.drive_id) });
  });
  // (v39 offers-readiness table: empty since its engine was pruned in v10.9.9 — Placed & Verified = verified drive applications.)
  const amb = await safeRows(pool, `/*q:v12155-plc-amb*/ SELECT COUNT(*)::int AS n FROM alumni_spotlights_referrals_v1180`);
  if (scope.seeAll) placement.AMBASSADOR.count = Number(amb[0] && amb[0].n) || 0;
  const drives = await safeRows(pool, `/*q:v12155-plc-drives*/ SELECT drive_id, company_name, role_title, city, drive_date, status FROM alumni_placement_drives_v1180
     WHERE upper(status) IN ('OPEN','LIVE','ACTIVE','SCHEDULED') ORDER BY drive_date ASC LIMIT 12`);

  return {
    certificate: CERT_PHASES_V12155.map((p) => cert[p]),
    placement: PLACEMENT_PHASES_V12155.map((p) => placement[p]),
    activeDrives: drives.map((d) => ({ id: cleanStr(d.drive_id), company: cleanStr(d.company_name), role: cleanStr(d.role_title), city: cleanStr(d.city), date: cleanStr(d.drive_date), status: cleanStr(d.status) }))
  };
}

// ---------------------------------------------------------------- Courses sheet resync
const HDR = {
  code: /^course_?id$/i, group: /^program_?group$/i, domain: /^domain_?track$/i, name: /^course_?name$/i,
  duration: /^duration$/i, cert: /^certification_?badge$/i, nonMetro: /^non_?metro_?fee$/i, metro: /^metro_?fee$/i,
  batch: /^batch_?status$/i, sampleCert: /^official_?sample_?cert/i, websiteSlug: /^website_?url_?slug$/i,
  pdf: /^website_?pdf_?download_?url$/i, certRule: /^extra_?fee_?and_?cert_?rule$/i, outcomes: /^target_?job_?roles/i,
  brochure: /^course_?brochure_?pdf$/i
};

function rupeesV12155(v) {
  if (typeof v === 'number') return Math.round(v);
  const n = Number(String(v || '').replace(/rs\.?|₹|,|\s/gi, ''));
  return Number.isFinite(n) ? Math.round(n) : 0;
}
/** Col J "Green — Daily Batch Ready" → G / Y / R tier. */
function batchTierV12155(v) {
  const s = cleanLow(v);
  if (/^red|on[- ]?demand|ho[- ]?approval/.test(s)) return 'R';
  if (/^yellow|amber|specialist|batch[- ]?check/.test(s)) return 'Y';
  return s ? 'G' : '';
}
/** =HYPERLINK("url","text") → url; plain URL → url; anything else → ''. */
function linkFromCellV12155(v) {
  const s = cleanStr(v);
  const m = s.match(/HYPERLINK\(\s*"([^"]+)"/i);
  if (m) return m[1];
  return /^https?:\/\//i.test(s) ? s : '';
}

function parseCourseRowsV12155(values) {
  const rows = Array.isArray(values) ? values : [];
  let hi = -1;
  for (let i = 0; i < Math.min(rows.length, 8); i++) { if ((rows[i] || []).some((c) => HDR.code.test(cleanStr(c)))) { hi = i; break; } }
  if (hi < 0) return { ok: false, error: 'HEADER_UNMAPPED' };
  const head = rows[hi].map(cleanStr);
  const col = {}; Object.keys(HDR).forEach((k) => { col[k] = head.findIndex((h) => HDR[k].test(h)); });
  const out = [];
  for (let i = hi + 1; i < rows.length; i++) {
    const r = rows[i] || [];
    const code = cleanStr(r[col.code]);
    if (!/^SMYK-/i.test(code)) continue;
    const at = (k) => (col[k] >= 0 ? r[col[k]] : '');
    out.push({
      code: code.toUpperCase(), group: cleanStr(at('group')), domain: cleanStr(at('domain')), name: cleanStr(at('name')),
      duration: cleanStr(at('duration')), cert: cleanStr(at('cert')), nonMetro: rupeesV12155(at('nonMetro')), metro: rupeesV12155(at('metro')),
      batchCode: batchTierV12155(at('batch')), batchDesc: cleanStr(at('batch')), sampleCertUrl: linkFromCellV12155(at('sampleCert')),
      seoSlug: cleanStr(at('websiteSlug')),
      websiteUrlPublic: cleanStr(at('websiteSlug')) ? `https://samyakinfotech.com/courses/${cleanStr(at('websiteSlug'))}` : '',
      pdfDownloadUrl: linkFromCellV12155(at('pdf')), certRule: cleanStr(at('certRule')), jobs: cleanStr(at('outcomes'))
    });
  }
  return { ok: true, columns: col, courses: out };
}

// Sheet field → course_json key (only these are synced; everything else in course_json is preserved).
// websiteUrl (the live hosted website link) is never overwritten; the samyakinfotech.com form goes to websiteUrlPublic.
const SYNC_FIELDS_V12155 = Object.freeze(['name', 'group', 'domain', 'duration', 'cert', 'nonMetro', 'metro', 'batchCode', 'batchDesc', 'sampleCertUrl', 'seoSlug', 'websiteUrlPublic', 'pdfDownloadUrl', 'certRule']);

function diffCoursesV12155(sheetCourses, pgRows) {
  const pg = new Map(pgRows.map((r) => [cleanStr(r.course_code).toUpperCase(), r.course_json || {}]));
  const changes = [];
  const added = [];
  let matched = 0;
  sheetCourses.forEach((s) => {
    const cur = pg.get(s.code);
    if (!cur) { added.push({ code: s.code, name: s.name }); return; }
    const fields = [];
    SYNC_FIELDS_V12155.forEach((f) => {
      const want = s[f];
      if (want === '' || want == null || (typeof want === 'number' && want <= 0)) return; // never blank a field from an empty cell
      const have = cur[f];
      const same = typeof want === 'number' ? Number(have || 0) === want : cleanStr(have) === cleanStr(want);
      if (!same) fields.push({ field: f, from: have == null ? '' : have, to: want });
    });
    if (fields.length) changes.push({ code: s.code, name: s.name, fields }); else matched += 1;
  });
  const sheetCodes = new Set(sheetCourses.map((s) => s.code));
  const pgOnly = pgRows.map((r) => cleanStr(r.course_code).toUpperCase()).filter((c) => !sheetCodes.has(c));
  return { sheetCount: sheetCourses.length, pgCount: pgRows.length, matched, changed: changes.length, added: added.length, pgOnly: pgOnly.length,
    parityPct: sheetCourses.length ? Math.round((matched / sheetCourses.length) * 1000) / 10 : 0, changes: changes.slice(0, 200), addedList: added.slice(0, 100), pgOnlyList: pgOnly.slice(0, 100) };
}

async function readFeesSheetV12155(deps) {
  const helper = deps.googleHelper || require('./samyak_v12138_direct_google_mail_helper');
  const t = await helper.getGoogleSaTokenDirectV12138();
  if (!t || !t.ok) return { ok: false, blocked: true, error: (t && t.error) || 'NO_TOKEN' };
  const get = async (range) => {
    const url = `https://sheets.googleapis.com/v4/spreadsheets/${FEES_SHEET_ID}/values/${encodeURIComponent(range)}?valueRenderOption=FORMULA&majorDimension=ROWS`;
    const r = await fetch(url, { headers: { Authorization: `Bearer ${t.token}` }, signal: AbortSignal.timeout(20000) }).catch(() => null);
    if (!r || !r.ok) return { ok: false, status: (r && r.status) || 0 };
    return { ok: true, values: ((await r.json()) || {}).values || [] };
  };
  const master = await get("'Master_Courses_2026'!A1:AT400");
  if (!master.ok) return { ok: false, error: `SHEET_HTTP_${master.status}`, needsShare: master.status === 403 };
  const onDemand = await get("'On_Demand_Courses'!A1:N200");
  const a = parseCourseRowsV12155(master.values);
  if (!a.ok) return a;
  const b = onDemand.ok ? parseCourseRowsV12155(onDemand.values) : { ok: false, courses: [] };
  const seen = new Set(a.courses.map((c) => c.code));
  const courses = a.courses.concat((b.ok ? b.courses : []).filter((c) => !seen.has(c.code)));
  return { ok: true, courses, tabs: { master: a.courses.length, onDemand: b.ok ? b.courses.length : 0 } };
}

async function applyResyncV12155(pool, sheetCourses, dryRun) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const cur = await client.query('SELECT course_code, sort_ord, course_json FROM mumbai_fees_catalog_v34 ORDER BY sort_ord ASC');
    const diff = diffCoursesV12155(sheetCourses, cur.rows);
    const byCode = new Map(cur.rows.map((r) => [cleanStr(r.course_code).toUpperCase(), r]));
    let maxOrd = cur.rows.reduce((m, r) => Math.max(m, Number(r.sort_ord) || 0), 0);
    let written = 0;
    for (const s of sheetCourses) {
      const row = byCode.get(s.code);
      const base = row ? Object.assign({}, row.course_json || {}) : { code: s.code };
      let dirty = !row;
      SYNC_FIELDS_V12155.forEach((f) => {
        const want = s[f];
        if (want === '' || want == null || (typeof want === 'number' && want <= 0)) return;
        if (typeof want === 'number' ? Number(base[f] || 0) !== want : cleanStr(base[f]) !== cleanStr(want)) { base[f] = want; dirty = true; }
      });
      if (!dirty) continue;
      const hay = [s.code, base.name, base.shortLabel, base.domain, base.group, base.cert, base.rawName].filter(Boolean).join(' ').toLowerCase();
      await client.query(
        `/*q:v12155-course-resync*/ INSERT INTO mumbai_fees_catalog_v34 (course_code, sort_ord, program_group, domain_track, course_name, duration, cert_badge, non_metro_fee, metro_fee, search_hay, course_json, updated_at)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,NOW())
         ON CONFLICT (course_code) DO UPDATE SET program_group = EXCLUDED.program_group, domain_track = EXCLUDED.domain_track, course_name = EXCLUDED.course_name,
           duration = EXCLUDED.duration, cert_badge = EXCLUDED.cert_badge, non_metro_fee = EXCLUDED.non_metro_fee, metro_fee = EXCLUDED.metro_fee,
           search_hay = EXCLUDED.search_hay, course_json = EXCLUDED.course_json, updated_at = NOW()`,
        [s.code, row ? Number(row.sort_ord) || 0 : ++maxOrd, cleanStr(base.group), cleanStr(base.domain), cleanStr(base.name || s.code), cleanStr(base.duration), cleanStr(base.cert),
          Number(base.nonMetro || 0), Number(base.metro || 0), hay, JSON.stringify(base)]);
      written += 1;
    }
    await client.query(dryRun ? 'ROLLBACK' : 'COMMIT');
    return { diff, written, dryRun: Boolean(dryRun), committed: !dryRun };
  } catch (e) {
    await client.query('ROLLBACK').catch(() => {});
    throw e;
  } finally {
    client.release();
  }
}

// ---------------------------------------------------------------- WhatsApp access matrix
let waTableReady = false;
async function ensureWaTableV12155(pool) {
  if (waTableReady) return;
  await pool.query(`CREATE TABLE IF NOT EXISTS samyak_v12155_wa_access (
    user_email VARCHAR(160) PRIMARY KEY,
    numbers TEXT[] NOT NULL DEFAULT '{}',
    updated_by VARCHAR(160) NOT NULL,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW())`);
  waTableReady = true;
}

function mountV12155DesksRoutes(app, deps = {}) {
  const getPool = deps.getPool || (() => null);
  const wrap = (needAdmin, handler) => async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const scope = viewerScopeV12155(deps, req);
    if (!scope) return res.status(401).json({ ok: false, error: 'Sign in required.' });
    if (needAdmin && !scope.isAdmin) return res.status(403).json({ ok: false, code: 'ADMIN_ONLY_V12155', error: 'CMD / Admin only.' });
    const pool = getPool();
    if (!pool) return res.status(503).json({ ok: false, error: 'Database unavailable.' });
    try { return await handler(req, res, scope, pool); } catch (e) {
      console.error('[V12155_DESKS_ERR]', e && e.message);
      return res.status(500).json({ ok: false, error: 'Temporarily unavailable.' });
    }
  };

  app.get('/api/v12155/cert-placement/phases', wrap(false, async (req, res, scope, pool) => {
    const out = await computePhasesV12155(pool, scope);
    return res.json(Object.assign({ ok: true, version: VER, scope: scope.seeAll ? 'NETWORK' : 'MY_BRANCHES' }, out));
  }));

  app.get('/api/v12155/courses/sheet-diff', wrap(true, async (req, res, scope, pool) => {
    const sh = await readFeesSheetV12155(deps);
    if (!sh.ok) return res.json({ ok: false, blocked: Boolean(sh.blocked), needsShare: Boolean(sh.needsShare), error: sh.error });
    const cur = await pool.query('SELECT course_code, course_json FROM mumbai_fees_catalog_v34');
    return res.json(Object.assign({ ok: true, version: VER, sheetId: FEES_SHEET_ID, tabs: sh.tabs }, diffCoursesV12155(sh.courses, cur.rows)));
  }));

  app.post('/api/v12155/courses/resync', wrap(true, async (req, res, scope, pool) => {
    const dryRun = Boolean(req.body && req.body.dryRun);
    const sh = await readFeesSheetV12155(deps);
    if (!sh.ok) return res.json({ ok: false, blocked: Boolean(sh.blocked), needsShare: Boolean(sh.needsShare), error: sh.error });
    const r = await applyResyncV12155(pool, sh.courses, dryRun);
    if (!dryRun && typeof deps.onCoursesResynced === 'function') { try { deps.onCoursesResynced(); } catch (_e) { /* cache refresh is best effort */ } }
    console.log(`[V12155_COURSE_RESYNC] by=${scope.isCmd ? 'CMD' : 'ADMIN'} written=${r.written} dryRun=${r.dryRun}`);
    return res.json(Object.assign({ ok: true, version: VER, tabs: sh.tabs }, r));
  }));

  // Desk call log for the 4-Desk Auto-Pilot Flow Center: newest calls with inline recording URLs (Bolna-hosted; nothing
  // is copied to Drive). Mobiles are masked to the last 4 digits. Student desks (Riya / Meera / Ananya) are Admin/CMD
  // only here; Priya's Franchise desk is also open to the Franchise team (canSeeFranchiseB2bLeads).
  app.get('/api/v12155/bolna/desk-calls', wrap(false, async (req, res, scope, pool) => {
    const desk = cleanStr(req.query && req.query.desk);
    if (!DESK_KEYS_V12155.includes(desk)) return res.status(400).json({ ok: false, error: 'Unknown desk.' });
    const allowed = scope.isAdmin || (desk === 'franchise' && scope.canFranchise);
    if (!allowed) return res.status(403).json({ ok: false, code: 'DESK_CALLS_403_V12155', error: 'This desk log is restricted to its team and Admins.' });
    const lim = Math.min(50, Math.max(5, parseInt((req.query && req.query.limit) || '20', 10) || 20));
    const rows = await safeRows(pool, `/*q:v12155-desk-calls*/ SELECT call_id, COALESCE(NULLIF(call_status,''), status, '') AS status, COALESCE(duration_sec,0)::int AS duration_sec,
        LEFT(COALESCE(NULLIF(call_summary,''), summary, ''), 280) AS summary, COALESCE(recording_url,'') AS recording_url, RIGHT(COALESCE(mobile_10,''), 4) AS last4,
        COALESCE(investor_name,'') AS name, COALESCE(purpose,'') AS purpose, created_at
      FROM samyak_v12138_bolna_calls WHERE COALESCE(desk,'franchise') = $1 ORDER BY created_at DESC LIMIT $2`, [desk, lim]);
    return res.json({ ok: true, desk, calls: rows.map((r) => ({ id: cleanStr(r.call_id), status: cleanStr(r.status), durationSec: Number(r.duration_sec) || 0, summary: cleanStr(r.summary),
      recordingUrl: /^https:\/\//i.test(cleanStr(r.recording_url)) ? cleanStr(r.recording_url) : '', mobile: r.last4 ? `••••••${cleanStr(r.last4)}` : '', name: cleanStr(r.name), purpose: cleanStr(r.purpose),
      at: r.created_at ? new Date(r.created_at).toISOString() : '' })) });
  }));

  app.get('/api/v12155/wa-access', wrap(false, async (req, res, scope, pool) => {
    let mine = [];
    let matrix = null;
    try {
      const r = await pool.query('SELECT numbers FROM samyak_v12155_wa_access WHERE user_email = $1', [scope.email]);
      mine = (r.rows[0] && r.rows[0].numbers) || [];
      if (scope.isAdmin) matrix = (await pool.query('SELECT user_email, numbers, updated_at FROM samyak_v12155_wa_access ORDER BY user_email')).rows;
    } catch (e) { if (!e || e.code !== '42P01') throw e; }
    return res.json({ ok: true, numbers: WA_NUMBERS_V12155, mine: mine.filter((k) => WA_KEYS.has(k)), matrix });
  }));

  app.put('/api/v12155/wa-access', wrap(true, async (req, res, scope, pool) => {
    const b = req.body || {};
    const email = cleanLow(b.email);
    if (!email.includes('@') || email.length > 160) return res.status(400).json({ ok: false, error: 'Valid staff email required.' });
    const nums = Array.from(new Set((Array.isArray(b.numbers) ? b.numbers : []).map(cleanStr).filter((k) => WA_KEYS.has(k))));
    await ensureWaTableV12155(pool);
    await pool.query(`INSERT INTO samyak_v12155_wa_access (user_email, numbers, updated_by, updated_at) VALUES ($1,$2,$3,NOW())
      ON CONFLICT (user_email) DO UPDATE SET numbers = EXCLUDED.numbers, updated_by = EXCLUDED.updated_by, updated_at = NOW()`, [email, nums, scope.email]);
    return res.json({ ok: true, email, numbers: nums });
  }));
}

module.exports = {
  VER, FEES_SHEET_ID, WA_NUMBERS_V12155, DESK_KEYS_V12155, CERT_PHASES_V12155, PLACEMENT_PHASES_V12155, SYNC_FIELDS_V12155,
  certPhaseFromQueueStageV12155, certPhaseFromIntakeStatusV12155, placementPhaseFromStageV12155,
  parseCourseRowsV12155, diffCoursesV12155, batchTierV12155, linkFromCellV12155, rupeesV12155,
  computePhasesV12155, applyResyncV12155, viewerScopeV12155, mountV12155DesksRoutes
};
