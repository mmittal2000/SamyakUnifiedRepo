'use strict';
/* Gate 195 — v12.1.77: Portal Issues sweep (18-Dec-2026, CMD: "look into all the issues that are logged ... fix them").
 *  A. Corrections queue reads its status from PostgreSQL (truth) — every Cloud Run instance, not just the one that
 *     booted with it (TKT-2026-1146 / 1148 / 1119) — and an already-decided correction can never be applied twice.
 *  B. Tasks hub: decided corrections carry no Approve button and sit below open ones (TKT-2026-1115 / 1116); an empty
 *     Onboarding Approvals tab shows the last 14 days' decided joiners read-only (TKT-2026-1171 / 1109).
 *  C. Samyak Pulse punch bar can be dragged and folded, remembered per device (TKT-2026-1172).
 *  D. "Student ID or mobile" boxes accept either; the hint sits under the row, never squeezing the input (TKT-2026-1104).
 *  E. samyak_user_sessions.last_seen is touched (throttled) so "who is online" is real.
 *  F. Invariants: no fee / cash / ledger code touched, GAS frozen, receipt pause untouched, bundles fresh.
 *  G. Certificate applications filed in the 'Smyk Certificate' Sheet reach mumbai_certificates_v34 again
 *     (TKT-2026-1182 / 1186): direct Sheets v4 read, insert-only, same cert_uid key, dry-run default.
 *  H. Mamta's branches are pure franchise, not JV (CMD 18-Dec-2026, "Yes, everywhere"): classify Franchise, her login
 *     keeps exactly her 5 centres, no Brand-Owned / Arpita crossover, royalty applies (no JV split). */
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { execFileSync } = require('child_process');

const PORTAL = path.join(__dirname, '..');
const REPO = path.join(PORTAL, '..');
const SERVER = path.join(PORTAL, 'server');
const V260 = path.join(PORTAL, 'public', 'portal-cdn', 'v260');
const read = (p) => fs.readFileSync(p, 'utf8');
let pass = 0; let fail = 0; const failures = [];
function check(name, cond, detail) {
  if (cond) { pass++; console.log('  ✅ ' + name); } else { fail++; failures.push(name); console.log('  ❌ ' + name + (detail ? ' — ' + String(detail).slice(0, 160) : '')); }
}

(async () => {
  const v760Src = read(path.join(SERVER, 'samyak_v760_rbac_isolation_certs_and_sync_engine.js'));
  const tasksSrc = read(path.join(V260, 'samyak-v12144b-tasks-hub.js'));
  const pulseSrc = read(path.join(V260, 'samyak-v12173-release.js'));
  const pulseCss = read(path.join(V260, 'samyak-v12173-release.css'));
  const hintSrc = read(path.join(V260, 'samyak-v12165-release.js'));
  const v700Src = read(path.join(V260, 'samyak-v700-apple-os.js'));
  const v700Cli = read(path.join(PORTAL, 'client-src', 'v700-apple-os', '01-core-dock-os-v700.js'));
  const platSrc = read(path.join(SERVER, 'samyak_v12137_platform_engine.js'));

  console.log('A. Corrections status from PostgreSQL on every instance');
  const M = require(path.join(SERVER, 'samyak_v760_rbac_isolation_certs_and_sync_engine.js'));
  check('A1 refresh helper + final-status set exported', typeof M.refreshCorrectionsFromPgV12177 === 'function' && M.CORR_FINAL_STATUSES_V12177 instanceof Set);
  // Functional: instance B booted with CR-1 PENDING; PG says APPROVED (decided on instance A) and holds CR-2 raised on A.
  const st = M.STATE_V760.correctionsById;
  st.set('CR-T-0001', { requestId: 'CR-T-0001', status: 'PENDING', branch: 'RJ - Jaipur - Hathoj', fieldLabel: 'Branch Name Correction', category: 'Branch Name Correction' });
  const queries = [];
  const pool = { query: async (text, values) => {
    queries.push(String(text));
    if (/^\s*(UPDATE|INSERT|DELETE)/i.test(text)) throw new Error('write attempted');
    const rows = [
      { request_id: 'CR-T-0001', status: 'APPROVED', reviewed_by: 'Monika', review_remarks: 'ok' },
      { request_id: 'CR-T-0002', status: 'PENDING', branch: 'RJ - Jaipur - Sodala', field_label: 'Course Name', category: 'Course Correction', requester_email: 'c.t@example.com' }
    ];
    return { rows: values && values.length ? rows.filter((r) => r.request_id === values[0]) : rows };
  } };
  await M.refreshCorrectionsFromPgV12177(pool, { force: true });
  check('A2 approved on another instance → no longer Pending here', st.get('CR-T-0001').status === 'APPROVED' && st.get('CR-T-0001').reviewedBy === 'Monika');
  check('A3 raised on another instance → visible here', Boolean(st.get('CR-T-0002')) && st.get('CR-T-0002').status === 'PENDING');
  check('A4 refresh is read-only (SELECT only, no auto-approve write)', queries.length > 0 && queries.every((q) => /^\s*SELECT/i.test(q)));
  const before = queries.length;
  await M.refreshCorrectionsFromPgV12177(pool, {});
  check('A5 list refresh throttled to once per 15 s per instance', queries.length === before);
  await M.refreshCorrectionsFromPgV12177(pool, { force: true, requestId: 'CR-T-0001' });
  check('A6 approve/verify/reject re-reads that one request first (forced, by id)', /WHERE request_id = \$1/.test(queries[queries.length - 1]) && /refreshCorrectionsFromPgV12177\(pool, \{ force: true, requestId: reqId \}\)/.test(v760Src));
  check('A7 an already-decided correction answers 409 alreadyDecided — never applied twice',
    /CORR_FINAL_STATUSES_V12177\.has\(String\(hit\.status \|\| ''\)\.toUpperCase\(\)\)/.test(v760Src) && /status\(409\)\.json\(\{ ok: false, alreadyDecided: true/.test(v760Src) &&
    ['APPROVED', 'APPLIED', 'REJECTED', 'APPLIED_BY_OWNER_V12163'].every((s) => M.CORR_FINAL_STATUSES_V12177.has(s)) && !M.CORR_FINAL_STATUSES_V12177.has('PENDING') && !M.CORR_FINAL_STATUSES_V12177.has('REOPENED_V12163'));
  check('A8 GET /api/v76/corrections refreshes before listing (kill switch SAMYAK_V12177_CORR_REFRESH=0)',
    /if \(STATE_V760\.tablesReady\) await refreshCorrectionsFromPgV12177\(poolCorrV12177\)/.test(v760Src) && /SAMYAK_V12177_CORR_REFRESH === '0'/.test(v760Src));
  check('A9 Corrections screen reloads (cache cleared) when the server says already decided — built file and source match',
    [v700Src, v700Cli].every((s) => /if \(r && r\.alreadyDecided\) \{ try \{ __smykShortTtlCacheV1064\.clear\(\);/.test(s)));
  st.delete('CR-T-0001'); st.delete('CR-T-0002');

  console.log('B. Tasks hub');
  check('B1 Approve only on open corrections (PENDING / ACCOUNTS_VERIFIED)', /\(c\.canApproveDataNow \|\| c\.canApproveCmdMoneyNow\) && \(String\(c\.status\)\.includes\('PENDING'\) \|\| c\.status === 'ACCOUNTS_VERIFIED'\)/.test(tasksSrc));
  check('B2 open corrections listed first; already-decided reply reloads the list', /\.sort\(\(x, y\) => Number\(openV12177\(y\)\) - Number\(openV12177\(x\)\)\)/.test(tasksSrc) && /if \(res\.ok \|\| res\.alreadyDecided\) refresh\(stage\)/.test(tasksSrc));
  check('B3 empty Onboarding tab shows last 14 days decided joiners, read-only, same redacted API', /data-onb-recent-v12177/.test(tasksSrc) && /\/api\/v12143\/onboarding\/queue\?scope=all/.test(tasksSrc) && /14 \* 86400000/.test(tasksSrc) && !/monthlySalary|salaryRs|ctc/i.test(tasksSrc.slice(tasksSrc.indexOf('data-onb-recent-v12177'), tasksSrc.indexOf('data-onb-recent-v12177') + 1800)));

  console.log('C. Pulse punch bar');
  check('C1 drag handle + fold button + saved position/fold state', /data-q="drag"/.test(pulseSrc) && /data-q="min"/.test(pulseSrc) && /s173_quick_pos_v12177/.test(pulseSrc) && /s173_quick_min_v12177/.test(pulseSrc));
  check('C2 drag clamps inside the window and a tap (< 6 px) still opens', /function clampBarV12177/.test(pulseSrc) && /< 6\) return;/.test(pulseSrc) && /else if \(typeof onTap === 'function'\) onTap\(\)/.test(pulseSrc));
  check('C3 handle is a 44 px touch target; folded button is 48 px round', /\.s173-qdrag \{[^}]*min-height: 44px/.test(pulseCss) && /\.s173-qbtn--round \{ width: 48px; height: 48px/.test(pulseCss));
  check('C4 punch still opens the Pulse screen (no punch logic changed)', /bar\.querySelector\('\[data-q="punch"\]'\)\.onclick = function \(\) \{ openPulse\(\{ autoStart: false \}\); \};/.test(pulseSrc));
  // Merged after v12.1.73a (Kanha launcher fix) and v12.1.74 (C3b punch-strip stacking).
  const deskRule = (pulseCss.match(/@media \(min-width: 821px\) \{\s*\.s173-quick \{([^}]*)\}/) || [])[1] || '';
  const phoneRule = (pulseCss.match(/@media \(max-width: 820px\) \{\s*\.s173-quick \{([^}]*)\}/) || [])[1] || '';
  const minRule = (pulseCss.match(/\.s173-quick\.s173-quick--min \{([^}]*)\}/) || [])[1] || '';
  check('C5 default (not dragged) place is still v12.1.73a: desktop right 196 px, phone right 140 px; the fold keeps that right edge',
    /right: 196px/.test(deskRule) && /right: 140px/.test(phoneRule) && !/right:/.test(minRule) && !/(^|[^-])(left|top):\s*\d/.test(minRule), `desk=${deskRule} phone=${phoneRule} min=${minRule}`);
  check('C6 bar is placed from the saved spot only when one was saved (no saved spot → CSS default place)',
    /if \(!p \|\| typeof p\.x !== 'number' \|\| typeof p\.y !== 'number'\) return;/.test(pulseSrc));
  const fixJs = read(path.join(V260, 'samyak-v12174-ui-fix.js'));
  check('C7 v12.1.74 C3b stacks Kanha / page room above the strip only while it is docked (a dragged strip does not lift Kanha)',
    /const docked = Boolean\(q && !q\.style\.left && !q\.style\.top\);/.test(fixJs) && /const shown = Boolean\(docked && /.test(fixJs) &&
    /window\.measureQuickStripV12174\(\)/.test(pulseSrc));

  console.log('D. Student ID or mobile hint');
  const m = hintSrc.match(/var ID_OR_MOBILE_V12177 = (\{ test: function \(v\) \{[\s\S]*?\} \});/);
  let T = null; try { T = m ? vm.runInNewContext('(' + m[1] + ')') : null; } catch (e) { T = null; }
  check('D1 ID-or-mobile rule extracted', Boolean(T && typeof T.test === 'function'));
  if (T) {
    check('D2 Student ID 2612-28919 accepted', T.test('2612-28919') === '');
    check('D3 10-digit mobile / +91 mobile accepted', T.test('9876543210') === '' && T.test('+91 98765 43210') === '');
    check('D4 junk still flagged', T.test('12345') !== '' && T.test('1234567890') !== '');
  }
  check('D5 rule chosen when the box mentions both an ID and a mobile', hintSrc.includes("if (RULES[0].re.test(key) && /(enrol|student.?id|\\d{4}-\\d{4,6})/i.test(key)) return ID_OR_MOBILE_V12177;"));
  check('D6 hint goes under a flex row, not inside it', /function hintAnchorV12177\(el\)/.test(hintSrc) && /anchor\.insertAdjacentElement\('afterend', hint\)/.test(hintSrc));

  console.log('E. Session last_seen');
  check('E1 last_seen touched at most every 5 min per session, fire-and-forget, ACTIVE only',
    /function touchSessionLastSeenV12177\(pool, tokenHash\)/.test(platSrc) && /now - prev < 300000/.test(platSrc) && /UPDATE samyak_user_sessions SET last_seen = NOW\(\) WHERE token_hash = \$1 AND status = 'ACTIVE'/.test(platSrc) && /\.catch\(\(\) => \{\}\);\n\}/.test(platSrc));
  check('E2 touched only after the REPLACED check (a closed session is never revived)', /code: 'SESSION_REPLACED'[\s\S]{0,260}\}\n\s+touchSessionLastSeenV12177\(pool, th\);/.test(platSrc));

  console.log('G. Certificate Sheet → PostgreSQL direct import (TKT-2026-1182 / 1186)');
  process.env.DISABLE_BG_WORKERS = '1';
  const CI = require(path.join(SERVER, 'samyak_v12177_cert_sheet_import.js'));
  const ssot = require(path.join(SERVER, 'samyak_v1218_canonical_ssot_sync_engine.js'));
  const ssotSrc = read(path.join(SERVER, 'samyak_v1218_canonical_ssot_sync_engine.js'));
  const gasSrc = read(path.join(REPO, 'gas', 'SamyakV335CanonicalSync.js'));
  check('G1 switch: default dryrun; on / off parsed; window clamped',
    CI.importModeV12177({}) === 'dryrun' && CI.importModeV12177({ SAMYAK_CERT_SHEET_IMPORT_V12177: 'on' }) === 'on' &&
    CI.importModeV12177({ SAMYAK_CERT_SHEET_IMPORT_V12177: 'off' }) === 'off' && CI.importModeV12177({ SAMYAK_CERT_SHEET_IMPORT_V12177: 'yes please' }) === 'dryrun' &&
    CI.importWindowV12177({}) === 300 && CI.importWindowV12177({ SAMYAK_CERT_SHEET_IMPORT_WINDOW: '5' }) === 20 && CI.importWindowV12177({ SAMYAK_CERT_SHEET_IMPORT_WINDOW: '99999' }) === 2000);
  const row = (eid, name, extra) => { const c = new Array(31).fill(''); c[1] = '16/12/2026 11:05:00'; c[3] = eid; c[4] = 'Advanced Excel'; c[5] = name; c[17] = 'RJ - Jaipur - Hathoj'; Object.assign(c, extra || {}); return c; };
  const m1 = CI.mapSheetRowV12177(row('2611-28001', 'Student A'), 970);
  check('G2 cert_uid = SMYK_<row>_<enrolment> — the same key GAS getLiveCanonicalSyncDeltaV335 / the legacy pull use',
    m1.cert && m1.cert.certUid === 'SMYK_970_2611-28001' && m1.cert.sheetKey === 'SMYK' && m1.cert.rowNumber === 970 &&
    gasSrc.includes("certUid: 'SMYK_' + rn + '_' + (eid ||") && m1.cert.importedBy === 'SHEET_DIRECT_V12177');
  check('G3 no-ID rows and the portal\'s own write-through rows are never imported; blank rows ignored',
    CI.mapSheetRowV12177(row('', 'Only Name'), 971).skip === 'NO_ENROLMENT_ID' &&
    CI.mapSheetRowV12177(row('2611-28002', 'B', { 30: 'Submitted (PORTAL_V1218)' }), 972).skip === 'PORTAL_WRITE_THROUGH_ROW' &&
    CI.mapSheetRowV12177(new Array(31).fill(''), 973).skip === 'BLANK');
  const t1 = CI.parseSheetTimestampMsV12177('16/12/2026 11:05:00');
  const t2 = CI.parseSheetTimestampMsV12177('15-Dec-2026');
  check('G4 Sheet timestamps (dd/MM/yyyy HH:mm:ss, dd-MMM-yyyy) read as IST; junk → 0',
    new Date(t1 + 19800000).toISOString() === '2026-12-16T11:05:00.000Z' && new Date(t2 + 19800000).toISOString() === '2026-12-15T00:00:00.000Z' &&
    CI.parseSheetTimestampMsV12177('soon') === 0);
  // Mock PG: rows already present for several guards.
  const pgRows = [
    { cert_uid: 'SMYK_960_2608-11111', sheet_key: 'SMYK', row_number: 960, eid: '2608-11111', course: 'advanced excel', queue_stage: 'ADMIN_QUEUE', ts: '15-Dec-2026' },
    { cert_uid: 'SMYK_961_2608-99999', sheet_key: 'SMYK', row_number: 961, eid: '2608-99999', course: 'tally', queue_stage: 'ISSUED', ts: '' },
    { cert_uid: 'SMYK_940_2608-22222', sheet_key: 'SMYK', row_number: 940, eid: '2608-22222', course: 'advanced excel', queue_stage: 'ISSUED', ts: '16/12/2026 11:05:00' },
    { cert_uid: 'SMYK-CERT-LIVE-123456', sheet_key: 'SMYK', row_number: 0, eid: '2608-33333', course: 'advanced excel', queue_stage: 'BRANCH_QUEUE', ts: '' }
  ];
  const gq = [];
  const gPool = { query: async (text) => { gq.push(String(text)); if (!/^\s*(\/\*[^*]*\*\/\s*)?SELECT/i.test(text)) throw new Error('write attempted'); return { rows: pgRows }; } };
  const sheetRows = [
    { rowNumber: 960, cells: row('2608-11111', 'Already') },          // same uid → skip
    { rowNumber: 961, cells: row('2608-11112', 'Edited ID') },        // row number held by another SMYK row → skip
    { rowNumber: 975, cells: row('2608-22222', 'Shifted row') },      // same enrolment+course+timestamp → skip
    { rowNumber: 976, cells: row('2608-33333', 'Filed in portal') },  // open portal application same course → skip
    { rowNumber: 977, cells: row('2611-28001', 'New A') },            // new
    { rowNumber: 978, cells: row('2611-28001', 'New A again') },      // same application twice in the Sheet → skip
    { rowNumber: 979, cells: row('2611-28003', 'New B', { 4: 'Tally Prime' }) } // new
  ];
  sheetRows[5].cells[1] = sheetRows[4].cells[1];
  const plan = await CI.planCertSheetImportV12177(gPool, sheetRows);
  check('G5 plan inserts only the 2 genuinely new applications; every duplicate guard fires',
    plan.toInsert.map((c) => c.rowNumber).join(',') === '977,979' && plan.skipped.ALREADY_IN_PG === 1 && plan.skipped.ROW_NUMBER_ALREADY_IN_PG === 1 &&
    plan.skipped.SAME_APPLICATION_IN_PG === 1 && plan.skipped.OPEN_APPLICATION_IN_PG === 1 && plan.skipped.DUPLICATE_IN_SHEET === 1, JSON.stringify(plan.skipped));
  check('G6 plan is one read-only SELECT on mumbai_certificates_v34', gq.length === 1 && /FROM mumbai_certificates_v34/.test(gq[0]));
  const upserts = [];
  const fakeUpsert = async (pool, c, o) => { upserts.push({ c, o }); return { ok: true, certUid: c.certUid }; };
  const dry = await CI.runCertSheetImportV12177(gPool, { sheetRows, upsertCert: fakeUpsert, dryRun: false, env: {} });
  check('G7 default (dryrun) mode never writes, even when a real run is asked for', dry.ok && dry.dryRun === true && dry.wouldImport === 2 && dry.imported === 0 && upserts.length === 0);
  const off = await CI.runCertSheetImportV12177(gPool, { sheetRows, upsertCert: fakeUpsert, env: { SAMYAK_CERT_SHEET_IMPORT_V12177: 'off' } });
  check('G8 off mode does nothing', off.skipped === true && off.reason === 'SWITCH_OFF' && upserts.length === 0);
  const live = await CI.runCertSheetImportV12177(gPool, { sheetRows, upsertCert: fakeUpsert, dryRun: false, env: { SAMYAK_CERT_SHEET_IMPORT_V12177: 'on' } });
  check('G9 on mode inserts through the existing upsert with fromSheet:true + skipWriteThrough:true (no Sheet write-back)',
    live.ok && live.dryRun === false && live.imported === 2 && upserts.length === 2 && upserts.every((u) => u.o.fromSheet === true && u.o.skipWriteThrough === true));
  check('G10 summary carries counts and row numbers only (no names / phones / e-mails)', !/New A|New B|Hathoj|@/.test(JSON.stringify(live)));
  // Real upsert, Sheet-sourced: SAMYAK_SHEET_TO_PG_NEW_ROWS=0 blocks the insert; an existing uid is never rewritten.
  const realQ = [];
  const realPool = { query: async (text) => { realQ.push(String(text)); return { rows: [] }; } };
  const blockPool = { query: async (text) => { if (/^\s*(INSERT|UPDATE|DELETE)/i.test(text)) throw new Error('write attempted'); return { rows: [] }; } };
  const prevNew = process.env.SAMYAK_SHEET_TO_PG_NEW_ROWS; const prevRev = process.env.SAMYAK_SHEET_TO_PG_REVERSE_SYNC;
  process.env.SAMYAK_SHEET_TO_PG_NEW_ROWS = '0'; delete process.env.SAMYAK_SHEET_TO_PG_REVERSE_SYNC;
  const blocked = await CI.runCertSheetImportV12177(blockPool, { sheetRows, upsertCert: ssot.upsertCanonicalCertificateV1218, dryRun: false, env: { SAMYAK_CERT_SHEET_IMPORT_V12177: 'on' } });
  check('G11 SAMYAK_SHEET_TO_PG_NEW_ROWS=0 still blocks the insert (existing integrity switch respected)',
    blocked.ok && blocked.wouldImport > 0 && blocked.blockedBySwitch === blocked.wouldImport && blocked.imported === 0 && blocked.failed === 0, JSON.stringify(blocked));
  if (prevNew === undefined) delete process.env.SAMYAK_SHEET_TO_PG_NEW_ROWS; else process.env.SAMYAK_SHEET_TO_PG_NEW_ROWS = prevNew;
  if (prevRev !== undefined) process.env.SAMYAK_SHEET_TO_PG_REVERSE_SYNC = prevRev;
  const ins = await ssot.upsertCanonicalCertificateV1218(realPool, CI.mapSheetRowV12177(row('2611-28009', 'C'), 990).cert, { skipWriteThrough: true, fromSheet: true });
  check('G12 a new Sheet row goes in via INSERT … ON CONFLICT (cert_uid) with key SMYK_990_2611-28009',
    ins.ok && ins.certUid === 'SMYK_990_2611-28009' && realQ.some((q) => /INSERT INTO mumbai_certificates_v34/.test(q) && /ON CONFLICT \(cert_uid\)/.test(q)));
  // Sheet read: ranges, read-only GET, 403 → needsShare.
  const urls = [];
  const helper = { getGoogleSaTokenDirectV12138: async () => ({ ok: true, token: 'tkn' }) };
  const okFetch = async (url, o) => { urls.push({ url, method: (o && o.method) || 'GET' }); const isIds = /D1%3AF/.test(url);
    return { ok: true, status: 200, json: async () => ({ values: isIds ? new Array(1000).fill(['x']) : [row('2611-28001', 'A')] }) }; };
  const tail = await CI.readCertSheetTailV12177({ env: {}, fetchImpl: okFetch, googleHelper: helper });
  check('G13 reads D:F to find the last row, then only the bottom window A:AE (GET only)',
    tail.ok && tail.lastRow === 1000 && tail.startRow === 701 && urls.length === 2 && urls.every((u) => u.method === 'GET') &&
    decodeURIComponent(urls[1].url).includes("'Smyk Certificate'!A701:AE1000") && urls[0].url.includes(CI.CERT_SHEET_ID_DEFAULT_V12177));
  const denied = await CI.readCertSheetTailV12177({ env: {}, fetchImpl: async () => ({ ok: false, status: 403 }), googleHelper: helper });
  check('G14 workbook not shared with the service account → needsShare (no crash)', !denied.ok && denied.needsShare === true && denied.error === 'SHEET_HTTP_403');
  // Routes: CMD only; a real run needs the switch at on.
  const handlers = {};
  const fakeApp = { get: (p, h) => { handlers['GET ' + p] = h; }, post: (p, h) => { handlers['POST ' + p] = h; } };
  CI.mountCertSheetImportRoutesV12177(fakeApp, { getPool: () => gPool, upsertCert: fakeUpsert });
  const mkRes = () => { const r = { code: 200, body: null, set() { return r; }, status(c) { r.code = c; return r; }, json(b) { r.body = b; return r; } }; return r; };
  const r1 = mkRes(); await handlers['GET /api/v12177/cert-sheet-import/status']({ samyakVerifiedEmail: 'someone@example.com' }, r1);
  const prevCmd = process.env.CMD_EMAIL; process.env.CMD_EMAIL = 'cmd.test@example.com';
  const r2 = mkRes(); await handlers['POST /api/v12177/cert-sheet-import/run']({ samyakVerifiedEmail: 'cmd.test@example.com', body: { dryRun: false } }, r2);
  if (prevCmd === undefined) delete process.env.CMD_EMAIL; else process.env.CMD_EMAIL = prevCmd;
  check('G15 routes are CMD-only (verified cookie identity) and a real run is refused (409) unless the switch is on',
    r1.code === 403 && r2.code === 409 && r2.body && r2.body.code === 'CERT_SHEET_IMPORT_NOT_ON');
  check('G16 v1218 engine mounts the importer with the canonical upsert and shows its status on /api/health/parity',
    /certSheetImportV12177\.mountCertSheetImportRoutesV12177\(app, \{ getPool, upsertCert: upsertCanonicalCertificateV1218 \}\)/.test(ssotSrc) &&
    /certSheetImportV12177: certSheetImportV12177\.publicStatusV12177\(\)/.test(ssotSrc));
  check('G17 the GAS delta rejection (success:false) is no longer reported as "0 certificates, ok"',
    /body\.success === false \|\| body\.ok === false\) && !Array\.isArray\(delta\.certificates\)/.test(ssotSrc) && /throw new Error\(`GAS bridge rejected:/.test(ssotSrc));
  check('G18 background pass: every 5 min, active-revision leader only, skipped when off / tests / DISABLE_BG_WORKERS',
    /isActiveRevisionWorkerLeaderV12136\(pool\)/.test(read(path.join(SERVER, 'samyak_v12177_cert_sheet_import.js'))) && /INTERVAL_MS_V12177 = 5 \* 60 \* 1000/.test(read(path.join(SERVER, 'samyak_v12177_cert_sheet_import.js'))));

  console.log('H. Mamta\'s branches are pure franchise, not JV (CMD 18-Dec-2026: "Yes, everywhere")');
  const BM = require(path.join(SERVER, 'samyak_v12163_branch_master.js'));
  const RY = require(path.join(SERVER, 'samyak_v12164_royalty_engine.js'));
  check('H1 branch types: JV_MAMTA is no longer a type anyone can set; a stored JV_MAMTA reads as FRANCHISE',
    !BM.OWNERSHIP_TYPES_V12163.includes('JV_MAMTA') && BM.OWNERSHIP_TYPES_V12163.includes('JV_ARPITA') && BM.ownershipTypeOfV12177('JV_MAMTA') === 'FRANCHISE' &&
    BM.ownershipTypeOfV12177('JV_ARPITA') === 'JV_ARPITA');
  const hv = BM.buildViewsV12163([
    { branch_code: 'MA1', branch_name: 'RJ - Test - Mamta Pre', ownership_type: 'JV_MAMTA', status: 'ACTIVE' },
    { branch_code: 'MA2', branch_name: 'RJ - Test - Mamta Post', ownership_type: 'FRANCHISE', ownership_group: 'Mamta Owned', status: 'ACTIVE' },
    { branch_code: 'AR1', branch_name: 'HR - Test - Arpita', ownership_type: 'JV_ARPITA', status: 'ACTIVE' },
    { branch_code: 'FR1', branch_name: 'UP - Test - Franchise', ownership_type: 'FRANCHISE', ownership_group: 'Partner', status: 'ACTIVE' },
    { branch_code: 'BO1', branch_name: 'RJ - Test - Brand', ownership_type: 'BRAND_OWNED', status: 'ACTIVE' }
  ]);
  const hRow = (n) => hv.canonicalRows.find((c) => c.canonical === n) || {};
  check('H2 Mamta\'s centre classifies Franchise before and after the migration (own group, never JV)',
    ['RJ - Test - Mamta Pre', 'RJ - Test - Mamta Post'].every((n) => hRow(n).ownershipType === 'FRANCHISE' && hRow(n).ownerGroup === 'MAMTA' &&
      hv.franchiseSetLow.includes(n.toLowerCase()) && hv.mamtaGroupSetLow.includes(n.toLowerCase()) && !hv.jvSetLow.includes(n.toLowerCase()) &&
      !hv.jvNames.includes(n) && !hv.boSetLow.includes(n.toLowerCase()) && !hv.jvArpitaSetLow.includes(n.toLowerCase())) &&
    hRow('HR - Test - Arpita').ownershipType === 'JV_ARPITA' && hv.jvNames.includes('HR - Test - Arpita') && !hv.mamtaGroupSetLow.includes('up - test - franchise'));
  const snap = JSON.parse(read(path.join(SERVER, 'branch_master_snapshot_v12163.json')));
  BM.applyViewsV12163(BM.buildViewsV12163(snap.rows), 'SNAPSHOT');
  const storedMamta = snap.rows.filter((r) => r.ownership_type === 'JV_MAMTA');
  check('H3 every stored Mamta row (cold-start snapshot of PostgreSQL branches) classifies Franchise',
    storedMamta.length >= 5 && storedMamta.every((r) => BM.ownershipTypeForV12177(r.branch_name) === 'FRANCHISE' && BM.isMamtaGroupV12177(r.branch_code) && !BM.isArpitaJvV12163(r.branch_name)) &&
    !BM.LIVE_V12163.jvNames.some((n) => storedMamta.some((r) => BM.keyOfV12163(r.canonical_branch) === BM.keyOfV12163(n))), storedMamta.length);
  const v700Eng = require(path.join(SERVER, 'samyak_v700_apple_os_engine.js'));
  const v700SrvSrc = read(path.join(SERVER, 'samyak_v700_apple_os_engine.js'));
  const loginOf = (re) => { const m = v700SrvSrc.match(re); return m ? m[1] : ''; };
  const mamtaLogin = loginOf(/const isMamta = !safeOverrideRole && \(email === '([^']+)'/);
  const arpitaLogin = loginOf(/const isArpita = !safeOverrideRole && email === '([^']+)'/);
  const mamtaFive = v700Eng.MAMTA_BRANCH_BENCHMARKS_V700.map((x) => x.branch);
  const mv = mamtaLogin ? v700Eng.classifyViewerAccessV700(mamtaLogin, '', mamtaLogin) : {};
  const groupNorm = new Set(BM.LIVE_V12163.canonicalRows.filter((c) => c.ownerGroup === 'MAMTA').map((c) => BM.normKeyV12163(c.canonical)));
  check('H4 Mamta\'s login keeps exactly her 5 centres (same list, same Audit role, not re-flagged), all of them her Franchise group',
    mamtaFive.length === 5 && JSON.stringify(mv.allowedBranches) === JSON.stringify(mamtaFive) && mv.isMamta === true && mv.isAudit === true && mv.isPartner === false &&
    mamtaFive.every((b) => groupNorm.has(BM.normKeyV12163(b))) &&
    // the group may also hold the legacy bare 'ALWAR' code row (canonical 'RJ - Alwar (…)'), nothing else
    Array.from(groupNorm).every((k) => mamtaFive.some((b) => BM.normKeyV12163(b) === k) || k === 'rjalwar'), JSON.stringify({ n: (mv.allowedBranches || []).length, group: groupNorm.size }));
  const av = arpitaLogin ? v700Eng.classifyViewerAccessV700(arpitaLogin, '', arpitaLogin) : {};
  const fee = require(path.join(SERVER, 'samyak_fee_ack_compliance_gate.js'));
  check('H5 no crossover: none of Mamta\'s centres is Brand-Owned / HO / Arpita; Arpita\'s login gets none of them',
    mamtaFive.every((b) => !BM.isBrandOwnedOrHoV12163(b) && !BM.isArpitaJvV12163(b) && !v700Eng.isBrandOwnedBranchV871(b) && !fee.isStrictBrandOwnedFeeEntity(b)) &&
    Array.isArray(av.allowedBranches) && av.allowedBranches.length === 4 && !av.allowedBranches.some((b) => groupNorm.has(BM.normKeyV12163(b))) &&
    !BM.LIVE_V12163.boNames.some((b) => groupNorm.has(BM.normKeyV12163(b))));
  const R169 = require(path.join(SERVER, 'samyak_v12169_release_engine.js'));
  const mamtaResolvable = mamtaFive.filter((b) => BM.isMamtaGroupV12177(b));
  check('H6 the partner wall stays: staff scoped to Mamta\'s centres are walled off HO tools; Brand-Owned staff are not',
    mamtaResolvable.length >= 4 && R169.jvOrPartnerV12169({ email: 'mamta.staff@example.test', realEmail: 'mamta.staff@example.test', raw: { allowedBranches: mamtaResolvable } }) === true &&
    R169.jvOrPartnerV12169({ email: 'bo.staff@example.test', realEmail: 'bo.staff@example.test', raw: { allowedBranches: BM.LIVE_V12163.boNames.slice(0, 2) } }) === false &&
    mamtaResolvable.every((b) => BM.LIVE_V12163.partnerGroupWallSetLow.has(BM.keyOfV12163(b))));
  const v168Src = read(path.join(SERVER, 'samyak_v12168_release_engine.js'));
  const serverJs = fs.readdirSync(SERVER).filter((f) => f.endsWith('.js'));
  const splitHits = serverJs.filter((f) => /mamta[^\n]{0,60}(50:50|50\/50|profit share)|(50:50|50\/50|profit share)[^\n]{0,60}mamta/i.test(read(path.join(SERVER, f))));
  check('H7 no JV split for Mamta: royalty applies to her centres (franchise), only Arpita\'s JV is exempt; monthly bills use the same rule',
    RY.isNoRoyaltyJvClassV12177('MAMTA_JV') === false && RY.isNoRoyaltyJvClassV12177('FRANCHISE') === false && RY.isNoRoyaltyJvClassV12177('ARPITA_JV') === true &&
    /NOT \$\{ry\.noRoyaltyJvSqlV12177\('center_class'\)\}/.test(v168Src) && !/center_class, ''\) !~\* 'JV'`/.test(v168Src) && splitHits.length === 0, splitHits.join(','));
  const truthOps = read(path.join(V260, 'samyak-v12163-truth-ops.js'));
  const agentsMd = read(path.join(REPO, 'AGENTS.md'));
  check('H8 labels: no "Mamta’s JV" type in the Branch Master screen; AGENTS.md says Mamta = Franchise',
    !/JV_MAMTA|Mamta’s JV/.test(truthOps) && /Mamta \(5 Franchise/.test(agentsMd) && !/Mamta \(5 JV\)/.test(agentsMd));
  const migSql = read(path.join(PORTAL, 'migrations', 'v12177', '001_mamta_branches_franchise.sql'));
  check('H9 stored classification change is a migration file only (NOT applied by any code path); no money table in it',
    /NOT APPLIED/.test(migSql) && !serverJs.some((f) => /migrations['"], ['"]v12177|migrations\/v12177/.test(read(path.join(SERVER, f)))) &&
    !/fee_receipts|cash|royalty_ledger|settlement|hisab|financial_ledger/i.test(migSql.split('\n').filter((l) => !l.startsWith('--')).join('\n')));

  console.log('F. Invariants');
  let diffNames = '';
  try { diffNames = execFileSync('git', ['diff', '--name-only', 'origin/main', '--', '.'], { cwd: REPO, encoding: 'utf8' }); } catch (_e) { diffNames = ''; }
  const changed = diffNames.split('\n').filter(Boolean);
  check('F1 no GAS file changed', !changed.some((f) => f.startsWith('gas/')));
  check('F2 no fee / cash / ledger / hisab / settlement / receipt engine changed',
    !changed.some((f) => /(fee_ledger|cash_ssot|hisab|settlement|custodian|receipt|sheet_outbox|v12119_canonical|v12132_cash)/i.test(f)), changed.join(','));
  const idx = read(path.join(SERVER, 'index.js'));
  check('F3 digital fee receipt pause untouched', !/SAMYAK_DIGITAL_FEE_RECEIPT_ENABLED\s*=\s*['"]?1/.test(idx));
  let bundlesOk = false;
  try { execFileSync(process.execPath, [path.join(PORTAL, 'scripts', 'build_boot_bundles_v12154.js'), '--check'], { cwd: PORTAL, encoding: 'utf8', stdio: 'pipe' }); bundlesOk = true; } catch (_e) { bundlesOk = false; }
  check('F4 boot bundles fresh', bundlesOk);

  console.log(`\nGate 195: ${pass}/${pass + fail} passed`);
  if (fail) { console.log('FAILED: ' + failures.join(' | ')); process.exit(1); }
  process.exit(0);
})().catch((e) => { console.error('Gate 195 crashed:', e && e.stack); process.exit(1); });
