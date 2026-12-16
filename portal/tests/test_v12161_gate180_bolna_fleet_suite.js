'use strict';
/* Gate 180 — v12.1.61: Bolna fleet hardening.
 *  A. Static wiring + hygiene (mount order, retired Old-Lead AI Caller, single Control Center card, AI Call Logs tab,
 *     zero popups, no SCERT- / 7413873777 leaks, GAS + receipt pause untouched, env names only, bundles).
 *  B. Pure helpers (VARCHAR → TEXT migration, nurture SQL exclusions, revived rule, paid-feature decision, call-logs
 *     query binding, fleet tuner: PATCH keys, endpointing 800 / 1100, prompts never rewritten).
 *  C. Routes on an in-memory pool + mocked Bolna HTTP (no PG, no network): webhook execution verification, CMD-only
 *     batch / Auto-Pilot, Partner + non-Brand-Owned 403 on paid routes, retired route 403, nurture pool, call logs
 *     with attribution, sync-all-agents (per-agent HTTP + latency, rollback when prompts change), migration runner.
 *  D. v12.1.38 webhook resilience: >50-char strings → 200 even when the DB save fails; kit is template-only. */
const fs = require('fs');
const path = require('path');
const http = require('http');
const { execSync } = require('child_process');

process.env.SAMYAK_V12161_BOOT = '0';
const PORTAL = path.join(__dirname, '..');
const REPO = path.join(PORTAL, '..');
const V260 = path.join(PORTAL, 'public', 'portal-cdn', 'v260');
const SERVER = path.join(PORTAL, 'server');
const read = (p) => fs.readFileSync(p, 'utf8');
let pass = 0; let fail = 0; const failures = [];
function check(name, cond, detail) {
  if (cond) { pass++; console.log('  ✅ ' + name); } else { fail++; failures.push(name); console.log('  ❌ ' + name + (detail ? ' — ' + String(detail).slice(0, 500) : '')); }
}
const stripComments = (src) => src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"`\\])\/\/.*$/gm, '$1');
const AT = String.fromCharCode(64);
const ID = { CMD: 'mmittal2000' + AT + 'gmail.com' };
const X = {
  SUBADMIN: 'subadmin' + AT + 'x.in', DEV: 'dev' + AT + 'x.in', STAFF_BO: 'bo-staff' + AT + 'x.in', STAFF_JV: 'jv-staff' + AT + 'x.in',
  PARTNER: 'partner' + AT + 'x.in', ARPITA: 'arpita' + AT + 'x.in'
};
const PRIYA = 'e0e8596b-45ea-4456-910c-a44252534161';
const ANANYA = '6562f182-4d19-40b6-8627-9576376bd22b';

const E = require(path.join(SERVER, 'samyak_v12161_release_engine'));

(async () => {
  // ------------------------------------------------------------------------------------------ A. static
  console.log('\nA. Static');
  const idx = read(path.join(SERVER, 'index.js'));
  const eng = read(path.join(SERVER, 'samyak_v12161_release_engine.js'));
  const v138 = read(path.join(SERVER, 'samyak_v12138_bolna_franchise_engine.js'));
  const v149 = read(path.join(SERVER, 'samyak_v12149_bolna_desks_engine.js'));
  const v930 = read(path.join(SERVER, 'samyak_v930_franchise_complete_portal_issues_engine.js'));
  const ssr = read(path.join(SERVER, 'mumbai_v34_hybrid_engine.js'));
  const assets = JSON.stringify(require(path.join(SERVER, 'samyak_v12154_boot_assets.js')));
  const manifest = JSON.parse(read(path.join(V260, 'samyak-bundles-v12154.json')));
  const ux = read(path.join(V260, 'samyak-v12161-ux.js'));
  const css = read(path.join(V260, 'samyak-v12161-ux.css'));
  const plat = read(path.join(V260, 'samyak-v12137-platform.js'));
  const v700c = read(path.join(V260, 'samyak-v700-apple-os.js'));
  const v854c = read(path.join(V260, 'samyak-v854-franchise-meritto-b2b.js'));
  const v111 = read(path.join(V260, 'samyak-v12111-subtab-isolation-polish.js'));
  const v149c = read(path.join(V260, 'samyak-v12149-bolna-desks.js'));
  const v155c = read(path.join(V260, 'samyak-v12155-desks.js'));

  const iEarly = idx.indexOf('samyakV12161.mountV12161EarlyGuards(app');
  const iAdminPending = idx.indexOf('samyakV12143AdminPending.mountV12143AdminPendingRoutes(app');
  const iRoutes = idx.indexOf('samyakV12161.mountV12161BolnaRoutes(app');
  const iDesks = idx.indexOf("require('./samyak_v12149_bolna_desks_engine')");
  const iEnrich = idx.indexOf('samyakV12144Enrich.mountV12144PublicEnrichmentRoutes(app');
  const iWaHub = idx.indexOf('samyakV1145WaHub.mountV1145Wa4ChannelWatiHubRoutes(app');
  check('A1 index.js: paid-feature firewall mounted early (before admin-pending, enrichment, WA hub); Bolna pre-routes before the v12.1.49 desk engine; boot job wired',
    iEarly > 0 && iEarly < iAdminPending && iEarly < iEnrich && iEarly < iWaHub && iRoutes > 0 && iRoutes < iDesks && /samyakV12161\.startV12161BootJobs\(/.test(idx), [iEarly, iAdminPending, iRoutes, iDesks].join(','));
  check('A2 SSR tags + boot assets + manifest carry samyak-v12161-ux.js / .css (?v=12161&g=180)', /samyak-v12161-ux\.js\?v=12161&g=180/.test(ssr) && /samyak-v12161-ux\.css\?v=12161&g=180/.test(ssr) && assets.includes('samyak-v12161-ux.js') && assets.includes('samyak-v12161-ux.css'));
  const bootJs = read(path.join(V260, manifest.boot.file)) + read(path.join(V260, manifest.core.file)); const bootCss = read(path.join(V260, manifest.css.file));
  check('A3 committed bundles contain the Control Center / Call Logs / Nurture module + s161 CSS', bootJs.includes('data-v12161-control-center') && bootJs.includes('SamyakV12161') && bootCss.includes('.s161-drawer'));
  check('A3b bundle builder --check is clean', (() => { try { execSync(`"${process.execPath}" "${path.join(PORTAL, 'scripts', 'build_boot_bundles_v12154.js')}" --check`, { stdio: 'pipe' }); return true; } catch (_e) { return false; } })());
  check('A4 edited classic scripts are cache-busted (&h=180)', ['samyak-v12149-bolna-desks.js', 'samyak-v12137-platform.js', 'samyak-v12111-subtab-isolation-polish.js', 'samyak-v700-apple-os.js', 'samyak-v854-franchise-meritto-b2b.js', 'samyak-v12155-desks.js']
    .every((f) => new RegExp(f.replace(/[.-]/g, (m) => '\\' + m) + '\\?[^"]*h=180').test(ssr)));
  const popups = [ux, v149c, v155c].filter((s) => /window\.(prompt|confirm|alert)\s*\(|\balert\s*\(|\bconfirm\s*\(|\bprompt\s*\(/.test(stripComments(s)));
  check('A5 ZERO popups: v12161 UX, v12149 desk bars, v12155 Flow Center use inline confirmation bars', popups.length === 0);
  check('A5b nurture drawer is non-modal (no backdrop / aria-modal / role=dialog) and closes on Esc', !/backdrop|aria-modal|role="dialog"/.test(stripComments(ux) + stripComments(css)) && /e\.key === 'Escape'/.test(ux));
  check('A6 duplicate "Bolna AI Franchise Calling (74138.10777)" card retired → ONE 4-Desk Control Center host', !/s137BolnaSave|Bolna AI Franchise Calling \(74138\.10777\)<\/b>/.test(plat) && /data-v12161-control-center/.test(plat) && /🤖 Bolna AI 4-Desk Control Center/.test(ux));
  check('A7 Control Center rows: ON/PAUSE · Auto-Pilot (CMD-only, Priya 🔒 Nurture-only) · Caller Number · LLM Tier · Daily Cap · Window IST · Today + 3 buttons + Recorded Callback row',
    ['ON / PAUSE', 'Auto-Pilot', 'Caller Number', 'LLM Tier', 'Daily Cap', 'Window IST', 'Today', 'Save 4-Desk Config', '⚡ Sync &amp; Tune All 4 Agents', '🩺 Live Health Check', 'Recorded Support Callback (Option 1)', '🔒 Nurture-only', 'Value $0.04/min · Gemma 4 26B', 'Standard $0.06/min']
      .every((t) => ux.includes(t)) && /\(cmd \? '' : ' disabled'\)/.test(ux));
  check('A8 Old-Lead AI Caller (Row 11) tab removed from both tab lists + delegated set; renderer + launcher retired; backend 403',
    !/PARTNER_AI_CALLER/.test(v700c) && !/partner-ai-caller|smyk930LaunchPartnerAiBatch = /.test(v854c) && (v930.match(/OLD_LEAD_AI_CALLER_RETIRED_V12161/g) || []).length === 2 && /RETIRED_ROUTES_V12161/.test(eng));
  check('A9 Settings → 📞 AI Call Logs tab sits right after 🎫 Tickets & Helpdesk and renders the v12161 table', /'TICKETS_HELPDESK', label: '🎫 Tickets & Helpdesk' \},\s*\{ id: 'AI_CALL_LOGS', label: '📞 AI Call Logs' \}/.test(v111) && /renderCallLogs\(dynHost\)/.test(v111));
  check('A10 Call Logs UI: 50/page pager, Desk / Mood / Triggered-by / date / search filters, inline ▶ Play <audio>', /data-f="desk"/.test(ux) && /data-f="mood"/.test(ux) && /data-f="triggeredBy"/.test(ux) && /data-f="from"/.test(ux) && /data-f="q"/.test(ux) && /createElement\('audio'\)/.test(ux) && /'▶ Play'/.test(ux));
  check('A11 Nurture pill in the 4-filter strip + CMD-only "🤖 AI Call Top 25" with an inline confirm bar posting source AI_NURTURE_POOL', /data-s60-strip/.test(ux) && /🤖 AI Nurture Pool/.test(ux) && /ST\.status\.canBatch \? '<button[^']*data-s161-top/.test(ux) && /source: 'AI_NURTURE_POOL'/.test(ux) && /data-s161-confirm/.test(ux));
  check('A12 v12155 Flow Center: Run Batch + Auto-Pilot rendered for CMD only; non-CMD saves never send autopilotEnabled', /isCmdV12161\(\) \? `<button type="button" class="smyk12155-btn sm pri" data-run/.test(v155c) && /g\('autopilotEnabled'\) && isCmdV12161\(\)/.test(v155c));
  check('A13 v12149 AI bars only render after /api/v12161/status allows paid features (Partners / JV see none)', /window\.__SMYK_V12161_PAID__ !== 'OK'/.test(v149c) && /__SMYK_V12161_PAID__ = j\.paidFeatures && j\.paidFeatures\.allowed \? 'OK' : 'BLOCKED'/.test(ux));
  check('A14 Triggered-by attribution shown in the entity call feed + persisted on dial rows (desk + legacy single + bulk + Auto-Pilot)',
    /Triggered by: ' \+ esc\(c\.triggeredBy\)/.test(v149c) && /initiated_by_name, initiated_by_email, created_at, updated_at\)/.test(v149) && /initiatedByName: 'Auto-Pilot'/.test(v149) && /\(AI Nurture Pool\)/.test(v138) && /Triggered by: \$\{/.test(v138));
  check('A15 Priya Auto-Pilot dials ONLY nurture-pool leads; revived HOT/WARM → "🔥 AI Revived — HOT/WARM" + URGENT task', /key === 'franchise'\s*\? \(\(\(await pool\.query\(require\('\.\/samyak_v12161_release_engine'\)\.nurturePoolSqlV12161\(\)/.test(v149) && /REVIVED_LABEL_V12161/.test(v149) && /rev\.revived \? 'URGENT'/.test(v149));
  check('A16 webhook steps isolated: DB save / WA kit / timeline each in its own try/catch with [Bolna Webhook] logs', /\[Bolna Webhook\] DB_SAVE_FAILED/.test(v138) && /\[Bolna Webhook\] WA_KIT_FAILED/.test(v138) && /\[Bolna Webhook\] WA_KIT /.test(v138) && /if \(persisted\) \{/.test(v138) && /\[Bolna Webhook\] DB_SAVE_FAILED/.test(v149));
  check('A17 kit: approved template only by default (booklet PDF opt-in), once per lead per 7 days, wamid + exact error stored on row + timeline', /kitSentRecentlySqlV12161/.test(v138) && /WA_FRANCHISE_10777_KIT_SEND_BOOKLET_DOC/.test(v138) && /wa_kit_wamid = \$3/.test(v138) && /waKitWamid: kit\.wamid/.test(v138) && /waKitError: kit\.error/.test(v138) && E.KIT_RESEND_DAYS_V12161 === 7);
  check('A18 both desk + legacy webhook auth honour the execution-verified flag (Bolna sends no secret)', /req\.samyakBolnaVerifiedV12161\) return null/.test(v149) && /req && req\.samyakBolnaVerifiedV12161/.test(v138));
  check('A19 0 SCERT- / 7413873777 / retail-number leaks in v12.1.61 surfaces', !/SCERT-|7413873777|9\.?105\.?106\.?105/.test(ux + css + eng));
  let gasDiff = '';
  try { gasDiff = execSync('git diff --name-only HEAD -- gas/ && git ls-files --others --exclude-standard -- gas/', { cwd: REPO }).toString().trim(); } catch (_e) { gasDiff = 'git-error'; }
  check('A20 GAS @352 untouched (no gas/ changes)', gasDiff === '', gasDiff);
  const rcpt = read(path.join(SERVER, 'samyak_v12132_admin_peaceful_receipt_engine.js'));
  check('A21 digital receipt pause intact (≥3 × 403 disabledByCmd) and never enabled by v12.1.61 code', (rcpt.match(/status\(403\)\.json\(\{ ok: false, disabledByCmd:/g) || []).length >= 3 && !/SAMYAK_DIGITAL_FEE_RECEIPT_ENABLED/.test(eng + ux));
  check('A22 env NAMES only (BOLNA_API_KEY, BOLNA_WEBHOOK_SECRET, SAMYAK_V12161_BOOT) — no secret literals', /env\.BOLNA_API_KEY/.test(eng) && /env\.BOLNA_WEBHOOK_SECRET/.test(eng) && /SAMYAK_V12161_BOOT/.test(eng) && !/(sk_live|EAAG[A-Za-z0-9]{10}|bn-[a-f0-9]{20})/.test(eng + v138));

  // ------------------------------------------------------------------------------------------ B. pure
  console.log('\nB. Pure helpers');
  check('B1 VARCHAR → TEXT: ALTER … TYPE TEXT for allow-listed Bolna tables only (quoted identifiers)', E.alterToTextSqlV12161('samyak_v12138_bolna_calls', 'mood') === 'ALTER TABLE "samyak_v12138_bolna_calls" ALTER COLUMN "mood" TYPE TEXT' && (() => { try { E.alterToTextSqlV12161('admissions', 'x'); return false; } catch (_e) { return true; } })());
  check('B2 migration adds initiated_by_name / initiated_by_email TEXT + wa_kit_wamid + desk llm_tier + revived columns + snapshot table', ['initiated_by_name TEXT', 'initiated_by_email TEXT', 'wa_kit_wamid TEXT', 'llm_tier TEXT', 'ai_revived_at TIMESTAMPTZ', 'samyak_v12161_bolna_agent_snapshots'].every((t) => E.ADD_COLUMNS_V12161.join('\n').includes(t)));
  const nsql = E.nurturePoolSqlV12161();
  check('B3 nurture SQL excludes fresh < 48 h, hot / proposal / zoom / visit / LOI / deal-done stages, human talk in 7 days, AI call in 48 h, ≥ 3 AI attempts, wrong numbers',
    /created_at, NOW\(\)\) <= NOW\(\) - INTERVAL '48 hours'/.test(nsql) && ['hot', 'proposal', 'zoom', 'visit', 'loi', 'deal_done'].every((s) => nsql.includes(s)) && /last_talked_at > NOW\(\) - INTERVAL '7 days' AND COALESCE\(f\.last_talked_channel, ''\) <> 'ai_call'/.test(nsql) &&
    /last_ai_at < NOW\(\) - INTERVAL '48 hours'/.test(nsql) && /COALESCE\(ai\.attempts, 0\) < 3/.test(nsql) && /wrong_number/.test(nsql) && /LIMIT \$1/.test(nsql) && /COUNT\(\*\)::int AS n/.test(E.nurturePoolSqlV12161({ countOnly: true })));
  const R = E.revivedDecisionV12161;
  check('B4 revived = Auto-Pilot / Nurture dial that came back HOT or WARM (manual single calls are not "revived")', R({ purpose: 'AI_NURTURE', temperature: 'hot' }).revived && R({ initiatedBy: 'AUTOPILOT_V12149', temperature: 'WARM' }).revived && !R({ purpose: 'AI_NURTURE', temperature: 'COLD' }).revived && !R({ initiatedBy: X.DEV, temperature: 'HOT' }).revived);
  const P = E.paidFeatureDecisionV12161; const BO = new Set(['rjjaipurgopalpura']);
  check('B5 paid features: Partner (Arpita included) → blocked; JV-only staff → blocked; Brand-Owned staff / HQ / CMD → allowed',
    !P({ isPartner: true, allowedBranches: ['RJ - Jaipur - Gopalpura'] }, BO).allowed && !P({ allowedBranches: ['RJ - Kota - JV One'] }, BO).allowed && P({ allowedBranches: ['RJ - Jaipur - Gopalpura'] }, BO).allowed && P({ isCmd: true }, BO).allowed && P({ isFranchiseInternal: true }, null).allowed && !P({ allowedBranches: ['X'] }, null).allowed);
  check('B6 paid route map: Bolna (not webhook / autopilot-tick), voice-ai, WA Cloud sends, SMS, enrichment; webhook + inbound-lookup stay public',
    E.isPaidRouteV12161('POST', '/api/v12138/bolna/call-lead') && E.isPaidRouteV12161('GET', '/api/v12138/bolna/call-logs') && !E.isPaidRouteV12161('POST', '/api/v12138/bolna/webhook') && !E.isPaidRouteV12161('GET', '/api/v12138/bolna/webhook/inbound-lookup') && !E.isPaidRouteV12161('POST', '/api/v12138/bolna/autopilot-tick') &&
    E.isPaidRouteV12161('POST', '/api/v1145/wa/sequences/enroll') && E.isPaidRouteV12161('POST', '/api/v12144/enrichment/lookup') && E.isPaidRouteV12161('POST', '/api/v12138/telephony/call-student') && !E.isPaidRouteV12161('GET', '/api/v1047/whatsapp/meta-franchise-10777') && E.isRetiredRouteV12161('/api/v93/franchise/partner-ai-caller'));
  const q = E.buildCallLogsQueryV12161({ desk: 'priya', mood: 'hot', triggeredBy: "Dev'; DROP", from: '2026-12-01', to: '2026-12-16', q: "x' OR 1=1", page: '3' });
  check('B7 call-logs query: every filter bound ($n), persona → desk, IST date range, page 3 × 50, forced franchise scope for Dev / Komal',
    q.params.includes('franchise') && q.params.includes('HOT') && q.params.some((p) => p === "%Dev'; DROP%") && !/DROP|1=1/.test(q.where) && q.page === 3 && q.pageSize === 50 && q.params.includes('2026-11-30T18:30:00.000Z') && E.buildCallLogsQueryV12161({ desk: 'ananya' }, 'franchise').params[0] === 'franchise');
  const row = E.presentCallLogRowV12161({ call_id: 'C1', desk: 'student_support', initiated_by: 'BOLNA_WEBHOOK', mobile_10: '9549475000', raw_payload_json: { telephony_data: { call_type: 'inbound' } }, recording_url: 'javascript:alert(1)', summary: 'a'.repeat(400) }, {});
  check('B8 call-log row: masked mobile for non-CMD, "Inbound" attribution fallback, unsafe recording URL dropped, summary truncated', row.mobile === '••••••5000' && row.triggeredBy === 'Inbound' && row.recordingUrl === '' && row.summary.length === 180 && row.persona === 'Ananya');
  const agent = { agent_name: 'Priya', agent_prompts: { task_1: { system_prompt: 'CANVAS PROMPT' } }, agent_config: { agent_name: 'Priya', tasks: [{ task_type: 'conversation', tools_config: { transcriber: { endpointing: 400 }, synthesizer: { provider: 'elevenlabs', provider_config: { voice: 'V' }, pronunciation_rules: [{ word: 'Samyak', say_as: 'Sam yak' }] }, llm_agent: { extraction_details: 'KEEP' } }, task_config: {} }] } };
  const patch = E.buildPatchBodyV12161('franchise', agent, 'sekret');
  const keys = Object.keys(patch.body.agent_config);
  check('B9 PATCH carries ONLY documented patchable keys (no prompts, no tasks); webhook_url + summary + ingest (per-agent path) + guardrails 10–20 + pronunciation merged into the agent\'s own synthesizer',
    keys.every((k) => ['agent_name', 'agent_welcome_message', 'webhook_url', 'synthesizer', 'ingest_source_config', 'telephony_provider', 'calling_guardrails', 'call_summary_enabled'].includes(k)) && !('agent_prompts' in patch.body) &&
    patch.body.agent_config.webhook_url === 'https://portal.samyakinfotech.com/api/v12138/bolna/webhook' && patch.body.agent_config.call_summary_enabled === true && patch.body.agent_config.ingest_source_config.source_url.endsWith('/inbound-lookup/agent/' + PRIYA) &&
    patch.body.agent_config.calling_guardrails.call_start_hour === 10 && patch.body.agent_config.calling_guardrails.call_end_hour === 20 && patch.body.agent_config.synthesizer.provider_config.voice === 'V' &&
    patch.body.agent_config.synthesizer.pronunciation_rules.find((r) => r.word === 'Samyak').say_as === 'Samyak' && patch.body.agent_config.synthesizer.pronunciation_rules.some((r) => r.word === 'NIELIT' && r.say_as === 'नाइलिट'));
  check('B9b Ananya (inbound) PATCH has no calling guardrails', !('calling_guardrails' in E.buildPatchBodyV12161('student_support', agent, 'sekret').body.agent_config));
  const tP = E.tuneTasksV12161('franchise', agent).tasks; const tA = E.tuneTasksV12161('student_support', agent).tasks;
  check('B10 task tuning: endpointing 800 ms (Priya / Riya / Meera) vs 1100 ms (Ananya), office ambience, noise cancel 75, voicemail off, backchanneling on; extractions untouched',
    tP[0].tools_config.transcriber.endpointing === 800 && tA[0].tools_config.transcriber.endpointing === 1100 && E.FLEET_V12161.student_lead.endpointingMs === 800 && E.FLEET_V12161.student_alumni.endpointingMs === 800 &&
    tP[0].task_config.ambient_noise_track === 'office-ambience' && tP[0].task_config.noise_cancellation_level === 75 && tP[0].task_config.voicemail === false && tP[0].task_config.backchanneling === true && tP[0].tools_config.llm_agent.extraction_details === 'KEEP' && agent.agent_config.tasks[0].tools_config.transcriber.endpointing === 400);
  const put = E.buildPutBodyV12161('franchise', agent, tP, patch.body);
  check('B11 PUT re-sends the agent\'s OWN prompts byte-for-byte; refuses when GET returned no prompts', put.body.agent_prompts.task_1.system_prompt === 'CANVAS PROMPT' && put.body.agent_config.tasks === tP && !('synthesizer' in put.body.agent_config) && E.buildPutBodyV12161('franchise', { agent_config: { agent_name: 'x', tasks: [{}] } }, [{}], {}).body === null);
  check('B12 LLM tiers: Value $0.04 (Gemma 4 26B) on Riya / Meera, Standard $0.06 on Priya / Ananya', E.LLM_TIERS_V12161.VALUE.perMinUsd === 0.04 && E.LLM_TIERS_V12161.STANDARD.perMinUsd === 0.06 && E.FLEET_V12161.student_lead.defaultTier === 'VALUE' && E.FLEET_V12161.student_alumni.defaultTier === 'VALUE' && E.FLEET_V12161.franchise.defaultTier === 'STANDARD' && E.FLEET_V12161.student_support.defaultTier === 'STANDARD');

  // ------------------------------------------------------------------------------------------ C. routes
  console.log('\nC. Routes (in-memory pool, mocked Bolna)');
  const PEOPLE = {
    [ID.CMD]: { isEffectiveCmd: true, canViewAllBranches: true, displayName: 'CMD' },
    [X.SUBADMIN]: { isSubAdmin: true, isAdmin: true, canViewAllBranches: true, displayName: 'Sub Admin' },
    [X.DEV]: { isFranchiseTeam: true, displayName: 'Dev' },
    [X.STAFF_BO]: { allowedBranches: ['RJ - Jaipur - Gopalpura'], displayName: 'BO Staff' },
    [X.STAFF_JV]: { allowedBranches: ['RJ - Kota - JV One'], displayName: 'JV Staff' },
    [X.PARTNER]: { isPartner: true, allowedBranches: ['RJ - Ajmer - Partner'] },
    [X.ARPITA]: { isPartner: true, allowedBranches: ['RJ - Kota - JV One', 'RJ - Kota - JV Two'] }
  };
  const samyakV700 = { classifyViewerAccessV700: (e) => Object.assign({ email: e }, PEOPLE[e] || {}) };
  const B138 = require(path.join(SERVER, 'samyak_v12138_bolna_franchise_engine'));
  B138.BATCH_MANAGER_EMAILS_V12143.add(X.DEV);
  const st = { desks: [{ desk_key: 'franchise', autopilot_enabled: false, llm_tier: 'STANDARD' }, { desk_key: 'student_lead', autopilot_enabled: false, llm_tier: '' }], snapshots: 0, attr: [] };
  const sqlLog = [];
  const answer = (sql, params) => {
    sqlLog.push({ sql, params });
    if (/^\s*(BEGIN|COMMIT|ROLLBACK|SET LOCAL)/.test(sql)) return { rows: [] };
    if (/pg_try_advisory_lock/.test(sql)) return { rows: [{ ok: true }] };
    if (/q:v12161-varchar-cols/.test(sql)) return { rows: st.migrated ? [] : [{ table_name: 'samyak_v12138_bolna_calls', column_name: 'mood', len: 40 }, { table_name: 'samyak_v12138_bolna_calls', column_name: 'ai_tag', len: 60 }] };
    if (/ALTER TABLE "samyak_v12138_bolna_calls" ALTER COLUMN "ai_tag" TYPE TEXT/.test(sql)) { st.migrated = true; return { rows: [] }; }
    if (/q:v12161-bo-hubs/.test(sql)) return { rows: [{ branch_name: 'RJ - Jaipur - Gopalpura' }] };
    if (/q:v12161-nurture-count/.test(sql)) return { rows: [{ n: 2 }] };
    if (/q:v12161-nurture-rows/.test(sql)) return { rows: [{ lead_id: 'FB2B-OLD-1', investor_name: 'Old One', city: 'Kota', stage: 'Untouched', mobile_10: '9876500011', ai_attempts: 0 }, { lead_id: 'FB2B-OLD-2', investor_name: 'Old Two', city: 'Ajmer', stage: 'Cold', mobile_10: '9876500012', ai_attempts: 1 }] };
    if (/SELECT desk_key, autopilot_enabled, COALESCE\(llm_tier/.test(sql)) return { rows: st.desks };
    if (/SELECT desk_key, COALESCE\(llm_tier/.test(sql)) return { rows: st.desks };
    if (/q:v12161-call-logs-count/.test(sql)) return { rows: [{ n: 1 }] };
    if (/q:v12161-call-logs-by/.test(sql)) return { rows: [{ name: 'Dev', n: 4 }, { name: 'Auto-Pilot', n: 9 }] };
    if (/q:v12161-call-logs\*/.test(sql)) return { rows: [{ call_id: 'BLN-1', created_at: new Date(), desk: 'franchise', investor_name: 'Investor A', mobile_10: '9549475000', initiated_by: 'BOLNA_WEBHOOK', initiated_by_name: 'Dev', initiated_by_email: X.DEV, duration_sec: 75, status: 'completed', ai_tag: 'HOT', summary: 'Wants a Kota centre', wa_kit_status: 'SENT', wa_kit_wamid: 'wamid.X', recording_url: 'https://rec.example/1.mp3', raw_payload_json: { telephony_data: { call_type: 'outbound' } } }] };
    if (/INSERT INTO samyak_v12161_bolna_agent_snapshots/.test(sql)) { st.snapshots++; return { rows: [] }; }
    if (/q:v12161-attr-/.test(sql)) { st.attr.push(params[0]); return { rows: [] }; }
    return { rows: [], rowCount: 0 };
  };
  const pool = { query: async (sql, params) => answer(sql, params || []), connect: async () => ({ query: async (sql, params) => answer(sql, params || []), release() {} }) };

  // Mocked Bolna / Graph API.
  const bolna = { agents: {}, calls: [], changePromptOnPut: '', execs: { 'exec-priya-0001': { id: 'exec-priya-0001', agent_id: PRIYA, status: 'completed', conversation_duration: 61, summary: 'Interested', telephony_data: { to_number: '+919549475000' } }, 'exec-other-0001': { id: 'exec-other-0001', agent_id: 'ffffffff-0000-0000-0000-000000000000', status: 'completed' } } };
  for (const k of E.DESK_KEYS_V12161) {
    const f = E.FLEET_V12161[k];
    bolna.agents[f.agentId] = { agent_name: f.persona, agent_prompts: { task_1: { system_prompt: `CANVAS ${f.persona}` } }, agent_config: { agent_name: f.persona, tasks: [{ tools_config: { transcriber: { endpointing: 300 }, synthesizer: { provider: 'elevenlabs', provider_config: { voice: f.persona } } }, task_config: {} }] } };
  }
  const httpImpl = async (method, url, _key, body) => {
    bolna.calls.push({ method, url, body });
    const m = /\/v2\/agent\/([0-9a-f-]{36})(\/gemma-migration)?$/.exec(url);
    if (/\/executions\//.test(url)) { const id = decodeURIComponent(url.split('/executions/')[1]); return bolna.execs[id] ? { status: 200, json: bolna.execs[id], ms: 3 } : { status: 404, json: { detail: 'not found' }, ms: 3 }; }
    if (m && m[2]) return { status: 202, json: { message: 'started' }, ms: 2 };
    if (m && method === 'GET') return { status: 200, json: JSON.parse(JSON.stringify(bolna.agents[m[1]])), ms: 4 };
    if (m && method === 'PATCH') { const a = bolna.agents[m[1]]; Object.assign(a.agent_config, body.agent_config); return { status: 200, json: { state: 'updated' }, ms: 5 }; }
    if (m && method === 'PUT') {
      const a = bolna.agents[m[1]];
      a.agent_config = body.agent_config; a.agent_prompts = JSON.parse(JSON.stringify(body.agent_prompts));
      if (bolna.changePromptOnPut === m[1]) { a.agent_prompts.task_1.system_prompt = 'MUTATED'; bolna.changePromptOnPut = 'done'; }
      return { status: 200, json: { state: 'updated' }, ms: 6 };
    }
    return { status: 404, json: null, ms: 1 };
  };
  const env = { BOLNA_API_KEY: 'gate180-fake-key', BOLNA_WEBHOOK_SECRET: 'gate180-secret' };

  const express = require(path.join(PORTAL, 'node_modules', 'express'));
  const app = express();
  app.use(express.json({ limit: '1mb' }));
  app.use((req, _res, next) => { req.samyakVerifiedEmail = req.headers['x-test-email'] || ''; next(); });
  const early = E.mountV12161EarlyGuards(app, { getPool: () => pool, samyakV700 });
  E.mountV12161BolnaRoutes(app, { getPool: () => pool, samyakV700, env, httpImpl, earlyGuards: early });
  // Terminal stubs standing in for the v12.1.49 / v12.1.38 handlers behind the pre-routes.
  const legacySeen = [];
  app.post('/api/v12138/bolna/webhook', (req, res) => {
    legacySeen.push({ verified: req.samyakBolnaVerifiedV12161 || '', body: req.body });
    if (!req.samyakBolnaVerifiedV12161) return res.status(401).json({ ok: false, error: 'Webhook secret mismatch' });
    return res.json({ ok: true, callId: 'BLN-' + req.body.execution_id, desk: 'franchise' });
  });
  app.post('/api/v12138/bolna/call-batch', (req, res) => res.json({ ok: true, batchId: 'BATCH-1', total: (req.body.leadIds || []).length, leadIds: req.body.leadIds, purpose: req.body.purpose }));
  app.get('/api/v12138/bolna/batch-meta', (_req, res) => res.json({ ok: true }));
  app.post('/api/v12138/bolna/config', (req, res) => res.json({ ok: true, desks: (req.body.desks || []).map((d) => ({ desk: d.desk })) }));
  app.get('/api/v12138/bolna/config', (_req, res) => res.json({ ok: true, desks: [{ desk: 'franchise' }, { desk: 'student_lead' }] }));
  app.post('/api/v12138/bolna/call-lead', (_req, res) => res.json({ ok: true, single: true }));
  app.get('/api/v93/franchise/partner-ai-caller', (_req, res) => res.json({ ok: true }));
  app.post('/api/v12144/enrichment/lookup', (_req, res) => res.json({ ok: true }));
  app.post('/api/v1145/wa/threads/T1/reply', (_req, res) => res.json({ ok: true }));
  const server = http.createServer(app);
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const base = `http://127.0.0.1:${server.address().port}`;
  const call = async (method, url, email, body, headers) => {
    const h = Object.assign({ 'content-type': 'application/json' }, headers || {});
    if (email) h['x-test-email'] = email;
    const r = await fetch(base + url, { method, headers: h, body: body ? JSON.stringify(body) : undefined });
    let j = null; try { j = await r.json(); } catch (_e) { j = null; }
    return { status: r.status, j: j || {} };
  };
  try {
    // Webhook authenticity
    const long = 'L'.repeat(240);
    let r = await call('POST', '/api/v12138/bolna/webhook', '', { id: 'exec-priya-0001', status: 'completed', agent_id: PRIYA, summary: long, leadId: 'FB2B-HIJACK', extracted_data: { lead_temperature: long } });
    const seen = legacySeen[legacySeen.length - 1];
    check('C1 secret-less Bolna webhook → execution verified via GET /executions/{id} → 200; authoritative execution replaces the posted body (posted leadId dropped)',
      r.status === 200 && r.j.ok && seen.verified === 'EXECUTION' && seen.body.summary === 'Interested' && !('leadId' in seen.body) && bolna.calls.some((c) => /\/executions\/exec-priya-0001$/.test(c.url)));
    r = await call('POST', '/api/v12138/bolna/webhook', '', { id: 'exec-other-0001', status: 'completed' });
    const r2 = await call('POST', '/api/v12138/bolna/webhook', '', { id: 'exec-missing-01', status: 'completed', agent_id: PRIYA });
    const r3 = await call('POST', '/api/v12138/bolna/webhook', '', { status: 'completed', agent_id: PRIYA });
    check('C2 execution of a foreign agent / unknown execution / no execution id → stays unverified → 401 (fail closed)', r.status === 401 && r2.status === 401 && r3.status === 401);
    r = await call('POST', '/api/v12138/bolna/webhook', '', { id: 'x', status: 'completed' }, { 'x-bolna-webhook-secret': 'gate180-secret' });
    check('C3 the shared secret still verifies (SECRET) without a Bolna API round-trip', r.status === 200 && legacySeen[legacySeen.length - 1].verified === 'SECRET');
    await new Promise((res) => setTimeout(res, 20));
    check('C4 caller attribution stamped on the webhook row after the response', st.attr.includes('BLN-exec-priya-0001'));

    // CMD-only lock
    const nonCmd = {};
    for (const [k, e] of Object.entries({ SUBADMIN: X.SUBADMIN, DEV: X.DEV, STAFF_BO: X.STAFF_BO })) {
      nonCmd[k] = [(await call('POST', '/api/v12138/bolna/call-batch', e, { desk: 'franchise' })).status, (await call('GET', '/api/v12138/bolna/batch-meta', e)).status, (await call('POST', '/api/v12138/bolna/call-batch', e, { source: 'AI_NURTURE_POOL' })).status];
    }
    check('C5 call-batch / batch-meta / AI Call Top 25 → 403 for Sub-Admin, Dev, Brand-Owned staff (CMD-only)', Object.values(nonCmd).every((a) => a.every((s) => s === 403)), JSON.stringify(nonCmd));
    r = await call('POST', '/api/v12138/bolna/call-batch', ID.CMD, { source: 'AI_NURTURE_POOL', leadIds: ['FB2B-OLD-2', 'FB2B-FRESH-9'] });
    const rAll = await call('POST', '/api/v12138/bolna/call-batch', ID.CMD, { source: 'AI_NURTURE_POOL' });
    check('C6 CMD AI Call Top 25: server re-filters to eligible pool leads only (fresh lead dropped), purpose AI_NURTURE', r.status === 200 && JSON.stringify(r.j.leadIds) === '["FB2B-OLD-2"]' && r.j.purpose === 'AI_NURTURE' && rAll.j.leadIds.length === 2);
    r = await call('POST', '/api/v12138/bolna/config', X.SUBADMIN, { desks: [{ desk: 'franchise', autopilotEnabled: true }] });
    const rOk = await call('POST', '/api/v12138/bolna/config', X.SUBADMIN, { desks: [{ desk: 'franchise', autopilotEnabled: false, dailyCap: 100 }] });
    const rCmd = await call('POST', '/api/v12138/bolna/config', ID.CMD, { desks: [{ desk: 'franchise', autopilotEnabled: true, llmTier: 'VALUE' }] });
    const rBad = await call('POST', '/api/v12138/bolna/config', ID.CMD, { desks: [{ desk: 'franchise', llmTier: 'TURBO' }] });
    check('C7 Auto-Pilot switch: Sub-Admin → 403 AUTOPILOT_CMD_ONLY; unchanged value passes; CMD may switch; invalid LLM tier → 400', r.status === 403 && r.j.code === 'AUTOPILOT_CMD_ONLY_V12161' && rOk.status === 200 && rCmd.status === 200 && rBad.status === 400);
    r = await call('GET', '/api/v12138/bolna/config', X.SUBADMIN);
    check('C8 config GET decorated with llmTier, fleetNumber, nurtureOnly (Priya), viewerIsCmd=false for Sub-Admin', r.j.desks[0].llmTier === 'STANDARD' && r.j.desks[0].nurtureOnly === true && r.j.desks[1].llmTier === 'VALUE' && r.j.desks[1].fleetNumber === '+917965863100' && r.j.viewerIsCmd === false);
    const single = await call('POST', '/api/v12138/bolna/call-lead', X.STAFF_BO, { leadId: 'L1' });
    check('C9 staff keep single AI calls (Brand-Owned staff → call-lead passes the firewall)', single.status === 200 && single.j.single === true);

    // Partner / JV firewall
    const paid = {};
    for (const [k, e] of Object.entries({ PARTNER: X.PARTNER, ARPITA: X.ARPITA, STAFF_JV: X.STAFF_JV })) {
      paid[k] = [(await call('POST', '/api/v12138/bolna/call-lead', e, {})).status, (await call('POST', '/api/v12144/enrichment/lookup', e, {})).status, (await call('POST', '/api/v1145/wa/threads/T1/reply', e, {})).status, (await call('GET', '/api/v12138/bolna/call-logs', e)).status];
    }
    check('C10 Partners, Arpita (JV partner) and JV-only staff → 403 PAID_FEATURE_PARTNER_BLOCKED on Bolna / enrichment / WA Cloud / call logs', Object.values(paid).every((a) => a.every((s) => s === 403)), JSON.stringify(paid));
    const ret = [await call('GET', '/api/v93/franchise/partner-ai-caller', ID.CMD), await call('GET', '/api/v93/franchise/partner-ai-caller', X.PARTNER)];
    check('C11 Old-Lead AI Caller (Row 11) endpoint retired → 403 for everyone (CMD included)', ret.every((x) => x.status === 403 && x.j.code === 'OLD_LEAD_AI_CALLER_RETIRED_V12161'));
    r = await call('GET', '/api/v12138/bolna/call-logs');
    check('C12 signed-out → 401 (no paid route leaks)', r.status === 401);

    // Nurture pool + call logs
    r = await call('GET', '/api/v12161/franchise/nurture-pool?limit=25', X.DEV);
    const rStaff = await call('GET', '/api/v12161/franchise/nurture-pool', X.STAFF_BO);
    check('C13 nurture pool: live count > 0 + masked rows for Dev; canBatch false; Brand-Owned staff → 403', r.status === 200 && r.j.count === 2 && r.j.rows[0].mobile === '••••••0011' && r.j.canBatch === false && rStaff.status === 403);
    r = await call('GET', '/api/v12138/bolna/call-logs?desk=priya&mood=HOT&page=1', ID.CMD);
    const rDev = await call('GET', '/api/v12138/bolna/call-logs?desk=ananya', X.DEV);
    const devQ = sqlLog.filter((x) => /q:v12161-call-logs\*/.test(x.sql)).pop();
    check('C14 call-logs 200 with "Triggered by" attribution, wamid, recording; CMD sees full mobile; Dev pinned to the Franchise desk', r.status === 200 && r.j.rows[0].triggeredBy === 'Dev' && r.j.rows[0].mobile === '9549475000' && r.j.rows[0].waKitWamid === 'wamid.X' && r.j.pageSize === 50 && r.j.triggeredByOptions.length === 2 &&
      rDev.status === 200 && rDev.j.scope === 'FRANCHISE' && devQ.params[0] === 'franchise' && rDev.j.rows[0].mobile === '••••••5000');

    // Sync & Tune
    r = await call('POST', '/api/v12138/bolna/sync-all-agents', X.DEV);
    check('C15 sync-all-agents → 403 for non-admins', r.status === 403);
    bolna.calls.length = 0;
    r = await call('POST', '/api/v12138/bolna/sync-all-agents', X.SUBADMIN, {});
    const res = r.j.results || [];
    const patches = bolna.calls.filter((c) => c.method === 'PATCH');
    check('C16 Sub-Admin sync → 200; 4 agents each with HTTP status + latency; PATCH never carries prompts; endpointing 800/800/800/1100 verified; prompts unchanged; snapshots stored',
      r.status === 200 && r.j.ok === true && res.length === 4 && res.every((x) => x.httpStatus === 200 && typeof x.latencyMs === 'number' && x.steps.verify && x.steps.verify.promptsUnchanged) && patches.length === 4 && patches.every((p) => !p.body.agent_prompts && !p.body.agent_config.tasks) &&
      res.map((x) => x.steps.verify.endpointingMs).join(',') === '800,800,800,1100' && st.snapshots >= 4 && E.DESK_KEYS_V12161.every((k) => bolna.agents[E.FLEET_V12161[k].agentId].agent_prompts.task_1.system_prompt === `CANVAS ${E.FLEET_V12161[k].persona}`));
    check('C17 VALUE tier desks (Riya / Meera) start Bolna\'s Gemma migration (202); Standard desks leave the LLM alone', bolna.calls.filter((c) => /gemma-migration$/.test(c.url)).length === 2 && res.find((x) => x.persona === 'Riya').steps.llm.http === 202 && !res.find((x) => x.persona === 'Priya').steps.llm.http);
    bolna.changePromptOnPut = ANANYA;
    r = await call('POST', '/api/v12138/bolna/sync-all-agents', ID.CMD, { desks: ['student_support'], llm: false });
    const an = (r.j.results || [])[0] || {};
    check('C18 if prompts come back changed the pre-sync agent is restored automatically (rollback PUT) and the desk reports not-ok', an.ok === false && an.steps.rollback && an.steps.rollback.http === 200 && bolna.agents[ANANYA].agent_prompts.task_1.system_prompt === 'CANVAS Ananya');

    // Status + migration runner
    r = await call('GET', '/api/v12161/status', X.ARPITA);
    const rC = await call('GET', '/api/v12161/status', ID.CMD);
    check('C19 /api/v12161/status: Arpita → paid features blocked, no nurture / logs; CMD → canBatch + canSync', r.j.paidFeatures.allowed === false && r.j.canNurture === false && r.j.canCallLogs === false && rC.j.canBatch === true && rC.j.canSync === true && rC.j.paidFeatures.allowed === true);
    const mig = await E.runMigrationV12161(pool);
    check('C20 migration runner: advisory-locked, every VARCHAR Bolna column → TEXT, 0 remaining, idempotent', mig.altered.length === 2 && mig.failed.length === 0 && Array.isArray(mig.remaining) && mig.remaining.length === 0 && sqlLog.some((x) => /pg_advisory_unlock/.test(x.sql)) && sqlLog.some((x) => /lock_timeout = '5s'/.test(x.sql)));
  } catch (e) {
    check('C routes reachable', false, e && e.stack);
  } finally { server.close(); }

  // ------------------------------------------------------------------------------------------ D. v12.1.38 webhook resilience
  console.log('\nD. v12.1.38 webhook resilience');
  try {
    const routes = {};
    const mockApp = { get: (p, h) => { routes['GET ' + p] = h; }, post: (p, h) => { routes['POST ' + p] = h; }, put() {}, delete() {}, use() {} };
    const leads = [{ lead_id: 'FB2B-1', mobile_10: '9549475000', investor_name: 'Investor A', city: 'Kota', timeline_json: [] }];
    const fetches = [];
    const mk = (failInsert) => ({
      async query(sql, params = []) {
        const s = String(sql).replace(/\s+/g, ' ').trim();
        if (/^(CREATE|ALTER)/i.test(s)) return { rows: [] };
        if (/FROM samyak_v12138_bolna_config/.test(s)) return { rows: [{ cfg_key: 'DEFAULT', enabled: true, agent_id: PRIYA, caller_id: '7965862944', working_start_ist: '10:00', working_end_ist: '19:30', webhook_secret: '' }] };
        if (/FROM franchise_b2b_leads_v854 WHERE/.test(s)) return { rows: leads.slice(0, 1) };
        if (/^INSERT INTO samyak_v12138_bolna_calls/.test(s)) { if (failInsert) throw new Error('value too long for type character varying(40)'); return { rowCount: 1, rows: [] }; }
        if (/q:v12161-kit-recent/.test(s)) return { rows: [] };
        if (/SET wa_kit_status = 'SENDING'/.test(s)) return { rowCount: 1, rows: [{ call_id: params[0] }] };
        return { rows: [], rowCount: 1 };
      }
    });
    process.env.WA_FRANCHISE_10777_PHONE_ID = 'G180_FAKE_PHONE'; process.env.WA_FRANCHISE_10777_ACCESS_TOKEN = 'g180-fake-token';
    delete process.env.WA_FRANCHISE_10777_KIT_SEND_BOOKLET_DOC;
    let curPool = mk(true);
    B138.mountSamyakV12138BolnaRoutes(mockApp, { getPool: () => curPool, samyakV700, nowMs: () => Date.UTC(2026, 11, 15, 6, 30), fetchImpl: async (url, init) => { fetches.push(JSON.parse(init.body)); return { ok: true, status: 200, json: async () => ({ messages: [{ id: 'wamid.G180' }] }) }; } });
    const invoke = (body) => new Promise((resolve, reject) => {
      const req = { body, params: {}, query: {}, headers: {}, samyakVerifiedEmail: '', samyakBolnaVerifiedV12161: 'EXECUTION' };
      const res = { statusCode: 200, setHeader() {}, status(c) { this.statusCode = c; return this; }, json(o) { this.body = o; resolve(this); return this; } };
      Promise.resolve(routes['POST /api/v12138/bolna/webhook'](req, res)).catch(reject);
    });
    const long = 'Ł'.repeat(120);
    const payload = { execution_id: 'exec-long-0001', agent_id: PRIYA, status: 'completed', conversation_duration: 60, recipient_phone_number: '+919549475000', summary: long, transcript: long, user_data: { lead_id: 'FB2B-1' }, extracted_data: { lead_temperature: 'HOT', next_action: long, city_and_area: long, space_and_budget: long, background_and_notes: long } };
    const w1 = await invoke(payload);
    check('D1 >50-char strings + DB save failure → HTTP 200 (no crash), persisted:false, kit NOT attempted, error logged', w1.statusCode === 200 && w1.body.persisted === false && /value too long/.test(w1.body.saveError) && !(w1.body.waKit && w1.body.waKit.attempted) && fetches.length === 0);
    curPool = mk(false);
    const w2 = await invoke(Object.assign({}, payload, { execution_id: 'exec-long-0002' }));
    check('D2 same payload after the TEXT migration → 200 persisted; kit = approved template only (no free-form text / document), wamid returned', w2.statusCode === 200 && w2.body.persisted === true && w2.body.waKit.attempted === true && w2.body.waKit.wamid === 'wamid.G180' && fetches.length === 1 && fetches[0].type === 'template');
  } catch (e) { check('D webhook reachable', false, e && e.stack); }

  console.log(`\nGate 180: ${pass} passed, ${fail} failed`);
  if (fail) { console.log('FAILED: ' + failures.join(' | ')); process.exitCode = 1; }
  setTimeout(() => process.exit(process.exitCode || 0), 50).unref();
})();
