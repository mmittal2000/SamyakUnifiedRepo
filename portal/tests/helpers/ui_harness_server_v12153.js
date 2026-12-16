'use strict';
/* Headless UI harness server (Gate 171+). Serves the REAL portal shell (SSR), the REAL client bundles and the REAL
 * v700 bootstrap (no database), for a chosen test identity. Every other /api/* answers with empty JSON, except a few
 * fixtures that exercise known regressions. Local only (127.0.0.1), read-only, no PG, no network, no secrets:
 * the session HMAC secret below is a throwaway value that exists only inside this process.
 * Usage: node tests/helpers/ui_harness_server_v12153.js <portalDir> <port>   → prints "UI_HARNESS_READY <port>". */
const path = require('path');
const crypto = require('crypto');

const PORTAL = path.resolve(process.argv[2] || path.join(__dirname, '..', '..'));
const PORT = Number(process.argv[3] || 18171);
process.env.DISABLE_BG_WORKERS = '1';
process.env.SAMYAK_SESSION_HMAC_SECRET = 'ui-harness-session-' + crypto.randomBytes(8).toString('hex');
delete process.env.CF_ORIGIN_SECRET;
delete process.env.SAMYAK_PG_URL;
delete process.env.DATABASE_URL;

function signSid(email) {
  const emB64 = Buffer.from(email.toLowerCase(), 'utf8').toString('base64url');
  const expHex = (Date.now() + 3600e3).toString(16);
  const nonce = crypto.randomBytes(8).toString('hex');
  const mac = crypto.createHmac('sha256', process.env.SAMYAK_SESSION_HMAC_SECRET).update(`SMYK12133|${emB64}|${expHex}|${nonce}`).digest('hex');
  return `SMYK12133.${emB64}.${expHex}.${nonce}.${mac}`;
}

const express = require(path.join(PORTAL, 'node_modules', 'express'));
const app = express();
app.use(express.json({ limit: '1mb' }));
let IDENTITY = { email: '', displayName: '' };
const FIXTURES = { slowRetailMs: 0 };

app.post('/__harness/identity', (req, res) => { IDENTITY = { email: String(req.body.email || ''), displayName: String(req.body.displayName || '') }; res.json({ ok: true }); });
app.post('/__harness/fixtures', (req, res) => { Object.assign(FIXTURES, req.body || {}); res.json({ ok: true, FIXTURES }); });
app.get('/api/auth/me', (req, res) => res.json({ ok: true, authenticated: Boolean(IDENTITY.email), user: { email: IDENTITY.email, realEmail: IDENTITY.email, displayName: IDENTITY.displayName } }));
// Inject the verified identity the way the post-auth middleware does, so the real bootstrap classifies the viewer.
app.use((req, res, next) => {
  if (IDENTITY.email) {
    req.headers.cookie = 'samyak_sid=' + signSid(IDENTITY.email);
    req.headers['x-samyak-user'] = IDENTITY.email;
    req.headers['x-samyak-real-user'] = IDENTITY.email;
    req.samyakVerifiedEmail = IDENTITY.email;
  }
  next();
});

const v700 = require(path.join(PORTAL, 'server', 'samyak_v700_apple_os_engine'));
const real = express.Router();
v700.mountV700Routes(real, () => null);
app.use((req, res, next) => (req.path === '/api/v70/bootstrap' ? real(req, res, next) : next()));

app.get('/api/v12144b/tasks-hub/summary', (req, res) => res.json({ ok: true, scope: 'WE', badge: 7, counts: { MY_TASKS: 3, CORRECTIONS: 1, ONBOARDING: 1, APPROVALS: 2, DISCREPANCIES: 0, APPROVALS_DETAIL: { deptIssues: 2, staffPayments: 0 } }, tabs: ['MY_TASKS', 'CORRECTIONS', 'ONBOARDING', 'APPROVALS', 'DISCREPANCIES'] }));

// Students-tab regression fixture: a SLOW Student Leads page and a FAST Students page.
const page = (kind, n, label) => ({ ok: true, kind, page: 1, pageSize: 50, totalPages: 1, total: n, items: Array.from({ length: n }, (_, i) => ({ leadId: `${kind.toUpperCase()}-${i + 1}`, name: `${label} ${i + 1}`, branch: 'RJ - Jaipur', course: 'Tally', stage: 'NEW' })) });
app.get('/api/v12146/leads/retail/page', (req, res) => setTimeout(() => res.json(page('retail', 12, 'Lead Person')), FIXTURES.slowRetailMs || 0));
app.get('/api/v12146/students/page', (req, res) => res.json({ ok: true, kind: 'students', page: 1, pageSize: 50, totalPages: 1, total: 5, totalMatched: 5, showingLabel: 'Showing 1–5 of 5', buckets: { students: 5, olderCertificateRecords: 3, total: 8 }, items: Array.from({ length: 5 }, (_, i) => ({ enrolmentId: `SIT-H-${i + 1}`, studentName: `Enrolled Student ${i + 1}`, status: 'ACTIVE', branch: 'RJ - Jaipur', course: 'Tally', admissionDate: '2026-12-1' + i })) }));

// Gate 172 fixtures: role-wise Kanha greeting (CMD → Leadership) and a cash SSOT payload with custodian totals.
app.get('/api/kanha/greeting', (req, res) => {
  const isCmd = String(IDENTITY.email || '').toLowerCase() === ['mmittal', '2000' + String.fromCharCode(64)].join('') + 'gmail.com';
  res.json({ ok: true, greeting: 'Radhe Radhe Ji!', firstName: '', roleGroup: isCmd ? 'LEADERSHIP' : 'COUNSELOR', roleLabel: isCmd ? 'Leadership' : 'Counselor',
    chips: [{ label: 'Pending tasks', q: 'Mere tasks dikhao' }, { label: 'Aaj ka collection', q: 'Aaj ka collection kitna hua?' }, { label: 'Course fee', q: 'Course fee batao' }] });
});
app.get('/api/v12132/cash/ssot', (req, res) => res.json({ ok: true, topPillLabel: 'Branch Cash', topPillCashInHandRs: 12345, activeBranch: null, custodianSummary: { custodianCount: 3, totalLiveCashInHandRs: 250000 } }));

app.all(/^\/api\//, (req, res) => res.json({ ok: true, items: [], rows: [], data: [], total: 0 }));
const createMumbaiV34Engine = require(path.join(PORTAL, 'server', 'mumbai_v34_hybrid_engine'));
app.use(createMumbaiV34Engine({ pool: null }).router);
app.use(express.static(path.join(PORTAL, 'public')));
app.listen(PORT, '127.0.0.1', () => console.log('UI_HARNESS_READY ' + PORT));
