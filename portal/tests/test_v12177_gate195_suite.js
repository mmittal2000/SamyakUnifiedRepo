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
 *     keeps exactly her 5 centres, no Brand-Owned / Arpita crossover, royalty applies (no JV split).
 *  I. Cash to HO / Bank Deposit reach the Exp tab + custodian Hisab tab (Sheets API v4): new entries only, backlog gated,
 *     idempotent by id, row numbers stamped, retry with back-off, dry-run backlog report.
 *  J. Inbound Sheet → PG pull: a refused / unauthorized / success:false reply is an ERROR; the cursor is not advanced.
 *  K. Daily read-only portal ↔ Sheet ↔ Hisab mismatch check (count + ₹ per day per type) + CMD alert once a day.
 *  L. R38: a settlement is credited to the custodian's Hisab tab once, ever (PG claim keyed by form id, fail closed).
 *  M. R39: custodian balance cards read the live PG ledger; Custodian Spend is saved in PG before the Sheet.
 *  N. Branch label 'RJ - Alwar (Mamta JV)' → 'RJ - Alwar' (CMD yes): snapshot + migration 002 (not applied), old/new name same centre.
 *  O. Royalty on Mamta's franchise centres behind SAMYAK_V12177_MAMTA_ROYALTY (off default | preview | on): nothing saved
 *     until on, CMD-only read-only preview (count + ₹ per centre per month, undo), every other partner's bill unchanged.
 *  P. New custodian ledger rows reach the custodian's Hisab tab (Sheets API v4): claim in the push log shared with the R38
 *     gate, idempotent by id (whole token + same ₹), new rows only, backlog behind a switch + CMD-only read-only list.
 *  Q. Branch-cash submit saves the form row in PostgreSQL first; one idempotency key per form fill → a retry after a
 *     timeout returns the saved form instead of a second one.
 *  R. Parity watchdog "duplicate live receipts" leaves out ADM lumps the canonical ledger already drops.
 *  W. S-perf (18-Dec 500s on /api/v12146/leads/franchise/page and /api/v12166/sales/conversion): identical reads shared,
 *     badge counts cached 15 s / conversion 60 s, last good answer (stale: true) on a busy-database timeout instead of a
 *     500, READ ONLY transaction with SET LOCAL statement_timeout 6 s; franchise lead upsert retries once on a pool timeout.
 *     Files: v12146 sales cockpit, v12166 release, v854 franchise engines — none matches the F2 money-file pattern, so
 *     F2 / F2b / F2c / O10 need no change; W19 pins "no DDL / no index migration" for this fix.
 *  F2c: the R38/R39 money-path files may change only inside their v12177-R38/R39 marked regions; the branch-cash route,
 *       its duplicate guard (v12177-BCS) and the watchdog metric (v12177-DUP) likewise. */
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
  check('G17 the GAS delta rejection (success:false) is no longer reported as "0 certificates, ok" (v12.1.77 J: classified, cursor held)',
    /sheetTruthWatchV12177\.classifyGasDeltaReplyV12177\(\{ httpOk: resp\.ok, httpStatus: resp\.status, parsedOk, body \}\)/.test(ssotSrc) &&
    /if \(!verdict\.ok\) throw Object\.assign\(new Error\(verdict\.error\)/.test(ssotSrc) &&
    /GAS bridge rejected:/.test(read(path.join(SERVER, 'samyak_v12177_sheet_truth_watch.js'))));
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

  console.log('I. Cash to HO / Bank Deposit → Exp + custodian Hisab tab (financial_ledger_outbox worker)');
  const C2 = require(path.join(SERVER, 'samyak_v12177_cash_to_ho_sheet_sync.js'));
  const CL = require(path.join(SERVER, 'samyak_v12163_custodian_ledger.js'));
  const c2Src = read(path.join(SERVER, 'samyak_v12177_cash_to_ho_sheet_sync.js'));
  const capSrc = read(path.join(SERVER, 'samyak_v12116_capstone_os_engine.js'));
  const idxSrc = read(path.join(SERVER, 'index.js'));
  const FEES = CL.FEES_FORM_SHEET_ID_V12163; const HK = CL.HISAB_KITAB_SHEET_ID_V12163;
  check('I1 switches: worker on by default (off / dryrun parsed); backlog replay OFF by default; back-off 2,4,8… min capped at 6 h',
    C2.syncModeV12177({}) === 'on' && C2.syncModeV12177({ SAMYAK_V12177_CASH_TO_HO_SHEET_SYNC: 'off' }) === 'off' && C2.syncModeV12177({ SAMYAK_V12177_CASH_TO_HO_SHEET_SYNC: 'dryrun' }) === 'dryrun' &&
    C2.backlogReplayV12177({}) === false && C2.backlogReplayV12177({ SAMYAK_V12177_CASH_TO_HO_BACKLOG_REPLAY: 'on' }) === true &&
    C2.backoffMsV12177(1) === 120000 && C2.backoffMsV12177(2) === 240000 && C2.backoffMsV12177(3) === 480000 && C2.backoffMsV12177(20) === 6 * 3600000);
  check('I2 the Cash to HO route tags only NEW outbox rows (autoSheetSyncV12177) and nudges the worker after COMMIT; GAS never called',
    /entryKind: 'DEBIT_CASH_TO_HO',[\s\S]{0,400}autoSheetSyncV12177: 'v12\.1\.77'/.test(capSrc) &&
    /if \(client\) await client\.query\('COMMIT'\);[\s\S]{0,400}nudgeCashToHoSheetSyncV12177\(\)/.test(capSrc) &&
    !/callSubRpc|__SAMYAK_CALL_GAS|script\.google/.test(c2Src));
  check('I3 runs only on the active revision (ACTIVE_REVISION_SEQ lease) under a PG advisory lock; CMD-only routes',
    /startCashToHoSheetSyncV12177\(\{[\s\S]{0,200}isActiveRevisionWorkerLeaderV12136\(pool\)/.test(idxSrc) && /pg_try_advisory_lock\(\$1\)/.test(c2Src) &&
    /mountCashToHoSheetSyncRoutesV12177\(app, \{ getPool: \(\) => pool \}\)/.test(idxSrc) && /\(\$1::boolean OR \(o\.payload_json \? 'autoSheetSyncV12177'\)\)/.test(C2.CANDIDATES_SQL_V12177));
  const expHeader = ['Timestamp', 'Branch', 'Amount', 'Expense Head', 'Narration', 'Mode', 'Submitted By', 'Form ID', 'Paid To'];
  const hkHeader = ['Date', 'From / To', 'For Branch', 'Purpose Category', 'Narration', 'Amount Recd', 'Amount Spent', 'Balance', 'Checked'];
  const mkTabs = () => ({
    [`${FEES}|Exp`]: [expHeader.slice(), ['2026-12-17', 'RJ - Kota - Talwandi', 500, 'Utility', 'Bill [EXP-111111-001]', 'Cash', 'x', 'EXP-111111-001', 'Exp.']],
    [`${HK}|Krishna`]: [hkHeader.slice(), ['2026-12-11', 'Krishna', '', 'Fees to HO', 'Deposit in IDFC bank', 0, 30920, 281, ''], ['2026-12-18', 'Krishna', '', 'Fees to HO', 'cash deposit typed by hand', 0, 283, -2, '']],
    [`${HK}|Zahid`]: [hkHeader.slice(), ['2026-12-10', 'Branch', 'CO', 'RecdfromBranch', 'x', 5000, 0, 5000, 'YES']],
    [`${HK}|Shankar`]: [hkHeader.slice(), ['2026-12-10', 'Branch', 'CO', 'RecdfromBranch', 'x', 1000, 0, 1000, 'YES']],
    [`${HK}|Anand`]: [hkHeader.slice(), ['2026-12-10', 'Branch', 'CO', 'RecdfromBranch', 'x', 2000, 0, 2000, 'YES']]
  });
  const mkSheets = (tabs) => {
    const s = { tabs, appends: [], reads: 0, failAppend: false,
      async listTabs(id) { return { ok: true, titles: Object.keys(tabs).filter((k) => k.startsWith(id + '|')).map((k) => k.split('|')[1]) }; },
      async readValues(id, tab) { s.reads++; const v = tabs[id + '|' + tab]; return v ? { ok: true, values: v.map((r) => r.slice()) } : { ok: false, status: 404 }; },
      async append(id, tab, cols, row) { if (s.failAppend) return { ok: false, status: 503 }; s.appends.push({ id, tab, row }); tabs[id + '|' + tab].push(row); return { ok: true, row: tabs[id + '|' + tab].length }; } };
    return s;
  };
  const obx = (txn, cust, dest, amt, tagged, ymd) => ({ outbox_id: 'OBX-' + txn, ledger_txn_id: txn, sync_status: 'PENDING', created_at: `${ymd || '2026-12-18'}T06:00:00.000Z`,
    payload_json: Object.assign({ txnId: txn, entryKind: 'DEBIT_CASH_TO_HO', custodianKey: cust, destination: dest, amountRs: amt, utrOrSlipRef: 'UTR77', remarks: 'IDFC', createdAt: `${ymd || '2026-12-18'}T06:00:00.000Z` }, tagged ? { autoSheetSyncV12177: 'v12.1.77' } : {}) });
  const mkDb = (rows, opt = {}) => {
    const db = { outbox: new Map(rows.map((r) => [r.outbox_id, JSON.parse(JSON.stringify(r))])), stamps: [], writes: [], candParams: [], claims: 0 };
    db.pool = {
      async connect() { return { query: async (t) => (/pg_try_advisory_lock/.test(t) ? { rows: [{ ok: true }] } : { rows: [] }), release() {} }; },
      async query(text, params) {
        const t = String(text);
        if (/v12177-c2ho-candidates/.test(t)) { db.candParams.push(params);
          return { rows: Array.from(db.outbox.values()).filter((r) => ['PENDING', 'RETRY_V12177'].includes(r.sync_status) && (opt.ignoreSqlFilter || params[0] || r.payload_json.autoSheetSyncV12177)).map((r) => JSON.parse(JSON.stringify(r))) }; }
        if (/v12177-c2ho-backlog/.test(t)) return { rows: Array.from(db.outbox.values()).filter((r) => !r.payload_json.autoSheetSyncV12177 && r.sync_status !== 'SYNCED').map((r) => JSON.parse(JSON.stringify(r))) };
        if (opt.readOnly) throw new Error('write attempted: ' + t.slice(0, 60));
        if (/SET sync_status = 'CLAIMED_V12177'/.test(t)) { const r = db.outbox.get(params[0]); if (r && r.sync_status === params[1]) { r.sync_status = 'CLAIMED_V12177'; db.claims++; return { rows: [{ outbox_id: params[0] }] }; } return { rows: [] }; }
        if (/^UPDATE financial_ledger_outbox\s+SET payload_json = jsonb_set/.test(t.trim())) { const r = db.outbox.get(params[0]); r.payload_json.v12177 = Object.assign({}, r.payload_json.v12177 || {}, JSON.parse(params[1])); if (params[2]) r.sync_status = params[2]; db.writes.push(params[0]); return { rows: [], rowCount: 1 }; }
        if (/UPDATE custodian_ledger_v12163/.test(t)) { db.stamps.push(params); return { rows: [], rowCount: 1 }; }
        throw new Error('unexpected SQL: ' + t.slice(0, 80));
      }
    };
    return db;
  };
  const idRows = (vals, id) => vals.filter((r) => (r || []).some((c) => String(c).includes(id))).length;
  // I4–I6: new entries go, backlog stays; rows / columns / stamps.
  const tabsA = mkTabs(); const shA = mkSheets(tabsA);
  const dbA = mkDb([obx('HO-12116-NEWK1', 'KRISHNA', 'BANK_DEPOSIT', 35200, true), obx('HO-12116-NEWZ1', 'ZAHID', 'SHANKAR_HANDOVER', 1500, true), obx('HO-12116-OLDK1', 'KRISHNA', 'BANK_DEPOSIT', 283, false)]);
  const NOW = Date.parse('2026-12-18T10:00:00Z');
  const tA = await C2.runCashToHoSheetSyncTickV12177(dbA.pool, { env: {}, sheets: shA, now: NOW });
  const oldRow = dbA.outbox.get('OBX-HO-12116-OLDK1');
  check('I4 backlog NOT auto-sent: the pre-release (untagged) row is not selected, not claimed, not written; new rows are',
    dbA.candParams[0] && dbA.candParams[0][0] === false && oldRow.sync_status === 'PENDING' && !oldRow.payload_json.v12177 &&
    !shA.appends.some((a) => a.row.join('|').includes('HO-12116-OLDK1')) && tA.synced === 2 && tA.appended === 5, JSON.stringify(tA));
  const dbA2 = mkDb([obx('HO-12116-OLDK9', 'ANAND', 'BANK_DEPOSIT', 999, false)], { ignoreSqlFilter: true }); const shA2 = mkSheets(mkTabs());
  const tA2 = await C2.runCashToHoSheetSyncTickV12177(dbA2.pool, { env: {}, sheets: shA2, now: NOW });
  check('I5 belt and braces: even if the SQL returned a backlog row, the worker skips it while replay is off',
    shA2.appends.length === 0 && dbA2.claims === 0 && tA2.errors.BACKLOG_NOT_REPLAYED === 1);
  const k1 = dbA.outbox.get('OBX-HO-12116-NEWK1'); const z1 = dbA.outbox.get('OBX-HO-12116-NEWZ1');
  const kRow = tabsA[`${HK}|Krishna`][k1.payload_json.v12177.done.hisab.row - 1];
  const zCr = tabsA[`${HK}|Shankar`][z1.payload_json.v12177.done.shankar.row - 1];
  const eRow = tabsA[`${FEES}|Exp`][k1.payload_json.v12177.done.exp.row - 1];
  check('I6 same columns as the Sheet: Exp (date, CO, ₹, head, narration [id], Cash, Form ID); Hisab debit in Spent, Shankar credit in Recd, running balance',
    eRow[0] === '2026-12-18' && eRow[1] === 'CO' && eRow[2] === 35200 && /^Cash to HO – Bank Deposit$/.test(eRow[3]) && /\[HO-12116-NEWK1\]$/.test(eRow[4]) && eRow[5] === 'Cash' && eRow[7] === 'HO-12116-NEWK1' &&
    kRow[6] === 35200 && kRow[5] === '' && kRow[7] === -2 - 35200 && kRow[3] === 'Fees to HO' && /\[HO-12116-NEWK1\]$/.test(kRow[4]) &&
    zCr[5] === 1500 && zCr[6] === '' && zCr[7] === 2500 && /Zahid \(Cash to HO\)/.test(zCr[1]), JSON.stringify({ eRow, kRow, zCr }));
  check('I7 Sheet row numbers stamped back: outbox SYNCED with done.exp / done.hisab / done.shankar rows; custodian ledger DR-<id> + Shankar auto-credit',
    k1.sync_status === 'SYNCED' && z1.sync_status === 'SYNCED' && k1.payload_json.v12177.done.exp.row > 1 && k1.payload_json.v12177.done.hisab.tab === 'Krishna' &&
    dbA.stamps.some((p) => p[0] === 'DR-HO-12116-NEWK1' && p[1] === 'Krishna' && p[2] === k1.payload_json.v12177.done.hisab.row) &&
    dbA.stamps.some((p) => p[0] === 'SHANKAR-AUTO-CR-HO-12116-NEWZ1' && p[1] === 'Shankar' && p[2] === z1.payload_json.v12177.done.shankar.row));
  // I8 idempotent: the same id delivered again (lost stamp / re-queued) → no second row anywhere; existing rows stamped.
  const firstRows = JSON.stringify(k1.payload_json.v12177.done);
  k1.sync_status = 'PENDING'; delete k1.payload_json.v12177;
  const appendsBefore = shA.appends.length;
  const tA3 = await C2.runCashToHoSheetSyncTickV12177(dbA.pool, { env: {}, sheets: shA, now: NOW + 60000 });
  const k1b = dbA.outbox.get('OBX-HO-12116-NEWK1');
  check('I8 idempotent append: same id twice → exactly one row per tab; the second pass only finds and stamps it',
    shA.appends.length === appendsBefore && tA3.alreadyOnSheet === 2 && k1b.sync_status === 'SYNCED' &&
    k1b.payload_json.v12177.done.exp.row === JSON.parse(firstRows).exp.row && k1b.payload_json.v12177.done.hisab.row === JSON.parse(firstRows).hisab.row &&
    idRows(tabsA[`${FEES}|Exp`], 'HO-12116-NEWK1') === 1 && idRows(tabsA[`${HK}|Krishna`], 'HO-12116-NEWK1') === 1 && idRows(tabsA[`${HK}|Shankar`], 'HO-12116-NEWZ1') === 1);
  check('I9 id search matches whole ids only (HO-12116-AB does not match HO-12116-ABC)',
    C2.findRowWithIdV12177([['h'], ['x [HO-12116-ABC]']], 'HO-12116-AB') === 0 && C2.findRowWithIdV12177([['h'], ['x [HO-12116-ABC]']], 'HO-12116-ABC') === 2);
  // I10 replay on: backlog row with a hand-typed twin is held; one without a twin is written.
  const tabsR = mkTabs(); const shR = mkSheets(tabsR);
  const dbR = mkDb([obx('HO-12116-OLDK1', 'KRISHNA', 'BANK_DEPOSIT', 283, false), obx('HO-12116-OLDA1', 'ANAND', 'BANK_DEPOSIT', 999, false)]);
  const tR = await C2.runCashToHoSheetSyncTickV12177(dbR.pool, { env: { SAMYAK_V12177_CASH_TO_HO_BACKLOG_REPLAY: 'on' }, sheets: shR, now: NOW });
  const heldRow = dbR.outbox.get('OBX-HO-12116-OLDK1');
  check('I10 replay switch on: backlog row with a same-amount hand-typed Hisab row (±2 days) is HELD (not written, retried in 6 h); a clean one is written',
    dbR.candParams[0][0] === true && tR.held === 1 && heldRow.sync_status === 'PENDING' && /POSSIBLE_MANUAL_TWIN Krishna row 3/.test(heldRow.payload_json.v12177.lastError) &&
    Date.parse(heldRow.payload_json.v12177.nextAttemptAt) === NOW + 6 * 3600000 && !shR.appends.some((a) => a.row.join('|').includes('OLDK1')) && shR.appends.length === 2 &&
    dbR.outbox.get('OBX-HO-12116-OLDA1').sync_status === 'SYNCED', JSON.stringify(tR));
  // I11 retry with back-off, then DEAD_LETTER.
  const shF = mkSheets(mkTabs()); shF.failAppend = true;
  const dbF = mkDb([obx('HO-12116-FAIL1', 'KRISHNA', 'BANK_DEPOSIT', 100, true), obx('HO-12116-FAIL9', 'KRISHNA', 'BANK_DEPOSIT', 101, true)]);
  dbF.outbox.get('OBX-HO-12116-FAIL9').payload_json.v12177 = { attempts: 9 };
  await C2.runCashToHoSheetSyncTickV12177(dbF.pool, { env: {}, sheets: shF, now: NOW });
  const f1 = dbF.outbox.get('OBX-HO-12116-FAIL1').payload_json.v12177; const f9 = dbF.outbox.get('OBX-HO-12116-FAIL9');
  check('I11 a failed append retries with back-off (attempt 1 → +2 min) and goes to DEAD_LETTER after 10 attempts',
    dbF.outbox.get('OBX-HO-12116-FAIL1').sync_status === 'RETRY_V12177' && f1.attempts === 1 && Date.parse(f1.nextAttemptAt) === NOW + 120000 && /SHEET_APPEND_FAILED/.test(f1.lastError) &&
    f9.sync_status === 'DEAD_LETTER' && f9.payload_json.v12177.attempts === 10);
  // I12 dry-run / off write nothing.
  const shD = mkSheets(mkTabs()); const dbD = mkDb([obx('HO-12116-DRY1', 'KRISHNA', 'BANK_DEPOSIT', 100, true)]);
  const tD = await C2.runCashToHoSheetSyncTickV12177(dbD.pool, { env: { SAMYAK_V12177_CASH_TO_HO_SHEET_SYNC: 'dryrun' }, sheets: shD, now: NOW });
  const tOff = await C2.runCashToHoSheetSyncTickV12177(dbD.pool, { env: { SAMYAK_V12177_CASH_TO_HO_SHEET_SYNC: 'off' }, sheets: shD, now: NOW });
  check('I12 dryrun plans without any claim / DB write / Sheet append; off does nothing',
    tD.mode === 'dryrun' && tD.planned.length === 2 && shD.appends.length === 0 && dbD.claims === 0 && dbD.writes.length === 0 && tOff.skipped === true && tOff.why === 'SWITCH_OFF');
  // I13 backlog dry-run report: read-only, shows "already on Sheet" and possible manual twins.
  const tabsB = mkTabs(); tabsB[`${FEES}|Exp`].push(['2026-12-15', 'CO', 777, 'Cash to HO – Bank Deposit', 'typed [HO-12116-OLDX1]', 'Cash', '', 'HO-12116-OLDX1', '']);
  const shB = mkSheets(tabsB);
  const dbB = mkDb([obx('HO-12116-OLDK1', 'KRISHNA', 'BANK_DEPOSIT', 283, false), obx('HO-12116-OLDX1', 'ANAND', 'BANK_DEPOSIT', 777, false, '2026-12-15'), obx('HO-12116-NEWQ1', 'ANAND', 'BANK_DEPOSIT', 5, true)], { readOnly: true });
  const rep = await C2.backlogReportV12177(dbB.pool, { env: {}, sheets: shB });
  const itK = rep.items.find((i) => i.txnId === 'HO-12116-OLDK1'); const itX = rep.items.find((i) => i.txnId === 'HO-12116-OLDX1');
  check('I13 backlog report (CMD, read-only): lists only pre-release rows with what would be written, already-on-Sheet rows and possible twins; zero writes',
    rep.ok && rep.readOnly && rep.backlogReplay === 'off' && rep.entries === 2 && shB.appends.length === 0 && !rep.items.some((i) => i.txnId === 'HO-12116-NEWQ1') &&
    itK.targets.find((t) => t.target === 'hisab').possibleManualTwinRow === 3 && Array.isArray(itK.targets.find((t) => t.target === 'exp').wouldWrite) &&
    itX.targets.find((t) => t.target === 'exp').alreadyOnSheetRow === 3 && rep.alreadyOnSheet === 1 && rep.totalRs === 1060 && !/@/.test(JSON.stringify(rep)), JSON.stringify(rep).slice(0, 300));
  const c2Handlers = {};
  C2.mountCashToHoSheetSyncRoutesV12177({ get: (p, h) => { c2Handlers['GET ' + p] = h; }, post: () => {} }, { getPool: () => dbB.pool });
  const rC1 = mkRes(); await c2Handlers['GET /api/v12177/cash-to-ho/sheet-sync/backlog']({ samyakVerifiedEmail: 'someone@example.com' }, rC1);
  const rC2 = mkRes(); await c2Handlers['GET /api/v12177/cash-to-ho/sheet-sync/status']({ samyakVerifiedEmail: '' }, rC2);
  check('I14 sheet-sync status / backlog routes are CMD-only (403 for anyone else)', rC1.code === 403 && rC2.code === 403);

  console.log('J. Inbound Sheet → PG pull: refusal is an ERROR, cursor held');
  const TW = require(path.join(SERVER, 'samyak_v12177_sheet_truth_watch.js'));
  const cls = (body, extra) => TW.classifyGasDeltaReplyV12177(Object.assign({ httpOk: true, httpStatus: 200, parsedOk: true, body }, extra || {}));
  check('J1 classifier: Unauthorized / success:false / ok:false / error text / HTML / no delta / HTTP 5xx are errors; a real delta is OK',
    cls({ success: false, error: 'Unauthorized: Invalid token' }).code === 'UNAUTHORIZED' && cls({ success: false }).code === 'REFUSED' && cls({ ok: false, result: { certificates: [] } }).code === 'REFUSED' &&
    cls({ error: 'boom' }).code === 'REFUSED' && cls(null, { parsedOk: false }).code === 'UNPARSEABLE_REPLY' && cls({}).code === 'NO_DELTA' && cls({ result: 'x' }).code === 'NO_DELTA' &&
    TW.classifyGasDeltaReplyV12177({ httpOk: false, httpStatus: 502 }).code === 'HTTP_502' &&
    cls({ success: true, result: { certificates: [], fees: [], leads: [] } }).ok === true && cls({ certificates: [] }).ok === true);
  const prevFetch = global.fetch; const prevBg = process.env.DISABLE_BG_WORKERS; const prevExt = process.env.DISABLE_EXTERNAL_GAS_SYNC;
  delete process.env.DISABLE_BG_WORKERS; delete process.env.DISABLE_EXTERNAL_GAS_SYNC;
  const sent = []; let reply = null;
  global.fetch = async (url, o) => { sent.push(JSON.parse(o.body)); return reply; };
  const okPool = { query: async () => ({ rows: [] }) };
  TW.INBOUND_V12177.lastErrorLogAt = Date.now(); // keep test output quiet (throttle already armed)
  reply = { ok: true, status: 200, json: async () => ({ success: true, result: { certificates: [], fees: [], leads: [] } }) };
  const p1 = await ssot.runIncrementalCanonicalSheetSyncV1218(okPool, 'TEST');
  const cursor1 = ssot.SYNC_RUNTIME_STATE_V1218.lastIncrementalSyncAt;
  await new Promise((r) => setTimeout(r, 5));
  reply = { ok: true, status: 200, json: async () => ({ success: false, error: 'Unauthorized: Invalid token' }) };
  const p2 = await ssot.runIncrementalCanonicalSheetSyncV1218(okPool, 'TEST');
  const cursor2 = ssot.SYNC_RUNTIME_STATE_V1218.lastIncrementalSyncAt;
  reply = { ok: true, status: 200, json: async () => { throw new Error('<html>'); } };
  const p3 = await ssot.runIncrementalCanonicalSheetSyncV1218(okPool, 'TEST');
  reply = { ok: true, status: 200, json: async () => ({ success: true, result: { certificates: [] } }) };
  await ssot.runIncrementalCanonicalSheetSyncV1218(okPool, 'TEST');
  global.fetch = prevFetch;
  if (prevBg !== undefined) process.env.DISABLE_BG_WORKERS = prevBg; if (prevExt !== undefined) process.env.DISABLE_EXTERNAL_GAS_SYNC = prevExt;
  check('J2 cursor NOT advanced on a refused / unparseable reply: the next pull asks for the same sinceIso; ok:false + code returned',
    p1.ok && p1.cursorAdvanced === true && Boolean(cursor1) && p2.ok === false && p2.code === 'UNAUTHORIZED' && p2.cursorAdvanced === false && cursor2 === cursor1 &&
    p3.ok === false && p3.code === 'UNPARSEABLE_REPLY' && sent.length === 4 && sent[2].args[1].sinceIso === cursor1 && sent[3].args[1].sinceIso === cursor1 &&
    ssot.SYNC_RUNTIME_STATE_V1218.lastIncrementalSyncAt !== cursor1, JSON.stringify({ p2, s: sent.map((x) => x.args[1].sinceIso) }));
  TW.INBOUND_V12177.lastErrorLogAt = 0; TW.INBOUND_V12177.consecutiveFailures = 0;
  const logs = []; const T0 = Date.parse('2026-12-18T10:00:00Z');
  const l1 = TW.recordInboundPullFailureV12177({ code: 'UNAUTHORIZED', error: 'GAS bridge rejected: Unauthorized', cursor: 'C1' }, { now: T0, logger: (x) => logs.push(x) });
  const l2 = TW.recordInboundPullFailureV12177({ code: 'UNAUTHORIZED', error: 'x', cursor: 'C1' }, { now: T0 + 10 * 60000, logger: (x) => logs.push(x) });
  const l3 = TW.recordInboundPullFailureV12177({ code: 'UNAUTHORIZED', error: 'x', cursor: 'C1' }, { now: T0 + 61 * 60000, logger: (x) => logs.push(x) });
  const lj = JSON.parse(logs[0]);
  check('J3 severity=ERROR log at most once per hour (3 failures in 61 min → 2 lines), carrying code + held cursor',
    l1.logged && !l2.logged && l3.logged && logs.length === 2 && lj.severity === 'ERROR' && lj.code === 'UNAUTHORIZED' && lj.cursorHeldAt === 'C1' && JSON.parse(logs[1]).suppressedSinceLastLog === 1);
  const pst = TW.paritySummaryV12177();
  check('J4 /api/health/parity carries the pull state (ERROR, consecutive failures, cursor held) + Cash-to-HO sync + mismatch summary',
    /sheetTruthWatchV12177: sheetTruthWatchV12177\.paritySummaryV12177\(\)/.test(read(path.join(SERVER, 'samyak_v1218_canonical_ssot_sync_engine.js'))) &&
    pst.inboundSheetPull.status === 'ERROR' && pst.inboundSheetPull.ok === false && pst.inboundSheetPull.cursorHeldAt === 'C1' && pst.cashToHoSheetSync && pst.cashToHoSheetSync.mode === 'on' && pst.sheetMismatch);

  console.log('K. Daily read-only portal ↔ Sheet ↔ Hisab mismatch check');
  check('K1 types: NEW / DUE / EXPENSE / settlement (PSET, CSET, CASH_SETTLEMENT) / cash-to-HO; others ignored',
    TW.classifyFormTypeV12177('NEW_ADMISSION', 'NEW') === 'new' && TW.classifyFormTypeV12177('DUE_RECEIPT', 'DUE') === 'due' && TW.classifyFormTypeV12177('CENTER_EXPENSE', 'EXP') === 'expense' &&
    TW.classifyFormTypeV12177('CASH_SETTLEMENT', 'CSET') === 'settlement' && TW.classifyFormTypeV12177('', 'PSET') === 'settlement' && TW.classifyFormTypeV12177('HIRING', 'HR') === '' &&
    TW.classifyHisabRefV12177('PORTAL_HISAB', 'C2HO') === 'cash-to-HO' && TW.classifyHisabRefV12177('PORTAL_SETTLEMENT', 'PSET') === 'settlement' && TW.classifyHisabRefV12177('PORTAL_HISAB', 'CDR') === 'expense' &&
    TW.classifyOutboxKindV12177('DEBIT_CASH_TO_HO') === 'cash-to-HO' && TW.classifyOutboxKindV12177('DEBIT_CUSTODIAN_SPEND') === 'expense');
  const sm = TW.summarizeMismatchV12177({
    sheetRows: [{ day: '2026-12-18', type: 'cash-to-HO', n: 2, rs: '35483' }, { day: '2026-12-18', type: 'new', n: 1, rs: 12000.5 }, { day: '2026-12-18', type: 'new', n: 2, rs: '3000.25' }, { day: '2026-12-17', type: '', n: 9, rs: 9 }],
    hisabRows: [{ day: '2026-12-18', type: 'cash-to-HO', n: 2, rs: 35483 }, { day: '2026-12-16', type: 'settlement', n: 1, rs: 22000 }],
    stuckRows: [{ day: '2026-12-18', type: 'cash-to-HO', n: 2, rs: 35483 }, { day: '2026-12-16', type: 'expense', n: 0, rs: 50 }]
  });
  const d18 = sm.byDay.find((x) => x.day === '2026-12-18' && x.type === 'new'); const c18 = sm.byDay.find((x) => x.day === '2026-12-18' && x.type === 'cash-to-HO');
  check('K2 mismatch math: same day+type rows add up (count + ₹ to the paisa); per-type and grand totals; unclassified / zero rows dropped; newest day first',
    d18.sheetMissingCount === 3 && d18.sheetMissingRs === 15000.75 && c18.sheetMissingCount === 2 && c18.sheetMissingRs === 35483 && c18.hisabMissingCount === 2 && c18.stuckCount === 2 && c18.stuckRs === 35483 &&
    sm.byType.settlement.hisabMissingRs === 22000 && !sm.byType.expense && sm.totals.sheetMissingCount === 5 && sm.totals.sheetMissingRs === 50483.75 &&
    sm.totals.hisabMissingCount === 3 && sm.totals.hisabMissingRs === 57483 && sm.totals.stuckCount === 2 && sm.nonZero === true && sm.byDay[0].day === '2026-12-18' && sm.byDay.length === 3, JSON.stringify(sm.totals));
  check('K3 all clear → nonZero false', TW.summarizeMismatchV12177({}).nonZero === false && TW.summarizeMismatchV12177({ sheetRows: [{ day: '2026-12-18', type: 'new', n: 0, rs: 0 }] }).nonZero === false);
  const mq = [];
  const mPool = { query: async (text) => { const t = String(text); mq.push(t); if (!/^\s*(\/\*[^*]*\*\/\s*)?SELECT/i.test(t)) throw new Error('write attempted');
    if (/v12177-mismatch-forms/.test(t)) return { rows: [{ day: '2026-12-18', form_type: 'DUE_RECEIPT', id_prefix: 'DUE', n: 1, rs: '4000' }, { day: '2026-12-18', form_type: 'HIRING', id_prefix: 'HR', n: 5, rs: '0' }] };
    if (/v12177-mismatch-c2ho-exp/.test(t)) return { rows: [{ day: '2026-12-18', n: 2, rs: '35483.00' }] };
    if (/v12177-mismatch-hisab/.test(t)) throw new Error('relation "custodian_ledger_v12163" does not exist');
    if (/v12177-mismatch-stuck-flo/.test(t)) return { rows: [{ day: '2026-12-18', entry_kind: 'DEBIT_CASH_TO_HO', n: 2, rs: '35483' }] };
    if (/v12177-mismatch-stuck-v800/.test(t)) return { rows: [{ day: '2026-12-17', form_type: 'NEW_ADMISSION', id_prefix: 'NEW', n: 1, rs: '9000' }] };
    return { rows: [] }; } };
  const mr = await TW.computeSheetMismatchV12177(mPool);
  check('K4 the check is 5 SELECTs (no writes); a missing table is reported, the rest still counted; 30-day window, 2-h grace in every query',
    // v12.1.79: one extra read-only SELECT (does samyak_sheet_presence_v12179 exist?) is allowed; the mismatch check itself is still 5 SELECTs.
    mq.filter((q) => !/to_regclass\('public\.samyak_sheet_presence_v12179'\)/.test(q)).length === 5 && mq.length <= 6 && mr.readOnly && mr.errors.hisab && mr.ok === false && mr.totals.sheetMissingCount === 3 && mr.totals.sheetMissingRs === 39483 && mr.totals.stuckCount === 3 && mr.totals.stuckRs === 44483 &&
    mr.byType.due.sheetMissingCount === 1 && mr.byType['cash-to-HO'].stuckCount === 2 &&
    [TW.FORMS_SQL_V12177, TW.C2HO_EXP_SQL_V12177, TW.STUCK_FLO_SQL_V12177, TW.STUCK_V800_SQL_V12177].every((q) => /INTERVAL '30 days'/.test(q) && /INTERVAL '2 hours'/.test(q)) && /INTERVAL '2 hours'/.test(TW.HISAB_SQL_V12177), JSON.stringify(mr.totals));
  const flags = new Set(); const mails = [];
  const aPool = { query: async (text, params) => { if (!/INSERT INTO samyak_v12163_audit_flags/.test(text)) throw new Error('unexpected'); if (flags.has(params[0])) return { rows: [] }; flags.add(params[0]); return { rows: [{ flag_id: 1 }] }; } };
  const mailer = { sendViaResendOrSendGridV12138: async (m) => { mails.push(m); return { sent: true, gateway: 'test' }; } };
  const a1 = await TW.alertIfNeededV12177(aPool, mr, { day: '2026-12-18', mailer, cmdEmail: 'cmd.test@example.com' });
  const a2 = await TW.alertIfNeededV12177(aPool, mr, { day: '2026-12-18', mailer, cmdEmail: 'cmd.test@example.com' });
  const a3 = await TW.alertIfNeededV12177(aPool, TW.summarizeMismatchV12177({}), { day: '2026-12-19', mailer, cmdEmail: 'cmd.test@example.com' });
  check('K5 non-zero → one OPEN audit flag (Approvals Hub) + one CMD e-mail per IST day through the existing mailer; all clear → nothing',
    a1.flagged && a1.emailed && !a2.flagged && !a2.emailed && !a3.flagged && mails.length === 1 && flags.has('SHEET_MISMATCH_V12177:2026-12-18') &&
    /cash-to-HO: no Sheet row 2 \(₹35483\)/.test(mails[0].textBody) && !/@/.test(mails[0].textBody));
  const twSrc = read(path.join(SERVER, 'samyak_v12177_sheet_truth_watch.js'));
  check('K6 daily run: active-revision leader only, after 09:20 IST, switch SAMYAK_V12177_SHEET_MISMATCH_CHECK (default on); CMD-only route',
    TW.mismatchEnabledV12177({}) === true && TW.mismatchEnabledV12177({ SAMYAK_V12177_SHEET_MISMATCH_CHECK: 'off' }) === false &&
    /startSheetTruthWatchV12177\(\{[\s\S]{0,200}isActiveRevisionWorkerLeaderV12136\(pool\)/.test(idxSrc) && /DAILY_AFTER_IST_MIN_V12177 = 9 \* 60 \+ 20/.test(twSrc) &&
    /isCmdRequestV12177\(req\)[\s\S]{0,80}status\(403\)/.test(twSrc) && !/nodemailer|createTransport|api\.sendgrid|api\.resend/.test(twSrc + c2Src));

  console.log('L. R38 — one Hisab credit per settlement, ever (idempotency key = form id; PG claim before the custodian send)');
  {
    const V800 = require(path.join(SERVER, 'samyak_v800_clean_students_classic_forms_desks_and_factual_sync_engine.js'));
    const v800src = read(path.join(SERVER, 'samyak_v800_clean_students_classic_forms_desks_and_factual_sync_engine.js'));
    // In-memory stand-in for custodian_ledger_v12163 (credit rows) + samyak_v12164_hisab_push_log (hk_ref UNIQUE).
    const mkPool = (ledger, opts = {}) => {
      const log = new Map(); let seq = 0; const calls = [];
      return { log, calls, query: async (text, params = []) => {
        const t = String(text); calls.push(t);
        if (opts.fail && opts.fail.test(t)) throw new Error('pool guard: QUERY_TIMEOUT_5000MS');
        if (/UNION ALL/.test(t)) {
          const l = ledger.find((x) => x.source_form_id === params[0] && Number(x.sheet_row || 0) > 1);
          if (l) return { rows: [{ sr: l.sheet_row }] };
          const p = Array.from(log.values()).find((x) => (x.source_form_id === params[0] || x.hk_ref === params[0]) && x.status === 'PUSHED');
          return { rows: p ? [{ sr: p.sheet_row }] : [] };
        }
        if (/SELECT hk_ref, custodian_key, amount_rs/.test(t)) return { rows: ledger.filter((x) => x.source_form_id === params[0]).map((x) => ({ hk_ref: x.hk_ref, custodian_key: x.custodian_key, amount_rs: x.amount_rs, ymd: x.ymd, for_branch: x.for_branch })) };
        if (/INSERT INTO samyak_v12164_hisab_push_log/.test(t)) {
          const ex = log.get(params[0]);
          if (!ex) { seq += 1; log.set(params[0], { push_id: seq, hk_ref: params[0], source_form_id: params[1], custodian_key: params[2], amount_rs: params[3], status: 'CLAIMED', attempts: 1, last_error: null, sheet_row: null }); return { rows: [{ push_id: seq }] }; }
          if (ex.status === 'FAILED_CHECK_SHEET' && ex.last_error === params[8]) { ex.status = 'CLAIMED'; ex.attempts += 1; ex.last_error = null; return { rows: [{ push_id: ex.push_id }] }; }
          return { rows: [] };
        }
        if (/SELECT status, sheet_row FROM samyak_v12164_hisab_push_log/.test(t)) { const ex = log.get(params[0]); return { rows: ex ? [{ status: ex.status, sheet_row: ex.sheet_row }] : [] }; }
        if (/UPDATE samyak_v12164_hisab_push_log SET status = 'FAILED_CHECK_SHEET'/.test(t)) { const ex = Array.from(log.values()).find((x) => x.push_id === params[0] && x.status === 'CLAIMED'); if (ex) { ex.status = 'FAILED_CHECK_SHEET'; ex.last_error = params[1]; } return { rowCount: ex ? 1 : 0 }; }
        if (/UPDATE samyak_v12164_hisab_push_log SET status = 'PUSHED'/.test(t)) { const ex = Array.from(log.values()).find((x) => x.push_id === params[0]); if (ex) { ex.status = 'PUSHED'; ex.sheet_row = params[1]; ex.last_error = params[2]; } return { rowCount: ex ? 1 : 0 }; }
        throw new Error('unexpected SQL: ' + t.slice(0, 80));
      } };
    };
    const item = { formId: 'PSET-T-0001', amountRs: 1500, normalizedPayload: { submittedDate: '2026-12-15' } };
    const expPay = { amount: 1500, forBranch: 'RJ - Jaipur - Sanganer', givenTo: 'CASH TO HEAD OFFICE — Partial Settlement to Shankar' };
    // R38 replay: the cutover push already put the credit in Shankar's tab (ledger sheet_row 2261).
    const posted = mkPool([{ source_form_id: 'PSET-T-0001', hk_ref: 'HK-T-1', custodian_key: 'Shankar', amount_rs: '1500.00', ymd: '2026-12-15', sheet_row: 2261 }]);
    const g0 = await V800.hisabCreditGateV12177(posted, item, expPay);
    check('L1 R38 replay: credit already in the Sheet (R2261) → not claimed, neutral givenTo names that row; no claim row written',
      g0.claimed === false && g0.row === 2261 && posted.log.size === 0 && !V800.GAS_CUSTODIAN_SUBSTR_V12172.test(V800.hisabNeutralGivenToV12172({ row: g0.row })));
    let threw = '';
    try { await V800.hisabCreditGateV12177(null, item, expPay); } catch (e) { threw = e.message; }
    let threw2 = '';
    try { await V800.hisabCreditGateV12177(mkPool([], { fail: /UNION ALL/ }), item, expPay); } catch (e) { threw2 = e.message; }
    check('L2 fail closed: no pool, or the already-posted lookup errors → throws (outbox retries later, GAS never called with a custodian)',
      /HISAB_GATE_NO_PG_V12177/.test(threw) && /QUERY_TIMEOUT/.test(threw2));
    const fresh = mkPool([{ source_form_id: 'PSET-T-0001', hk_ref: 'HK-T-1', custodian_key: 'Shankar', amount_rs: '1500.00', ymd: '2026-12-15', sheet_row: null }]);
    const a1 = await V800.hisabCreditGateV12177(fresh, item, expPay);
    const a2 = await V800.hisabCreditGateV12177(fresh, item, expPay); // retry / second instance / after a timeout
    check('L3 first send claims (push log CLAIMED, hk_ref = ledger HK ref, custodian + ₹ from the ledger); every later pass is refused the claim → neutral',
      a1.claimed === true && a1.hkRef === 'HK-T-1' && fresh.log.get('HK-T-1').status === 'CLAIMED' && fresh.log.get('HK-T-1').custodian_key === 'Shankar' && Number(fresh.log.get('HK-T-1').amount_rs) === 1500 &&
      a2.claimed === false && a2.status === 'CLAIMED');
    const r1 = mkPool([]);
    const b1 = await V800.hisabCreditGateV12177(r1, item, expPay);
    await V800.settleHisabClaimV12177(r1, b1, { ok: false, error: 'Photo of Bill is mandatory' }, false);
    const b2 = await V800.hisabCreditGateV12177(r1, item, expPay);
    await V800.settleHisabClaimV12177(r1, b2, { ok: true, expRow: 499, hkSynced: 'Shankar Credit Row 2266' }, true);
    const b3 = await V800.hisabCreditGateV12177(r1, item, expPay);
    check('L4 clean GAS refusal (nothing written) releases the claim → next pass may send; GAS success → PUSHED with the Hisab row → already posted',
      b1.claimed && r1.log.get('PSET-T-0001').custodian_key === 'Shankar' && b2.claimed === true && b2.pushId === b1.pushId &&
      r1.log.get('PSET-T-0001').status === 'PUSHED' && r1.log.get('PSET-T-0001').sheet_row === 2266 && b3.claimed === false && b3.posted === true && b3.row === 2266);
    check('L5 timeouts / transport errors / "already" answers never release a claim; validation refusals do',
      !V800.gasRefusedNothingWrittenV12177(new Error('EXP_SHEETS_TIMEOUT_65S')) && !V800.gasRefusedNothingWrittenV12177(new Error('socket hang up')) &&
      !V800.gasRefusedNothingWrittenV12177(new Error('Entry already saved at row 499')) && V800.gasRefusedNothingWrittenV12177(new Error('Photo of Bill / Signed Voucher is mandatory')) &&
      V800.custodianFromGivenToV12177('CASH TO HEAD OFFICE — Partial Settlement to Shankar') === 'Shankar');
    const iGate = v800src.indexOf('hisabGateV12177 = await hisabCreditGateV12177(pool, item, expPay)');
    const iRpc = v800src.indexOf("rpcFn('submitSmartExpenseEntryV8', [realCreds, expPay])");
    const iOk = v800src.indexOf('if (hisabGateV12177) await settleHisabClaimV12177(pool, hisabGateV12177, expRes, true);');
    const iMark = v800src.indexOf("const expSyncedV12172 = await markItemSynced(item, 'Synced to Exp & Hisab Kitab'");
    check('L6 sweep order: gate (custodian givenTo only, settlements only) → GAS call → claim settled before the row is marked; a thrown gate is a retry, not a send',
      iGate > 0 && iGate < iRpc && iRpc < iOk && iOk < iMark &&
      /!hisabPostedV12172 && expPay\.settlementMode !== 'EXPENSE' && GAS_CUSTODIAN_SUBSTR_V12172\.test\(cleanStr\(expPay\.givenTo\)\)/.test(v800src) &&
      /if \(!hisabGateV12177\.claimed\) expPay\.givenTo = hisabNeutralGivenToV12172/.test(v800src) &&
      /catch \(eRpcV12177\) \{[\s\S]{0,200}gasRefusedNothingWrittenV12177\(eRpcV12177\)[\s\S]{0,120}throw eRpcV12177;/.test(v800src));
    const v12133src = read(path.join(SERVER, 'samyak_v12133_p0_emergency_engine.js'));
    check('L7 the v12.1.33 Exp reconciler no longer sends settlements (its givenTo defaulted to "Anand", no posted check) — the v8.0.0 outbox is the one Hisab writer',
      /if \(isSettlement\) \{\s*summary\.pendingSheetSync\.push\(\{ formId: fid, branch, amountRs, reason: 'SETTLEMENT_LEFT_TO_V800_OUTBOX_V12177' \}\);\s*continue;/.test(v12133src) &&
      v12133src.indexOf("'SETTLEMENT_LEFT_TO_V800_OUTBOX_V12177'") < v12133src.indexOf("rpcFn('submitSmartExpenseEntryV8', [realCreds, expPay])"));
  }

  console.log('M. R39 — custodian balances update live');
  {
    const CS = require(path.join(SERVER, 'samyak_v12132_cash_ssot_forms_audit_engine.js'));
    const csSrc = read(path.join(SERVER, 'samyak_v12132_cash_ssot_forms_audit_engine.js'));
    const ssot = { custodianSummary: { source: 'LIVE_LEDGER' }, custodiansByKey: { SHANKAR: { liveCashInHandRs: 48115 }, KRISHNA: { liveCashInHandRs: -2 }, ZAHID: { liveCashInHandRs: 192677 } } };
    const body = { kpis: { liveDec07CustodianPassbookTotalRs: 349154.5 }, custodiansPassbook: [
      { custodian: 'Shankar', liveCashInHandRs: 43823, balanceRs: 43823 }, { custodian: 'Krishna', liveCashInHandRs: 1781 }, { custodian: 'Zahid', liveCashInHandRs: 155890 }, { custodian: 'Dev', liveCashInHandRs: 0 }] };
    const n = CS.applyLiveCustodianCardsV12177(body, ssot);
    const own = { kpis: { liveDec07CustodianPassbookTotalRs: 43823 }, custodiansPassbook: [{ custodian: 'Shankar (Accounts)', liveCashInHandRs: 43823 }] };
    CS.applyLiveCustodianCardsV12177(own, ssot);
    const stale = { kpis: { liveDec07CustodianPassbookTotalRs: 1 }, custodiansPassbook: [{ custodian: 'Shankar', liveCashInHandRs: 43823 }] };
    CS.applyLiveCustodianCardsV12177(stale, { custodianSummary: { source: 'BASELINE_PLUS_DELTAS' }, custodiansByKey: { SHANKAR: { liveCashInHandRs: 9 } } });
    check('M1 workspace custodian cards + KPI = live PostgreSQL ledger (not the in-memory Sheet copy); below ₹0 shows ₹0; own-card viewers get their own total; untouched before the ledger is live',
      n === 3 && body.custodiansPassbook[0].liveCashInHandRs === 48115 && body.custodiansPassbook[0].balanceRs === 48115 && body.custodiansPassbook[1].liveCashInHandRs === 0 &&
      body.custodiansPassbook[3].liveCashInHandRs === 0 && body.custodiansPassbook[0].source === 'LIVE_LEDGER' && body.kpis.liveDec07CustodianPassbookTotalRs === 240792 &&
      own.kpis.liveDec07CustodianPassbookTotalRs === 48115 && stale.custodiansPassbook[0].liveCashInHandRs === 43823 && stale.kpis.liveDec07CustodianPassbookTotalRs === 1);
    check('M2 applied inside the v12.1.32 cash interceptor for both workspaces (mounted before v10.4.6 / v10.4.9 → its write is the last one)',
      /p === '\/api\/v76\/cash-settlement\/workspace' \|\| p === '\/api\/v79\/branch-cash\/workspace'[\s\S]{0,6000}applyLiveCustodianCardsV12177\(body, ssot\);/.test(csSrc));
    const capSrc = read(path.join(SERVER, 'samyak_v12116_capstone_os_engine.js'));
    const dIdx = capSrc.indexOf("app.post('/api/v12116/forms/custodian-debit'");
    const dSrc = capSrc.slice(dIdx, capSrc.indexOf('appendValidatedHisabKitabEntryV329', dIdx) + 40);
    check('M3 custodian spend reaches PostgreSQL: $1 typed once (::text) in the v1047 mirror, best-effort inserts behind SAVEPOINTs, and a COMMIT that rolled back stops the Sheet push',
      dIdx > 0 && /VALUES \(\$1::text, \$2, 'HO_EXPENSE_PAID'[^)]*'', \$1::text, 'PENDING'/.test(dSrc) && /SAVEPOINT v12177_cdr_mirror/.test(dSrc) && /SAVEPOINT v12177_cdr_outbox/.test(dSrc) &&
      /commitV12177\.command[\s\S]{0,60}=== 'ROLLBACK'\) \{\s*throw new Error\('CUSTODIAN_DEBIT_NOT_SAVED_V12177/.test(dSrc) &&
      dSrc.indexOf('CUSTODIAN_DEBIT_NOT_SAVED_V12177') < dSrc.indexOf('appendValidatedHisabKitabEntryV329') &&
      !/VALUES \(\$1, \$2, 'HO_EXPENSE_PAID'[^)]*'', \$1, 'PENDING'/.test(capSrc));
  }

  console.log('N. Branch label "RJ - Alwar (Mamta JV)" → "RJ - Alwar" (CMD yes, 18-Dec-2026; name only)');
  {
    const BMn = require(path.join(SERVER, 'samyak_v12163_branch_master.js'));
    const snapN = JSON.parse(read(path.join(SERVER, 'branch_master_snapshot_v12163.json')));
    const alwar = snapN.rows.filter((r) => r.branch_code === 'ALWAR');
    const sameKey = snapN.rows.filter((r) => BMn.keyOfV12163(r.canonical_branch || r.branch_name) === 'rj - alwar');
    check('N1 code snapshot carries the new label (ALWAR → "RJ - Alwar"), no "(Mamta JV)" label left, and no other centre already uses that name',
      alwar.length === 1 && alwar[0].canonical_branch === 'RJ - Alwar' && !/Mamta JV\)/.test(JSON.stringify(snapN)) && sameKey.length === 1 && sameKey[0].branch_code === 'ALWAR');
    const pre = snapN.rows.map((r) => (r.branch_code === 'ALWAR' ? Object.assign({}, r, { canonical_branch: 'RJ - Alwar (Mamta JV)' }) : r));
    const vPre = BMn.buildViewsV12163(pre); const vPost = BMn.buildViewsV12163(snapN.rows);
    const cPre = vPre.canonicalRows.find((c) => c.code === 'ALWAR') || {}; const cPost = vPost.canonicalRows.find((c) => c.code === 'ALWAR') || {};
    // A lookup = Branch Master key of the asked name against every name / code of a centre (canonical + aliases).
    const centreOf = (v, k) => v.canonicalRows.filter((c) => [c.canonical, c.code].concat(c.aliases.map((x) => x.name), c.aliases.map((x) => x.code)).some((n) => BMn.keyOfV12163(n) === BMn.keyOfV12163(k)));
    const asks = ['RJ - Alwar', 'RJ - Alwar (Mamta JV)', 'ALWAR', 'Alwar', 'rj - alwar'];
    BMn.applyViewsV12163(vPost, 'SNAPSHOT');
    const postOk = asks.every((k) => BMn.isMamtaGroupV12177(k) && BMn.ownershipTypeForV12177(k) === 'FRANCHISE' && centreOf(vPost, k).length === 1 && centreOf(vPost, k)[0].code === 'ALWAR');
    BMn.applyViewsV12163(vPre, 'SNAPSHOT');
    const preOk = asks.every((k) => BMn.isMamtaGroupV12177(k) && BMn.ownershipTypeForV12177(k) === 'FRANCHISE' && centreOf(vPre, k).length === 1 && centreOf(vPre, k)[0].code === 'ALWAR');
    BMn.applyViewsV12163(vPost, 'SNAPSHOT');
    check('N2 lookups by the old or the new name resolve to the same centre, before and after the rename (Branch Master key drops the trailing bracket); same type, group, centre count',
      BMn.keyOfV12163('RJ - Alwar (Mamta JV)') === BMn.keyOfV12163('RJ - Alwar') && postOk && preOk &&
      cPre.ownershipType === cPost.ownershipType && cPre.ownerGroup === 'MAMTA' && cPost.ownerGroup === 'MAMTA' && cPost.canonical === 'RJ - Alwar' &&
      vPre.canonicalRows.length === vPost.canonicalRows.length && vPre.boNames.length === vPost.boNames.length && vPre.jvNames.join('|') === vPost.jvNames.join('|'));
    const m2 = read(path.join(PORTAL, 'migrations', 'v12177', '002_rename_rj_alwar_label.sql'));
    const m2Sql = m2.split('\n').filter((l) => !l.trim().startsWith('--')).join('\n');
    const m1 = read(path.join(PORTAL, 'migrations', 'v12177', '001_mamta_branches_franchise.sql'));
    check('N3 migration 002 (NOT APPLIED): advisory lock, stops if another centre is already "RJ - Alwar", one audit row only when something changes, idempotent WHERE on the old label, label columns only',
      /NOT APPLIED/.test(m2) && /pg_advisory_xact_lock\(1217702\)/.test(m2Sql) && /RAISE EXCEPTION/.test(m2Sql) && /INSERT INTO samyak_v12163_branch_master_audit[\s\S]+WHERE EXISTS \(SELECT 1 FROM branches WHERE canonical_branch = 'RJ - Alwar \(Mamta JV\)'\)/.test(m2Sql) &&
      (m2Sql.match(/^UPDATE /gm) || []).length === 2 && (m2Sql.match(/WHERE canonical_branch = 'RJ - Alwar \(Mamta JV\)';/g) || []).length === 2 &&
      !/ownership_type|ownership_group|center_class\s*=|status\s*=|is_active|fee_receipts|cash|royalty|settlement|hisab|financial_ledger|admissions/i.test(m2Sql.replace(/samyak_center_class_v12140/g, '')) &&
      /002_rename_rj_alwar_label\.sql/.test(m1) && !serverJs.some((f) => /002_rename_rj_alwar_label/.test(read(path.join(SERVER, f)))));
  }

  console.log('O. Royalty on Mamta\'s franchise centres behind SAMYAK_V12177_MAMTA_ROYALTY (off | preview | on)');
  {
    const MR = require(path.join(SERVER, 'samyak_v12177_mamta_royalty.js'));
    const V168 = require(path.join(SERVER, 'samyak_v12168_release_engine.js'));
    check('O1 switch: default off; preview / on parsed (any case); anything else is off; only on may save',
      MR.mamtaRoyaltyModeV12177({}) === 'off' && MR.mamtaRoyaltyModeV12177({ SAMYAK_V12177_MAMTA_ROYALTY: 'Preview' }) === 'preview' && MR.mamtaRoyaltyModeV12177({ SAMYAK_V12177_MAMTA_ROYALTY: ' ON ' }) === 'on' &&
      MR.mamtaRoyaltyModeV12177({ SAMYAK_V12177_MAMTA_ROYALTY: '1' }) === 'off' && MR.mamtaRoyaltyModeV12177({ SAMYAK_V12177_MAMTA_ROYALTY: 'yes' }) === 'off' &&
      !MR.mamtaRoyaltySaveAllowedV12177({}) && !MR.mamtaRoyaltySaveAllowedV12177({ SAMYAK_V12177_MAMTA_ROYALTY: 'preview' }) && MR.mamtaRoyaltySaveAllowedV12177({ SAMYAK_V12177_MAMTA_ROYALTY: 'on' }));
    check('O2 Mamta\'s centres recognised before and after migration 001 (MAMTA_JV, "Franchise (Mamta group)", Branch Master group); other franchise and Arpita\'s JV are not',
      MR.isMamtaRoyaltyBranchV12177({ branch_code: 'X', center_class: 'MAMTA_JV' }) && MR.isMamtaRoyaltyBranchV12177({ branch_code: 'X', center_class: 'FRANCHISE', center_type: 'Franchise (Mamta group)' }) &&
      MR.isMamtaRoyaltyBranchV12177({ branch_code: 'RJ - Sikar - Piprali Road', center_class: 'FRANCHISE', center_type: '' }) && MR.isMamtaRoyaltyBranchV12177('RJ - Alwar (Mamta JV)') &&
      !MR.isMamtaRoyaltyBranchV12177({ branch_code: 'DL - Delhi - Badarpur', center_class: 'FRANCHISE', center_type: 'Franchise' }) && !MR.isMamtaRoyaltyBranchV12177({ branch_code: 'HR - Gurugram - Sector-14', center_class: 'ARPITA_JV' }) &&
      MR.billingDecisionV12177({ branch_code: 'DL - Delhi - Badarpur', center_class: 'FRANCHISE' }, {}) === 'BILL' && MR.billingDecisionV12177({ branch_code: 'DL - Delhi - Badarpur', center_class: 'FRANCHISE' }, { SAMYAK_V12177_MAMTA_ROYALTY: 'preview' }) === 'BILL');
    // Monthly auto-bill with a fake pool: one other franchise + two Mamta rows (pre- and post-migration shape), all Active.
    const partnersO = [
      { branch_code: 'DL - Delhi - Badarpur', branch_name: 'Badarpur', current_status: 'Active 15%', center_class: 'FRANCHISE', center_type: 'Franchise' },
      { branch_code: 'RJ - Alwar - Manu Marg', branch_name: 'Manu Marg', current_status: 'Active 15%', center_class: 'MAMTA_JV', center_type: 'Mamta JV (Franchise-Run)' },
      { branch_code: 'RJ - Sikar - Piprali Road', branch_name: 'Sikar', current_status: 'Active 7.5%', center_class: 'FRANCHISE', center_type: 'Franchise (Mamta group)' }
    ];
    const runBill = async (mode) => {
      const prev = process.env.SAMYAK_V12177_MAMTA_ROYALTY;
      if (mode == null) delete process.env.SAMYAK_V12177_MAMTA_ROYALTY; else process.env.SAMYAK_V12177_MAMTA_ROYALTY = mode;
      const ins = []; const qs = [];
      const pool = { query: async (sql, params) => {
        qs.push(sql);
        if (/FROM samyak_partner_master_ssot_v12135/.test(sql)) return { rows: partnersO };
        if (/SELECT 1 FROM partner_royalty_ledger_v12130/.test(sql)) return { rows: [] };
        if (/canonical_dedup/.test(sql)) return { rows: [{ rs: 100000 }] };
        if (/samyak_v12164_royalty_overrides/.test(sql)) return { rows: [] };
        if (/^\s*INSERT INTO partner_royalty_ledger_v12130/.test(sql)) { ins.push(params); return { rows: [{ ledger_key: params[0] }] }; }
        return { rows: [] };
      } };
      const out = await V168.runRoyaltyBillingV12168(pool, { billingYm: '2026-12', startYm: '2026-12', nowMs: Date.UTC(2027, 0, 1, 6, 0, 0) });
      if (prev === undefined) delete process.env.SAMYAK_V12177_MAMTA_ROYALTY; else process.env.SAMYAK_V12177_MAMTA_ROYALTY = prev;
      return { out, ins, qs };
    };
    const bOff = await runBill(null); const bPrev = await runBill('preview'); const bOn = await runBill('on');
    const other = (b) => JSON.stringify(b.ins.filter((p) => p[1] === 'DL - Delhi - Badarpur'));
    check('O3 off (default): no royalty row saved for Mamta\'s centres (not even looked at); the other franchise is billed as before',
      bOff.ins.length === 1 && bOff.ins[0][1] === 'DL - Delhi - Badarpur' && bOff.out.billed === 1 && bOff.out.mamtaHeld === 2 && bOff.out.mamtaPreview.bills === 0 &&
      bOff.qs.filter((s) => /canonical_dedup/.test(s)).length === 1);
    check('O4 preview: Mamta\'s bills computed and counted (count + ₹), never saved; other franchise unchanged',
      bPrev.ins.length === 1 && bPrev.ins[0][1] === 'DL - Delhi - Badarpur' && bPrev.out.mamtaPreview.bills === 2 && bPrev.out.mamtaPreview.totalRs > 0 && bPrev.out.billed === 1 && other(bPrev) === other(bOff));
    check('O5 on: Mamta\'s Active centres billed exactly like any franchise (same slab rule: 15% / 7.5% category); the other franchise\'s bill is byte-identical in every mode',
      bOn.ins.length === 3 && bOn.out.billed === 3 && bOn.out.mamtaHeld === 0 && other(bOn) === other(bOff) &&
      (bOn.ins.find((p) => p[1] === 'RJ - Sikar - Piprali Road') || [])[6] === 7.5 && (bOn.ins.find((p) => p[1] === 'RJ - Alwar - Manu Marg') || [])[6] === 11 &&
      (bOn.ins.find((p) => p[1] === 'RJ - Alwar - Manu Marg') || [])[10] + (bOn.ins.find((p) => p[1] === 'RJ - Sikar - Piprali Road') || [])[10] === bPrev.out.mamtaPreview.totalRs &&
      /current_status ~\* '\^active'/.test(bOn.qs.find((s) => /FROM samyak_partner_master_ssot_v12135/.test(s)) || ''));
    // Manual royalty records (v12130 mark-paid, v12131 pay-with-proof) refused for her centres until on.
    const guardOff = MR.createMamtaRoyaltyWriteGuardV12177({ env: {} });
    const guardOn = MR.createMamtaRoyaltyWriteGuardV12177({ env: { SAMYAK_V12177_MAMTA_ROYALTY: 'on' } });
    const guardPrev = MR.createMamtaRoyaltyWriteGuardV12177({ env: { SAMYAK_V12177_MAMTA_ROYALTY: 'preview' } });
    const callG = (g, req) => { let nexted = false; const r = { code: 200, body: null, setHeader() {}, status(c) { r.code = c; return r; }, json(b) { r.body = b; return r; } }; g(req, r, () => { nexted = true; }); return { nexted, r }; };
    const mp = (k) => ({ method: 'POST', path: `/api/v12130/partners/${encodeURIComponent(k)}/royalty/mark-paid`, body: {} });
    const pp = (b) => ({ method: 'POST', path: '/api/v12131/partners/royalty/pay-with-proof', body: b });
    const g1 = callG(guardOff, mp('RJ - Alwar - Manu Marg')); const g2 = callG(guardOff, pp({ branchCode: 'RJ_ALWAR_SCHEME_3' })); const g3 = callG(guardPrev, mp('Manu Marg'));
    const g4 = callG(guardOn, mp('RJ - Alwar - Manu Marg')); const g5 = callG(guardOff, mp('DL - Delhi - Badarpur')); const g6 = callG(guardOff, pp({ branchCode: 'DL - Delhi - Badarpur' }));
    const g7 = callG(guardOff, { method: 'GET', path: '/api/v12130/partners/RJ%20-%20Alwar%20-%20Manu%20Marg/royalty', body: {} });
    check('O6 manual royalty records for Mamta\'s centres are refused (409) while off / preview — exact name, code or a partial name; on → allowed; other centres and reads untouched; neutral wording',
      !g1.nexted && g1.r.code === 409 && !g2.nexted && g2.r.code === 409 && !g3.nexted && g3.r.code === 409 && g4.nexted && g5.nexted && g6.nexted && g7.nexted &&
      g1.r.body.code === 'ROYALTY_NOT_STARTED_V12177' && !/partner|\bjv\b|mamta|arpita/i.test(JSON.stringify(g1.r.body)));
    // CMD-only read-only preview endpoint.
    const handlersO = {}; const usesO = [];
    const qsO = [];
    const prevPool = { query: async (sql, params) => {
      qsO.push(String(sql));
      if (/samyak_v12168_settings/.test(sql)) return { rows: [{ value_json: { ym: '2026-12' } }] };
      if (/FROM samyak_partner_master_ssot_v12135/.test(sql)) return { rows: partnersO.concat([{ branch_code: 'RJ - Udaipur -HM Sec 4', current_status: 'Closed', center_class: 'MAMTA_JV', center_type: 'Mamta JV (Franchise-Run)' }]) };
      if (/samyak_v12164_royalty_overrides/.test(sql)) return { rows: [] };
      if (/FROM partner_royalty_ledger_v12130/.test(sql)) return { rows: [] };
      if (/canonical_dedup/.test(sql)) return { rows: [{ k: 'rj - alwar - manu marg', n: 3, rs: 20000 }, { k: 'rj_alwar_manu_marg', n: 1, rs: 5000 }, { k: 'rj - udaipur -hm sec 4', n: 2, rs: 8000 }] };
      return { rows: [] };
    } };
    MR.mountMamtaRoyaltyRoutesV12177({ use: (fn) => usesO.push(fn), get: (p, h) => { handlersO['GET ' + p] = h; } }, { getPool: () => prevPool });
    const mkResO = () => { const r = { code: 200, body: null, set() { return r; }, setHeader() {}, status(c) { r.code = c; return r; }, json(b) { r.body = b; return r; } }; return r; };
    const o1 = mkResO(); await handlersO['GET /api/v12177/mamta-royalty/preview']({ samyakVerifiedEmail: 'someone@example.com', query: {} }, o1);
    const prevCmdO = process.env.CMD_EMAIL; process.env.CMD_EMAIL = 'cmd.test@example.com';
    const o2 = mkResO(); await handlersO['GET /api/v12177/mamta-royalty/preview']({ samyakVerifiedEmail: 'cmd.test@example.com', query: { month: '2026-11' } }, o2);
    if (prevCmdO === undefined) delete process.env.CMD_EMAIL; else process.env.CMD_EMAIL = prevCmdO;
    check('O7 preview route is CMD-only (403 for anyone else) and mounts the write guard', o1.code === 403 && usesO.length === 1);
    const pv = o2.body || {}; const mm = (pv.rows || []).find((r) => r.branch === 'RJ - Alwar - Manu Marg') || {}; const hm = (pv.rows || []).find((r) => r.branch === 'RJ - Udaipur -HM Sec 4') || {};
    check('O8 preview is read-only (SELECT / WITH only) and shows per centre, per month: receipts + ₹, the bill the run would save, why not saved, how to undo',
      o2.code === 200 && pv.readOnly === true && pv.mode === 'off' && qsO.length > 0 && qsO.every((s) => /^\s*(SELECT|WITH|\/\*q:)/i.test(s) && !/\b(INSERT|UPDATE|DELETE)\b/i.test(s.replace(/payment_status|updated_/g, ''))) &&
      pv.rows.length === 3 && pv.months.join() === '2026-11' && mm.receipts === 3 && mm.grossRs === 20000 && mm.billTotalRs === 2200 + 396 + 354 && mm.billTotalFrom4thRs === 3000 + 540 + 354 &&
      mm.otherNameRs === 5000 && mm.blockedBy.some((t) => /before royalty billing starts/.test(t)) && mm.blockedBy.some((t) => /Switch is off/.test(t)) &&
      hm.partnerActive === false && hm.blockedBy.some((t) => /Closed, not Active/.test(t)) && pv.totals.receipts === 5 && pv.totals.grossRs === 28000 && pv.totals.billsNow === 0 &&
      pv.undo && /SAMYAK_V12177_MAMTA_ROYALTY/.test(pv.undo.stopNewBills) && !(pv.rows || []).some((r) => r.branch === 'DL - Delhi - Badarpur'));
    const pv2 = await MR.previewMamtaRoyaltyV12177(prevPool, { months: ['2026-12'], env: { SAMYAK_V12177_MAMTA_ROYALTY: 'on' }, nowMs: Date.UTC(2026, 11, 18) });
    const mm2 = pv2.rows.find((r) => r.branch === 'RJ - Alwar - Manu Marg') || {};
    check('O9 on + Active + money received → the preview says it would be saved; undo only waives UNPAID auto-bills by exact key (PAID never touched)',
      mm2.wouldSaveNow === true && pv2.totals.billsNow === 1 && pv2.totals.billsIfActive === 2 && /'RJ - Alwar - Manu Marg::2026-12'/.test(pv2.undo.removeUnpaidBills) &&
      /payment_status = 'UNPAID' AND updated_by = 'v12168-auto-billing'/.test(pv2.undo.removeUnpaidBills) && /SET payment_status = 'WAIVED'/.test(pv2.undo.removeUnpaidBills) && /Month still running/.test(mm2.note));
    // Only the marked regions (+ the earlier v12.1.77 JV-rule lines) changed in the billing engine; the v12130 / v12131
    // royalty route files are untouched (the guard is a middleware in front of them).
    const stripMR = (s) => s.replace(/^[ \t]*\/\* v12177-MR:begin \*\/[\s\S]*?\/\* v12177-MR:end \*\/\n/gm, '');
    let base168 = '';
    try { base168 = execFileSync('git', ['show', 'origin/main:portal/server/samyak_v12168_release_engine.js'], { cwd: REPO, encoding: 'utf8', maxBuffer: 1 << 26 }); } catch (_e) { base168 = ''; }
    const oldSql = "  const partners = await safeRows(pool, `SELECT branch_code, branch_name, current_status, center_class FROM samyak_partner_master_ssot_v12135\n     WHERE current_status ~* '^active' AND COALESCE(center_class, '') !~* 'JV'`);";
    const newSql = "  // v12.1.77: only Arpita's JV centres are skipped (no royalty); Mamta's centres are franchise (royalty on all money received).\n  const partners = await safeRows(pool, `SELECT branch_code, branch_name, current_status, center_class, center_type FROM samyak_partner_master_ssot_v12135\n     WHERE current_status ~* '^active' AND NOT ${ry.noRoyaltyJvSqlV12177('center_class')}`);";
    const base168x = stripMR(base168.includes(oldSql) ? base168.replace(oldSql, newSql) : base168);
    let routeDiff = 'x';
    try { routeDiff = execFileSync('git', ['diff', 'origin/main', '--', 'portal/server/samyak_v12130_partner360_meetings_royalty_engine.js', 'portal/server/samyak_v12131_hotfix_rollup_kuchaman_targets_engine.js', 'portal/server/samyak_v12164_royalty_engine.js'], { cwd: REPO, encoding: 'utf8' }); } catch (_e) { routeDiff = 'x'; }
    // v12.1.78 (Gate 197) — CMD approval recorded for exactly one v12130 change: "CMD 19-Dec-2026 09:11 IST: 1. Yes
    // (royalty totals: exact branch keys)". The v12.1.78 branch-identity change to
    // samyak_v12130_partner360_meetings_royalty_engine.js (Partner 360 / royalty gross read by exact branch keys instead of
    // LIKE '%<city>%'; unknown key → 404) is pinned by the SHA-256 of its changed lines against origin/main. Any other change
    // to that file — or any change to v12131 — still fails O10.
    const APPROVED_V12130_DIFF_SHA256_V12178 = '357a884bdf965d85b151a19e7e38787c6ef9ffb761d87b812caaa48d768a0a8d';
    const changedLinesO10 = (h) => h.split('\n').filter((l) => /^[+-]/.test(l) && !/^(\+\+\+|---)/.test(l));
    const approvedV12130O10 = (h) => /samyak_v12130_partner360_meetings_royalty_engine\.js/.test(h.split('\n')[0]) &&
      require('crypto').createHash('sha256').update(changedLinesO10(h).join('\n') + '\n').digest('hex') === APPROVED_V12130_DIFF_SHA256_V12178;
    const routeHunksO10 = routeDiff.split(/^diff --git/m).slice(1).filter((h) => !approvedV12130O10(h));
    check('O10 money-path scope: billing engine changed only inside v12177-MR regions (+ the JV-rule / center_type lines); v12130 / v12131 routes untouched (except the CMD-approved v12.1.78 exact-branch-key change, pinned by hash); v12164 only the earlier JV-rule change',
      base168.length > 0 && stripMR(read(path.join(SERVER, 'samyak_v12168_release_engine.js'))) === base168x &&
      routeDiff !== 'x' && routeHunksO10.every((h) => /samyak_v12164_royalty_engine\.js/.test(h.split('\n')[0])) &&
      !routeHunksO10.filter((h) => /v12130|v12131/.test(h.split('\n')[0])).some((h) => changedLinesO10(h).length > 0));
    const idxO = read(path.join(SERVER, 'index.js'));
    check('O11 guard + preview mounted before the v12130 / v12131 royalty routes',
      idxO.indexOf('mountMamtaRoyaltyRoutesV12177') > 0 && idxO.indexOf('mountMamtaRoyaltyRoutesV12177') < idxO.indexOf('samyakV12131Hotfix.mountSamyakV12131HotfixRoutes') &&
      idxO.indexOf('mountMamtaRoyaltyRoutesV12177') < idxO.indexOf('samyakV12130Engine.mountSamyakV12130Partner360MeetingsRoyaltyEngine'));
  }

  console.log('P. Custodian ledger → Hisab tab push (new rows only; claim shared with the R38 gate; idempotent by id; backlog gated)');
  {
    const HP = require(path.join(SERVER, 'samyak_v12177_hisab_push.js'));
    const CLp = require(path.join(SERVER, 'samyak_v12163_custodian_ledger.js'));
    const V800p = require(path.join(SERVER, 'samyak_v800_clean_students_classic_forms_desks_and_factual_sync_engine.js'));
    const hpSrc = read(path.join(SERVER, 'samyak_v12177_hisab_push.js'));
    const v800p = read(path.join(SERVER, 'samyak_v800_clean_students_classic_forms_desks_and_factual_sync_engine.js'));
    const idxP = read(path.join(SERVER, 'index.js'));
    const HKID = CLp.HISAB_KITAB_SHEET_ID_V12163;
    check('P1 switches: push on by default (dryrun / off parsed); backlog replay OFF by default; back-off 2,4,8… min, max 6 h',
      HP.hisabPushModeV12177({}) === 'on' && HP.hisabPushModeV12177({ SAMYAK_V12177_HISAB_PUSH: 'off' }) === 'off' && HP.hisabPushModeV12177({ SAMYAK_V12177_HISAB_PUSH: 'dryrun' }) === 'dryrun' &&
      HP.hisabBacklogReplayV12177({}) === false && HP.hisabBacklogReplayV12177({ SAMYAK_V12177_HISAB_BACKLOG_REPLAY: 'on' }) === true &&
      HP.backoffMsV12177Hp(1) === 120000 && HP.backoffMsV12177Hp(3) === 480000 && HP.backoffMsV12177Hp(30) === 6 * 3600000);
    const cq = HP.CANDIDATES_SQL_V12177_HP;
    check('P2 candidate SQL: portal rows with no Sheet row, active custodian, after the 16-Dec cutover, ≥ 15 min old, NEW unless replay; Cash to HO rows left to their writer; push-log claim joined by hk_ref or form id',
      /l\.source IN \('PORTAL_SETTLEMENT', 'PORTAL_HISAB'\)/.test(cq) && /COALESCE\(l\.sheet_row, 0\) <= 1/.test(cq) && /COALESCE\(c\.is_active, TRUE\)/.test(cq) &&
      /l\.created_at > COALESCE\(NULLIF\(to_jsonb\(c\) ->> 'cutover_at'/.test(cq) && /NOW\(\) - INTERVAL '15 minutes'/.test(cq) &&
      /\(l\.created_at >= \$1::timestamptz OR \$2::boolean\)/.test(cq) && /l\.hk_ref !~\* '\^\(DR-HO-12116-\|SHANKAR-AUTO-CR-\)'/.test(cq) &&
      /x\.hk_ref = l\.hk_ref OR \(l\.source_form_id IS NOT NULL AND \(x\.hk_ref = l\.source_form_id OR x\.source_form_id = l\.source_form_id\)\)/.test(cq) && /reverses_ledger_id IS NULL/.test(cq));
    check('P3 same claim rule as the R38 gate: re-claims only a clean GAS refusal (same marker) or its own retry / stale claim; GAS never called; same advisory lock as the Cash to HO writer; leader-only worker, CMD-only routes',
      /HISAB_CLAIM_REFUSED_V12177 = 'V12177_GAS_REFUSED_NOT_WRITTEN'/.test(v800p) && HP.GATE_REFUSED_V12177_HP === 'V12177_GAS_REFUSED_NOT_WRITTEN' &&
      /ON CONFLICT \(hk_ref\) DO NOTHING/.test(HP.CLAIM_INSERT_SQL_V12177_HP) && /status = 'FAILED_CHECK_SHEET' AND last_error = 'V12177_GAS_REFUSED_NOT_WRITTEN'/.test(HP.CLAIM_EXISTING_SQL_V12177_HP) &&
      !/callSubRpc|__SAMYAK_CALL_GAS|script\.google/.test(hpSrc) && HP.ADVISORY_LOCK_KEY_V12177_HP === 1217701 && /ADVISORY_LOCK_KEY_V12177 = 1217701/.test(read(path.join(SERVER, 'samyak_v12177_cash_to_ho_sheet_sync.js'))) &&
      /startHisabPushV12177\(\{[\s\S]{0,200}isActiveRevisionWorkerLeaderV12136\(pool\)/.test(idxP) && /mountHisabPushRoutesV12177\(app, \{ getPool: \(\) => pool \}\)/.test(idxP) &&
      (hpSrc.match(/if \(!isCmdV12177Hp\(req\)\) return res\.status\(403\)/g) || []).length === 2);
    // ---- fakes: Hisab Kitab workbook (real header shape: two "Purpose" columns, line breaks, Ankit's "TXN\nDate") ----
    const hdr = (first, who) => [first, 'From / To\nPerson', 'For Branch', 'Purpose', 'Purpose', `Amount Recd\nTo ${who}`, `Amount Spent\nBy ${who}`, 'Balance\nAmount', 'Checked ?'];
    const mkTabsP = () => ({
      Krishna: [['', '', '', '', '', 100, 0, 16780], hdr('Date', 'Krishna'),
        ['2026-12-16', 'Branch cash · KT', 'KT-Station', 'RecdfromBranch', '1500 handover [HK-261216-8675] [PSET-442405-220]', 1500, '', 1781, ''],
        ['2026-12-19', 'KT - X', 'RJ - Kota - Gumanpura', 'RecdfromBranch', 'Cash received [Ref: 1] [PSET-200000-002]', 14000, '', 15781, ''],
        ['2026-12-19', 'x', 'y', 'RecdfromBranch', 'typed [HKF-261219-55555-555]', 999, '', 16780, '']],
      Ankit: [['', '', '', '', '', 1, 0, 48367.5], hdr('TXN\nDate', 'Ankit'),
        ['2026-12-19', 'JP - K', 'RJ - Jaipur - Hathoj', 'RecdfromBranch', 'Cash received [PSET-300000-003]', 4000, '', 48367.5, '']]
    });
    const mkSheetsP = (tabs) => { const s = { tabs, appends: [], failAppend: 0,
      async listTabs(id) { return id === HKID ? { ok: true, titles: Object.keys(tabs) } : { ok: false, status: 404 }; },
      async readValues(id, tab) { const v = tabs[tab]; return v ? { ok: true, values: v.map((r) => r.slice()) } : { ok: false, status: 404 }; },
      async append(id, tab, cols, row) { if (s.failAppend > 0) { s.failAppend -= 1; return { ok: false, status: 503 }; } s.appends.push({ tab, row }); tabs[tab].push(row); return { ok: true, row: tabs[tab].length }; } };
      return s; };
    const SINCE = '2026-12-19T00:00:00.000Z';
    const L = (id, cust, dir, amt, hk, form, created, extra) => Object.assign({ ledger_id: id, custodian_key: cust, ymd: created.slice(0, 10), direction: dir, amount_rs: String(amt), from_to: '', for_branch: 'RJ - Kota - Borkheda',
      category: 'Branch cash settlement', narration: 'Partial Settlement', hk_ref: hk, source_form_id: form, source: form ? 'PORTAL_SETTLEMENT' : 'PORTAL_HISAB', created_at: created, sheet_row: null }, extra || {});
    const mkLedgerP = () => [
      L(1001, 'Krishna', 'CREDIT', 19700, 'HK-261219-1111', 'PSET-100000-001', '2026-12-19T05:00:00.000Z'),            // A: new, not in tab → append
      L(1002, 'Krishna', 'CREDIT', 14000, 'HK-261219-2222', 'PSET-200000-002', '2026-12-19T05:10:00.000Z'),            // B: GAS already wrote it → stamp only
      L(1003, 'Krishna', 'CREDIT', 5000, 'HK-261219-3333', 'PSET-300000-009', '2026-12-19T05:20:00.000Z'),             // C: gate claim in flight → hold
      L(1004, 'Ankit', 'CREDIT', 4000, 'HK-261219-4444', 'PSET-300000-003', '2026-12-19T05:30:00.000Z'),               // D: gate PUSHED, row not reported → stamp
      L(1005, 'Krishna', 'DEBIT', 999, 'HKF-261219-55555-555', null, '2026-12-19T05:40:00.000Z'),                     // E: id on Sheet, other side → hold
      L(1006, 'Krishna', 'CREDIT', 700, 'HK-261218-6666', 'PSET-600000-006', '2026-12-18T09:00:00.000Z'),              // F: backlog
      L(1007, 'Krishna', 'CREDIT', 800, 'HK-261219-7777', 'PSET-700000-007', '2026-12-19T05:50:00.000Z')               // G: gate refusal released → claim
    ];
    const mkDbP = (ledger, opt = {}) => {
      const db = { ledger, push: new Map(), seq: 0, since: opt.since === undefined ? SINCE : opt.since, sinceWrites: 0, stamps: [], writes: [], candParams: [] };
      const addPush = (p) => { db.seq += 1; const r = Object.assign({ push_id: db.seq, attempts: 1, last_error: null, sheet_row: null, planned_at: new Date('2026-12-19T06:00:00Z') }, p); db.push.set(r.hk_ref, r); return r; };
      db.addPush = addPush;
      const pushFor = (l) => Array.from(db.push.values()).find((x) => x.hk_ref === l.hk_ref) || Array.from(db.push.values()).find((x) => l.source_form_id && (x.hk_ref === l.source_form_id || x.source_form_id === l.source_form_id));
      const ro = (t) => { if (opt.readOnly) throw new Error('write attempted: ' + t.slice(0, 60)); };
      db.pool = {
        async connect() { return { query: async (t) => (/pg_try_advisory_lock/.test(t) ? { rows: [{ ok: !opt.locked }] } : { rows: [] }), release() {} }; },
        async query(text, params = []) {
          const t = String(text);
          if (/\/\*q:v12177-hisab-push\*\//.test(t)) {
            const backlogQ = /\$1::timestamptz IS NULL OR l\.created_at < \$1/.test(t);
            db.candParams.push(params);
            return { rows: db.ledger.filter((l) => !(l.sheet_row > 1)).filter((l) => (backlogQ ? (!params[0] || l.created_at < params[0])
              : (opt.ignoreSqlFilter || l.created_at >= params[0] || params[1]) && !/^(DR-HO-12116-|SHANKAR-AUTO-CR-)/.test(l.hk_ref)))
              .map((l) => { const p = pushFor(l); return Object.assign({}, l, p ? { push_id: p.push_id, push_hk_ref: p.hk_ref, push_status: p.status, push_by: p.planned_by, push_error: p.last_error || '', push_attempts: p.attempts, push_at: p.planned_at } : {}); }) };
          }
          if (/SELECT value FROM samyak_v12163_settings/.test(t)) return { rows: db.since ? [{ value: db.since }] : [] };
          if (/INSERT INTO samyak_v12163_settings/.test(t)) { ro(t); db.sinceWrites += 1; if (!db.since) db.since = new Date(Date.parse('2026-12-19T00:00:00Z')).toISOString(); return { rows: [], rowCount: 1 }; }
          // R38 gate queries (samyak_v800_…): same in-memory push log
          if (/UNION ALL/.test(t)) {
            const l = db.ledger.find((x) => x.source_form_id === params[0] && Number(x.sheet_row || 0) > 1);
            if (l) return { rows: [{ sr: l.sheet_row }] };
            const p = Array.from(db.push.values()).find((x) => (x.source_form_id === params[0] || x.hk_ref === params[0]) && x.status === 'PUSHED');
            return { rows: p ? [{ sr: p.sheet_row }] : [] };
          }
          if (/SELECT hk_ref, custodian_key, amount_rs/.test(t)) return { rows: db.ledger.filter((x) => x.source_form_id === params[0]).map((x) => ({ hk_ref: x.hk_ref, custodian_key: x.custodian_key, amount_rs: x.amount_rs, ymd: x.ymd, for_branch: x.for_branch })) };
          if (/INSERT INTO samyak_v12164_hisab_push_log AS p/.test(t)) {
            ro(t); const ex = db.push.get(params[0]);
            if (!ex) { const r = addPush({ hk_ref: params[0], source_form_id: params[1], custodian_key: params[2], direction: 'CREDIT', status: 'CLAIMED', planned_by: params[7] }); return { rows: [{ push_id: r.push_id }] }; }
            if (ex.status === 'FAILED_CHECK_SHEET' && ex.last_error === params[8]) { ex.status = 'CLAIMED'; ex.attempts += 1; ex.last_error = null; return { rows: [{ push_id: ex.push_id }] }; }
            return { rows: [] };
          }
          if (/SELECT status, sheet_row FROM samyak_v12164_hisab_push_log/.test(t)) { const ex = db.push.get(params[0]); return { rows: ex ? [{ status: ex.status, sheet_row: ex.sheet_row }] : [] }; }
          // this worker
          if (/INSERT INTO samyak_v12164_hisab_push_log\s*\n?\s*\(hk_ref/.test(t)) {
            ro(t); db.writes.push('claim-insert:' + params[0]);
            if (db.push.has(params[0])) return { rows: [] };
            const r = addPush({ hk_ref: params[0], source_form_id: params[1], custodian_key: params[2], direction: params[3], amount_rs: params[4], status: 'CLAIMED', planned_by: HP.PUSHED_BY_V12177_HP, planned_at: new Date() });
            return { rows: [{ push_id: r.push_id, attempts: 1 }] };
          }
          if (/SET status = 'CLAIMED', attempts = attempts \+ 1/.test(t)) {
            ro(t); db.writes.push('claim-existing:' + params[0]);
            const r = Array.from(db.push.values()).find((x) => x.push_id === params[0]);
            const mine = r && r.planned_by === HP.PUSHED_BY_V12177_HP;
            const ok = r && ((r.status === 'FAILED_CHECK_SHEET' && r.last_error === HP.GATE_REFUSED_V12177_HP) || (mine && r.status === 'FAILED_CHECK_SHEET' && String(r.last_error).startsWith(HP.RETRY_MARK_V12177_HP) && r.attempts < HP.MAX_ATTEMPTS_V12177_HP) || (mine && r.status === 'CLAIMED' && Date.now() - new Date(r.planned_at).getTime() > 15 * 60000));
            if (!ok) return { rows: [] };
            Object.assign(r, { status: 'CLAIMED', attempts: r.attempts + 1, last_error: null, planned_by: HP.PUSHED_BY_V12177_HP, planned_at: new Date() });
            return { rows: [{ push_id: r.push_id, attempts: r.attempts }] };
          }
          if (/UPDATE custodian_ledger_v12163 SET sheet_tab/.test(t)) { ro(t); const l = db.ledger.find((x) => x.ledger_id === params[0]); if (l && !(l.sheet_row > 1)) { l.sheet_tab = params[1]; l.sheet_row = params[2]; } db.stamps.push([params[0], params[1], params[2]]); return { rows: [], rowCount: 1 }; }
          if (/UPDATE samyak_v12164_hisab_push_log SET status = 'PUSHED'/.test(t)) { ro(t); const r = Array.from(db.push.values()).find((x) => x.push_id === params[0]); if (r) { r.status = 'PUSHED'; r.sheet_row = params[1]; r.last_error = null; } return { rows: [], rowCount: 1 }; }
          if (/UPDATE samyak_v12164_hisab_push_log SET status = 'FAILED_CHECK_SHEET'/.test(t)) { ro(t); const r = Array.from(db.push.values()).find((x) => x.push_id === params[0] && x.status === 'CLAIMED'); if (r) { r.status = 'FAILED_CHECK_SHEET'; r.last_error = params[1]; } return { rows: [], rowCount: r ? 1 : 0 }; }
          throw new Error('unexpected SQL: ' + t.slice(0, 80));
        }
      };
      return db;
    };
    const seedGate = (db) => {
      db.addPush({ hk_ref: 'HK-261219-3333', source_form_id: 'PSET-300000-009', custodian_key: 'Krishna', direction: 'CREDIT', status: 'CLAIMED', planned_by: 'v12177-outbox-hisab-claim' });
      db.addPush({ hk_ref: 'HK-261219-4444', source_form_id: 'PSET-300000-003', custodian_key: 'Ankit', direction: 'CREDIT', status: 'PUSHED', planned_by: 'v12177-outbox-hisab-claim', last_error: 'V12177_GAS_OK_HISAB_ROW_NOT_REPORTED' });
      db.addPush({ hk_ref: 'HK-261219-7777', source_form_id: 'PSET-700000-007', custodian_key: 'Krishna', direction: 'CREDIT', status: 'FAILED_CHECK_SHEET', planned_by: 'v12177-outbox-hisab-claim', last_error: 'V12177_GAS_REFUSED_NOT_WRITTEN' });
    };
    const NOWP = Date.parse('2026-12-19T08:00:00Z');
    HP.STATE_V12177_HP.heldUntil.clear();
    const tabsP = mkTabsP(); const shP = mkSheetsP(tabsP); const dbP = mkDbP(mkLedgerP()); seedGate(dbP);
    const p1 = await HP.runHisabPushTickV12177(dbP.pool, { env: {}, sheets: shP, now: NOWP });
    const byId = (id) => dbP.ledger.find((x) => x.ledger_id === id);
    check('P4 live pass: new row not in the tab → appended once (A, and G after the gate\'s clean refusal); GAS-written rows → found by id and stamped, no append (B, D in Ankit\'s "TXN Date" tab)',
      p1.appended === 2 && p1.stamped === 2 && shP.appends.length === 2 && shP.appends.every((a) => a.tab === 'Krishna') &&
      byId(1001).sheet_row === 6 && byId(1007).sheet_row === 7 && byId(1002).sheet_row === 4 && byId(1004).sheet_row === 3 && byId(1004).sheet_tab === 'Ankit', JSON.stringify([p1.errors, p1.held, p1.skipped]));
    const rowA = shP.appends[0].row;
    check('P5 the appended row carries the ids in the free-text column (2nd "Purpose"), the ₹ on the Recd side, the date and the running balance (last row ± amount)',
      /\[HK-261219-1111\] \[PSET-100000-001\]/.test(rowA[4]) && rowA[5] === 19700 && rowA[6] === '' && rowA[0] === '2026-12-19' && rowA[7] === 16780 + 19700 && rowA[3] === 'RecdfromBranch' &&
      dbP.push.get('HK-261219-1111').status === 'PUSHED' && dbP.push.get('HK-261219-1111').sheet_row === 6 && dbP.push.get('HK-261219-1111').planned_by === HP.PUSHED_BY_V12177_HP);
    check('P6 never appended: a claim held by the R38 gate (C stays CLAIMED, untouched), and an id already on the Sheet with another amount / side (E); backlog row F not even selected',
      byId(1003).sheet_row == null && dbP.push.get('HK-261219-3333').status === 'CLAIMED' && dbP.push.get('HK-261219-3333').planned_by === 'v12177-outbox-hisab-claim' &&
      byId(1005).sheet_row == null && p1.held === 2 && p1.errors.CLAIMED_ELSEWHERE_NOT_ON_SHEET === 1 && p1.errors.ID_ON_SHEET_AMOUNT_DIFFERS === 1 &&
      byId(1006).sheet_row == null && !dbP.writes.some((w) => /HK-261218-6666/.test(w)) && dbP.candParams[0][1] === false && dbP.candParams[0][0] === SINCE);
    // R38 cross-check: once this worker holds / pushed the claim, the outbox gate sends the neutral givenTo (Exp row only).
    const itemA = { formId: 'PSET-100000-001', amountRs: 19700, normalizedPayload: { submittedDate: '2026-12-19' } };
    const gA = await V800p.hisabCreditGateV12177(dbP.pool, itemA, { amount: 19700, forBranch: 'RJ - Kota - Borkheda', givenTo: 'Krishna' });
    const dbQ = mkDbP([L(2001, 'Zahid', 'CREDIT', 4000, 'HK-261219-9001', 'PSET-900000-001', '2026-12-19T05:00:00.000Z')]);
    dbQ.addPush({ hk_ref: 'HK-261219-9001', source_form_id: 'PSET-900000-001', custodian_key: 'Zahid', direction: 'CREDIT', status: 'CLAIMED', planned_by: HP.PUSHED_BY_V12177_HP, planned_at: new Date() });
    const gQ = await V800p.hisabCreditGateV12177(dbQ.pool, { formId: 'PSET-900000-001', amountRs: 4000, normalizedPayload: {} }, { amount: 4000, givenTo: 'Zahid' });
    check('P7 one credit per settlement with the R38 gate: after this worker pushed → gate sees PUSHED (neutral); while this worker holds the claim → gate cannot claim (neutral)',
      gA.claimed === false && gA.posted === true && gQ.claimed === false && dbQ.push.get('HK-261219-9001').status === 'CLAIMED' && dbQ.push.get('HK-261219-9001').planned_by === HP.PUSHED_BY_V12177_HP);
    // Same entries again: stamped rows are no longer candidates; a lost stamp (PG write lost after the append) is found by id.
    const p2 = await HP.runHisabPushTickV12177(dbP.pool, { env: {}, sheets: shP, now: NOWP + 5 * 60000 });
    byId(1001).sheet_row = null; dbP.push.delete('HK-261219-1111');
    const p3 = await HP.runHisabPushTickV12177(dbP.pool, { env: {}, sheets: shP, now: NOWP + 10 * 60000 });
    check('P8 idempotent: a second pass appends nothing; a row whose stamp was lost is found by its id (whole token) and re-stamped, never appended twice',
      p2.appended === 0 && p3.appended === 0 && shP.appends.length === 2 && byId(1001).sheet_row === 6 && tabsP.Krishna.filter((r) => (r || []).some((c) => /\[PSET-100000-001\]/.test(String(c)))).length === 1 &&
      HP.findEntryInTabV12177([['x [HK-261219-11110]'], ['y HK-261219-1111x']], [], { ids: ['HK-261219-1111'], direction: 'CREDIT', amountRs: 1 }).how === 'NONE');
    // Failure → retry with back-off → give up after 10.
    HP.STATE_V12177_HP.heldUntil.clear();
    const tabsF = mkTabsP(); const shF = mkSheetsP(tabsF); shF.failAppend = 1;
    const dbF = mkDbP([L(3001, 'Krishna', 'CREDIT', 2500, 'HK-261219-3001', 'PSET-300100-001', '2026-12-19T05:00:00.000Z')]);
    const f1 = await HP.runHisabPushTickV12177(dbF.pool, { env: {}, sheets: shF, now: NOWP });
    const pf = dbF.push.get('HK-261219-3001');
    const eF = HP.entryFromLedgerRowV12177({ hk_ref: 'X', push_id: 1, push_status: 'FAILED_CHECK_SHEET', push_by: HP.PUSHED_BY_V12177_HP, push_error: HP.RETRY_MARK_V12177_HP + ': x', push_attempts: 1, push_at: new Date(NOWP).toISOString() });
    const eG = HP.entryFromLedgerRowV12177({ hk_ref: 'X', push_id: 1, push_status: 'FAILED_CHECK_SHEET', push_by: HP.PUSHED_BY_V12177_HP, push_error: HP.RETRY_MARK_V12177_HP + ': x', push_attempts: 10, push_at: new Date(NOWP).toISOString() });
    check('P9 a failed append releases the claim as RETRY (not re-claimable by the gate), backs off (2 min after 1 failure), re-claims, then gives up after 10 attempts',
      f1.failed === 1 && pf.status === 'FAILED_CHECK_SHEET' && pf.last_error.startsWith(HP.RETRY_MARK_V12177_HP) && pf.last_error !== HP.GATE_REFUSED_V12177_HP &&
      HP.decideV12177Hp(eF, NOWP + 60000) === 'BACKING_OFF' && HP.decideV12177Hp(eF, NOWP + 121000) === 'CLAIM_EXISTING' && HP.decideV12177Hp(eG, NOWP + 99e6) === 'GAVE_UP' &&
      HP.decideV12177Hp(HP.entryFromLedgerRowV12177({ hk_ref: 'X' }), NOWP) === 'CLAIM_NEW' &&
      HP.decideV12177Hp(HP.entryFromLedgerRowV12177({ hk_ref: 'X', push_id: 1, push_status: 'PLANNED', push_by: 'release' }), NOWP) === 'STAMP_ONLY');
    pf.planned_at = new Date(NOWP - 3 * 60000);
    const f2 = await HP.runHisabPushTickV12177(dbF.pool, { env: {}, sheets: shF, now: NOWP + 3 * 60000 });
    check('P10 the retry re-claims and appends exactly once', f2.appended === 1 && shF.appends.length === 1 && dbF.push.get('HK-261219-3001').status === 'PUSHED' && dbF.ledger[0].sheet_row === tabsF.Krishna.length);
    // dryrun / off / lock / no since marker
    HP.STATE_V12177_HP.heldUntil.clear();
    const shD = mkSheetsP(mkTabsP()); const dbD = mkDbP(mkLedgerP(), { readOnly: true }); seedGate(dbD);
    const d1 = await HP.runHisabPushTickV12177(dbD.pool, { env: { SAMYAK_V12177_HISAB_PUSH: 'dryrun' }, sheets: shD, now: NOWP });
    const dbO = mkDbP(mkLedgerP(), { readOnly: true });
    const o1 = await HP.runHisabPushTickV12177(dbO.pool, { env: { SAMYAK_V12177_HISAB_PUSH: 'off' }, sheets: shD, now: NOWP });
    const dbK = mkDbP(mkLedgerP(), { locked: true });
    const k1 = await HP.runHisabPushTickV12177(dbK.pool, { env: {}, sheets: shD, now: NOWP });
    check('P11 dryrun writes nothing (no claim, no stamp, no append) but plans; off does nothing; another writer holding the lock → pass skipped',
      shD.appends.length === 0 && d1.planned.some((p) => p.ledgerId === 1001 && p.how === 'WOULD_APPEND') && d1.planned.some((p) => p.ledgerId === 1002 && p.how === 'ALREADY_ON_SHEET') &&
      o1.skippedPass === true && o1.why === 'SWITCH_OFF' && dbO.candParams.length === 0 && k1.skippedPass === true && k1.why === 'LOCKED_BY_OTHER_WRITER' && dbK.candParams.length === 0);
    const dbS = mkDbP(mkLedgerP(), { since: null });
    await HP.runHisabPushTickV12177(dbS.pool, { env: {}, sheets: mkSheetsP(mkTabsP()), now: NOWP });
    const dbS2 = mkDbP(mkLedgerP(), { since: null, readOnly: true });
    const s2 = await HP.runHisabPushTickV12177(dbS2.pool, { env: { SAMYAK_V12177_HISAB_PUSH: 'dryrun' }, sheets: mkSheetsP(mkTabsP()), now: NOWP });
    check('P12 go-live moment stored once by the first live pass (INSERT … ON CONFLICT DO NOTHING); a dry run never writes it and treats every existing row as backlog',
      dbS.sinceWrites === 1 && /ON CONFLICT \(key\) DO NOTHING/.test(hpSrc) && s2.candidates === 0 && Date.parse(dbS2.candParams[0][0]) === NOWP && s2.since === '');
    // Backlog: in-code guard + replay holds a hand-typed twin.
    HP.STATE_V12177_HP.heldUntil.clear();
    const tabsB = mkTabsP(); tabsB.Krishna.push(['2026-12-18', 'Branch', 'Borkheda', 'RecdfromBranch', 'cash typed by hand', 700, '', 17480, '']);
    const shB = mkSheetsP(tabsB);
    const dbB = mkDbP([mkLedgerP()[5]], { ignoreSqlFilter: true });
    const b1 = await HP.runHisabPushTickV12177(dbB.pool, { env: {}, sheets: shB, now: NOWP });
    const dbB2 = mkDbP([mkLedgerP()[5]]);
    const b2 = await HP.runHisabPushTickV12177(dbB2.pool, { env: { SAMYAK_V12177_HISAB_BACKLOG_REPLAY: 'on' }, sheets: shB, now: NOWP });
    check('P13 backlog never flows with replay off (even if the SQL returned it); with replay on a hand-typed twin (same side + ₹ within ±2 days, no id) holds it — nothing appended',
      b1.errors.BACKLOG_NOT_REPLAYED === 1 && dbB.writes.length === 0 && b2.held === 1 && b2.errors.POSSIBLE_MANUAL_TWIN === 1 && shB.appends.length === 0 &&
      /V12177_HISAB_PUSH_HELD: possible hand-typed twin Krishna row 6/.test(dbB2.push.get('HK-261218-6666').last_error));
    // Backlog report: CMD-only, read-only, per custodian count / ₹ / already in the tab.
    HP.STATE_V12177_HP.heldUntil.clear();
    const dbR = mkDbP(mkLedgerP().concat([L(1008, 'Krishna', 'DEBIT', 35200, 'DR-HO-12116-KTEST1', null, '2026-12-18T08:00:00.000Z')]), { readOnly: true, since: '2026-12-20T00:00:00.000Z' });
    const rep = await HP.hisabBacklogReportV12177(dbR.pool, { env: {}, sheets: mkSheetsP(mkTabsP()) });
    const kr = rep.custodians.find((c) => c.custodian === 'Krishna'); const an = rep.custodians.find((c) => c.custodian === 'Ankit');
    check('P14 backlog report (read-only): per custodian count, ₹, already-in-tab vs not, Cash to HO rows marked as owned by their writer; nothing written',
      rep.readOnly === true && rep.entries === 8 && kr.count === 7 && kr.totalRs === 19700 + 14000 + 5000 + 999 + 700 + 800 + 35200 && kr.alreadyInTab.count === 1 && kr.alreadyInTab.rs === 14000 &&
      kr.cashToHoOwned.count === 1 && kr.cashToHoOwned.rs === 35200 && kr.idAmountDiffers === 1 && an.alreadyInTab.count === 1 && an.alreadyInTab.rs === 4000 && rep.sheetChecked === true &&
      rep.items.find((i) => i.ledgerId === 1008).ids.includes('HO-12116-KTEST1'));
    const routes = {}; const fakeApp = { get: (p, h) => { routes[p] = h; } };
    HP.mountHisabPushRoutesV12177(fakeApp, { getPool: () => dbR.pool });
    const mkRes = () => { const r = { code: 200, body: null, set() { return r; }, status(c) { r.code = c; return r; }, json(b) { r.body = b; return r; } }; return r; };
    const r403 = mkRes(); await routes['/api/v12177/hisab-push/backlog']({ samyakVerifiedEmail: 'someone@example.com', query: {} }, r403);
    const r403b = mkRes(); await routes['/api/v12177/hisab-push/status']({ query: {} }, r403b);
    check('P15 GET /api/v12177/hisab-push/backlog and /status are CMD-only (verified cookie identity, same check as the Cash-to-HO backlog report)',
      r403.code === 403 && r403b.code === 403 && /isCmdRequestV12177\(req\)/.test(hpSrc) && Object.keys(routes).length === 2);
    const TWp = require(path.join(SERVER, 'samyak_v12177_sheet_truth_watch.js'));
    check('P16 status on /api/health/parity (sheetTruthWatchV12177.hisabPush) and log line [v12.1.77 HISAB_PUSH]; Cash to HO writer maps the same free-text column (ids findable)',
      Boolean(TWp.paritySummaryV12177().hisabPush) && TWp.paritySummaryV12177().hisabPush.mode === 'on' && /\[v12\.1\.77 HISAB_PUSH\]/.test(hpSrc) &&
      /completeHisabMapV12177Hp\(custodianLedger\.mapHisabHeaderV12163\(values\)\)/.test(read(path.join(SERVER, 'samyak_v12177_cash_to_ho_sheet_sync.js'))) &&
      HP.completeHisabMapV12177Hp(CLp.mapHisabHeaderV12163(HP.normalizeHeaderRowsV12177Hp([hdr('TXN\nDate', 'Ankit')]))).map.narration === 4);
  }

  console.log('Q. Branch-cash submit: form saved in PostgreSQL first; one idempotency key per form fill (no lost / double forms)');
  {
    const BCS = require(path.join(SERVER, 'samyak_v12177_branch_cash_idem.js'));
    const V790 = require(path.join(SERVER, 'samyak_v790_branch_cash_forms_and_accounts_resolution_engine.js'));
    const v790Src = read(path.join(SERVER, 'samyak_v790_branch_cash_forms_and_accounts_resolution_engine.js'));
    const today = new Date(Date.now() + 19800000).toISOString().slice(0, 10);
    const k1 = BCS.idsForKeyV12177('PARTIAL', 'BCStest-key-0001', today);
    check('Q1 ids come from the key (same key → same form id + HK ref, same shapes as before); junk keys ignored',
      /^PSET-\d{6}-\d{3}$/.test(k1.formId) && /^HK-\d{6}-\d{4}$/.test(k1.hkRef) && BCS.idsForKeyV12177('PARTIAL', 'BCStest-key-0001', today).formId === k1.formId &&
      BCS.idsForKeyV12177('PARTIAL', 'BCStest-key-0002', today).formId !== k1.formId && /^EXP-/.test(BCS.idsForKeyV12177('EXPENSE', 'BCStest-key-0001', today).formId) &&
      BCS.cleanIdemKeyV12177('x') === '' && BCS.cleanIdemKeyV12177("a'; DROP TABLE x;--") === '' && BCS.cleanIdemKeyV12177('BCSabc-12345') === 'BCSabc-12345');
    // Functional: the real route on a fake app, fake pool, and a proof upload that never finishes (the 16-Dec hang).
    BCS.PROOF_TIMEOUT_MS_V12177 = 30; BCS.SAVE_TIMEOUT_MS_V12177 = 60;
    const seq = []; const forms = new Map(); const mode = { insertFails: false, insertHangs: false };
    const pool = { async query(text, params = []) {
      const t = String(text);
      if (/ON CONFLICT \(form_id\) DO NOTHING/.test(t)) {
        seq.push('SAVE_FIRST:' + params[0]);
        if (mode.insertFails) throw new Error('connection terminated');
        if (mode.insertHangs) return new Promise(() => {});
        if (forms.has(params[0])) return { rows: [] };
        forms.set(params[0], { form_id: params[0], submitted_date: params[1], form_type: params[2], form_type_label: params[3], student_or_title: params[5], branch: params[6], amount_rs: params[7], mode: params[8], submitted_by: params[9], settled: params[10], settlement_status: params[11], remarks: params[14] });
        return { rows: [{ form_id: params[0] }] };
      }
      if (/FROM samyak_submitted_forms_v751 WHERE form_id = \$1/.test(t)) { seq.push('LOOKUP:' + params[0]); const r = forms.get(params[0]); return { rows: r ? [r] : [] }; }
      if (/INSERT INTO samyak_submitted_forms_v751/.test(t)) { seq.push('UPSERT:' + params[0]); if (!forms.has(params[0])) forms.set(params[0], { form_id: params[0], branch: params[6], amount_rs: params[7], remarks: params[14] }); return { rows: [] }; }
      return { rows: [], rowCount: 0 };
    } };
    const posts = {}; const fakeApp = { get() {}, post(p, ...h) { posts[p] = h[h.length - 1]; } };
    const live = { submittedFormsById: new Map() };
    V790.mountV790Routes(fakeApp, {
      getPool: () => pool,
      samyakV700: { classifyViewerAccessV700: () => ({ isPartner: false, canViewAllBranches: true, allowedBranches: [], email: 'staff.t@example.com', displayName: 'Staff T' }), branchMatchesAllowedV733: () => true },
      samyakV735: { LIVE_STATE_V735: live },
      v760Engine: { saveAttachmentDataUrlV760: () => { seq.push('PROOF'); return new Promise(() => {}); } }
    });
    const submit = async (body) => { const res = { code: 200, body: null, status(c) { res.code = c; return res; }, json(b) { res.body = b; return res; }, set() { return res; } };
      await posts['/api/v79/branch-cash/submit-smart']({ body, query: {}, headers: {}, get: () => '' }, res); return res; };
    const base = { branch: 'RJ - Kota - Borkheda', settlementMode: 'PARTIAL', methodOrCategory: 'CASH TO HEAD OFFICE', custodianOrBank: 'Krishna', amountRs: 19700, billOrSlipDataUrl: 'data:image/jpeg;base64,AAAA', enforceUiAttachments: true };
    const t0 = Date.now();
    const s1 = await submit(Object.assign({ idempotencyKeyV12177: 'BCStest-key-0001' }, base));
    const ms1 = Date.now() - t0;
    check('Q2 the form row is saved FIRST (before the proof upload); a proof upload that hangs no longer holds the answer (time-limited) — ok with the key-derived form id',
      s1.code === 200 && s1.body.ok === true && s1.body.formId === k1.formId && seq.indexOf('SAVE_FIRST:' + k1.formId) >= 0 && seq.indexOf('SAVE_FIRST:' + k1.formId) < seq.indexOf('PROOF') && forms.has(k1.formId) && ms1 < 5000, JSON.stringify(seq));
    global.__SAMYAK_V860_BRANCH_CASH_IDEMP && global.__SAMYAK_V860_BRANCH_CASH_IDEMP.clear(); // the retry lands on another instance
    const n0 = seq.filter((x) => /^SAVE_FIRST/.test(x)).length; const p0 = seq.filter((x) => x === 'PROOF').length;
    const s2 = await submit(Object.assign({ idempotencyKeyV12177: 'BCStest-key-0001' }, base));
    check('Q3 retry with the same key (after a timeout, any instance) → the saved form comes back (idempotentReplayV12177), nothing saved or uploaded again',
      s2.body.ok === true && s2.body.idempotentReplayV12177 === true && s2.body.formId === k1.formId && s2.body.hkRef === k1.hkRef && forms.size === 1 &&
      seq.filter((x) => /^SAVE_FIRST/.test(x)).length === n0 && seq.filter((x) => x === 'PROOF').length === p0);
    mode.insertFails = true;
    const p1 = seq.filter((x) => x === 'PROOF').length;
    const s3 = await submit(Object.assign({ idempotencyKeyV12177: 'BCStest-key-0003' }, base, { amountRs: 501 }));
    mode.insertFails = false; mode.insertHangs = true;
    const s3b = await submit(Object.assign({ idempotencyKeyV12177: 'BCStest-key-0004' }, base, { amountRs: 502 }));
    mode.insertHangs = false;
    check('Q4 save fails or hangs → 503 FORM_NOT_SAVED_V12177 before any other work (no proof upload, never "ok" for an unsaved form)',
      s3.code === 503 && s3.body.code === 'FORM_NOT_SAVED_V12177' && s3b.code === 503 && s3b.body.code === 'FORM_NOT_SAVED_V12177' && seq.filter((x) => x === 'PROOF').length === p1 && forms.size === 1);
    const s4 = await submit(Object.assign({}, base, { amountRs: 503 }));
    check('Q5 an old client without a key still saves first (random id as before)', s4.body.ok === true && forms.has(s4.body.formId) && s4.body.formId !== k1.formId && !s4.body.idempotentReplayV12177);
    // Duplicate-expense guard lets a same-key retry through to the replay instead of asking "is this a duplicate?".
    const DG = require(path.join(SERVER, 'samyak_v12142_duplicate_expense_guard_engine.js'));
    const kE = BCS.idsForKeyV12177('EXPENSE', 'BCStest-key-0005', today);
    forms.set(kE.formId, { form_id: kE.formId, branch: 'RJ - Kota - Borkheda', amount_rs: 580, remarks: '[HK-261219-1234]' });
    const dgPool = { async query(text, params) { const t = String(text); if (/WHERE form_id = \$1/.test(t)) { const r = forms.get(params[0]); return { rows: r ? [r] : [] }; } if (/form_type IN \('CENTER_EXPENSE', 'EXPENSE'\)/.test(t)) return { rows: [{ form_id: kE.formId, submitted_ymd: today }] }; return { rows: [] }; } };
    const mw = DG.createDuplicateExpenseGuardMiddlewareV12142(() => dgPool);
    const runMw = async (body) => { let nexted = false; const res = { statusCode: 200, status(c) { res.statusCode = c; return res; }, json(b) { res.body = b; return res; }, on() {} };
      await mw({ method: 'POST', path: '/api/v79/branch-cash/submit-smart', body, get: () => '' }, res, () => { nexted = true; }); return { nexted, res }; };
    const eBody = { branch: 'RJ - Kota - Borkheda', settlementMode: 'EXPENSE', methodOrCategory: 'Utility Items', amountRs: 580 };
    const g1 = await runMw(Object.assign({ idempotencyKeyV12177: 'BCStest-key-0005' }, eBody));
    DG._LOCKS_V12142.clear();
    const g2 = await runMw(Object.assign({ idempotencyKeyV12177: 'BCStest-key-0006' }, eBody));
    check('Q6 duplicate-expense guard: a retry whose key already saved the row passes through (route replays it); a different key still gets the 409 question',
      g1.nexted === true && g2.nexted === false && g2.res.statusCode === 409 && g2.res.body.code === 'DUPLICATE_EXPENSE_V12142');
    const cliSrc = read(path.join(PORTAL, 'client-src', 'v700-apple-os', '02-restoration-passbook-v790.js'));
    const seg = (s) => (s.match(/window\.submitSmartBranchCashOrExpenseV790 = async function[\s\S]*?window\.stampZeroBranchCashV790/) || [''])[0];
    check('Q7 client: one key per form fill, re-used for the same form after a timeout / error, cleared after success; built v700 copy matches the source',
      /idempotencyKeyV12177: idemKeyV12177/.test(seg(cliSrc)) && /pendV12177\.sig === sigV12177/.test(seg(cliSrc)) && /window\.__smyk790IdemV12177 = null;/.test(seg(cliSrc)) &&
      /catch \(eV12177\)/.test(seg(cliSrc)) && seg(cliSrc).length > 0 && seg(cliSrc) === seg(v700Src));
    check('Q8 route changes sit in v12177-BCS regions; kill switch SAMYAK_V12177_BRANCH_CASH_SAVE_FIRST=0; save-first uses the route\'s own columns (ON CONFLICT DO NOTHING)',
      (v790Src.match(/\/\* v12177-BCS:begin \*\//g) || []).length === 2 && BCS.saveFirstOnV12177({ SAMYAK_V12177_BRANCH_CASH_SAVE_FIRST: '0' }) === false && BCS.saveFirstOnV12177({}) === true &&
      /ON CONFLICT \(form_id\) DO NOTHING/.test(read(path.join(SERVER, 'samyak_v12177_branch_cash_idem.js'))));
  }

  console.log('R. Parity watchdog "duplicate live receipts" mirrors the canonical ledger\'s ADM rule');
  {
    const IE = require(path.join(SERVER, 'samyak_v12144b_integrity_tasks_engine.js'));
    const ieSrc = read(path.join(SERVER, 'samyak_v12144b_integrity_tasks_engine.js'));
    let sql = ''; const qs = [];
    await IE.runIntegrityWatchdogV12144b({ query: async (t) => { qs.push(String(t)); sql = String(t); return { rows: [{ placeholder_hash_rows: 0, duplicate_live_receipts: 2, paid_gt_net_rows: 0, paid_gt_net_rs: 0 }] }; } }, 'gate195');
    const dupPart = (sql.match(/\(SELECT COALESCE\(SUM\(n - 1\), 0\) FROM \([\s\S]*?AS duplicate_live_receipts/) || [''])[0];
    check('R1 an ADM-… lump is left out when the same student (normalised id, as in v_canonical_student_fee_ledger) has a live native receipt; grouping / other filters unchanged',
      /AND NOT \(COALESCE\(receipt_no, ''\) ~\* '\^ADM-'/.test(dupPart) &&
      dupPart.includes("UPPER(BTRIM(REGEXP_REPLACE(REGEXP_REPLACE(COALESCE(fee_receipts.enrollment_id, ''), '^ID\\s*[:\\-]?\\s*', '', 'i'), '\\s+', '', 'g'))) IN (") &&
      /COALESCE\(t\.receipt_no, ''\) !~\* '\^ADM-' AND COALESCE\(t\.enrollment_id, ''\) <> ''/.test(dupPart) &&
      /GROUP BY enrollment_id,[\s\S]*ROUND\(amount\)\s*HAVING COUNT\(\*\) > 1/.test(dupPart) && /audit_status <> 'REJECTED' AND COALESCE\(amount, 0\) > 0/.test(dupPart));
    check('R2 read-only (one SELECT), metric still drives the RED verdict at > 0; ledger view and receipts untouched (change inside v12177-DUP regions)',
      qs.length === 1 && /^\s*SELECT/.test(qs[0]) && IE.watchdogVerdictV12144b({ placeholderHashRows: 0, duplicateLiveReceipts: 2, paidGtNetRows: 0, paidGtNetRs: 0, sheetsDeltaRs: 0 }).status === 'RED' &&
      (ieSrc.match(/\/\* v12177-DUP:begin \*\//g) || []).length === 2 && !/CREATE (OR REPLACE )?VIEW|UPDATE fee_receipts|DELETE FROM fee_receipts/.test(ieSrc.split('v12177-DUP:begin').slice(1).map((x) => x.split('v12177-DUP:end')[0]).join('')));
  }

  console.log('W. S-perf — CRM list + conversion reads stay up when the database is busy (18-Dec 500s)');
  {
    const SC = require(path.join(SERVER, 'samyak_v12146_sales_cockpit_engine.js'));
    const RE = require(path.join(SERVER, 'samyak_v12166_release_engine.js'));
    const V854 = require(path.join(SERVER, 'samyak_v854_franchise_meritto_b2b_crm_engine.js'));
    const scSrcW = read(path.join(SERVER, 'samyak_v12146_sales_cockpit_engine.js'));
    const reSrcW = read(path.join(SERVER, 'samyak_v12166_release_engine.js'));
    const v854SrcW = read(path.join(SERVER, 'samyak_v854_franchise_meritto_b2b_crm_engine.js'));
    const busy = () => new Error('PG_POOL_FAST_GUARD_V983_6500MS');
    const tagOf = (sql) => (String(sql).match(/\/\*q:([a-z0-9_-]+)\*\//) || [])[1] || String(sql).trim().split(/\s+/).slice(0, 2).join(' ');
    // Fake pool with connect(): every statement logged per client; a mode flag makes the list / counts / conversion slow.
    const mkPoolW = (st) => {
      const log = [];
      const answer = async (sql, params) => {
        const t = tagOf(sql); log.push({ t, sql: String(sql), params: params || [] });
        if (/^(BEGIN|SET|COMMIT|ROLLBACK)/.test(t)) return { rows: [] };
        if (st.fail && st.fail.test(t)) throw st.failWith ? st.failWith() : busy();
        if (t === 'identity') return { rows: [] };
        if (t === 'list-count') { st.counts = (st.counts || 0) + 1; return { rows: [{ n: st.total }] }; }
        if (t === 'list-rows') { await new Promise((r) => setTimeout(r, st.delayMs || 0)); return { rows: st.rows }; }
        if (t === 'view-counts') { st.views = (st.views || 0) + 1; return { rows: [{ MY_FOCUS: 3, LAST_7_DAYS: 2, RECENTLY_TALKED: 1, HOT_AI: 1, UNASSIGNED: 0, ALL: st.total, MINE: 1 }] }; }
        if (t === 'v12166-conv') { st.conv = (st.conv || 0) + 1; return { rows: [{ leads: st.total, visits: 40, admissions: 10, visit_admissions: 8 }] }; }
        return { rows: [] };
      };
      return { log, released: [], query: answer, connect: async function () { const self = this; return { query: answer, release(d) { self.released.push(d === true ? 'discard' : 'ok'); } }; } };
    };
    const viewer = { email: 'w-cmd@example.com', isEffectiveCmd: true, isCmd: true, canViewAllBranches: true, allowedBranches: ['ALL'] };
    const depsW = (pool, nowRef) => ({ getPool: () => pool, skipWarmV12172: true, now: () => nowRef.t,
      samyakV700: { classifyViewerAccessV700: () => viewer },
      v854: { resolveFranchiseB2bAclV854: () => ({ allowed: true, canViewAllOwners: true, canBulkManage: true, mode: 'ADMIN' }), resolveStrictFiveRosterMemberV12126: () => null } });
    const mkApp = () => { const h = {}; return { h, get: (p, fn) => { h['GET ' + p] = fn; }, post: (p, fn) => { h['POST ' + p] = fn; }, put() {}, patch() {}, delete() {}, use() {} }; };
    const callW = async (fn, query, params) => {
      const r = { code: 200, body: null, headers: {}, setHeader(k, v) { r.headers[k] = v; }, set() { return r; }, status(c) { r.code = c; return r; }, json(b) { r.body = b; return r; } };
      await fn({ samyakVerifiedEmail: viewer.email, headers: {}, query: Object.assign({}, query), params: Object.assign({}, params), body: {} }, r);
      return r;
    };
    const rowsW = [{ lead_id: 'FB2B-1', investor_name: 'Test Investor', mobile_10: '9000000001', city: 'Kota', state: 'Rajasthan', stage: 'Interested', owner_name: 'Unassigned', owner_email: '', call_count: 0, created_at: new Date(Date.UTC(2026, 11, 10)), is_mine: false, smart_tier: 5 }];
    const nowRef = { t: Date.UTC(2026, 11, 18, 8, 19) };
    const st = { total: 8329, rows: rowsW };
    const poolW = mkPoolW(st);
    const app = mkApp(); SC.mountV12146SalesCockpitRoutes(app, depsW(poolW, nowRef));
    const page = app.h['GET /api/v12146/leads/:kind/page'];
    const q = { view: 'MY_FOCUS', sort: 'NAME_AZ', pageSize: '200', page: '1', onlyMe: '0' };
    const r1 = await callW(page, q, { kind: 'franchise' });
    const pm = SC.pageMathV12146(8329, 1, 200, 1);
    const keysBefore = ['ok', 'version', 'kind', 'view', 'requestedView', 'sort', 'onlyMe', 'sourceBucket', 'stages', 'createdFrom', 'createdTo', 'filtersV12160', 'mobileOverride', 'identity', 'rbac']
      .concat(Object.keys(pm)).concat(['items', 'views', 'mineCount', 'queryMs']);
    check('W1 same output shape: franchise page answers the same fields as before (no extra field when fresh), same rows, counts and paging',
      r1.code === 200 && JSON.stringify(Object.keys(r1.body).sort()) === JSON.stringify(Array.from(new Set(keysBefore)).sort()) && r1.body.totalMatched === 8329 &&
      r1.body.items.length === 1 && r1.body.items[0].leadId === 'FB2B-1' && r1.body.views.length === SC.SMART_VIEWS_V12146.length && r1.body.mineCount === 1, Object.keys(r1.body || {}).join(','));
    const txLog = poolW.log.map((l) => l.t);
    check('W2 count + rows run in one READ ONLY transaction with a 6 s server-side statement timeout (connection released, not discarded)',
      txLog.filter((t) => t === 'BEGIN READ').length === 2 && poolW.log.some((l) => /^SET LOCAL statement_timeout = 6000$/.test(l.sql)) &&
      txLog.indexOf('list-count') < txLog.indexOf('list-rows') && poolW.released.length === 2 && poolW.released.every((x) => x === 'ok') && SC.READ_TX_TIMEOUT_MS_V12177 < 6500);
    // Burst: 4 identical page loads inside 2 s (08:19:08Z pattern) → one list read, one counts read.
    const c0 = st.counts; const v0 = st.views; st.delayMs = 30;
    nowRef.t += 20 * 1000;
    const burst = await Promise.all([1, 2, 3, 4].map(() => callW(page, q, { kind: 'franchise' })));
    check('W3 four identical page loads at once share one list read and one counts read (same answer to each)',
      burst.every((r) => r.code === 200 && r.body.totalMatched === 8329) && st.counts - c0 === 1 && st.views - v0 === 1, `count reads ${st.counts - c0}, view reads ${st.views - v0}`);
    const c1 = st.counts; const v1 = st.views;
    nowRef.t += 5 * 1000; st.delayMs = 0;
    const r2 = await callW(page, q, { kind: 'franchise' });
    check('W4 the list is re-read every time (never served from cache while the database answers); badge counts cached 15 s',
      r2.code === 200 && st.counts - c1 === 1 && st.views - v1 === 0 && SC.LIST_CACHE_V12177.freshMs === 0 && SC.VIEWS_CACHE_V12177.freshMs === 15000);
    // Busy database: list + counts time out → last good answer (stale) instead of a 500.
    nowRef.t += 60 * 1000; st.fail = /^(list-count|list-rows|view-counts)$/;
    const r3 = await callW(page, q, { kind: 'franchise' });
    check('W5 busy database (pool guard timeout) → 200 with the last good list + counts for this scope, stale: true + staleAgeS + countsStale — not a 500',
      r3.code === 200 && r3.body.stale === true && r3.body.staleAgeS >= 60 && r3.body.countsStale === true && r3.body.totalMatched === 8329 && r3.body.items[0].leadId === 'FB2B-1' && r3.body.views.length === SC.SMART_VIEWS_V12146.length);
    const r4 = await callW(page, Object.assign({}, q, { view: 'HOT_AI', sort: 'OLDEST', onlyMe: '1' }), { kind: 'franchise' });
    check('W6 no last good answer for that scope → still a 500 (nothing invented, nothing from another scope)', r4.code === 500 && r4.body.ok === false);
    st.fail = /^view-counts$/; nowRef.t += 30 * 1000;
    const r5 = await callW(page, Object.assign({}, q, { view: 'LAST_7_DAYS', onlyMe: '1' }), { kind: 'franchise' });
    check('W7 counts alone time out with no last good answer → the list still answers (views null, countsStale) — badges never fail the page',
      r5.code === 200 && r5.body.views === null && r5.body.mineCount === null && r5.body.countsStale === true && r5.body.items.length === 1 && r5.body.stale === undefined);
    st.fail = /^list-count$/; st.failWith = () => Object.assign(new Error('column x does not exist'), { code: '42703' });
    const r6 = await callW(page, q, { kind: 'franchise' });
    check('W8 SQL errors are never hidden behind the last good answer (42703 → 503 NOT_PROVISIONED as before)', r6.code === 503 && r6.body.code === 'SALES_COCKPIT_NOT_PROVISIONED');
    st.fail = null; st.failWith = null;
    nowRef.t += 11 * 60 * 1000; st.fail = /^(list-count|list-rows)$/;
    const r7 = await callW(page, q, { kind: 'franchise' });
    check('W9 last good answer kept 10 min only — older → 500 (no ancient lists)', r7.code === 500);
    st.fail = null;
    check('W10 busy / timeout classifier: guard, pool connect, pg query_timeout, statement timeout 57014 → busy; SQL errors → not busy',
      SC.isDbBusyErrorV12177(busy()) && SC.isDbBusyErrorV12177(new Error('timeout exceeded when trying to connect')) && SC.isDbBusyErrorV12177(new Error('Query read timeout')) &&
      SC.isDbBusyErrorV12177(Object.assign(new Error('canceling statement due to statement timeout'), { code: '57014' })) &&
      !SC.isDbBusyErrorV12177(Object.assign(new Error('x'), { code: '42703' })) && !SC.isDbBusyErrorV12177(Object.assign(new Error('timeout'), { code: '23505' })) && !SC.isDbBusyErrorV12177(null));
    // A statement cancelled inside the read transaction rolls back; a broken ROLLBACK discards the connection.
    const relW = []; let qn = 0;
    const brokenPool = { query: async () => ({ rows: [] }), connect: async () => ({ query: async (s) => { qn++; if (/^SELECT/.test(s)) throw Object.assign(new Error('canceling statement due to statement timeout'), { code: '57014' }); if (/^ROLLBACK/.test(s)) throw new Error('Connection terminated'); return { rows: [] }; }, release: (d) => relW.push(d) }) };
    let txErr = null; try { await SC.withReadTxV12177(brokenPool, 6000, (db) => db.query('SELECT 1')); } catch (e) { txErr = e; }
    const prevTx = process.env.SAMYAK_V12177_READ_TX; process.env.SAMYAK_V12177_READ_TX = '0';
    let plainUsed = false; await SC.withReadTxV12177({ query: async () => ({ rows: [] }), connect: async () => { throw new Error('must not connect'); } }, 6000, async (db) => { plainUsed = typeof db.query === 'function'; });
    if (prevTx === undefined) delete process.env.SAMYAK_V12177_READ_TX; else process.env.SAMYAK_V12177_READ_TX = prevTx;
    check('W11 cancelled read → error surfaces (57014), broken connection discarded; kill switch SAMYAK_V12177_READ_TX=0 → plain pool.query',
      txErr && txErr.code === '57014' && relW.length === 1 && relW[0] === true && plainUsed && /SAMYAK_V12177_READ_TX/.test(scSrcW));
    // /api/v12166/sales/conversion — same fields, cached 60 s, last good count when busy.
    const stC = { total: 200 }; const poolC = mkPoolW(stC); const nowC = { t: Date.UTC(2026, 11, 18, 9, 27) };
    const appC = mkApp(); RE.mountV12166Routes(appC, depsW(poolC, nowC));
    const conv = appC.h['GET /api/v12166/sales/conversion'];
    const k1 = await callW(conv, { kind: 'franchise', days: '30' });
    const keysConv = ['ok', 'kind', 'days', 'ms', 'leads', 'visits', 'admissions', 'leadToVisitPct', 'visitToAdmissionPct', 'leadToAdmissionPct'];
    check('W12 conversion: same fields and numbers as before (Lead → Visit 20 %, Visit → Admission 20 %)',
      k1.code === 200 && JSON.stringify(Object.keys(k1.body).sort()) === JSON.stringify(keysConv.slice().sort()) && k1.body.leads === 200 && k1.body.leadToVisitPct === 20 && k1.body.visitToAdmissionPct === 20 && k1.body.leadToAdmissionPct === 5,
      JSON.stringify(k1.body));
    const convSql = (poolC.log.find((l) => l.t === 'v12166-conv') || {}).sql || '';
    const kb = await Promise.all([1, 2, 3].map(() => callW(conv, { kind: 'franchise', days: '30' })));
    check('W13 conversion count cached 60 s per scope; heavy-read tagged; runs in the read transaction',
      kb.every((r) => r.code === 200 && r.body.leads === 200) && stC.conv === 1 && /\/\*q:v12166-conv\*\/ \/\* samyak:heavy-read \*\//.test(convSql) &&
      poolC.log.some((l) => /^SET LOCAL statement_timeout/.test(l.sql)) && RE.mountV12166Routes && SC.CONV_CACHE_V12177.freshMs === 60000);
    nowC.t += 2 * 60 * 1000; stC.fail = /^v12166-conv$/;
    const k2 = await callW(conv, { kind: 'franchise', days: '30' });
    check('W14 slow 30-day count (timeout) → last good count, 200 + stale: true — not "Could not count right now"', k2.code === 200 && k2.body.stale === true && k2.body.staleAgeS >= 120 && k2.body.leads === 200 && k2.body.leadToVisitPct === 20);
    const k3 = await callW(conv, { kind: 'franchise', days: '7' });
    check('W15 no last good count for that window → the same 500 as before ({ ok: false, error: "Could not count right now." })',
      k3.code === 500 && JSON.stringify(k3.body) === JSON.stringify({ ok: false, error: 'Could not count right now.' }));
    stC.fail = null;
    check('W16 conversion route can no longer hang on a scope error (buildScope rejection → 500 answer)', /buildScopeV12146\([^\n]*\)\.catch\(\(\) => null\)/.test(reSrcW));
    // Lead intake: one retry on a pool timeout before the dead-letter; the write stays the single mobile_10 upsert.
    const ingestLog = []; let calls = 0;
    const ingPool = { query: async (sql) => { const s = String(sql); ingestLog.push(s.trim().split(/\s+/).slice(0, 3).join(' ')); if (/^\s*INSERT INTO franchise_b2b_leads_v854/.test(s)) { calls++; if (calls === 1) throw busy(); } return { rows: [] }; } };
    const lead = { leadId: 'FB2B-99001', mobile10: '9000000099', investorName: 'W Test', stage: 'New', source: 'Facebook' };
    const pr = await V854.persistLeadToPgV854(ingPool, lead, false, { path: 'w-test', source: 'Facebook' });
    const dl = ingestLog.filter((s) => /deadletter/i.test(s)).length;
    const ingPool2 = { query: async (sql) => { const s = String(sql); ingestLog.push(s.trim().split(/\s+/).slice(0, 3).join(' ')); if (/^\s*INSERT INTO franchise_b2b_leads_v854/.test(s)) throw busy(); return { rows: [] }; } };
    const pr2 = await V854.persistLeadToPgV854(ingPool2, Object.assign({}, lead, { leadId: 'FB2B-99002' }), false, { path: 'w-test', source: 'Facebook' });
    const ingPool3 = { query: async (sql) => { if (/^\s*INSERT INTO franchise_b2b_leads_v854/.test(String(sql))) throw Object.assign(new Error('bad value'), { code: '22P02' }); return { rows: [] }; } };
    let ins3 = 0; const ingPool3c = { query: async (sql, p) => { if (/^\s*INSERT INTO franchise_b2b_leads_v854/.test(String(sql))) ins3++; return ingPool3.query(sql, p); } };
    const pr3 = await V854.persistLeadToPgV854(ingPool3c, Object.assign({}, lead, { leadId: 'FB2B-99003' }), false, { path: 'w-test' });
    check('W17 franchise lead persist: pool timeout → one retry (saved, no dead-letter); twice → dead-letter; SQL error → dead-letter at once (no retry)',
      pr.ok === true && pr.retried === true && calls === 2 && dl === 0 && pr2.ok === false && /PG_POOL_FAST_GUARD/.test(pr2.error) && pr3.ok === false && ins3 === 1 &&
      V854.isTransientPoolTimeoutV12177(busy()) && !V854.isTransientPoolTimeoutV12177(Object.assign(new Error('timeout'), { code: '57014' })));
    check('W18 no duplicate lead on retry: the write is still the single INSERT … ON CONFLICT (mobile_10) DO UPDATE (dedupe kept)',
      /INSERT INTO franchise_b2b_leads_v854 \([\s\S]{0,2000}?ON CONFLICT \(mobile_10\) DO UPDATE SET/.test(v854SrcW) && /isTransientPoolTimeoutV12177\(e\)\) \{[\s\S]{0,300}continue;/.test(v854SrcW));
    // Scope: no index is created for this fix (EXPLAIN: base filter keeps 99 % of rows, the 30-day window 82 % → Seq Scan
    // stays the right plan); the new code issues SELECTs + BEGIN READ ONLY / SET LOCAL / COMMIT / ROLLBACK only.
    const perfRegion = scSrcW.slice(scSrcW.indexOf('v12.1.77 S-perf (Gate 195 W)'), scSrcW.indexOf('// Core list query'));
    const migDir = path.join(PORTAL, 'migrations', 'v12177');
    const migs = fs.existsSync(migDir) ? fs.readdirSync(migDir).map((f) => read(path.join(migDir, f))).join('\n') : '';
    check('W19 no DDL / write in the S-perf code and no index migration on franchise_b2b_leads_v854 for this fix',
      perfRegion.length > 500 && !/\b(CREATE|ALTER|DROP|INSERT|UPDATE|DELETE)\b/.test(perfRegion.replace(/\/\/[^\n]*/g, '')) &&
      /BEGIN READ ONLY/.test(perfRegion) && /SET LOCAL statement_timeout/.test(perfRegion) && !/CREATE INDEX[^;]*franchise_b2b_leads_v854/i.test(migs));
  }

  console.log('F. Invariants');
  let diffNames = '';
  try { diffNames = execFileSync('git', ['diff', '--name-only', 'origin/main', '--', '.'], { cwd: REPO, encoding: 'utf8' }); } catch (_e) { diffNames = ''; }
  const changed = diffNames.split('\n').filter(Boolean);
  check('F1 no GAS file changed', !changed.some((f) => f.startsWith('gas/')));
  // v12.1.77 (CMD 18-Dec "make arrangements"): the one allowed money-file change is the Sheets token fallback in
  // samyak_v12163_custodian_ledger.js — checked line by line in F2b.
  const CL_FILE_V12177 = 'portal/server/samyak_v12163_custodian_ledger.js';
  // v12.1.77 R38/R39 (Accounts tickets, 18-Dec): the four money-path files below may change ONLY inside
  // /* v12177-R38|R39:begin */ … /* …:end */ regions (checked hunk by hunk in F2c). v12116 also carries the earlier
  // v12.1.77 cash-to-HO tag/nudge lines, allowed line by line.
  const R38R39_FILES_V12177 = [
    'portal/server/samyak_v12132_cash_ssot_forms_audit_engine.js',
    'portal/server/samyak_v12116_capstone_os_engine.js',
    'portal/server/samyak_v800_clean_students_classic_forms_desks_and_factual_sync_engine.js',
    'portal/server/samyak_v12133_p0_emergency_engine.js',
    // v12.1.77 (branch-cash save-first + watchdog metric): same hunk-by-hunk rule, own markers v12177-BCS / v12177-DUP.
    'portal/server/samyak_v790_branch_cash_forms_and_accounts_resolution_engine.js',
    'portal/server/samyak_v12142_duplicate_expense_guard_engine.js',
    'portal/server/samyak_v12144b_integrity_tasks_engine.js'
  ];
  // v12.1.77 (Hisab push stalled since 16-Dec, Registry §55): one NEW file whose name contains "hisab" — the push worker
  // itself (no existing hisab / custodian engine is edited for it; checked functionally in section P). Exact name only.
  const NEW_FILES_V12177 = ['portal/server/samyak_v12177_hisab_push.js'];
  // Inherited from release/v12.1.74 (v12.1.74g P0, merged into v12.1.77 via v12.1.75): the official-ID ACK hook in the
  // v1044 engine asks the Sheet-ID alias guard first. Not a money change; checked line by line in F2d (additions only).
  const V1044_FILE_V12174G = 'portal/server/samyak_v1044_zero_scatter_hisab_and_permanent_parity_engine.js';
  check('F2 no fee / cash / ledger / hisab / settlement / receipt engine changed (except the approved Sheets-token fallback, F2b)',
    !changed.filter((f) => f !== CL_FILE_V12177 && f !== V1044_FILE_V12174G && !R38R39_FILES_V12177.includes(f) && !NEW_FILES_V12177.includes(f)).some((f) => /(fee_ledger|cash_ssot|hisab|settlement|custodian|receipt|sheet_outbox|v12119_canonical|v12132_cash)/i.test(f)), changed.join(','));
  {
    let d = '';
    try { d = execFileSync('git', ['diff', '-U0', 'origin/main', '--', V1044_FILE_V12174G], { cwd: REPO, encoding: 'utf8' }); } catch (_e) { d = ''; }
    const body = d.split('\n').filter((l) => /^[+-]/.test(l) && !/^(\+\+\+|---)/.test(l));
    const allowed = /^(\+\s*\/\/ .*|\+\s*if \(pool && prev && prev !== off && typeof global\.__SAMYAK_V12174G_PIN_PORTAL_ID_ON_ACK === 'function' &&|\+\s*await global\.__SAMYAK_V12174G_PIN_PORTAL_ID_ON_ACK\(pool, prev, off, fid\)\.catch\(\(\) => false\)\) \{|\+\s*return;|\+\s*\})$/;
    const stray = body.filter((l) => !allowed.test(l));
    check('F2d v1044 hisab engine: only the inherited v12.1.74g official-ID ACK pin lines added (no money logic, nothing removed)', stray.length === 0, stray.slice(0, 4).join(' || '));
  }
  {
    let clDiff = '';
    try { clDiff = execFileSync('git', ['diff', '-U0', 'origin/main', '--', CL_FILE_V12177], { cwd: REPO, encoding: 'utf8' }); } catch (_e) { clDiff = ''; }
    const body = clDiff.split('\n').filter((l) => /^[+-]/.test(l) && !/^(\+\+\+|---)/.test(l));
    const allowed = /(sheetsComputeSaTokenV12177|computeSaTokCacheV12177|SAMYAK_V12177_SHEETS_VIA_COMPUTE_SA|sheetsReadTokenV12164|let tok = ''|if \(tok\) return tok;|metadata\.google\.internal|Metadata-Flavor|auth\/spreadsheets|access_token|expires_in|const now = Date\.now\(\);|const f = fetchImpl \|\| fetch;|if \(!r \|\| !r\.ok\) return '';|const j = await r\.json\(\);|return tok;|catch \(_e\) \{ return ''; \}|^\+\s*try \{\s*$|^\+\s*\}\s*$|^[+-]\s*\/\/|^\+\s*$|^\+\s*if \(tok\) computeSaTok|^-  try \{ return await require\('\.\/samyak_v12164_custodian_cutover'\)\.sheetsReadTokenV12164\(\); \} catch \(_e\) \{ return ''; \}$)/;
    const stray = body.filter((l) => !allowed.test(l));
    check('F2b custodian ledger: only the Sheets-token fallback lines changed (no money logic)', stray.length === 0, stray.slice(0, 4).join(' || '));
  }
  {
    const cashToHoLine = /^[+-]\s*\/\/|^\+\s*remarks,$|^[+-]\s*createdAt: new Date\(\)\.toISOString\(\),?$|^\+\s*autoSheetSyncV12177: 'v12\.1\.77'$|^\+\s*try \{ require\('\.\/samyak_v12177_cash_to_ho_sheet_sync'\)\.nudgeCashToHoSheetSyncV12177\(\); \} catch \(_eNudge\) \{\}$/;
    const stray = [];
    for (const f of R38R39_FILES_V12177) {
      let d = '';
      try { d = execFileSync('git', ['diff', '-U0', 'origin/main', '--', f], { cwd: REPO, encoding: 'utf8' }); } catch (_e) { d = ''; }
      const cur = read(path.join(REPO, f)).split('\n');
      const regions = []; let open = 0;
      cur.forEach((l, i) => { if (/\/\* v12177-(R3[89]|BCS|DUP):begin \*\//.test(l)) open = i + 1; else if (/\/\* v12177-(R3[89]|BCS|DUP):end \*\//.test(l) && open) { regions.push([open, i + 1]); open = 0; } });
      const inRegion = (a, b) => regions.some(([s0, e0]) => a >= s0 && b <= e0);
      const hunks = d.split(/\n(?=@@ )/).filter((h) => h.startsWith('@@ '));
      for (const h of hunks) {
        const m = h.match(/^@@ -\d+(?:,\d+)? \+(\d+)(?:,(\d+))? @@/);
        if (!m) continue;
        const start = Number(m[1]); const cnt = m[2] === undefined ? 1 : Number(m[2]);
        const lines = h.split('\n').slice(1).filter((l) => /^[+-]/.test(l));
        // Added lines: each must sit in a region (a blank separator line next to a region is fine). Pure deletions: inside one.
        let n0 = start;
        const ok = cnt > 0
          ? lines.filter((l) => l.startsWith('+')).every((l) => { const ln = n0++; return inRegion(ln, ln) || (/^\+\s*$/.test(l) && (inRegion(ln - 1, ln - 1) || inRegion(ln + 1, ln + 1))); })
          : regions.some(([s0, e0]) => start >= s0 - 1 && start <= e0);
        if (!ok && !(f.includes('v12116') && lines.every((l) => cashToHoLine.test(l)))) stray.push(f.split('/').pop() + ' +' + start);
      }
    }
    check('F2c R38/R39 money-path changes stay inside their marked regions (no other fee / cash / Hisab logic touched)', stray.length === 0, stray.slice(0, 4).join(' || '));
  }
  const idx = read(path.join(SERVER, 'index.js'));
  check('F3 digital fee receipt pause untouched', !/SAMYAK_DIGITAL_FEE_RECEIPT_ENABLED\s*=\s*['"]?1/.test(idx));
  let bundlesOk = false;
  try { execFileSync(process.execPath, [path.join(PORTAL, 'scripts', 'build_boot_bundles_v12154.js'), '--check'], { cwd: PORTAL, encoding: 'utf8', stdio: 'pipe' }); bundlesOk = true; } catch (_e) { bundlesOk = false; }
  check('F4 boot bundles fresh', bundlesOk);

  {
    // v12.1.77 (CMD 18-Dec "make arrangements"): Sheets token falls back to the Cloud Run service account, Sheets scope only.
    const cl = require(path.join(SERVER, 'samyak_v12163_custodian_ledger.js'));
    let askedUrl = ''; let askedHdr = null;
    const tok = await cl.sheetsComputeSaTokenV12177(async (u, o) => { askedUrl = u; askedHdr = o && o.headers; return { ok: true, json: async () => ({ access_token: 'tok-test', expires_in: 3599 }) }; });
    const clSrc = read(path.join(SERVER, 'samyak_v12163_custodian_ledger.js'));
    check('S1 Sheets token falls back to the service account with the spreadsheets scope only (metadata server), cached; kill switch SAMYAK_V12177_SHEETS_VIA_COMPUTE_SA=0',
      tok === 'tok-test' && /service-accounts\/default\/token\?scopes=/.test(askedUrl) && decodeURIComponent(askedUrl.split('scopes=')[1]) === 'https://www.googleapis.com/auth/spreadsheets' &&
      askedHdr && askedHdr['Metadata-Flavor'] === 'Google' && /SAMYAK_V12177_SHEETS_VIA_COMPUTE_SA \|\| '1'\) === '0'\) return ''/.test(clSrc));
    check('S2 OAuth key (if ever set) still wins over the service account', /if \(tok\) return tok;\s*\n[\s\S]{0,700}?return sheetsComputeSaTokenV12177\(\);/.test(clSrc));
  }

  console.log(`\nGate 195: ${pass}/${pass + fail} passed`);
  if (fail) { console.log('FAILED: ' + failures.join(' | ')); process.exit(1); }
  process.exit(0);
})().catch((e) => { console.error('Gate 195 crashed:', e && e.stack); process.exit(1); });
