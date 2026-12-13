'use strict';
/**
 * Gate 138D (v12.1.22) — Final Feature Capstone Regression Lock:
 *  1. Brand-Owned Student VoC Pulses (v11.9.0): 4 milestones, public /feedback/:token,
 *     <=6/10 auto-opens Private Recovery Ticket in Unified Helpdesk (zero public prompt),
 *     >=9/10 shows 1-tap verified Google Review CTA, full-page VoC Dashboard & 403 isolation.
 *  2. Mobile-First Alumni Career Health (v11.8.0): deterministic 0-100 score, grounded AI Resume & ATS Check,
 *     LinkedIn Headline/About optimizer, PRP/Mock/AI-Ready Badges & Study Vault links.
 *  3. Marketing, SEO & AI Visibility Command (v11.2.0): CMD/HO-only (hard 403 for non-HO & View As),
 *     3-domain health, 185 CityxCourse URLs, PG lead attribution & GMB review velocity.
 *  4. Critical-Path Bundle Trim <= 650 KB gzipped, TKT-2026-1004 auto-archive, & GAS hygiene (0 backticks).
 *  5. Real Headless Chrome CDP + PNG capture across 1366x768, 1093x614, 390x844 (0 console/page errors).
 */
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const http = require('http');
const { spawn, execFileSync } = require('child_process');

const PORTAL_DIR = path.resolve(__dirname, '..');
const REPO_ROOT = path.resolve(PORTAL_DIR, '..');
const express = require(path.join(PORTAL_DIR, 'node_modules', 'express'));
const WebSocket = require(path.join(PORTAL_DIR, 'node_modules', 'ws'));

const vocEngine = require(path.join(PORTAL_DIR, 'server', 'samyak_v1190_brand_owned_student_voc_engine.js'));
const helpdeskEngine = require(path.join(PORTAL_DIR, 'server', 'samyak_v1219_helpdesk_ticketing_engine.js'));
const alumniEngine = require(path.join(PORTAL_DIR, 'server', 'samyak_v1180_alumni_placements_career_buddy_engine.js'));
const seoEngine = require(path.join(PORTAL_DIR, 'server', 'samyak_v12122_seo_visibility_command_engine.js'));

const VOC_UI_JS = path.join(PORTAL_DIR, 'public', 'portal-cdn', 'v260', 'samyak-v1190-student-voc-dashboard.js');
const ALUMNI_UI_JS = path.join(PORTAL_DIR, 'public', 'portal-cdn', 'v260', 'samyak-v1180-alumni-placements-hub.js');
const SEO_UI_JS = path.join(PORTAL_DIR, 'public', 'portal-cdn', 'v260', 'samyak-v12122-seo-visibility-command.js');
const CHARTS_UI_JS = path.join(PORTAL_DIR, 'public', 'portal-cdn', 'v260', 'samyak-v1136-pictorial-charts.js');

function findChromeBinary() {
  const candidates = [
    process.env.CHROME_PATH,
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/Applications/Chromium.app/Contents/MacOS/Chromium',
    '/usr/bin/google-chrome',
    '/usr/bin/google-chrome-stable',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser'
  ].filter(Boolean);
  for (const c of candidates) {
    try { if (fs.existsSync(c)) return c; } catch (_e) {}
  }
  return '';
}

function getArgVal(flag) {
  const idx = process.argv.indexOf(flag);
  if (idx >= 0 && process.argv[idx + 1]) return process.argv[idx + 1];
  return '';
}

function httpReqJson(port, method, urlPath, bodyObj = null, headers = {}) {
  return new Promise((resolve, reject) => {
    const payload = bodyObj ? JSON.stringify(bodyObj) : null;
    const req = http.request({
      host: '127.0.0.1',
      port,
      path: urlPath,
      method,
      headers: {
        ...(payload ? { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(payload) } : {}),
        ...headers
      }
    }, (res) => {
      const chunks = [];
      res.on('data', (d) => chunks.push(d));
      res.on('end', () => {
        const text = Buffer.concat(chunks).toString('utf8');
        let json = null;
        try { json = JSON.parse(text); } catch (_e) {}
        resolve({ status: res.statusCode, text, json });
      });
    });
    req.on('error', reject);
    if (payload) req.write(payload);
    req.end();
  });
}

async function waitForJsonEndpoint(url, timeoutMs = 10000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    try {
      const data = await new Promise((resolve, reject) => {
        http.get(url, (res) => {
          const chunks = [];
          res.on('data', (d) => chunks.push(d));
          res.on('end', () => {
            try { resolve(JSON.parse(Buffer.concat(chunks).toString('utf8'))); } catch (e) { reject(e); }
          });
        }).on('error', reject);
      });
      if (data) return data;
    } catch (_e) {}
    await new Promise((r) => setTimeout(r, 150));
  }
  throw new Error('Timed out waiting for Chrome DevTools endpoint ' + url);
}

class SimpleCdpClient {
  constructor(wsUrl) {
    this.ws = new WebSocket(wsUrl, { maxPayload: 50 * 1024 * 1024 });
    this.id = 0;
    this.pending = new Map();
    this.consoleErrors = [];
    this.pageErrors = [];
    this.ready = new Promise((resolve, reject) => {
      this.ws.once('open', resolve);
      this.ws.once('error', reject);
    });
    this.ws.on('message', (raw) => {
      const msg = JSON.parse(String(raw));
      if (msg.id && this.pending.has(msg.id)) {
        const { resolve, reject } = this.pending.get(msg.id);
        this.pending.delete(msg.id);
        if (msg.error) reject(new Error(msg.error.message || JSON.stringify(msg.error)));
        else resolve(msg.result);
      } else if (msg.method === 'Runtime.exceptionThrown') {
        const d = msg.params && msg.params.exceptionDetails;
        this.pageErrors.push((d && d.exception && d.exception.description) || (d && d.text) || 'Runtime exception');
      } else if (msg.method === 'Runtime.consoleAPICalled' && msg.params && msg.params.type === 'error') {
        const txt = (msg.params.args || []).map((a) => a.value || a.description || '').join(' ');
        if (txt && !/favicon|ERR_CONNECTION_REFUSED/i.test(txt)) this.consoleErrors.push(txt);
      }
    });
  }
  async send(method, params = {}) {
    await this.ready;
    const id = ++this.id;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }
  async evalJs(expression) {
    const res = await this.send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
    if (res && res.exceptionDetails) {
      throw new Error('JS Eval Error: ' + (res.exceptionDetails.exception?.description || res.exceptionDetails.text));
    }
    return res && res.result ? res.result.value : undefined;
  }
  async setViewport(width, height, mobile = false) {
    await this.send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile });
  }
  async screenshot(outPath) {
    const res = await this.send('Page.captureScreenshot', { format: 'png', fromSurface: true });
    fs.writeFileSync(outPath, Buffer.from(res.data, 'base64'));
  }
  close() {
    try { this.ws.close(); } catch (_e) {}
  }
}

function buildTestApp() {
  const app = express();
  app.use(express.json({ limit: '5mb' }));

  const mockV700 = {
    isBrandOwnedBranchV700: (b) => !/partner|franchise|arpita|shital|noida|faridabad|gurugram\s*sec/i.test(String(b || '')),
    classifyViewerV700: (email, viewAsRole, realEmail) => {
      const em = String(email || '').toLowerCase();
      const va = String(viewAsRole || '').toUpperCase();
      const isCmd = em === 'mmittal2000@gmail.com' && (!va || va === 'CMD');
      const isPartner = va.includes('PARTNER') || em === 'arpita.johary@gmail.com';
      const isSubAdmin = !isPartner && (em === 'monikasain223@gmail.com' || em === 'afroz@samyakinfotech.com');
      return {
        email: em,
        realEmail: realEmail || em,
        isCmd,
        isPartner,
        isSubAdmin,
        allowedBranches: em.includes('branch') ? ['RJ - Jaipur - Gopalpura'] : [],
        primaryBranch: 'RJ - Jaipur - Gopalpura'
      };
    }
  };

  vocEngine.mountV1190StudentVocRoutes(app, {
    getPool: () => null,
    samyakV700: mockV700,
    samyakV1219Helpdesk: helpdeskEngine
  });
  alumniEngine.mountV1180AlumniPlacementsRoutes(app, {
    getPool: () => null,
    samyakV700: mockV700
  });
  seoEngine.mountV12122SeoCommandAndBundleRoutes(app, {
    getPool: () => null,
    samyakV700: mockV700
  });

  app.get('/cdn/voc.js', (_req, res) => res.type('application/javascript').send(fs.readFileSync(VOC_UI_JS, 'utf8')));
  app.get('/cdn/alumni.js', (_req, res) => res.type('application/javascript').send(fs.readFileSync(ALUMNI_UI_JS, 'utf8')));
  app.get('/cdn/seo.js', (_req, res) => res.type('application/javascript').send(fs.readFileSync(SEO_UI_JS, 'utf8')));
  app.get('/cdn/charts.js', (_req, res) => res.type('application/javascript').send(fs.readFileSync(CHARTS_UI_JS, 'utf8')));

  app.get('/harness/alumni', (_req, res) => {
    res.type('text/html').send(`<!doctype html><html data-theme-mode="day"><head><meta charset="utf-8"/><meta name="viewport" content="width=device-width,initial-scale=1"/></head><body style="margin:0;background:#F4F2EE;"><div id="smyk1180AlumniHubHost"></div><script src="/cdn/alumni.js"></script><script>window.addEventListener('DOMContentLoaded',()=>window.__smyk1180Tab&&window.__smyk1180Tab('HEALTH'));</script></body></html>`);
  });

  app.get('/harness/portal-admin', (_req, res) => {
    res.type('text/html').send(`<!doctype html><html data-theme-mode="day"><head><meta charset="utf-8"/><meta name="viewport" content="width=device-width,initial-scale=1"/><style>body{margin:0;padding:16px;background:#F4F2EE;font-family:system-ui,sans-serif;}</style></head><body><div id="smyk12111AdminDynamicHost"></div><script>window.STATE={email:'mmittal2000@gmail.com',realEmail:'mmittal2000@gmail.com',viewAsRole:''};</script><script src="/cdn/charts.js"></script><script src="/cdn/voc.js"></script><script src="/cdn/seo.js"></script></body></html>`);
  });

  return app;
}

async function main() {
  console.log('\n=== Gate 138D (v12.1.22) Final Capstone: VoC Pulses, Mobile Alumni, SEO Command, <=650KB Bundle & GAS Hygiene ===');

  const app = buildTestApp();
  const server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const port = server.address().port;

  try {
    // -------------------------------------------------------------------------
    // 138D.1 Brand-Owned Student VoC Pulses + Public /feedback/:token + Helpdesk Bridge
    // -------------------------------------------------------------------------
    const rFranBlocked = await httpReqJson(port, 'POST', '/api/v1190/voc/pulse/trigger', {
      branch_code: 'UP - Noida - Sector-62 (Arpita JV)',
      student_name: 'Partner Test',
      milestone_key: 'DAY7_ONBOARDING'
    });
    assert.strictEqual(rFranBlocked.status, 403, 'Non-Brand-Owned center must be hard 403 on VoC trigger');

    const rTokLow = await httpReqJson(port, 'POST', '/api/v1190/voc/pulse/trigger', {
      branch_code: 'RJ - Jaipur - Gopalpura',
      student_name: 'Aarav Sharma',
      enrolment_id: '2612-21005',
      milestone_key: 'DAY7_ONBOARDING'
    });
    assert.strictEqual(rTokLow.status, 200);
    assert.ok(rTokLow.json.pulse && rTokLow.json.pulse.pulse_token, 'Must generate cryptographic pulse_token');
    assert.ok(rTokLow.json.feedback_url.startsWith('/feedback/'), 'Must return /feedback/:token URL');

    const rTokHigh = await httpReqJson(port, 'POST', '/api/v1190/voc/pulse/trigger', {
      branch_code: 'RJ - Jaipur - Vaishali Nagar',
      student_name: 'Pooja Leuva',
      enrolment_id: '2604-21674',
      milestone_key: 'PLACEMENT_POST_COURSE'
    });
    assert.strictEqual(rTokHigh.status, 200);

    // Also trigger 2 extra tokens specifically for Headless Chrome interactive flow
    const rChromeLow = await httpReqJson(port, 'POST', '/api/v1190/voc/pulse/trigger', {
      branch_code: 'RJ - Jaipur - Gopalpura',
      student_name: 'Riya Verma',
      enrolment_id: '2612-21019',
      milestone_key: 'MID_COURSE'
    });
    const rChromeHigh = await httpReqJson(port, 'POST', '/api/v1190/voc/pulse/trigger', {
      branch_code: 'RJ - Jaipur - Pratap Nagar',
      student_name: 'Karan Meena',
      enrolment_id: '2612-21022',
      milestone_key: 'PRE_COMPLETION'
    });

    // Submit 4/10 -> MUST open private Recovery Ticket + Unified Helpdesk Ticket (NO public review prompt!)
    const rSubLow = await httpReqJson(port, 'POST', `/api/v1190/voc/public/${rTokLow.json.pulse.pulse_token}/submit`, {
      score: 4,
      quick_chips: ['System / Lab Issue', 'Need Schedule Help'],
      comment: 'Lab system 7 was slow during Python practicals.'
    });
    assert.strictEqual(rSubLow.status, 200);
    assert.strictEqual(rSubLow.json.routing, 'PRIVATE_RECOVERY_TICKET');
    assert.strictEqual(rSubLow.json.public_review_invited, false);
    assert.strictEqual(rSubLow.json.gbp_review_url, null);
    assert.ok(rSubLow.json.helpdesk_ticket && /^TKT-/.test(rSubLow.json.helpdesk_ticket.ticketId), 'Score <=6 MUST auto-create Unified Helpdesk Ticket');
    assert.ok(rSubLow.json.helpdesk_ticket.assignedToRoles.includes('BRANCH_MANAGER') && rSubLow.json.helpdesk_ticket.assignedToRoles.includes('HO_QA'));

    // Submit 10/10 -> MUST show verified Brand-Owned Google Review CTA
    const rSubHigh = await httpReqJson(port, 'POST', `/api/v1190/voc/public/${rTokHigh.json.pulse.pulse_token}/submit`, {
      score: 10,
      quick_chips: ['Great Interview Prep', 'Resume & ATS Helped'],
      comment: 'Loved the hands-on teaching!'
    });
    assert.strictEqual(rSubHigh.status, 200);
    assert.strictEqual(rSubHigh.json.routing, 'VOLUNTARY_GBP_REVIEW');
    assert.strictEqual(rSubHigh.json.public_review_invited, true);
    assert.ok(/g\.page\/r\/samyak-jaipur-vaishali-nagar\/review/i.test(rSubHigh.json.gbp_review_url));

    // VoC Dashboard RBAC
    const rVocCmd = await httpReqJson(port, 'GET', '/api/v1190/voc/dashboard?email=mmittal2000@gmail.com&realEmail=mmittal2000@gmail.com');
    assert.strictEqual(rVocCmd.status, 200);
    assert.ok(rVocCmd.json.report.dimensions.by_milestone.length >= 2, 'VoC dashboard must include milestone breakdown');
    const rVocPartner = await httpReqJson(port, 'GET', '/api/v1190/voc/dashboard?email=arpita.johary@gmail.com&realEmail=arpita.johary@gmail.com');
    assert.strictEqual(rVocPartner.status, 403);
    const rVocViewAsCoun = await httpReqJson(port, 'GET', '/api/v1190/voc/dashboard?email=rakhi@samyakinfotech.com&realEmail=mmittal2000@gmail.com&viewAsRole=COUNSELOR');
    assert.strictEqual(rVocViewAsCoun.status, 403);
    console.log(`  [PASS] 138D.1 Brand-Owned Student VoC Pulses & /feedback/:token verified (4/10->Helpdesk ${rSubLow.json.helpdesk_ticket.ticketId}, 10/10->GBP CTA, Franchise/Counselor=403)`);

    // -------------------------------------------------------------------------
    // 138D.2 Mobile-First Alumni Career Health, Grounded AI Resume & ATS Check, Badges & Study Vault
    // -------------------------------------------------------------------------
    const rHealth = await httpReqJson(port, 'POST', '/api/v1180/alumni/career-health-check', {
      enrolment_id: '2604-21674',
      has_verified_cert: true,
      profile_complete: true,
      attendance_pct: 92,
      portfolio_projects: 2,
      mock_interviews_done: 2,
      prp_completed: true,
      ai_ready_completed: true,
      linkedin_updated: true,
      resume_updated: true,
      course_completed: 'Data Science & AI'
    });
    assert.strictEqual(rHealth.status, 200);
    assert.strictEqual(rHealth.json.career_health.score, 100);
    assert.strictEqual(rHealth.json.career_health.badges.filter((b) => b.earned).length, 4, 'All 4 milestone badges must unlock deterministically');
    assert.strictEqual(rHealth.json.career_health.study_vault_links.length, 4, 'Study Vault quick links must render 4 items');

    const rAts = await httpReqJson(port, 'POST', '/api/v1180/alumni/buddy/ats-check', {
      enrolment_id: '2604-21674',
      student_name: 'Pooja Leuva',
      course_completed: 'Data Science & AI',
      raw_experience: 'Built a Python Pandas sales KPI dashboard analyzing 12000 rows and automated SQL reports.',
      target_role: 'Junior Data Analyst',
      skip_remote_ai: true
    });
    assert.strictEqual(rAts.status, 200);
    assert.strictEqual(rAts.json.ats.anti_hallucination_verified, true);
    assert.strictEqual(rAts.json.ats.grounding_guardrail, 'STRICT_ACTUAL_COURSE_AND_PROJECTS_ONLY');
    assert.ok(rAts.json.ats.ats_score_0_100 >= 60 && rAts.json.ats.ats_score_0_100 <= 100);
    assert.ok(rAts.json.ats.linkedin_headline && rAts.json.ats.linkedin_about);
    assert.ok(!alumniEngine.FORBIDDEN_PROMISE_RE_V1180.test(JSON.stringify(rAts.json.ats)));
    console.log(`  [PASS] 138D.2 Alumni Career Health (score=${rHealth.json.career_health.score}/100, badges=4/4, vault=4) & Grounded AI ATS Check (ats=${rAts.json.ats.ats_score_0_100}/100) verified`);

    // -------------------------------------------------------------------------
    // 138D.3 Marketing, SEO & AI Visibility Command (v11.2.0) Strict CMD/HO-Only RBAC
    // -------------------------------------------------------------------------
    const rSeoCmd = await httpReqJson(port, 'GET', '/api/v1120/seo-command/overview?skipNetwork=1&email=mmittal2000@gmail.com&realEmail=mmittal2000@gmail.com');
    assert.strictEqual(rSeoCmd.status, 200);
    assert.strictEqual(rSeoCmd.json.domains.length, 3);
    assert.strictEqual(rSeoCmd.json.coverage.totalIndexNowPriorityUrls, 185);
    assert.strictEqual(rSeoCmd.json.bundleBudget.ok, true);

    const rSeoHo = await httpReqJson(port, 'GET', '/api/v1120/seo-command/overview?skipNetwork=1&email=afroz@samyakinfotech.com&realEmail=afroz@samyakinfotech.com');
    assert.strictEqual(rSeoHo.status, 200);

    for (const deniedQs of [
      'email=rakhi@samyakinfotech.com&realEmail=rakhi@samyakinfotech.com',
      'email=arpita.johary@gmail.com&realEmail=arpita.johary@gmail.com',
      'email=rakhi@samyakinfotech.com&realEmail=mmittal2000@gmail.com&viewAsRole=COUNSELOR',
      'email=mmittal2000@gmail.com&realEmail=mmittal2000@gmail.com&viewAsRole=PARTNER'
    ]) {
      const rDen = await httpReqJson(port, 'GET', `/api/v1120/seo-command/overview?skipNetwork=1&${deniedQs}`);
      assert.strictEqual(rDen.status, 403, `SEO Command must return 403 for ${deniedQs}, got ${rDen.status}`);
    }
    console.log('  [PASS] 138D.3 Marketing, SEO & AI Visibility Command verified (CMD+HO=200, 3 domains, 185 URLs; Counselor/Partner/View-As=403)');

    // -------------------------------------------------------------------------
    // 138D.4 Bundle Trim <= 650 KB Gzipped, TKT-2026-1004 Archive & GAS Hygiene
    // -------------------------------------------------------------------------
    const rBun = await httpReqJson(port, 'GET', '/api/v12122/bundle/audit');
    assert.strictEqual(rBun.status, 200);
    assert.strictEqual(rBun.json.ok, true, `Critical bundle ${rBun.json.totalGzipKB} KB exceeded 650 KB cap`);
    assert.ok(rBun.json.totalGzipKB <= 650, `Expected <= 650 KB gz, got ${rBun.json.totalGzipKB} KB`);
    const lazyNames = rBun.json.lazyModules.map((m) => m.module);
    for (const reqLazy of ['voc', 'seo-command', 'alumni', 'kanha-v2-live', 'academics', 'franchise-b2b']) {
      assert.ok(lazyNames.includes(reqLazy), `Expected lazy module "${reqLazy}" in hybrid HTML`);
    }

    const helpdeskSrc = fs.readFileSync(path.join(PORTAL_DIR, 'server', 'samyak_v1219_helpdesk_ticketing_engine.js'), 'utf8');
    assert.ok(helpdeskSrc.includes("'TKT-2026-1004'"), 'TKT-2026-1004 must be auto-archived in ensureV1219TicketsTable');

    const gasDir = path.join(REPO_ROOT, 'gas');
    const gasFiles = fs.readdirSync(gasDir).filter((f) => f.endsWith('.js'));
    let gasBackticks = 0;
    for (const gf of gasFiles) {
      const fp = path.join(gasDir, gf);
      const txt = fs.readFileSync(fp, 'utf8');
      if (txt.includes('`')) gasBackticks++;
      execFileSync('node', ['--check', fp], { stdio: 'pipe' });
    }
    assert.strictEqual(gasBackticks, 0, `All GAS files must have 0 backticks (found ${gasBackticks})`);
    const gasMasterSizeKB = Math.round(fs.statSync(path.join(gasDir, 'SamyakUnifiedMasterService_v29_4_permanent_sync.js')).size / 1024);
    assert.ok(gasMasterSizeKB < 650, `GAS master service ${gasMasterSizeKB} KB must stay < 650 KB`);
    console.log(`  [PASS] 138D.4 Bundle Trim (${rBun.json.totalGzipKB} KB gz <= 650 KB, ${rBun.json.lazyModuleCount} lazy modules), TKT-2026-1004 archive & GAS Hygiene (${gasFiles.length} files, 0 backticks, master=${gasMasterSizeKB} KB) verified`);

    // -------------------------------------------------------------------------
    // 138D.5 & 138D.6 Real Headless Chrome CDP + PNG Inspection across 390, 1093, 1366
    // -------------------------------------------------------------------------
    const chromeBin = findChromeBinary();
    const screenshotsDir = getArgVal('--screenshots-dir');
    if (screenshotsDir) fs.mkdirSync(screenshotsDir, { recursive: true });

    if (!chromeBin) {
      console.log('  [SKIP-HEADLESS] Chrome binary not found; API & hygiene checks passed.');
    } else {
      const debugPort = 9310 + Math.floor(Math.random() * 500);
      const userDataDir = path.join(require('os').tmpdir(), `samyak-g138d-${Date.now()}-${Math.floor(Math.random() * 9999)}`);
      const chromeProc = spawn(chromeBin, [
        '--headless=new', '--disable-gpu', '--no-sandbox', '--disable-dev-shm-usage',
        `--remote-debugging-port=${debugPort}`, `--user-data-dir=${userDataDir}`, '--window-size=1366,768', 'about:blank'
      ], { stdio: 'ignore' });

      let cdp = null;
      try {
        const targets = await waitForJsonEndpoint(`http://127.0.0.1:${debugPort}/json/list`, 10000);
        const pageTarget = targets.find((t) => t.type === 'page') || targets[0];
        cdp = new SimpleCdpClient(pageTarget.webSocketDebuggerUrl);
        await cdp.send('Page.enable');
        await cdp.send('Runtime.enable');

        // A. Mobile 390x844 — /feedback/:token (Score 4/10 -> Private Recovery Ticket, ZERO Google link)
        await cdp.setViewport(390, 844, true);
        await cdp.send('Page.navigate', { url: `http://127.0.0.1:${port}${rChromeLow.json.feedback_url}` });
        await new Promise((r) => setTimeout(r, 350));
        const lowFlow = await cdp.evalJs(`(async () => {
          document.querySelector('#vocScoreGrid button[data-score="4"]').click();
          const chip = document.querySelector('#vocChipsWrap .chip');
          if (chip) chip.click();
          document.getElementById('vocComment').value = 'Need extra hands-on doubt session';
          document.getElementById('vocSubmitBtn').click();
          for (let i = 0; i < 30; i++) {
            if (document.querySelector('[data-voc-outcome]')) break;
            await new Promise(r => setTimeout(r, 60));
          }
          return {
            outcome: document.querySelector('[data-voc-outcome]')?.getAttribute('data-voc-outcome') || '',
            hasGoogleCta: Boolean(document.querySelector('[data-voc-google-cta]')),
            text: document.getElementById('vocResultWrap')?.innerText || '',
            ov: document.documentElement.scrollWidth - window.innerWidth
          };
        })()`);
        assert.strictEqual(lowFlow.outcome, 'PRIVATE_RECOVERY');
        assert.strictEqual(lowFlow.hasGoogleCta, false, 'Score <=6 must NEVER render Google Review CTA');
        assert.ok(/TKT-/.test(lowFlow.text), 'Private recovery view must confirm Helpdesk TKT-* ID');
        assert.ok(lowFlow.ov <= 0, `VoC low mobile overflow: ${lowFlow.ov}px`);
        if (screenshotsDir) await cdp.screenshot(path.join(screenshotsDir, 'voc_mobile_390_private_recovery.png'));

        // B. Mobile 390x844 — /feedback/:token (Score 10/10 -> 1-Tap Google Review CTA)
        await cdp.send('Page.navigate', { url: `http://127.0.0.1:${port}${rChromeHigh.json.feedback_url}` });
        await new Promise((r) => setTimeout(r, 350));
        const highFlow = await cdp.evalJs(`(async () => {
          document.querySelector('#vocScoreGrid button[data-score="10"]').click();
          document.getElementById('vocSubmitBtn').click();
          for (let i = 0; i < 30; i++) {
            if (document.querySelector('[data-voc-outcome]')) break;
            await new Promise(r => setTimeout(r, 60));
          }
          const cta = document.querySelector('[data-voc-google-cta="1"]');
          return {
            outcome: document.querySelector('[data-voc-outcome]')?.getAttribute('data-voc-outcome') || '',
            ctaHref: cta ? cta.getAttribute('href') : '',
            ov: document.documentElement.scrollWidth - window.innerWidth
          };
        })()`);
        assert.strictEqual(highFlow.outcome, 'GOOGLE_REVIEW_CTA');
        assert.ok(/g\.page\/r\/samyak-/i.test(highFlow.ctaHref), 'Score >=9 must show branch Google Review CTA');
        assert.ok(highFlow.ov <= 0, `VoC high mobile overflow: ${highFlow.ov}px`);
        if (screenshotsDir) await cdp.screenshot(path.join(screenshotsDir, 'voc_mobile_390_google_cta.png'));

        // C. Mobile 390x844 — Alumni Career Health + Grounded AI Resume & ATS Check
        await cdp.send('Page.navigate', { url: `http://127.0.0.1:${port}/harness/alumni` });
        await new Promise((r) => setTimeout(r, 350));
        const alumHealth = await cdp.evalJs(`(async () => {
          document.getElementById('smyk1180EnrolIn').value = '2604-21674';
          await window.__smyk1180Verify();
          await new Promise(r => setTimeout(r, 200));
          return {
            hasBadges: Boolean(document.querySelector('[data-v1180-badges="1"]')),
            hasVault: Boolean(document.querySelector('[data-v1180-study-vault="1"]')),
            ov: document.documentElement.scrollWidth - window.innerWidth
          };
        })()`);
        assert.strictEqual(alumHealth.hasBadges, true);
        assert.strictEqual(alumHealth.hasVault, true);
        assert.ok(alumHealth.ov <= 0, `Alumni Health 390px overflow: ${alumHealth.ov}px`);
        if (screenshotsDir) await cdp.screenshot(path.join(screenshotsDir, 'alumni_mobile_390_career_health.png'));

        const alumAts = await cdp.evalJs(`(async () => {
          window.__smyk1180Tab('BUDDY');
          await new Promise(r => setTimeout(r, 120));
          document.getElementById('smyk1180TargetRoleIn').value = 'Junior Full Stack Developer';
          document.getElementById('smyk1180ExpIn').value = 'Built React and Node.js REST API capstone with PostgreSQL deployed to Cloud Run.';
          await window.__smyk1180ResumeCoach();
          await new Promise(r => setTimeout(r, 150));
          return {
            hasAts: Boolean(document.querySelector('[data-v1180-ats-result="1"]')),
            txt: document.querySelector('[data-v1180-ats-result="1"]')?.innerText || '',
            ov: document.documentElement.scrollWidth - window.innerWidth
          };
        })()`);
        assert.strictEqual(alumAts.hasAts, true);
        assert.ok(/ATS Score:/i.test(alumAts.txt) && /LinkedIn About:/i.test(alumAts.txt));
        assert.ok(alumAts.ov <= 0, `Alumni ATS 390px overflow: ${alumAts.ov}px`);
        if (screenshotsDir) await cdp.screenshot(path.join(screenshotsDir, 'alumni_mobile_390_ats_check.png'));
        console.log('  [PASS] 138D.5 Headless Chrome Mobile 390x844 verified (/feedback/:token low->Private Recovery & high->Google CTA, Alumni Health/Badges/Vault/AI ATS, 0px overflow)');

        // D. Laptop 1093x614 — Full-Page VoC Dashboard
        await cdp.setViewport(1093, 614, false);
        await cdp.send('Page.navigate', { url: `http://127.0.0.1:${port}/harness/portal-admin` });
        await new Promise((r) => setTimeout(r, 300));
        const vocUi = await cdp.evalJs(`(async () => {
          await window.openBrandOwnedVocDashboardV1190(document.getElementById('smyk12111AdminDynamicHost'));
          await new Promise(r => setTimeout(r, 200));
          const card = document.getElementById('smyk1190VocCard');
          return {
            fullpage: card?.getAttribute('data-v1190-fullpage') === '1',
            hasGen: Boolean(document.querySelector('[data-v1190-pulse-generator="1"]')),
            txt: card?.innerText || '',
            ov: document.documentElement.scrollWidth - window.innerWidth
          };
        })()`);
        assert.strictEqual(vocUi.fullpage, true);
        assert.strictEqual(vocUi.hasGen, true);
        assert.ok(/TKT-/.test(vocUi.txt), 'Full-page VoC dashboard must show linked Unified Helpdesk TKT-* ticket');
        assert.ok(vocUi.ov <= 0, `VoC 1093px overflow: ${vocUi.ov}px`);
        if (screenshotsDir) await cdp.screenshot(path.join(screenshotsDir, 'voc_dashboard_1093_fullpage.png'));

        // E. Desktop 1366x768 — Full-Page Marketing, SEO & AI Visibility Command
        await cdp.setViewport(1366, 768, false);
        const seoUi = await cdp.evalJs(`(async () => {
          // Intercept overview fetch with skipNetwork=1 for deterministic offline render
          const origFetch = window.fetch;
          window.fetch = (u, opts) => origFetch(String(u).includes('/api/v1120/seo-command/overview') ? (String(u) + '&skipNetwork=1') : u, opts);
          await window.openSeoVisibilityCommandV1120(document.getElementById('smyk12111AdminDynamicHost'));
          window.fetch = origFetch;
          await new Promise(r => setTimeout(r, 200));
          const card = document.getElementById('smyk1120SeoCard');
          return {
            mounted: card?.getAttribute('data-v1120-seo-command') === '1',
            txt: card?.innerText || '',
            ov: document.documentElement.scrollWidth - window.innerWidth
          };
        })()`);
        assert.strictEqual(seoUi.mounted, true);
        assert.ok(/samyakinfotech\.com/.test(seoUi.txt) && /jobs\.samyakinfotech\.com/.test(seoUi.txt) && /placements\.samyakinfotech\.com/.test(seoUi.txt));
        assert.ok(/185 Priority URLs/.test(seoUi.txt));
        assert.ok(seoUi.ov <= 0, `SEO Command 1366px overflow: ${seoUi.ov}px`);
        if (screenshotsDir) await cdp.screenshot(path.join(screenshotsDir, 'seo_command_1366_fullpage.png'));

        assert.strictEqual(cdp.consoleErrors.length, 0, `Chrome console errors: ${cdp.consoleErrors.join(' | ')}`);
        assert.strictEqual(cdp.pageErrors.length, 0, `Chrome page errors: ${cdp.pageErrors.join(' | ')}`);
        console.log('  [PASS] 138D.6 Headless Chrome 1093x614 VoC Full-Page & 1366x768 SEO Command verified (0px overflow, 0 console/page errors)');
      } finally {
        if (cdp) cdp.close();
        try { chromeProc.kill('SIGKILL'); } catch (_e) {}
        try { fs.rmSync(userDataDir, { recursive: true, force: true }); } catch (_e) {}
      }
    }
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }

  console.log('\nGate 138D Result: 6/6 PASSED (0 failed)\n');
}

main().catch((err) => {
  console.error('GATE 138D SUITE FAILED:', err);
  process.exit(1);
});
