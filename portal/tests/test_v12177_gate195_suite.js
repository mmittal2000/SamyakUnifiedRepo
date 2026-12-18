'use strict';
/* Gate 195 — v12.1.77: Portal Issues sweep (18-Dec-2026, CMD: "look into all the issues that are logged ... fix them").
 *  A. Corrections queue reads its status from PostgreSQL (truth) — every Cloud Run instance, not just the one that
 *     booted with it (TKT-2026-1146 / 1148 / 1119) — and an already-decided correction can never be applied twice.
 *  B. Tasks hub: decided corrections carry no Approve button and sit below open ones (TKT-2026-1115 / 1116); an empty
 *     Onboarding Approvals tab shows the last 14 days' decided joiners read-only (TKT-2026-1171 / 1109).
 *  C. Samyak Pulse punch bar can be dragged and folded, remembered per device (TKT-2026-1172).
 *  D. "Student ID or mobile" boxes accept either; the hint sits under the row, never squeezing the input (TKT-2026-1104).
 *  E. samyak_user_sessions.last_seen is touched (throttled) so "who is online" is real.
 *  F. Invariants: no fee / cash / ledger code touched, GAS frozen, receipt pause untouched, bundles fresh. */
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
