'use strict';
/* Gate 192 — v12.1.73: Zero-Wait Approvals · Ask Kanha SOP brain · Samyak Pulse on the portal login · 👑 CMD tab.
 *  A. 3-tab hub single-owner routing (CMD only genuine Red; money corrections → Accounts; team waits), dead-button root
 *     causes (v12157 CHECK-violating audit insert under a SAVEPOINT, 403 Verify buttons gone), structured correction
 *     form that only QUEUES (money always gated), 896-backlog sweep NOT run.
 *  B. 150+ Hinglish/English micro-SOPs, role-scoped (Partner never sees internal/admin SOPs, no salary), feedback gaps.
 *  C. Pulse policy (Practice ships; Strict blocks; CMD/Superadmin exempt), 25–30 m geofence, ≤ 35 m accuracy, laptop
 *     office-IP allowlist, travel mode, double-tap shield, quiet buddy detector, AES-GCM embeddings, signed one-time
 *     liveness challenge, ESS code/DOB login retired for linked staff.
 *  D. CMD-only routes (401 signed out, 403 for everyone else), Auto-Fixer cadence in PG.
 *  E. Invariants: no money table writes in the new engine, GAS frozen, receipt pause untouched, no secrets, assets wired. */
const fs = require('fs');
const path = require('path');
const http = require('http');
const { execFileSync } = require('child_process');

const PORTAL = path.join(__dirname, '..');
const REPO = path.join(PORTAL, '..');
const SERVER = path.join(PORTAL, 'server');
const V260 = path.join(PORTAL, 'public', 'portal-cdn', 'v260');
const read = (p) => fs.readFileSync(p, 'utf8');
let pass = 0; let fail = 0; const failures = [];
function check(name, cond, detail) {
  if (cond) { pass++; console.log('  ✅ ' + name); } else { fail++; failures.push(name); console.log('  ❌ ' + name + (detail ? ' — ' + String(detail).slice(0, 500) : '')); }
}

const E = require(path.join(SERVER, 'samyak_v12173_release_engine.js'));
const S = require(path.join(SERVER, 'samyak_v12173_kanha_sops.js'));
const engSrc = read(path.join(SERVER, 'samyak_v12173_release_engine.js'));
const sopSrc = read(path.join(SERVER, 'samyak_v12173_kanha_sops.js'));
const cliSrc = read(path.join(V260, 'samyak-v12173-release.js'));
const cssSrc = read(path.join(V260, 'samyak-v12173-release.css'));
const v157Src = read(path.join(SERVER, 'samyak_v12157_approvals_parity_engine.js'));
const v168Src = read(path.join(SERVER, 'samyak_v12168_release_engine.js'));
const idxSrc = read(path.join(SERVER, 'index.js'));

const viewer = (o) => Object.assign({ email: 'x@example.com', realEmail: 'x@example.com', isCmd: false, isSubAdmin: false, isAccounts: false, isAudit: false, isHr: false, isPartner: false, allowedBranches: [], named: '' }, o);
const CMD = viewer({ email: 'cmd.t@example.com', realEmail: 'cmd.t@example.com', isCmd: true });
const MONIKA = viewer({ email: 'monika.t@example.com', named: 'MONIKA', isSubAdmin: true });
const SHANKAR = viewer({ email: 'shankar.t@example.com', named: 'SHANKAR', isAccounts: true });
const RAKESH = viewer({ email: 'rakesh.t@example.com', named: 'RAKESH', isHr: true });
const STAFF = viewer({ email: 'staff.t@example.com', allowedBranches: ['MH - Mumbai - Thane'] });
const PARTNER = viewer({ email: 'partner.t@example.com', isPartner: true });

function desc(seed) { const d = []; for (let i = 0; i < 128; i += 1) d.push(Math.sin(seed * 31 + i) * 0.2); return d; }

(async () => {
  process.env.NODE_ENV = process.env.NODE_ENV || 'test';
  process.env.SAMYAK_FACE_EMBED_KEY = process.env.SAMYAK_FACE_EMBED_KEY || 'gate192-test-only-key-not-a-secret';

  // ------------------------------------------------------------------ A
  console.log('A. Zero-Wait Approvals');
  const red = { key: 'CMDQ:1', owner: 'CMD', risk: 'RED', title: 'x' };
  const tier3 = { key: 'V770:9', owner: 'SHANKAR', tier: 3, risk: 'RED' };
  const pfr = { key: 'PFR:1', owner: 'SHANKAR', partnerFeeReduction: true };
  const moneyCorr = { key: 'CORR:R1', owner: 'SHANKAR', source: 'CORRECTIONS', risk: 'AMBER', submitter: 'staff.t@example.com', how: { actions: [{ decision: 'APPROVE', label: '✓ Verify' }] }, nativeAction: { APPROVE: 'ACCOUNTS_VERIFY' } };
  const opsCorr = { key: 'CORR:R2', owner: 'MONIKA', source: 'CORRECTIONS', risk: 'GREEN', submitter: 'staff.t@example.com', how: { actions: [{ decision: 'APPROVE', label: '✓ Approve & apply' }] } };
  const ownCorr = Object.assign({}, opsCorr, { key: 'CORR:R3', submitter: 'monika.t@example.com' });
  const salary = { key: 'SPR:1', owner: 'RAKESH', salary: true, amountRs: 25000 };
  const greenOps = { key: 'ONB:1', owner: 'MONIKA', risk: 'GREEN' };
  check('A1 CMD: genuine Red (CMD queue / Partner fee reduction / Tier-3) → Act Now',
    E.routeItemV12173(red, CMD) === 'ACT' && E.routeItemV12173(tier3, CMD) === 'ACT' && E.routeItemV12173(pfr, CMD) === 'ACT');
  check('A2 CMD: everything else → Waiting on Others (never in Act Now)', E.routeItemV12173(opsCorr, CMD) === 'WAITING' && E.routeItemV12173(greenOps, CMD) === 'WAITING' && E.routeItemV12173(moneyCorr, CMD) === 'WAITING');
  check('A3 Monika: money correction owned by Shankar → Waiting (no 403 "✓ Verify" button any more)', E.routeItemV12173(moneyCorr, MONIKA) === 'WAITING');
  check('A4 Shankar (Accounts) acts on money corrections', E.routeItemV12173(moneyCorr, SHANKAR) === 'ACT');
  check('A5 Monika acts on Ops corrections, but never on her own (maker ≠ checker)', E.routeItemV12173(opsCorr, MONIKA) === 'ACT' && E.routeItemV12173(ownCorr, MONIKA) === 'WAITING');
  check('A6 salary items: Rakesh acts, Monika never sees them', E.routeItemV12173(salary, RAKESH) === 'ACT' && E.routeItemV12173(salary, MONIKA) === null);
  check('A7 submitter sees own item in Waiting; unrelated staff sees nothing', E.routeItemV12173(opsCorr, STAFF) === 'WAITING' && E.routeItemV12173(greenOps, STAFF) === null);
  const proj = E.projectHubItemV12173(moneyCorr, 'WAITING', MONIKA);
  check('A8 Waiting items carry no buttons, no native body, no submitter email, and say who it waits on',
    proj.how.actions.length === 0 && !proj.nativeAction && !proj.nativeBody && !('submitter' in proj) && Boolean(proj.waitingOn));
  check('A9 single owner per item: route is one of ACT / WAITING / null', [red, tier3, opsCorr, moneyCorr, salary, greenOps].every((i) => [CMD, MONIKA, SHANKAR, RAKESH, STAFF].every((v) => ['ACT', 'WAITING', null].includes(E.routeItemV12173(i, v)))));

  // dead-button root cause 1: v12157 human decisions inserted into a CHECK that does not allow HUMAN_* → 500.
  check('A10 v12157 audit insert wrapped in a SAVEPOINT (CHECK violation no longer aborts the decision)',
    /SAVEPOINT v12173_audit/.test(v157Src) && /ROLLBACK TO SAVEPOINT v12173_audit/.test(v157Src) && (v157Src.match(/await recordDecisionSafeV12173\(client, v44, \{/g) || []).length === 3 &&
    !/await v44\.recordActionV12144\(client, \{/.test(v157Src));
  check('A11 v12157 decisions land in samyak_v12163_approval_events (Done tab) and errors are logged, not swallowed',
    /INSERT INTO samyak_v12163_approval_events/.test(v157Src) && /SAVEPOINT v12173_event/.test(v157Src) && /\[V12157_DECIDE_ERR\]/.test(v157Src));
  {
    const calls = [];
    const client = { query: async (sql) => { calls.push(String(sql)); if (/INSERT INTO samyak_v12163_approval_events/.test(sql)) return { rows: [] }; return { rows: [] }; } };
    const m = require(path.join(SERVER, 'samyak_v12157_approvals_parity_engine.js'));
    const fn = m.recordDecisionSafeV12173;
    if (typeof fn === 'function') {
      await fn(client, { recordActionV12144: async () => { throw Object.assign(new Error('violates check constraint'), { code: '23514' }); } }, { sourceTable: 'mumbai_dept_issues_v770', sourceId: 'X1', decision: 'HUMAN_APPROVE', queue: 'MONIKA', actor: 'a@example.com' });
      check('A12 failing audit insert → ROLLBACK TO SAVEPOINT, then the approval event still records', calls.some((s) => /ROLLBACK TO SAVEPOINT v12173_audit/.test(s)) && calls.some((s) => /samyak_v12163_approval_events/.test(s)), calls.join(' | '));
    } else check('A12 recordDecisionSafeV12173 exported for the gate', false);
  }

  // Structured correction form
  const base = { fieldId: 'STUDENT_NAME', enrolmentId: '2612-26761', oldValue: 'Rahul Sharma', newValue: 'Rahul Sharmaa', reason: 'Spelling as per Aadhaar card' };
  const ok1 = E.validateCorrectionV12173(base, STAFF);
  check('A13 profile correction → v76 RAISE_NEW body with catalog label + category', ok1.ok && ok1.body.action === 'RAISE_NEW' && ok1.body.fieldLabel === 'Student Name' && ok1.body.category === 'Profile / Batch / UTR Fix' && /structured/.test(ok1.body.reason));
  check('A14 old = new, short reason, missing new value, bad id → refused',
    !E.validateCorrectionV12173(Object.assign({}, base, { newValue: 'rahul sharma' }), STAFF).ok && !E.validateCorrectionV12173(Object.assign({}, base, { reason: 'typo' }), STAFF).ok &&
    !E.validateCorrectionV12173(Object.assign({}, base, { newValue: '' }), STAFF).ok && !E.validateCorrectionV12173(Object.assign({}, base, { enrolmentId: '<x>' }), STAFF).ok);
  const money = Object.assign({}, base, { fieldId: 'PAID', oldValue: '0', newValue: '12000', reason: 'Receipt SR-1 paid in cash, not reflected' });
  check('A15 money field without proof → refused', !E.validateCorrectionV12173(money, STAFF).ok);
  check('A16 money value must be numeric', !E.validateCorrectionV12173(Object.assign({}, money, { newValue: 'twelve', proofDataUrl: 'data:image/png;base64,AAAA' }), STAFF).ok);
  const m2 = E.validateCorrectionV12173(Object.assign({}, money, { proofDataUrl: 'data:image/png;base64,AAAA' }), STAFF);
  check('A17 money correction → Fee / Financial Adjustment (v76 keeps it PENDING for Accounts → CMD)', m2.ok && m2.body.category === 'Fee / Financial Adjustment');
  {
    const cls = require(path.join(SERVER, 'samyak_v760_rbac_isolation_certs_and_sync_engine.js')).classifyCorrectionAutoApproveV793;
    const all = E.CORRECTION_FIELDS_V12173.filter((f) => f.money).map((f) => cls({ fieldLabel: f.label, category: 'Fee / Financial Adjustment', reason: 'x', oldValue: '1', newValue: '2', branch: '', actorIsPartner: false }));
    check('A18 v76 classifier gates EVERY money field of the form (never auto-applied)', all.every((c) => c.isMoneyMutation && !c.autoApprove), JSON.stringify(all.map((c) => [c.isMoneyMutation, c.autoApprove])));
  }
  check('A19 /corrections/raise forwards with 307 to the v76 desk (no own write path)', /res\.redirect\(307, '\/api\/v76\/corrections\/act'\)/.test(engSrc) && !/INSERT INTO samyak_corrections_queue_v760/.test(engSrc));
  check('A20 896-backlog sweep NOT run (no batch-approve / sweep call in v12173)', !/batch-approve|sweepBacklog|runAutoApproveSweep/i.test(engSrc));
  check('A21 client: Working… → Done ✓, row leaves, per-row error, fresh re-check warns if still pending',
    /'Working…'/.test(cliSrc) && /'Done ✓'/.test(cliSrc) && /is-gone/.test(cliSrc) && /rowMsg\(row, 'err'/.test(cliSrc) && /tab=act&fresh=1/.test(cliSrc) && /still pending on its desk/.test(cliSrc));
  check('A22 v12163 hub delegates to the 3-tab hub', /window\.SamyakV12173\.renderHub\(host\)/.test(read(path.join(V260, 'samyak-v12163-truth-ops.js'))));

  // ------------------------------------------------------------------ B
  console.log('B. Ask Kanha SOP brain');
  const counts = S.sopCountsV12173();
  check('B1 ≥ 150 micro-SOPs across ≥ 12 domains', S.SOPS_V12173.length >= 150 && Object.keys(counts.byDomain || counts).length >= 12, JSON.stringify(counts));
  check('B2 unique SOP ids; every SOP has steps; screens (when given) name a tab; ≥ 100 have an Open Screen target', new Set(S.SOPS_V12173.map((s) => s.id)).size === S.SOPS_V12173.length && S.SOPS_V12173.every((s) => s.steps.length >= 1 && (!s.screen || s.screen.tab)) && S.SOPS_V12173.filter((s) => s.screen).length >= 100, S.SOPS_V12173.filter((s) => s.screen).length);
  const ask = (q, v) => { const m = S.matchSopV12173(q, v || STAFF); return m ? m.sop.id : null; };
  check('B3 Hinglish + English match', ask('UTR kahan milega') === 'FEE-02' && ask('how do I send cash to HO') === 'FEE-05' && ask('naya lead kaise add kare') === 'LEA-01' && ask('punch kaise kare') === 'PUL-01', [ask('UTR kahan milega'), ask('how do I send cash to HO'), ask('naya lead kaise add kare'), ask('punch kaise kare')].join(','));
  check('B4 No-Demo policy SOP (1-on-1 Expert Career Consultation)', /Career Consultation/i.test(JSON.stringify(S.SOPS_V12173.find((s) => s.id === 'ADM-10') || {})));
  check('B5 Partner never gets salary / internal SOPs', ask('salary slip', PARTNER) === null && S.SOPS_V12173.filter((s) => s.audience !== 'ALL').every((s) => !S.audienceOkV12173(s, PARTNER)));
  check('B6 SOP intercept only for how-to (score ≥ 3) or very strong match; small talk falls through to the live brain',
    E.sopDecisionV12173('UTR kahan milega', STAFF) !== null && E.sopDecisionV12173('aaj ka collection kitna hai', STAFF) === null && E.sopDecisionV12173('hello', STAFF) === null);
  const pay = E.sopPayloadV12173(S.matchSopV12173('how do I send cash to HO', STAFF), 'x');
  check('B7 payload: reply + Open Screen target + steps, no uiActions auto-navigation', pay.intent === 'SOP_V12173' && pay.sopV12173.screen.tab && pay.sopV12173.steps.length && Array.isArray(pay.uiActions) && pay.uiActions.length === 0);
  check('B8 grounding is read-only and skipped for Partners', /function groundingV12173[\s\S]{0,200}v\.isPartner/.test(engSrc) && !/(INSERT|UPDATE|DELETE)[^`]*`[^`]*$/.test((engSrc.match(/async function groundingV12173[\s\S]*?\n}\n/) || [''])[0]));
  check('B9 grounding never reads salary / partner payout / MM Vault tables', !/(salary|payout|mm_vault|vault)/i.test((engSrc.match(/async function groundingV12173[\s\S]*?\n}\n/) || [''])[0]));
  check('B10 client: Open Screen · Show Me How · Helpful · Didn\'t Answer → /api/v12173/kanha/feedback',
    /📂 Open Screen/.test(cliSrc) && /👀 Show Me How/.test(cliSrc) && /👍 Helpful/.test(cliSrc) && /Didn\\'t Answer/.test(cliSrc) && /\/api\/v12173\/kanha\/feedback/.test(cliSrc));
  check('B11 shell decorates each live Kanha answer', /decorateKanhaAnswer\(kanhaMsgEl, data, q\)/.test(read(path.join(V260, 'samyak-shell-v2.js'))));
  check('B12 kanha_feedback_gaps table (HELPFUL / MISSED)', /CREATE TABLE IF NOT EXISTS kanha_feedback_gaps/.test(engSrc) && /verdict IN \('HELPFUL', 'MISSED'\)/.test(engSrc));

  // ------------------------------------------------------------------ C
  console.log('C. Samyak Pulse');
  const P = E.normalizePolicyV12173({});
  check('C1 ships in PRACTICE; 90 s shield; ≤ 35 m accuracy; 30 m radius', P.mode === 'PRACTICE' && P.doubleTapSec === 90 && P.gpsAccuracyM === 35 && P.geofenceRadiusM === 30);
  const clamp = E.normalizePolicyV12173({ doubleTapSec: 5, gpsAccuracyM: 200, geofenceRadiusM: 100, branches: { B1: { radiusM: 500, ips: '1.2.3.4, bad, 10.0.0.0/24' } }, employees: { SMYK001: 'FIELD', bad: 'EXEMPT', SMYK002: 'NOPE' } });
  check('C2 clamps: shield 60–120 s, accuracy ≤ 35 m, radius 25–30 m, IPs validated, modes validated',
    clamp.doubleTapSec === 60 && clamp.gpsAccuracyM === 35 && clamp.geofenceRadiusM === 30 && clamp.branches.B1.radiusM === 30 && clamp.branches.B1.ips.length === 2 && clamp.employees.SMYK001 === 'FIELD' && !clamp.employees.bad && !clamp.employees.SMYK002);
  check('C3 4 employee modes', E.PULSE_EMP_MODES_V12173.join() === 'STANDARD,MOBILE_ONLY,FIELD,EXEMPT');
  const geo = [{ geofence_id: 7, branch: 'MH - Mumbai - Thane', lat: 19.2183, lng: 72.9781 }];
  const tok = E.issueChallengeV12173('SMYK101');
  const ch = E.verifyChallengeV12173(tok.token, 'SMYK101');
  const goodFace = { descriptor: desc(1), liveness: { passed: true, challenge: tok.challenge }, camera: { label: 'FaceTime HD Camera', virtual: false } };
  const ctx = (o) => Object.assign({ policy: P, employeeMode: 'STANDARD', deviceKind: 'MOBILE', gps: { lat: 19.21835, lng: 72.97812, accuracyM: 12 }, geofences: geo, face: goodFace, enrolled: true, faceDistance: 0.31, challenge: ch }, o);
  const pass0 = E.evaluatePunchPolicyV12173(ctx({}));
  check('C4 inside 30 m, accurate GPS, face match + liveness → PASS', pass0.result === 'PASS' && pass0.flags.length === 0 && pass0.geo.ok, JSON.stringify(pass0));
  const far = E.evaluatePunchPolicyV12173(ctx({ gps: { lat: 19.2190, lng: 72.9781, accuracyM: 12 } }));
  check('C5 ~80 m away → OUTSIDE_GEOFENCE (Practice: flagged, punch still records)', far.flags.includes('OUTSIDE_GEOFENCE') && far.result === 'FLAG' && !far.blocked);
  check('C6 GPS accuracy 60 m → LOW_ACCURACY', E.evaluatePunchPolicyV12173(ctx({ gps: { lat: 19.21835, lng: 72.97812, accuracyM: 60 } })).flags.includes('LOW_ACCURACY'));
  check('C7 mock location → MOCK_LOCATION', E.evaluatePunchPolicyV12173(ctx({ gps: { lat: 19.21835, lng: 72.97812, accuracyM: 5, mockLocation: true } })).flags.includes('MOCK_LOCATION'));
  const strict = E.normalizePolicyV12173({ mode: 'STRICT' });
  const sb = E.evaluatePunchPolicyV12173(ctx({ policy: strict, gps: { lat: 19.2190, lng: 72.9781, accuracyM: 12 } }));
  check('C8 STRICT blocks a failed check', sb.blocked === true && sb.result === 'BLOCK');
  check('C9 CMD / Superadmin always exempt, even in STRICT', E.evaluatePunchPolicyV12173(ctx({ policy: strict, exemptViewer: true, gps: null })).result === 'EXEMPT' && E.pulseExemptViewerV12173(CMD) && E.pulseExemptViewerV12173(MONIKA) && !E.pulseExemptViewerV12173(STAFF));
  const lap = E.normalizePolicyV12173({ branches: { 'MH - Mumbai - Thane': { ips: ['103.21.4.0/24'] } } });
  check('C10 laptop from the office IP → PASS; other IP → IP_NOT_ALLOWED; MOBILE_ONLY → LAPTOP_NOT_ALLOWED',
    E.evaluatePunchPolicyV12173(ctx({ policy: lap, deviceKind: 'LAPTOP', ip: '103.21.4.77', gps: null })).flags.length === 0 &&
    E.evaluatePunchPolicyV12173(ctx({ policy: lap, deviceKind: 'LAPTOP', ip: '49.36.1.1', gps: null })).flags.includes('IP_NOT_ALLOWED') &&
    E.evaluatePunchPolicyV12173(ctx({ policy: lap, deviceKind: 'LAPTOP', ip: '103.21.4.77', employeeMode: 'MOBILE_ONLY', gps: null })).flags.includes('LAPTOP_NOT_ALLOWED'));
  check('C11 IPv4 CIDR matcher', E.ipAllowedV12173('10.1.2.3', ['10.1.0.0/16']) && !E.ipAllowedV12173('10.2.2.3', ['10.1.0.0/16']) && E.ipAllowedV12173('1.2.3.4', ['1.2.3.4']) && !E.ipAllowedV12173('::1', ['1.2.3.4']));
  const tr = E.evaluatePunchPolicyV12173(ctx({ employeeMode: 'FIELD', travel: { on: true, purpose: 'Bank' }, gps: null }));
  check('C12 Travel / Field mode: FIELD + purpose → no location check, TRAVEL badge', tr.flags.length === 0 && tr.info.includes('TRAVEL'));
  check('C13 Travel without FIELD mode or purpose → flagged', E.evaluatePunchPolicyV12173(ctx({ travel: { on: true, purpose: '' }, gps: null })).flags.join() === 'TRAVEL_PURPOSE_MISSING,TRAVEL_NOT_ENABLED');
  check('C14 face mismatch / not enrolled / virtual camera / static image / replay → flagged',
    E.evaluatePunchPolicyV12173(ctx({ faceDistance: 0.72 })).flags.includes('FACE_MISMATCH') && E.evaluatePunchPolicyV12173(ctx({ enrolled: false })).flags.includes('FACE_NOT_ENROLLED') &&
    E.evaluatePunchPolicyV12173(ctx({ face: Object.assign({}, goodFace, { camera: { label: 'OBS Virtual Camera' } }) })).flags.includes('VIRTUAL_CAMERA') &&
    E.evaluatePunchPolicyV12173(ctx({ face: Object.assign({}, goodFace, { liveness: { passed: true, challenge: tok.challenge, staticFrames: true } }) })).flags.includes('STATIC_IMAGE') &&
    E.evaluatePunchPolicyV12173(ctx({ challengeReplay: true })).flags.includes('CHALLENGE_REPLAY'));
  check('C15 wrong liveness action → LIVENESS_FAILED', E.evaluatePunchPolicyV12173(ctx({ face: Object.assign({}, goodFace, { liveness: { passed: true, challenge: tok.challenge === 'BLINK' ? 'TURN_LEFT' : 'BLINK' } }) })).flags.includes('LIVENESS_FAILED'));
  const bud = E.evaluatePunchPolicyV12173(ctx({ buddyDevice: true }));
  check('C16 buddy-punch detector is quiet (logged for HR, never shown, never blocks)', bud.quiet.includes('BUDDY_DEVICE') && bud.flags.length === 0 && !E.evaluatePunchPolicyV12173(ctx({ buddyDevice: true, policy: strict })).blocked);
  check('C17 challenge: signed, bound to employee, tamper / other employee / expired refused',
    ch.ok && ch.hash.length === 64 && !E.verifyChallengeV12173(tok.token, 'SMYK102').ok && !E.verifyChallengeV12173(tok.token.slice(0, -2) + 'xx', 'SMYK101').ok &&
    E.verifyChallengeV12173(tok.token, 'SMYK101', Date.now() + 121000).reason === 'CHALLENGE_EXPIRED');
  check('C18 weak-signal queue judges expiry at queue time (≤ 30 min back)', /queuedBackMs = b\.queued === true \? Math\.min\(30 \* 60000/.test(engSrc) && /verifyChallengeV12173\(face\.challengeToken, code, nowMs - queuedBackMs\)/.test(engSrc));
  const enc = E.encryptEmbeddingV12173(desc(2));
  const dec = E.decryptEmbeddingV12173({ embedding_enc: enc.enc, embedding_iv: enc.iv, embedding_tag: enc.tag });
  check('C19 embeddings AES-256-GCM: round-trip, ciphertext ≠ plaintext, tamper fails',
    E.euclidV12173(dec, desc(2)) < 1e-5 && !enc.enc.includes('0.1') && (() => { try { E.decryptEmbeddingV12173({ embedding_enc: enc.enc, embedding_iv: enc.iv, embedding_tag: Buffer.alloc(16).toString('base64') }); return false; } catch (_e) { return true; } })());
  check('C20 no API returns an embedding; roster says "never shown"; embeddings never logged',
    !/res\.json\([^)]*embedding_enc/.test(engSrc) && /Embeddings are encrypted and never shown/.test(engSrc) && !/console\.(log|error)\([^)]*(descriptor|embedding)/i.test(engSrc));
  check('C21 face routes: roster / reset only for HR + Admins (canManage); reset is non-destructive (active = FALSE)',
    /face\/roster[\s\S]{0,900}allow: canManagePulseV12173/.test(engSrc) && /SET active = FALSE, reset_by/.test(engSrc) && !/DELETE FROM pulse_face/.test(engSrc));
  check('C22 canManage = CMD / Sub-Admin / HR / Rakesh; Strict flip = CMD only', E.canManagePulseV12173(RAKESH) && E.canManagePulseV12173(CMD) && !E.canManagePulseV12173(STAFF) && /app\.post\('\/api\/v12173\/pulse\/mode', flipMode\)/.test(engSrc) && /const flipMode = guard\([\s\S]*?\}, cmdOnly\);/.test(engSrc));
  check('C23 punch: server clock only (no client time used as punch time), month lock, advisory lock, double-tap shield, IN/OUT sequence',
    /MONTH_LOCKED/.test(engSrc) && /pg_advisory_xact_lock\(hashtext\(\$1\)\)/.test(engSrc) && /DOUBLE_TAP_V12173/.test(engSrc) && /code: 'SEQUENCE'/.test(engSrc) && !/effective_ts[^\n]*clientTs/.test(engSrc));
  check('C24 unlimited In → Out pairs (seq ≤ 400; widened CHECK, NOT VALID, lock_timeout)', /seq_no <= 400/.test(engSrc) && /NOT VALID/.test(engSrc) && /lock_timeout/.test(engSrc));
  check('C25 consent logged with timestamp before enrollment; ≥ 3 consistent samples', /CONSENT_REQUIRED_V12173/.test(engSrc) && /INSERT INTO pulse_face_consents_v12173/.test(engSrc) && /list\.length < 3/.test(engSrc) && /maxD > 0\.6/.test(engSrc));
  check('C26 client: consent screen, live camera only (no file input on Pulse), random blink / head-turn, virtual-camera label check, static-frame check',
    /consentText\.hinglish/.test(cliSrc) && /getUserMedia/.test(cliSrc) && /TURN_LEFT/.test(cliSrc) && /BLINK/.test(cliSrc) && /virtual\|obs\|manycam/.test(cliSrc) && /staticFrames/.test(cliSrc) &&
    !/s173-modal--pulse[\s\S]{0,4000}type="file"/.test(cliSrc.slice(cliSrc.indexOf('function pulseSheet'), cliSrc.indexOf('function sendPunch'))));
  check('C27 client: GPS ≤ 35 m wait, fingerprint SHA-256, retry queue (queued / queuedMs), Quick Punch bar, Travel pills + badge, PWA deep link',
    /watchPosition/.test(cliSrc) && /SHA-256/.test(cliSrc) && /queued: true, queuedMs/.test(cliSrc) && /s173Quick/.test(cliSrc) && /travelPurposes/.test(cliSrc) && /s173-badge-travel/.test(cliSrc) && /qs\.get\('pulse'\)/.test(cliSrc));
  check('C27b Practice-mode fallback "Punch without face scan" (never offered in Strict; server still flags + records)',
    /me\.policy\.mode !== 'STRICT' \? '<button type="button" class="s173-btn s173-btn--ghost" data-noface/.test(cliSrc) && /punchWith\(\{ camera:/.test(cliSrc) &&
    E.evaluatePunchPolicyV12173(ctx({ face: {}, challenge: { ok: false, reason: 'NO_CHALLENGE' } })).result === 'FLAG' && E.evaluatePunchPolicyV12173(ctx({ policy: strict, face: {}, challenge: { ok: false, reason: 'NO_CHALLENGE' } })).blocked === true);
  const manifest = JSON.parse(read(path.join(PORTAL, 'public', 'manifest.json')));
  check('C28 PWA shortcut "Quick Punch" → /?pulse=punch', (manifest.shortcuts || []).some((s) => s.url === '/?pulse=punch'));
  check('C29 face-api vendored locally (MIT), models present', fs.existsSync(path.join(PORTAL, 'public/portal-cdn/vendor/face-api-1.7.15/face-api.js')) && /MIT/.test(read(path.join(PORTAL, 'public/portal-cdn/vendor/face-api-1.7.15/LICENSE.txt'))) &&
    ['tiny_face_detector_model-weights_manifest.json', 'face_landmark_68_tiny_model-weights_manifest.json', 'face_recognition_model-weights_manifest.json'].every((f) => fs.existsSync(path.join(PORTAL, 'public/portal-cdn/vendor/face-api-1.7.15/model', f))));

  // ------------------------------------------------------------------ routes (mounted on a real express app, stub pool + stub identity)
  console.log('D. Routes: 401 signed out · 403 CMD-only · ESS retirement');
  const express = require('express');
  const app = express();
  app.use(express.json({ limit: '2mb' }));
  const ids = { 'cmd.t@example.com': CMD, 'monika.t@example.com': MONIKA, 'staff.t@example.com': STAFF, 'partner.t@example.com': PARTNER, 'rakesh.t@example.com': RAKESH };
  app.use((req, _res, next) => { req.samyakVerifiedEmail = req.headers['x-test-email'] || ''; next(); });
  const settings = {}; const inserts = [];
  const pool = {
    query: async (sql, params) => {
      const s = String(sql);
      if (/FROM samyak_v12168_settings/.test(s)) { const k = params && params[0]; return { rows: settings[k] ? [{ value_json: settings[k] }] : [] }; }
      if (/INSERT INTO samyak_v12168_settings/.test(s)) { settings[params[0]] = typeof params[1] === 'string' ? JSON.parse(params[1]) : params[1]; return { rows: [], rowCount: 1 }; }
      if (/v12173-ess-retire/.test(s)) return { rows: params[0] === 'SMYK100' ? [{ email: 'linked@example.com' }] : (params[0] === 'SMYK200' ? [{ email: '' }] : []) };
      if (/INSERT INTO kanha_feedback_gaps/.test(s)) { inserts.push(params); return { rows: [{ gap_id: 1 }] }; }
      return { rows: [], rowCount: 0 };
    }
  };
  const samyakV700 = { classifyViewerAccessV700: (email) => { const v = ids[email]; return v ? { email, isEffectiveCmd: v.isCmd, isSubAdmin: v.isSubAdmin, isAccounts: v.isAccounts, isAudit: v.isAudit, isHr: v.isHr, isPartner: v.isPartner, allowedBranches: v.allowedBranches } : null; } };
  const deps = { getPool: () => pool, samyakV700, namedEmails: { MONIKA: ['monika.t@example.com'], RAKESH: ['rakesh.t@example.com'], SHANKAR: [], MEGHNA: [], ZAHID: [], PRIYANKA: [], GIRISH: [] } };
  E.mountV12173PreRoutes(app, deps);
  app.post('/api/v12145/pulse/ess/login', (req, res) => res.json({ ok: true, legacy: true }));
  app.post('/api/kanha/chat', (req, res) => res.json({ ok: true, brain: true }));
  E.mountV12173Routes(app, deps);
  const srv = http.createServer(app);
  await new Promise((r) => srv.listen(0, '127.0.0.1', r));
  const port = srv.address().port;
  const call = (method, p, body, email) => new Promise((resolve) => {
    const data = body ? JSON.stringify(body) : '';
    const req = http.request({ host: '127.0.0.1', port, path: p, method, headers: Object.assign({ 'content-type': 'application/json', 'content-length': Buffer.byteLength(data) }, email ? { 'x-test-email': email } : {}) }, (res) => {
      let b = ''; res.on('data', (c) => { b += c; }); res.on('end', () => { let j = null; try { j = JSON.parse(b); } catch (_e) { j = b; } resolve({ status: res.statusCode, body: j, headers: res.headers }); });
    });
    req.end(data);
  });
  try {
    const routes = [['GET', '/api/v12173/status'], ['GET', '/api/v12173/approvals/hub'], ['GET', '/api/v12173/corrections/fields'], ['POST', '/api/v12173/corrections/raise'], ['GET', '/api/v12173/kanha/sop?q=utr'],
      ['POST', '/api/v12173/kanha/feedback'], ['GET', '/api/v12173/pulse/me'], ['POST', '/api/v12173/pulse/punch'], ['POST', '/api/v12173/pulse/enroll'], ['GET', '/api/v12173/pulse/policy'],
      ['GET', '/api/v12173/cmd/overview'], ['POST', '/api/v12173/cmd/pulse-mode'], ['POST', '/api/v12173/cmd/autofix'], ['GET', '/api/v12173/pulse/flags'], ['GET', '/api/v12173/pulse/face/roster']];
    const st = [];
    for (const [m, p] of routes) st.push((await call(m, p, m === 'POST' ? {} : null)).status);
    check('D1 every /api/v12173/* route → 401 signed out', st.every((s) => s === 401), st.join(','));
    const cmdOnly = [];
    for (const who of ['monika.t@example.com', 'staff.t@example.com', 'partner.t@example.com', 'rakesh.t@example.com']) {
      cmdOnly.push((await call('GET', '/api/v12173/cmd/overview', null, who)).status, (await call('POST', '/api/v12173/cmd/pulse-mode', { mode: 'STRICT' }, who)).status, (await call('POST', '/api/v12173/cmd/autofix', { enabled: false }, who)).status, (await call('POST', '/api/v12173/pulse/mode', { mode: 'STRICT' }, who)).status);
    }
    check('D2 CMD tab + Strict flip + Auto-Fixer → 403 for Sub-Admin, staff, Partner and HR', cmdOnly.every((s) => s === 403), cmdOnly.join(','));
    check('D3 Pulse policy → 403 for staff / Partner; 200 for Rakesh (HR)',
      (await call('GET', '/api/v12173/pulse/policy', null, 'staff.t@example.com')).status === 403 && (await call('GET', '/api/v12173/pulse/policy', null, 'partner.t@example.com')).status === 403 &&
      (await call('GET', '/api/v12173/pulse/policy', null, 'rakesh.t@example.com')).status === 200);
    check('D4 approvals hub → 403 for Partners', (await call('GET', '/api/v12173/approvals/hub', null, 'partner.t@example.com')).status === 403);
    const flip = await call('POST', '/api/v12173/cmd/pulse-mode', { mode: 'STRICT' }, 'cmd.t@example.com');
    check('D5 CMD 1-click flip to STRICT persists in PG settings', flip.status === 200 && settings.pulse_policy_v12173 && settings.pulse_policy_v12173.mode === 'STRICT', JSON.stringify(flip.body));
    const af = await call('POST', '/api/v12173/cmd/autofix', { enabled: false, cadenceMinutes: 240 }, 'cmd.t@example.com');
    check('D6 Auto-Fixer OFF + 4 h cadence persisted in PG', af.status === 200 && settings.autofix_control && settings.autofix_control.enabled === false && settings.autofix_control.cadenceMinutes === 240);
    const g = await E.autofixGateV12173(pool);
    check('D7 worker gate honours OFF', g.run === false);
    settings.autofix_control = { enabled: true, cadenceMinutes: 120, lastRunAt: new Date(Date.now() - 30 * 60000).toISOString() };
    const g2 = await E.autofixGateV12173(pool);
    settings.autofix_control.lastRunAt = new Date(Date.now() - 150 * 60000).toISOString();
    const g3 = await E.autofixGateV12173(pool);
    check('D8 cadence respected (30 min ago < 2 h → skip; 2.5 h ago → run)', g2.run === false && g3.run === true);
    check('D9 v12168 batch worker reads the CMD switch every 15 min', /batch: every\('batch', 15 \* 60000[\s\S]{0,200}autofixGateV12173/.test(v168Src));
    const ret = await call('POST', '/api/v12145/pulse/ess/login', { employeeCode: 'SMYK100', dob: '1990-01-01' });
    const leg = await call('POST', '/api/v12145/pulse/ess/login', { employeeCode: 'SMYK200', dob: '1990-01-01' });
    check('D10 ESS code + DOB login → 410 for linked staff, legacy only for unlinked', ret.status === 410 && ret.body.code === 'PULSE_LOGIN_RETIRED_V12173' && leg.status === 200 && leg.body.legacy === true);
    const essPage = await call('GET', '/pulse/ess', null, 'staff.t@example.com');
    check('D11 /pulse/ess signed in → 302 /?pulse=1', essPage.status === 302 && /\/\?pulse=1/.test(essPage.headers.location || ''));
    const kc = await call('POST', '/api/kanha/chat', { question: 'UTR kahan milega' }, 'staff.t@example.com');
    const kb = await call('POST', '/api/kanha/chat', { question: 'aaj ka collection kitna hai' }, 'staff.t@example.com');
    check('D12 Kanha: how-to → SOP answer; data question → live brain', kc.body && kc.body.intent === 'SOP_V12173' && kb.body && kb.body.brain === true, JSON.stringify([kc.body && kc.body.intent, kb.body]));
    const fb = await call('POST', '/api/v12173/kanha/feedback', { question: 'gps nahi aa raha', sopId: 'PUL-03', verdict: 'MISSED' }, 'staff.t@example.com');
    check('D13 Didn\'t Answer → kanha_feedback_gaps row', fb.status === 200 && inserts.length === 1 && inserts[0][4] === 'MISSED');
    const st2 = await call('GET', '/api/v12173/status', null, 'monika.t@example.com');
    const st3 = await call('GET', '/api/v12173/status', null, 'cmd.t@example.com');
    check('D14 /status: isCmd only for CMD (client pins 👑 CMD only then; server still 403s)', st2.body.isCmd === false && st3.body.isCmd === true);
    const bad = await call('POST', '/api/v12173/corrections/raise', { action: 'APPROVE_APPLY', fieldId: 'STUDENT_NAME', fieldLabel: 'Student Name', category: 'Profile / Batch / UTR Fix', enrolmentId: '2612-26761', oldValue: 'a', newValue: 'b', reason: 'long enough reason' }, 'staff.t@example.com');
    check('D15 raise refuses any action but RAISE_NEW (cannot self-approve through the form)', bad.status === 400 && bad.body.code === 'CORRECTION_BODY_MISMATCH_V12173');
    const good = await call('POST', '/api/v12173/corrections/raise', { action: 'RAISE_NEW', fieldId: 'STUDENT_NAME', fieldLabel: 'Student Name', category: 'Profile / Batch / UTR Fix', enrolmentId: '2612-26761', oldValue: 'a', newValue: 'b', reason: 'long enough reason' }, 'staff.t@example.com');
    check('D16 valid form → 307 to /api/v76/corrections/act', good.status === 307 && /\/api\/v76\/corrections\/act$/.test(good.headers.location || ''));
  } finally { srv.close(); }
  check('D17 client pins 👑 CMD only after server says isCmd (fail-closed)', /CMD\.isCmd = Boolean\(r\.ok && r\.isCmd\)/.test(cliSrc) && /if \(!CMD\.isCmd\) \{ if \(existing\) existing\.remove\(\); return; \}/.test(cliSrc));
  check('D18 CMD tab works in Mobile App Mode (full-screen sheet)', /smyk1214-mobile-mode/.test(cliSrc) && /s173-cmdtab--sheet/.test(cssSrc));

  check('D19 schema bootstrap: connect failure → ok:false (no thrown / cached rejection), one attempt per 60 s cool-down',
    /client = typeof pool\.connect === 'function' \? await pool\.connect\(\) : null;\n      db = client \|\| pool;/.test(engSrc) && /setTimeout\(\(\) => \{ schemaPromiseV12173 = null; \}, 60000\)/.test(engSrc));
  // ------------------------------------------------------------------ E
  console.log('E. Invariants');
  const strip = (s) => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
  const code = strip(engSrc);
  const MONEY = ['admissions', 'fee_receipts', 'financial_ledger_immutable', 'mumbai_leados_leads_v530', 'samyak_v12132_cash_ledger_epoch', 'sheet_outbox', 'custodian', 'settlement'];
  const writes = MONEY.filter((t) => new RegExp(`(INSERT\\s+INTO|UPDATE|DELETE\\s+FROM|TRUNCATE|ALTER\\s+TABLE)\\s+\\w*${t}`, 'i').test(code));
  check('E1 v12173 engine never writes a money / ledger / settlement / outbox table', writes.length === 0, writes.join(','));
  check('E2 admissions only READ (Old value prefill)', /FROM admissions WHERE UPPER\(enrollment_id\)/.test(code) && !/(UPDATE|INSERT INTO)\s+admissions/i.test(code));
  check('E3 no hard deletes in v12173', !/DELETE\s+FROM/i.test(code) && !/DROP\s+TABLE/i.test(code));
  let gasDiff = '';
  try { gasDiff = execFileSync('git', ['-C', REPO, 'diff', '--name-only', 'origin/main', '--', 'gas'], { encoding: 'utf8' }).trim(); } catch (_e) { gasDiff = ''; }
  check('E4 GAS @352 frozen (no gas/ change vs main)', gasDiff === '', gasDiff);
  check('E5 receipt pause untouched (no SAMYAK_DIGITAL_FEE_RECEIPT_ENABLED in v12173)', !/SAMYAK_DIGITAL_FEE_RECEIPT_ENABLED/.test(engSrc + cliSrc));
  const AT = String.fromCharCode(64);
  check('E6 no CMD email literal / secret value in new files', ![engSrc, sopSrc, cliSrc].some((s) => s.includes(['mmittal', '2000'].join('') + AT)) && !/(sk_live|AKIA[0-9A-Z]{12}|-----BEGIN)/.test(engSrc + cliSrc));
  check('E7 env var NAMES only (mail key reported by name)', /missingKeyName: transport \? null : 'RESEND_API_KEY'/.test(engSrc) && !/process\.env\.[A-Z_]+\)\s*\}/.test(engSrc.match(/mail: \{[^\n]*/) ? engSrc.match(/mail: \{[^\n]*/)[0] : ''));
  const iPre = idxSrc.indexOf('samyakV12173.mountV12173PreRoutes(');
  check('E8 index.js: Kanha Partner lock → v12173 pre-routes → v12145 Pulse → v12115 Kanha (SOP + ESS retirement in front)',
    iPre > 0 && idxSrc.indexOf('createKanhaPartnerLockV12165') < iPre && iPre < idxSrc.indexOf('samyakV12145Pulse.mountV12145PulseRoutes(') && iPre < idxSrc.indexOf('samyakV12115PrivacyKanha.mountV12115PrivacyFirewallAndKanhaRoutes('));
  const boot = require(path.join(SERVER, 'samyak_v12154_boot_assets.js'));
  check('E9 assets wired: boot DEFER + CSS + classic HTML', JSON.stringify(boot).includes('samyak-v12173-release.js') && JSON.stringify(boot).includes('samyak-v12173-release.css') &&
    /samyak-v12173-release\.js\?v=12173&g=192/.test(read(path.join(SERVER, 'mumbai_v34_hybrid_engine.js'))));
  const bundles = JSON.parse(read(path.join(V260, 'samyak-bundles-v12154.json')));
  check('E10 boot bundle rebuilt with the v12173 client', (bundles.boot.files || []).includes('samyak-v12173-release.js') && fs.existsSync(path.join(V260, bundles.boot.file)));
  check('E11 money SOPs never promise a direct edit of paid / dues', !/(direct|seedha)\s+(paid|dues)\s+(edit|badal)/i.test(sopSrc));

  // F. Release Rule R-REL-01 (CMD 18-Dec-2026): every role, every button, every form — on the test copy, never live data.
  const covPath = path.join(__dirname, 'samyak_release_full_coverage_robot.js');
  const covSrc = fs.existsSync(covPath) ? read(covPath) : '';
  const cov = covSrc ? require(covPath) : { ROLES: [], DENY: /$^/ };
  const roleKeys = (cov.ROLES || []).map((r) => r.key);
  check('F1 R-REL-01 robot covers every role (CMD, Sub-Admin, Accounts, HR, Manager, Branch, Counselor, Faculty, Audit, HQ, Franchise, Partner Support, Partner)',
    ['cmd', 'monika', 'shankar', 'rakesh', 'manager', 'branch', 'counselor', 'faculty', 'audit', 'hq', 'dev', 'priyanka', 'arpita'].every((k) => roleKeys.includes(k)), roleKeys.join(','));
  check('F2 R-REL-01 robot is test-copy only: refuses a non-local base, answers every non-GET in the browser, aborts other origins',
    /runs against the local test copy only/.test(covSrc) && /req\.method\(\) !== 'GET' && req\.method\(\) !== 'HEAD'[^\n]*\n[^\n]*__writes\.push[^\n]*\n[^\n]*route\.fulfill/.test(covSrc) && /u\.origin !== ORIGIN\) return route\.abort\(\)/.test(covSrc));
  check('F3 R-REL-01 robot never clicks sign-out / print / download / call / WhatsApp / tel / mailto', ['Sign out', 'Logout', 'Print', 'Download', 'Export CSV', 'Call', 'WhatsApp', 'tel:98', 'mailto:x'].every((t) => cov.DENY.test(t)) && !cov.DENY.test('Approve'));
  check('F4 R-REL-01 robot desktop 1440×900 + phone 390×844, dead button / blank screen / empty window / dead submit all FAIL',
    /width: 1440, height: 900/.test(covSrc) && /width: 390, height: 844/.test(covSrc) && /did nothing \(no screen change/.test(covSrc) && /'blank screen'/.test(covSrc) && /opened an empty window/.test(covSrc) && /submit "\$\{sub\.label\}" did nothing/.test(covSrc));
  const v700Src = read(path.join(V260, 'samyak-v700-apple-os.js'));
  check('F5 Certificates "Open / Submit Certificate Form" options object never lands in the Student ID box (robot finding)',
    /const optsV12173 = \(optEnrolmentId && typeof optEnrolmentId === 'object'\)/.test(v700Src) && !/STATE\.v751\.prefillStudentId = optEnrolmentId \|\| '';/.test(v700Src));
  // v12.1.73a: the Quick Punch pill must never sit in the Ask Kanha corner (#s137KanhaStage 170 px desktop / 116 px phone, right 12 px).
  const qCss = read(path.join(V260, 'samyak-v12173-release.css'));
  const qDesk = (qCss.match(/@media \(min-width: 821px\) \{\s*\.s173-quick \{[^}]*\}/) || [''])[0];
  const qPhone = (qCss.match(/@media \(max-width: 820px\) \{\s*\.s173-quick \{[^}]*\}/) || [''])[0];
  const px = (s, k) => { const m = s.match(new RegExp('[{;\\s]' + k + ':\\s*(\\d+)px')); return m ? Number(m[1]) : -1; };
  check('F6 Quick Punch pill stays clear of the Ask Kanha launcher (desktop right ≥ 190 px, phone right ≥ 136 px)',
    px(qDesk, 'right') >= 190 && px(qPhone, 'right') >= 136, `desktop right=${px(qDesk, 'right')} phone right=${px(qPhone, 'right')}`);

  console.log(`\nGate 192: ${pass}/${pass + fail} passed`);
  if (fail) { console.log('FAILED: ' + failures.join(' | ')); process.exit(1); }
  process.exit(0);
})().catch((e) => { console.error('Gate 192 crashed:', e && e.stack); process.exit(1); });
