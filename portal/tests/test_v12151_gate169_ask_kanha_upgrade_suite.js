'use strict';
/**
 * ============================================================================
 * GATE 169 — v12.1.51 FULL 5-STEP ASK KANHA UPGRADE
 * ============================================================================
 *  169.1  Verified identity on every Kanha surface (HTTP 401 anonymous; spoofed
 *         ?email= / headers never raise scope; /ws/kanha-live upgrade verified
 *         from the session cookie: anonymous + spoof -> HTTP 401)
 *  169.2  Role-wise Turn-1 greeting + 3 chips for 8 role groups (no "(Superadmin)",
 *         no student prompts for Franchise, no counselor prompts for CMD)
 *  169.3  Canned route / tab / knowledge-base blurbs deleted; offline answers grounded
 *  169.4  Structured uiActions (<300 ms): "Digital Marketing course" filters to
 *         "Digital Marketing" (never Tally); forms -> navigate; student -> openRecord
 *  169.5  normalizeForKanhaSpeechV12151 (no snake_case / emoji / URL spoken)
 *  169.6  Client voice rules: trusted-click only, greeting once per session,
 *         speechSynthesis banned, 0 ms stop (✕ / Escape / outside / live socket),
 *         Gemini Live first + Cloud TTS fallback, no EN/HI toggle, no voice pill
 *  169.7  #FDFBF5 170px hero, 400 ms A/B crossfade gated on readyState >= 3,
 *         launcher dodge, daytime clip set
 *  169.8  Shell cache-bust + docs
 *  169.9  Headless Chrome evidence (H169_REPORT) at 1280x800 and 1440x900
 * ============================================================================
 */
process.env.DISABLE_BG_WORKERS = '1';
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const http = require('http');

const ROOT = path.resolve(__dirname, '..');
const SRV = path.join(ROOT, 'server');
const CDN = path.join(ROOT, 'public', 'portal-cdn', 'v260');
const read = (p) => fs.readFileSync(p, 'utf8');
const CMD = ['mmittal', '2000@'].join('') + 'gmail.com';

let passed = 0;
let failed = 0;
const results = [];
async function check(id, name, fn) {
  try {
    await fn();
    passed += 1;
    results.push(`  [PASS] ${id} ${name}`);
  } catch (err) {
    failed += 1;
    results.push(`  [FAIL] ${id} ${name}: ${err && err.message}`);
  }
}

(async () => {
  console.log('\n=== GATE 169 (v12.1.51 FULL 5-STEP ASK KANHA UPGRADE) ===');
  const express = require(path.join(ROOT, 'node_modules', 'express'));
  const WebSocket = require(path.join(ROOT, 'node_modules', 'ws'));
  const brain = require(path.join(SRV, 'samyak_v12151_kanha_brain_engine'));
  const k115 = require(path.join(SRV, 'samyak_v12115_privacy_firewall_and_kanha_engine'));
  const k121 = require(path.join(SRV, 'samyak_v12121_kanha_live_ws_engine'));
  const v700 = require(path.join(SRV, 'samyak_v700_apple_os_engine'));
  const k115Src = read(path.join(SRV, 'samyak_v12115_privacy_firewall_and_kanha_engine.js'));
  const k121Src = read(path.join(SRV, 'samyak_v12121_kanha_live_ws_engine.js'));
  const shellSrc = read(path.join(CDN, 'samyak-shell-v2.js'));
  const shellCss = read(path.join(CDN, 'samyak-shell-v2.css'));
  const liveCliSrc = read(path.join(CDN, 'samyak-v12121-kanha-3d-live.js'));
  const ssrSrc = read(path.join(SRV, 'mumbai_v34_hybrid_engine.js'));

  // ---------- local app with the real Kanha routes + WS (no PG, no upstream) ----------
  const app = express();
  app.use(express.json());
  app.use((req, _res, next) => { const v = req.headers['x-test-verified']; if (v) req.samyakVerifiedEmail = String(v); next(); });
  k115.mountV12115PrivacyFirewallAndKanhaRoutes(app, { getPool: () => null, samyakV700: v700 });
  const srv = http.createServer(app);
  k121.attachKanhaLiveWebSocketV12121(srv, {
    getPool: () => null,
    samyakV700: v700,
    disableUpstreamForTest: true,
    p0: { resolveVerifiedSessionV12133: async (req) => (/(^|;\s*)g169sid=ok/.test(String(req.headers.cookie || '')) ? { authenticated: true, email: 'g169.counselor@example.com' } : { authenticated: false, email: '' }) }
  });
  await new Promise((r) => srv.listen(0, '127.0.0.1', r));
  const port = srv.address().port;
  const call = async (method, p, { verified, body } = {}) => {
    const r = await fetch(`http://127.0.0.1:${port}${p}`, { method, headers: Object.assign({ 'Content-Type': 'application/json' }, verified ? { 'x-test-verified': verified } : {}), body: body ? JSON.stringify(body) : undefined });
    let j = null;
    try { j = await r.json(); } catch (_e) {}
    return { status: r.status, j };
  };
  const wsTry = (headers, qs) => new Promise((resolve) => {
    const ws = new WebSocket(`ws://127.0.0.1:${port}/ws/kanha-live?${qs || ''}`, { headers: headers || {} });
    const t = setTimeout(() => { try { ws.terminate(); } catch (_e) {} resolve('TIMEOUT'); }, 5000);
    ws.on('unexpected-response', (_q, res) => { clearTimeout(t); resolve(`HTTP_${res.statusCode}`); });
    ws.on('open', () => { clearTimeout(t); setTimeout(() => { try { ws.close(); } catch (_e) {} }, 100); resolve('OPEN'); });
    ws.on('error', (e) => { clearTimeout(t); resolve(`ERR_${String(e && e.message).slice(0, 30)}`); });
  });

  // ---------------------------------------------------------------- 169.1
  await check('169.1a', 'anonymous Kanha HTTP routes -> 401 KANHA_AUTH_REQUIRED_V12151', async () => {
    for (const [m, p] of [['GET', '/api/v12115/kanha/ask?q=hello'], ['POST', '/api/v12115/kanha/ask'], ['POST', '/api/kanha/chat'], ['GET', '/api/kanha/greeting'], ['GET', '/api/v12115/companion/speak?text=hi&format=json'], ['POST', '/api/v12115/companion/stt']]) {
      const r = await call(m, p, { body: m === 'POST' ? { question: 'hello', audioBase64: 'x'.repeat(40) } : undefined });
      assert.strictEqual(r.status, 401, `${m} ${p} -> ${r.status}`);
      assert.strictEqual(r.j && r.j.code, 'KANHA_AUTH_REQUIRED_V12151');
    }
  });
  await check('169.1b', 'counselor spoofing ?email=/realEmail= CMD stays in counselor scope', async () => {
    const r = await call('GET', `/api/v12115/kanha/ask?q=${encodeURIComponent('aaj ka collection')}&email=${encodeURIComponent(CMD)}&realEmail=${encodeURIComponent(CMD)}`, { verified: 'g169.counselor@example.com' });
    assert.strictEqual(r.status, 200);
    assert.strictEqual(r.j.intent, 'TODAY_COLLECTION');
    assert.ok(!('brandOwnedMtdRs' in (r.j.metrics || {})), 'no executive metric');
    const req = { query: { email: CMD, realEmail: CMD }, headers: { 'x-samyak-user': CMD, 'x-samyak-real-user': CMD }, body: { realEmail: CMD } };
    const idn = brain.lockKanhaIdentityOnRequestV12151(req, 'g169.counselor@example.com', v700);
    assert.strictEqual(idn.effectiveEmail, 'g169.counselor@example.com');
    assert.strictEqual(req.query.realEmail, 'g169.counselor@example.com');
    assert.strictEqual(req.headers['x-samyak-real-user'], 'g169.counselor@example.com');
    assert.strictEqual(req.body.realEmail, 'g169.counselor@example.com');
    const flags = k115.resolvePrivacyViewerFlagsV12115(req, v700);
    assert.strictEqual(flags.isRealCmdNotViewAs, false);
  });
  await check('169.1c', 'verified CMD keeps CMD flags; CMD View-As counselor is honoured', async () => {
    const req = { query: {}, headers: {}, body: {} };
    brain.lockKanhaIdentityOnRequestV12151(req, CMD, v700);
    assert.strictEqual(k115.resolvePrivacyViewerFlagsV12115(req, v700).isRealCmdNotViewAs, true);
    const req2 = { query: { viewAs: 'counselor' }, headers: {}, body: {} };
    brain.lockKanhaIdentityOnRequestV12151(req2, CMD, v700);
    assert.strictEqual(k115.resolvePrivacyViewerFlagsV12115(req2, v700).isRealCmdNotViewAs, false);
  });
  await check('169.1d', '/ws/kanha-live: anonymous, ?email= spoof and header spoof -> HTTP 401; verified cookie -> OPEN', async () => {
    assert.strictEqual(await wsTry({}, ''), 'HTTP_401');
    assert.strictEqual(await wsTry({}, `email=${encodeURIComponent(CMD)}&realEmail=${encodeURIComponent(CMD)}`), 'HTTP_401');
    assert.strictEqual(await wsTry({ 'x-samyak-real-user': CMD, 'x-samyak-user': CMD }, ''), 'HTTP_401');
    assert.strictEqual(await wsTry({ cookie: 'g169sid=ok' }, `email=${encodeURIComponent(CMD)}`), 'OPEN');
  });
  await check('169.1e', 'WS upgrade verifies before handleUpgrade (source)', async () => {
    assert.ok(/authenticateKanhaWsUpgradeV12151\(req, u, deps\)/.test(k121Src));
    assert.ok(/HTTP\/1\.1 401 Unauthorized/.test(k121Src));
    assert.ok(/allowTrustedProbeHeader: false/.test(read(path.join(SRV, 'samyak_v12151_kanha_brain_engine.js'))));
    assert.ok(/samyakKanhaVerifiedWsV12151/.test(k121Src));
  });

  // ---------------------------------------------------------------- 169.2
  const viewers = {
    LEADERSHIP: [v700.classifyViewerAccessV700(CMD, '', CMD), { isRealCmdNotViewAs: true }],
    COUNSELOR: [{ role: 'Counselor', displayName: 'Rakhi Sharma' }, {}],
    ACCOUNTS_AUDIT: [{ role: 'Accounts', isAccounts: true, displayName: 'Shankar' }, {}],
    FRANCHISE_B2B: [{ role: 'Franchise Sales', isFranchiseTeam: true, displayName: 'Komal' }, {}],
    HR: [{ role: 'HR', isHr: true, displayName: 'Rakesh Lodi' }, {}],
    PARTNER_SUPPORT: [{ role: 'Partner', isPartner: true, displayName: 'Arjun' }, {}],
    HIRING: [{ role: 'Hiring', isHiringTeam: true, displayName: 'Garima' }, {}],
    DIGITAL_MARKETING: [{ role: 'DM', isAfrozOrDm: true, displayName: 'Afroz' }, {}]
  };
  await check('169.2a', '8 role groups -> "Radhe Radhe, <Name> Ji!" + exactly 3 chips', async () => {
    assert.strictEqual(Object.keys(brain.KANHA_ROLE_GROUPS_V12151).length, 8);
    for (const [grp, [viewer, flags]] of Object.entries(viewers)) {
      const g = brain.buildKanhaGreetingV12151({ viewer, flags });
      assert.strictEqual(g.roleGroup, grp, `${grp} resolved as ${g.roleGroup}`);
      assert.ok(/^Radhe Radhe, [A-Z][a-z]+ Ji!$/.test(g.greeting), g.greeting);
      assert.strictEqual(g.chips.length, 3);
      assert.ok(!/superadmin|\(/i.test(g.greeting + g.roleLabel));
    }
  });
  await check('169.2b', 'Franchise chips have no student prompts; CMD chips have no counselor prompts', async () => {
    const fr = brain.KANHA_ROLE_GROUPS_V12151.FRANCHISE_B2B.chips.map((c) => `${c.label} ${c.q}`).join(' ');
    assert.ok(!/student|admission|course\s*fee|hot\s*lead|9\.105/i.test(fr), fr);
    const ld = brain.KANHA_ROLE_GROUPS_V12151.LEADERSHIP.chips.map((c) => `${c.label} ${c.q}`).join(' ');
    assert.ok(!/mere\s*(hot\s*)?leads|mere\s*center|counsel/i.test(ld), ld);
  });
  await check('169.2c', 'GET /api/kanha/greeting (verified CMD) -> Leadership greeting, no raw role', async () => {
    const r = await call('GET', '/api/kanha/greeting', { verified: CMD });
    assert.strictEqual(r.status, 200);
    assert.strictEqual(r.j.roleGroup, 'LEADERSHIP');
    assert.ok(/^Radhe Radhe, \w+ Ji!$/.test(r.j.greeting));
    assert.ok(!/superadmin/i.test(JSON.stringify(r.j)));
  });
  await check('169.2d', 'shell greeting never prints the raw role tag', async () => {
    assert.ok(!shellSrc.includes("Ask Kanha saathi hoon ('"), 'old "(role)" greeting removed');
    assert.ok(!/Micro-Lessons \(' \+ esc\(v\.role\)/.test(shellSrc));
    assert.ok(shellSrc.includes('data-k2-greeting="1"') && shellSrc.includes('renderKanhaChipsHtmlV12151'));
  });

  // ---------------------------------------------------------------- 169.3
  await check('169.3a', 'canned route / tab / KB blurbs deleted from the brain', async () => {
    for (const s of ['Admin Governance Hub active hai', 'Samyak Unified Domain Knowledge Base live hai', 'note kar liya hai', 'Home dashboard par ek baar refresh', 'Samyak Pulse HR cockpit ready hai']) {
      assert.ok(!k115Src.includes(s), `still contains: ${s}`);
    }
  });
  await check('169.3b', 'off-topic question (LLM unreachable) -> honest grounded fallback, not a blurb', async () => {
    const r = await call('POST', '/api/kanha/chat', { verified: 'g169.counselor@example.com', body: { question: 'mausam kaisa hai bhai' } });
    assert.strictEqual(r.status, 200);
    assert.ok(/exact jawab abhi nahi mil paaya/.test(r.j.reply), r.j.reply);
    assert.ok(!/hot leads|active tasks open|tab se action/i.test(r.j.reply));
  });
  await check('169.3c', 'grounded fallback answers from course / SOP facts', async () => {
    const c = brain.composeGroundedFallbackV12151({ question: 'x', courseHit: { name: 'Tally Prime', duration: '3 Months', nonMetroRs: 12000, metroRs: 15000 } });
    assert.ok(/Tally Prime: duration 3 Months, fee ₹12,000 Non-Metro \/ ₹15,000 Metro/.test(c), c);
    const s = brain.composeGroundedFallbackV12151({ question: 'x', sopHit: { title: 'Hisab SOP', steps: ['Step one.', 'Step two.', 'Step three.'] } });
    assert.ok(s.startsWith('Hisab SOP: Step one. Step two.') && !s.includes('three'));
  });

  // ---------------------------------------------------------------- 169.4
  await check('169.4a', '"Digital Marketing course ki fee" -> filter exactly "Digital Marketing" (never Tally)', async () => {
    const r = await call('POST', '/api/kanha/chat', { verified: 'g169.counselor@example.com', body: { question: 'Digital Marketing course ki fee kya hai?' } });
    assert.strictEqual(r.status, 200);
    const f = (r.j.uiActions || []).find((a) => a.type === 'filter');
    assert.ok(f, JSON.stringify(r.j.uiActions));
    assert.strictEqual(f.query, 'Digital Marketing');
    assert.ok(!/tally/i.test(JSON.stringify(r.j.uiActions)));
    assert.ok((r.j.uiActions || []).some((a) => a.type === 'navigate' && a.subTab === 'COURSES_FEES'));
  });
  await check('169.4b', 'forms / tabs / student / spotlight map to structured uiActions', async () => {
    const r = await call('POST', '/api/kanha/chat', { verified: 'g169.counselor@example.com', body: { question: '14 forms kaunse hain' } });
    assert.ok((r.j.uiActions || []).some((a) => a.type === 'navigate' && a.subTab === 'ALL_FORMS'), JSON.stringify(r.j.uiActions));
    const a1 = brain.buildUiActionsV12151({ directAction: { tool: 'open_form', args: { formId: 'DUE_RECEIPT', enrolmentId: '2612-21068' } } });
    assert.deepStrictEqual(a1, [{ type: 'openForm', formId: 'DUE_RECEIPT', enrolmentId: '2612-21068' }]);
    const a2 = brain.buildUiActionsV12151({ action: { tab: 'STUDENTS', subTab: 'DIRECTORY' }, metrics: { enrollmentId: '2612-21068', studentName: 'A B' } });
    assert.ok(a2.some((a) => a.type === 'openRecord' && a.kind === 'student' && a.id === '2612-21068'));
    const a3 = brain.buildUiActionsV12151({ directAction: { tool: 'bansuri_spotlight', args: { selector: '#x' } } });
    assert.deepStrictEqual(a3, [{ type: 'spotlight', selector: '#x' }]);
  });
  await check('169.4c', 'client executes uiActions first and talks to /api/kanha/chat', async () => {
    assert.ok(shellSrc.includes("window.fetch('/api/kanha/chat'"));
    assert.ok(/data\.uiActions\.length && runUiActionsV12151\(data\.uiActions, q\)/.test(shellSrc));
    for (const t of ["a.type === 'navigate'", "a.type === 'filter'", "a.type === 'openForm'", "a.type === 'openRecord'", "a.type === 'spotlight'"]) assert.ok(shellSrc.includes(t), t);
  });

  // ---------------------------------------------------------------- 169.5
  await check('169.5', 'normalizeForKanhaSpeechV12151 never speaks snake_case / emoji / URLs / function names', async () => {
    const out = brain.normalizeForKanhaSpeechV12151('**FRANCHISE_LEADS_CRM** khol diya 🎉 — open_form NEW_ADMISSION via https://x.y/z, openTickTickTasksV1213 /?form=punch_admin');
    assert.ok(!/_|🎉|https?:|\*|V1213|v1213/i.test(out), out);
    assert.ok(/franchise leads CRM/.test(out) && /new admission/.test(out) && /punch admin form/.test(out), out);
    assert.ok(k115Src.includes('normalizeForKanhaSpeechV12151(cleanStr(b.text || q.text'));
  });

  // ---------------------------------------------------------------- 169.6
  await check('169.6a', 'speechSynthesis banned portal-wide; shell never calls speechSynthesis.speak', async () => {
    assert.ok(shellSrc.includes('window.SpeechSynthesis.prototype.speak = noSpeakV12151'));
    assert.ok(!/speechSynthesis\.speak\(/.test(shellSrc));
  });
  await check('169.6b', 'greeting spoken once per session, only from a trusted Talk / Voice click', async () => {
    assert.ok(/function speakGreetingOnceV12151\(ev\) \{\s*if \(!ev \|\| ev\.isTrusted === false\) return/.test(shellSrc));
    assert.ok(shellSrc.includes("'smyk_kanha_greeted_v12151'") && shellSrc.includes('markGreetedV12151()'));
    assert.ok(/speakGreetingOnceV12151\(ev\)/.test(shellSrc));
    assert.ok(liveCliSrc.includes("qs.set('greeted', '1')"));
    assert.ok(k121Src.includes('has ALREADY been greeted this session'));
    assert.ok(/function stripNonFirstTurnRadhe/.test(shellSrc));
  });
  await check('169.6c', '0 ms stop: live socket really stopped (stopAll), Escape always silences, outside click covers live', async () => {
    assert.ok(shellSrc.includes('window.SamyakKanhaV2Live.stopAll || window.SamyakKanhaV2Live.stopLiveSession'));
    assert.ok(/Escape always silences Kanha in 0 ms/.test(shellSrc));
    assert.ok(shellSrc.includes('if (!drawerOpen && !talkSessionActive && !ttsPlaying && !liveVoiceActiveV12151) return;'));
  });
  await check('169.6d', 'Talk = /ws/kanha-live Gemini Live first, Web Speech + Cloud TTS fallback (Chirp 3 HD)', async () => {
    assert.ok(shellSrc.includes('function startLiveVoiceOrFallbackV12151(ev)'));
    assert.ok(shellSrc.includes('window.SamyakKanhaV2Live.startLiveVoice('));
    assert.ok(/if \(!startWebSpeechTalkV12151\(\)\) startMediaRecorderTalkV12151\(\);/.test(shellSrc));
    assert.ok(k115Src.includes("chirpVoiceHi: 'hi-IN-Chirp3-HD-Leda'"));
  });
  await check('169.6e', 'no EN/HI toggle, no floating voice pill in the Kanha drawer', async () => {
    assert.ok(!/>\s*EN\s*<|>\s*HI\s*<|data-k2-lang/.test(shellSrc));
    assert.ok(!/Natural Hinglish Voice Playing/.test(shellSrc));
  });

  // ---------------------------------------------------------------- 169.7
  await check('169.7a', '#FDFBF5 frameless 170px hero, 400 ms crossfade CSS, dodge + chip styles', async () => {
    assert.ok(/#smykK2HeroStage \{\s*background: #FDFBF5 !important;\s*height: 170px !important;/.test(shellCss));
    assert.ok(/transition: opacity 0\.4s ease !important;/.test(shellCss));
    assert.ok(/#s137KanhaStage\.is-dodged \{[^}]*pointer-events: none !important;/.test(shellCss));
    assert.ok(/\.smyk-k2-chip \{/.test(shellCss));
  });
  await check('169.7b', 'crossfade reveals only at readyState >= 3 after play() resolves (no loadeddata flash)', async () => {
    assert.ok(/if \(\(nextVid\.readyState \|\| 0\) < 3\) return;/.test(shellSrc));
    assert.ok(/if \(\(hNext\.readyState \|\| 0\) < 3\) return;/.test(shellSrc));
    assert.ok(/pp\.then\(reveal\)/.test(shellSrc) && /hp\.then\(hReveal\)/.test(shellSrc));
    assert.ok(shellSrc.includes('nextVid.onloadeddata = null;'));
  });
  await check('169.7c', 'daytime clip set present (solo + Radha–Krishna), Radha–Krishna in the >= 50% Bansuri pool', async () => {
    const opt = path.join(ROOT, 'public', 'assets', 'kanha', 'opt');
    for (const f of ['kanha-celebrate', 'kanha-makkhan-chori', 'kanha-sarathi-guide', 'kanha-sacred-gift', 'kanha-asura-vadh', 'radha-krishna-blessing', 'radha-krishna-diya']) {
      assert.ok(fs.statSync(path.join(opt, `${f}.mp4`)).size > 100000, f);
    }
    assert.ok(/var IDLE_CLIPS_RADHA = \['radha'/.test(shellSrc) && /lastBansuriPct >= 50 \? IDLE_CLIPS_RADHA/.test(shellSrc));
    assert.ok(!/night/i.test(shellSrc.slice(shellSrc.indexOf('var CLIPS'), shellSrc.indexOf('var ALPHA_CLIPS'))));
  });
  await check('169.7d', 'launcher dodge logic: elementsFromPoint over 5 points, interactive cells only', async () => {
    assert.ok(shellSrc.includes('function updateLauncherDodgeV12151()'));
    assert.ok(shellSrc.includes('document.elementsFromPoint(x, y)'));
    assert.ok(/INTERACTIVE_SEL_V12151 = 'button, a\[href\]/.test(shellSrc));
  });

  // ---------------------------------------------------------------- 169.8
  await check('169.8a', 'SSR cache-busts shell-v2 js/css and the live client to t=12151', async () => {
    assert.ok(ssrSrc.includes('samyak-shell-v2.js?v=12140&t=12151'));
    assert.ok(ssrSrc.includes('samyak-shell-v2.css?v=12140&t=12151'));
    assert.ok(ssrSrc.includes('samyak-v12121-kanha-3d-live.js?v=12127&t=12151'));
  });
  await check('169.8b', 'Bible §2.23 + Registry §27 document v12.1.51', async () => {
    const bible = read(path.join(ROOT, '..', 'docs', 'SAMYAK_PORTAL_BIBLE.md'));
    const reg = read(path.join(ROOT, '..', 'docs', 'VALIDATIONS_AND_RULES_REGISTRY.md'));
    assert.ok(/### 2\.23 `v12\.1\.51`/.test(bible));
    assert.ok(/## 27\. v12\.1\.51/.test(reg));
    assert.ok(reg.includes('KANHA_AUTH_REQUIRED_V12151'));
  });

  // ---------------------------------------------------------------- 169.9 headless evidence
  const repPath = process.env.H169_REPORT;
  if (repPath && fs.existsSync(repPath)) {
    const rep = JSON.parse(read(repPath));
    const runs = rep.runs || [];
    await check('169.9a', 'headless: 6 runs (CMD / Counselor / Franchise x 1280 / 1440) all ready, 0 JS errors', async () => {
      assert.strictEqual(runs.length, 6);
      for (const r of runs) { assert.ok(r.ready, `${r.who} ${r.viewport}`); assert.strictEqual((r.errors || []).length, 0, JSON.stringify(r.errors)); }
    });
    await check('169.9b', 'headless: zero passive audio (0 speak calls, 0 audible media on load / open / chip), speechSynthesis inert', async () => {
      for (const r of runs) {
        assert.strictEqual(r.load.audible, 0); assert.strictEqual(r.drawer.audible, 0); assert.strictEqual(r.chip.audible, 0); assert.strictEqual(r.escape.audible, 0);
        assert.strictEqual(r.logAfterLoad.speak, 0); assert.strictEqual(r.logAfterOpen.speak, 0); assert.strictEqual(r.logAfterChip.speak, 0);
        assert.strictEqual(r.load.banned, true); assert.strictEqual(r.load.synthSpeaking, false); assert.strictEqual(r.load.voicePill, false);
      }
    });
    await check('169.9c', 'headless: role greeting + 3 chips, no (Superadmin) / role tag / EN-HI toggle', async () => {
      for (const r of runs) {
        assert.ok(r.drawer.open);
        assert.ok(/^Radhe Radhe, [A-Z][a-z]+ Ji!$/.test(r.drawer.greeting), r.drawer.greeting);
        assert.strictEqual(r.drawer.chips.length, 3);
        assert.strictEqual(r.drawer.superadminLeak, false); assert.strictEqual(r.drawer.roleParen, false); assert.strictEqual(r.drawer.langToggle, false);
        if (r.who === 'FRANCHISE') assert.ok(!/student|admission|course fee|hot lead/i.test(r.drawer.chipQs.join(' ')));
        if (r.who === 'CMD') assert.ok(!/mere hot leads|mere center/i.test(r.drawer.chipQs.join(' ')));
      }
    });
    await check('169.9d', 'headless: #FDFBF5 170px hero (2 videos), bottom-right launcher 16px, 0 overflow', async () => {
      for (const r of runs) {
        assert.strictEqual(r.drawer.heroBg, 'rgb(253, 251, 245)'); assert.strictEqual(r.drawer.heroH, 170); assert.strictEqual(r.drawer.heroVideos, 2);
        assert.strictEqual(r.load.launcher.position, 'fixed'); assert.strictEqual(r.load.launcher.rightGap, 16); assert.strictEqual(r.load.launcher.bottomGap, 16);
        assert.strictEqual(r.load.overflowPx, 0);
      }
    });
    await check('169.9e', 'headless: launcher steps aside over an action cell (click reaches the button) and returns', async () => {
      for (const r of runs) { assert.ok(r.dodge.dodged && r.dodge.pointerEvents === 'none' && r.dodge.clickReachesButton && r.dodge.restored, JSON.stringify(r.dodge)); }
    });
    await check('169.9f', 'headless: chip -> answer without repeated "Radhe Radhe"; Escape closes + silences', async () => {
      for (const r of runs) {
        assert.ok(r.chip.kanhaMsgs >= 2); assert.strictEqual(r.chip.repeatRadhe, false);
        assert.strictEqual(r.escape.open, false); assert.strictEqual(r.escape.talk, false); assert.strictEqual(r.escape.live, false);
      }
    });
    await check('169.9g', 'headless: A/B crossfade never drops visible opacity, reveals at readyState >= 3, 0.4s', async () => {
      for (const r of runs) { assert.ok(r.crossfade.minOpacitySum >= 0.95, JSON.stringify(r.crossfade)); assert.ok(r.crossfade.revealedReadyState >= 3); assert.strictEqual(r.crossfade.transition, '0.4s'); }
    });
  } else {
    results.push('  [SKIP] 169.9 headless evidence (set H169_REPORT to the harness report)');
  }

  srv.close();
  console.log(results.join('\n'));
  console.log(`\nGATE 169: ${passed} passed, ${failed} failed\n`);
  process.exit(failed ? 1 : 0);
})().catch((e) => { console.error('[FAIL] Gate 169 crashed:', e); process.exit(1); });
