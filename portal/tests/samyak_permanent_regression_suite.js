#!/usr/bin/env node
'use strict';
/**
 * ============================================================================
 * SAMYAK ONE PORTAL — PERMANENT REGRESSION SUITE (Static Gate-1 + Live Probe)
 * ============================================================================
 * Modes:
 *   1. Static CI Gate-1 only (no network, zero secrets required):
 *        node portal/tests/samyak_permanent_regression_suite.js --static
 *   2. Static + Live Read-Only Verification (Cloud Run or local portal):
 *        GATE_BASE_URL=https://samyak-portal-v3-o2sib3unyq-el.a.run.app \
 *          node portal/tests/samyak_permanent_regression_suite.js
 *
 * Guardrails:
 *   - Strictly READ-ONLY against PostgreSQL, Google Sheets, and GAS.
 *   - Uses dedicated `PROBE` sessions (`POST /api/auth/gate-session`) so real
 *     staff desktop/mobile sessions are never kicked or overwritten.
 *   - Never prints or exposes `CF_ORIGIN_SECRET` or `SAMYAK_SANITY_HMAC_SECRET`.
 *   - Negative non-CMD auth/RBAC checks attach `x-samyak-sanity-dryrun: 1` so
 *     repeat runs never trip the v10.6.2 403 velocity auto-throttle.
 * ============================================================================
 */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { spawnSync } = require('child_process');

const REPO_ROOT = path.resolve(__dirname, '..', '..');
const PORTAL_DIR = path.join(REPO_ROOT, 'portal');
const SERVER_DIR = path.join(PORTAL_DIR, 'server');
const CDN_V260_DIR = path.join(PORTAL_DIR, 'public', 'portal-cdn', 'v260');
const DOCS_DIR = path.join(REPO_ROOT, 'docs');
const LIVE_ENV_FALLBACK = '/Users/mmittal2000/.gemini/antigravity/brain/8a8eaf7d-a153-4560-84eb-ab6082cfcfc3/scratch/.live_env.json';

const ARGS = new Set(process.argv.slice(2));
const STATIC_ONLY = ARGS.has('--static') || process.env.SAMYAK_REGRESSION_STATIC_ONLY === '1';
const BASE_URL = (process.env.GATE_BASE_URL || process.env.GATE150_BASE_URL || process.env.GATE149_BASE_URL || 'https://samyak-portal-v3-o2sib3unyq-el.a.run.app').replace(/\/+$/, '');

const results = [];
const deferred = [];

function rec(group, name, pass, detail) {
  const entry = { group, name, pass: Boolean(pass), detail: String(detail || '') };
  results.push(entry);
  console.log(`${entry.pass ? '[PASS]' : '[FAIL]'} [${group}] ${name} — ${entry.detail}`);
}

function defer(group, name, reason) {
  deferred.push({ group, name, reason: String(reason || '') });
  console.log(`[DEFERRED] [${group}] ${name} — ${reason}`);
}

function readTextSafe(absPath) {
  try { return fs.readFileSync(absPath, 'utf8'); } catch (_e) { return ''; }
}

function listJsFiles(dir) {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir)
    .filter(f => f.endsWith('.js'))
    .map(f => path.join(dir, f));
}

function loadLiveCredentials() {
  let cfSecret = String(process.env.CF_ORIGIN_SECRET || '').trim();
  let sanitySecret = String(process.env.SAMYAK_SANITY_HMAC_SECRET || '').trim();
  if ((!cfSecret || !sanitySecret) && fs.existsSync(LIVE_ENV_FALLBACK)) {
    try {
      const parsed = JSON.parse(fs.readFileSync(LIVE_ENV_FALLBACK, 'utf8'));
      if (!cfSecret && parsed && parsed.CF_ORIGIN_SECRET) cfSecret = String(parsed.CF_ORIGIN_SECRET).trim();
      if (!sanitySecret && parsed && parsed.SAMYAK_SANITY_HMAC_SECRET) sanitySecret = String(parsed.SAMYAK_SANITY_HMAC_SECRET).trim();
    } catch (_e) {}
  }
  return { cfSecret, sanitySecret };
}

function makeSanityToken(email, sanitySecret) {
  const bucket = Math.floor(Date.now() / 60000);
  const sig = crypto
    .createHmac('sha256', sanitySecret)
    .update(`${String(email || '').toLowerCase()}:${bucket}`)
    .digest('hex');
  return `SANITY_HMAC_V540:${bucket}:${sig}`;
}

// ============================================================================
// PART A: STATIC GATE-1 VERIFICATION (Runs in BOTH --static and Live modes)
// ============================================================================
function runStaticSuite() {
  // 1. Node --check syntax verification on key server, CDN & test files
  const keySyntaxTargets = [
    'portal/server/index.js',
    'portal/server/mumbai_v34_hybrid_engine.js',
    'portal/server/samyak_v12137_zero_hold_form_lock_engine.js',
    'portal/server/samyak_v12138_post_auth_lock_middleware.js',
    'portal/server/samyak_v12137_platform_engine.js',
    'portal/server/samyak_v12132_admin_peaceful_receipt_engine.js',
    'portal/server/samyak_v12132_cash_ssot_forms_audit_engine.js',
    'portal/server/samyak_v12115_privacy_firewall_and_kanha_engine.js',
    'portal/server/samyak_v12121_kanha_live_ws_engine.js',
    'portal/server/samyak_v12119_canonical_student_fee_ledger_engine.js',
    'portal/server/samyak_v1160_immutable_financial_ledger_engine.js',
    'portal/server/samyak_v1098_rules_policy_control_center_engine.js',
    'portal/server/samyak_v1062_security_antipoaching_lock_engine.js',
    'portal/server/samyak_v1047_locked_hisab_form_rbac_ux_engine.js',
    'portal/server/samyak_v1215_cert_forms_settlement_hisab_engine.js',
    'portal/server/samyak_v997_phased_omnichannel_growth_engine.js',
    'portal/server/samyak_v1145_wa_4channel_wati_hub_engine.js',
    'portal/server/samyak_v10777_whatsapp_chat_inbox_engine.js',
    'portal/public/portal-cdn/v260/samyak-shell-v2.js',
    'portal/public/portal-cdn/v260/samyak-v12137-platform.js',
    'portal/tests/samyak_permanent_regression_suite.js',
    'portal/server/samyak_v12140_cross_view_ssot_engine.js',
    'portal/server/samyak_v12141_revenue_parity_engine.js',
    'portal/server/samyak_v12131_hotfix_rollup_kuchaman_targets_engine.js',
    'portal/server/samyak_v735_forms_certs_phones_engine.js'
  ];
  const syntaxFailures = [];
  for (const rel of keySyntaxTargets) {
    const abs = path.join(REPO_ROOT, rel);
    if (!fs.existsSync(abs)) {
      syntaxFailures.push(`${rel} (missing)`);
      continue;
    }
    const r = spawnSync(process.execPath, ['--check', abs], { encoding: 'utf8' });
    if (r.status !== 0) syntaxFailures.push(`${rel}: ${(r.stderr || '').trim().split('\n')[0]}`);
  }
  rec('STATIC', `Syntax check (node --check) on ${keySyntaxTargets.length} core runtime/CDN/test JS files`,
    syntaxFailures.length === 0,
    syntaxFailures.length === 0 ? `${keySyntaxTargets.length}/${keySyntaxTargets.length} valid` : `failures=${syntaxFailures.join('; ')}`
  );

  // 2. Canned-string sweep across production server & CDN JS
  const serverJsFiles = listJsFiles(SERVER_DIR).filter(f => !/gate\d+/i.test(path.basename(f)));
  const cdnJsFiles = listJsFiles(CDN_V260_DIR);
  const bannedNeedle = 'Admin Governance Hub active hai';
  const cannedHits = [];
  for (const f of [...serverJsFiles, ...cdnJsFiles]) {
    const txt = readTextSafe(f);
    if (txt.includes(bannedNeedle)) cannedHits.push(path.relative(REPO_ROOT, f));
  }
  rec('STATIC', 'Canned-string sweep: zero "Admin Governance Hub active hai"',
    cannedHits.length === 0,
    `scannedFiles=${serverJsFiles.length + cdnJsFiles.length} hits=${cannedHits.length}${cannedHits.length ? ' (' + cannedHits.join(',') + ')' : ''}`
  );

  // 3. Kanha Shell v2 VER, 10 CLIPS, speech-loop immunity, frameless stage & HTML hook uniqueness
  const shellJs = readTextSafe(path.join(CDN_V260_DIR, 'samyak-shell-v2.js'));
  const shellCss = readTextSafe(path.join(CDN_V260_DIR, 'samyak-shell-v2.css'));
  const mumbaiJs = readTextSafe(path.join(SERVER_DIR, 'mumbai_v34_hybrid_engine.js'));

  const verMatch = shellJs.match(/var\s+VER\s*=\s*'([^']+)'/);
  const shellVer = verMatch ? verMatch[1] : '';
  const clipsBlockMatch = shellJs.match(/var\s+CLIPS\s*=\s*\{([\s\S]*?)\};/);
  const clipKeys = clipsBlockMatch
    ? (clipsBlockMatch[1].match(/^\s*([a-zA-Z0-9_]+)\s*:/gm) || []).map(s => s.replace(':', '').trim())
    : [];
  const hasVoiceLoopGuards = Boolean(
    /spokenMessageIds/.test(shellJs) &&
    /rec\.continuous\s*=\s*false/.test(shellJs) &&
    /lastTtsEndedAt\)\s*<\s*900/.test(shellJs) &&
    /data-k2-panel="gifts"/.test(shellJs) &&
    /purgeDuplicateBansuriBarsV2/.test(shellJs)
  );
  const hasFramelessCss = Boolean(
    /#s137KanhaStage\s*\{[\s\S]*?background:\s*transparent\s*!important;[\s\S]*?border:\s*none\s*!important;[\s\S]*?border-radius:\s*0\s*!important;[\s\S]*?box-shadow:\s*none\s*!important;/.test(shellCss)
  );
  const shellScriptRefs = (mumbaiJs.match(/samyak-shell-v2\.js\?v=12140/g) || []).length;
  const shellCssRefs = (mumbaiJs.match(/samyak-shell-v2\.css\?v=12140/g) || []).length;
  const dupBansuriInHtml = (mumbaiJs.match(/smyk12118GreenBenchmarkBar|smyk1110BansuriBar/g) || []).length;
  const hasV12139KanhaFeatures = Boolean(
    /function\s+unlockKanhaAudioOutputV2/.test(shellJs) &&
    /decodeAudioData/.test(shellJs) &&
    /addEventListener\(\s*'pointerdown'/.test(shellJs) &&
    /max-width:\s*768px/.test(shellCss) &&
    /#smyk700TopNavBar/.test(shellCss) &&
    /buildMergedKanhaAndAiAgentKnowledgeV12139/.test(readTextSafe(path.join(SERVER_DIR, 'samyak_v12115_privacy_firewall_and_kanha_engine.js'))) &&
    /buildMergedKanhaAndAiAgentKnowledgeV12139/.test(readTextSafe(path.join(SERVER_DIR, 'samyak_v12121_kanha_live_ws_engine.js')))
  );
  const v1138Js = readTextSafe(path.join(SERVER_DIR, 'samyak_v1138_zero_trust_breakglass_dr_engine.js'));
  const v1048Js = readTextSafe(path.join(SERVER_DIR, 'samyak_v1048_all_in_one_ccf_pulse_audit_partner_rbac_engine.js'));
  const v1180Js = readTextSafe(path.join(SERVER_DIR, 'samyak_v1180_alumni_placements_career_buddy_engine.js'));
  const hasPublicRoutesAndAllowlist = Boolean(
    /PUBLIC_JOBS_ALUMNI_CATALOG_PATH_RE_V12139/.test(v1138Js) &&
    /app\.get\(\['\/ccf'/.test(v1048Js) &&
    /app\.get\('\/verify-certificate\/:id'/.test(v1180Js)
  );

  rec('STATIC', 'Kanha Shell v2 VER=12140, 10 CLIPS, voice-loop/Talk guards & mobile header CSS',
    shellVer === '12140' && clipKeys.length === 10 && hasVoiceLoopGuards && hasFramelessCss && hasV12139KanhaFeatures,
    `VER=${shellVer} clips=${clipKeys.length} voiceGuards=${hasVoiceLoopGuards} framelessCss=${hasFramelessCss} v12139Features=${hasV12139KanhaFeatures}`
  );
  rec('STATIC', 'Single Shell v2 HTML include (v=12140), zero dup Bansuri hooks & public /ccf /verify-certificate + Jobs allowlist',
    shellScriptRefs === 1 && shellCssRefs === 1 && dupBansuriInHtml === 0 && hasPublicRoutesAndAllowlist,
    `shellJsRefs=${shellScriptRefs} shellCssRefs=${shellCssRefs} ssrBansuriHooks=${dupBansuriInHtml} publicRoutes=${hasPublicRoutesAndAllowlist}`
  );

  // 3b. v12.1.40 Cross-View SSOT + UI polish static guards
  const xvJs = readTextSafe(path.join(SERVER_DIR, 'samyak_v12140_cross_view_ssot_engine.js'));
  const indexJs = readTextSafe(path.join(SERVER_DIR, 'index.js'));
  const v1063Js = readTextSafe(path.join(SERVER_DIR, 'samyak_v1063_my_today_guides_edge_alumni_engine.js'));
  const v1047Js = readTextSafe(path.join(SERVER_DIR, 'samyak_v1047_locked_hisab_form_rbac_ux_engine.js'));
  const v12128Js = readTextSafe(path.join(SERVER_DIR, 'samyak_v12128_verticals_pg_expenses_mm_parity_engine.js'));
  const v1040Js = readTextSafe(path.join(SERVER_DIR, 'samyak_v1040_all_in_one_intel_vault_ux_engine.js'));
  const v700CdnJs = readTextSafe(path.join(CDN_V260_DIR, 'samyak-v700-apple-os.js'));
  const v12135CdnJs = readTextSafe(path.join(CDN_V260_DIR, 'samyak-v12135-night-build-os.js'));
  const xvOk = Boolean(
    /mountSamyakV12140CrossViewSsotRoutes/.test(xvJs) && /mountSamyakV12140CrossViewSsotRoutes\(app/.test(indexJs) &&
    /samyak_hisab_kitab_entries_v1047/.test(xvJs) && /samyak_corrections_queue_v760/.test(xvJs) && /mumbai_logged_corrections_v44/.test(xvJs) && /mumbai_financial_approvals_v460/.test(xvJs) &&
    /computeCanonicalCashSsotV12132/.test(xvJs) && /v_samyak_active_cohort_v12140/.test(xvJs) && /samyak_partner_master_ssot_v12135/.test(xvJs) &&
    /V12140_HOT_RESTORE/.test(xvJs) && /LD-M%/.test(xvJs)
  );
  const noRamApprovals = !/pendingAuditEntries\.length/.test(v1063Js) && !/STATE_V1047\.pendingAuditEntries\.push\(r\)/.test(v1047Js) && !/318539\.5/.test(v1063Js);
  const partnersPgOnly = /FROM samyak_partner_master_ssot_v12135 ORDER BY branch_code ASC/.test(v12128Js) && !/RJ - Sikar - New Deal Done Center/.test(v12128Js) && /FRAN_MERITTO_SQL/.test(v12128Js);
  const archiveRuleFixed = /NOT IN \('DealDone', 'Deal Done', 'HighInterest', 'Interested', 'Good Lead'\)/.test(v1040Js) && !/COALESCE\(SUBSTRING\(last_called FROM 1 FOR 10\), ''\) <= \$1/.test(v1040Js);
  const noStudentLiterals = !/All-Time \(46,538\)/.test(v700CdnJs) && !/\|\| 46538\)/.test(v700CdnJs) && !/\|\| 46536\)/.test(v700CdnJs) && !/activeCohortTotal \|\| 7180/.test(v700CdnJs) && !/merittoVerifiedConversions: 18548/.test(v700CdnJs);
  const sitemapCollapsed = (v700CdnJs.match(/localStorage\.getItem\('smyk_sitemap_collapsed_v12128'\) !== '0'/g) || []).length === 1 && (v12135CdnJs.match(/localStorage\.getItem\('smyk_sitemap_collapsed_v12128'\) !== '0'/g) || []).length === 1;
  const slimBansuri = !/My Tasks · /.test(shellJs.slice(shellJs.indexOf('function renderBansuriV2'), shellJs.indexOf('function renderBansuriV2') + 4000)) && !/50% Radha Ji ✨<\/span>' \+\s*'<\/div>' \+\s*'<div class="smyk-v2-bansuri-shaft"/.test(shellJs) && !/class="smyk-k2-hero-title"/.test(shellJs) && /smykK2CloseBtn/.test(shellJs);
  rec('STATIC', 'v12.1.40 Cross-View SSOT engine mounted (PG approvals/cash/cohort/partners/Meritto) & zero RAM/seed approval counts',
    xvOk && noRamApprovals && partnersPgOnly && archiveRuleFixed,
    `engine=${xvOk} noRamApprovals=${noRamApprovals} partnersPgOnly=${partnersPgOnly} archiveRuleFixed=${archiveRuleFixed}`
  );
  rec('STATIC', 'v12.1.40 zero hard-coded student/lead literals, sitemap collapsed default (v700 + v12135), slim text-free Bansuri & no Kanha ribbon',
    noStudentLiterals && sitemapCollapsed && slimBansuri,
    `noStudentLiterals=${noStudentLiterals} sitemapCollapsed=${sitemapCollapsed} slimBansuri=${slimBansuri}`
  );

  // 4. Digital Fee Receipt Pause Static Guard (must remain paused unless SAMYAK_DIGITAL_FEE_RECEIPT_ENABLED === '1')
  const receiptEngineJs = readTextSafe(path.join(SERVER_DIR, 'samyak_v12132_admin_peaceful_receipt_engine.js'));
  const dfrDefaultPaused = /isDigitalFeeReceiptEnabledV12133\s*=\s*\(\)\s*=>\s*String\(process\.env\.SAMYAK_DIGITAL_FEE_RECEIPT_ENABLED\s*\|\|\s*'0'\)\.trim\(\)\s*===\s*'1'/.test(receiptEngineJs);
  const dfr403Guards = (receiptEngineJs.match(/if\s*\(\s*!isDigitalFeeReceiptEnabledV12133\(\)\s*\)\s*\{\s*return\s+res\.status\(403\)/g) || []).length;
  rec('STATIC', 'Digital Fee Receipt default PAUSED (403 across generate, render, verify)',
    dfrDefaultPaused && dfr403Guards === 3,
    `defaultPaused=${dfrDefaultPaused} routesGuarded403=${dfr403Guards}`
  );

  // 5. Zero-Hold, Immutable Ledger, Student Fee SSOT & No-Demo Phone Separation Static Guards
  const zeroHoldMod = require(path.join(SERVER_DIR, 'samyak_v12137_zero_hold_form_lock_engine.js'));
  const canonCount = zeroHoldMod && zeroHoldMod.COURSE_INDEX_V12137 && Array.isArray(zeroHoldMod.COURSE_INDEX_V12137.canonList)
    ? zeroHoldMod.COURSE_INDEX_V12137.canonList.length : 0;
  const minBytes = zeroHoldMod && zeroHoldMod.MIN_UPLOAD_BYTES_V12137;
  const immutableJs = readTextSafe(path.join(SERVER_DIR, 'samyak_v1160_immutable_financial_ledger_engine.js'));
  const feeLedgerJs = readTextSafe(path.join(SERVER_DIR, 'samyak_v12119_canonical_student_fee_ledger_engine.js'));
  const growthJs = readTextSafe(path.join(SERVER_DIR, 'samyak_v997_phased_omnichannel_growth_engine.js'));
  const waHubJs = readTextSafe(path.join(SERVER_DIR, 'samyak_v1145_wa_4channel_wati_hub_engine.js'));

  const hasImmutableTrigger = /fn_block_financial_ledger_mutation_v1160/.test(immutableJs) &&
    /BEFORE UPDATE OR DELETE ON financial_ledger_immutable/.test(immutableJs) &&
    /IMMUTABLE_LEDGER_VIOLATION/.test(immutableJs);
  const hasFeeSsotView = /CREATE OR REPLACE VIEW v_canonical_student_fee_ledger/.test(feeLedgerJs);
  const hasBrandCompliance = /enforceSamyakBrandComplianceV997/.test(growthJs) &&
    /74138\.10777/.test(waHubJs) && /9\.105\.106\.105/.test(waHubJs) && /DEMO_FORBIDDEN_RE/.test(waHubJs);

  rec('STATIC', 'Zero-Hold canon courses (>=397), 8192B floor, Immutable Trigger, Fee SSOT & No-Demo locks',
    canonCount >= 397 && minBytes === 8192 && hasImmutableTrigger && hasFeeSsotView && hasBrandCompliance,
    `canonCount=${canonCount} minBytes=${minBytes} immutableTrigger=${hasImmutableTrigger} feeSsot=${hasFeeSsotView} noDemoPhoneFirewall=${hasBrandCompliance}`
  );

  // 6. Living-Bible Route & Schema Drift Check (VALIDATIONS_AND_RULES_REGISTRY.md + SAMYAK_PORTAL_BIBLE.md if present)
  const serverCorpus = serverJsFiles.map(readTextSafe).join('\n');
  function verifyDocReferences(docName, absDocPath) {
    let docTxt = readTextSafe(absDocPath);
    if (!docTxt) return { exists: false };

    // Exclude external Website repo sections (e.g. ~/SamyakWebsite/ Next/Astro routes) when validating Portal routes
    const portalScopedTxt = docTxt.replace(/## 6\. Public Website[\s\S]*?(?=\n---\n|\n## 7\.)/g, '');

    const missingFiles = [];
    const fileRefs = Array.from(new Set(portalScopedTxt.match(/portal\/(?:server|public\/portal-cdn\/v260)\/[A-Za-z0-9_.\-\/]+\.(?:js|css)/g) || []));
    for (const rel of fileRefs) {
      if (!fs.existsSync(path.join(REPO_ROOT, rel))) missingFiles.push(rel);
    }

    const missingRoutes = [];
    const routeRefs = Array.from(new Set(portalScopedTxt.match(/\/(?:api|verify-receipt)\/[A-Za-z0-9_\-\/:]+/g) || []))
      .filter(r => !r.endsWith('*') && !r.includes('...'));
    for (const rt of routeRefs) {
      const literalPrefix = rt.split('/:')[0];
      const exactRegex = new RegExp(rt.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/:[A-Za-z0-9_]+/g, ':[A-Za-z0-9_]+'));
      if (!serverCorpus.includes(rt) && !exactRegex.test(serverCorpus) && !serverCorpus.includes(literalPrefix)) {
        missingRoutes.push(rt);
      }
    }

    const canonicalDbObjects = new Set([
      'financial_ledger_immutable',
      'samyak_v1215_custodian_hisab_ledger',
      'v_canonical_student_fee_ledger',
      'portal_rules_registry',
      'portal_rules_audit_log',
      'samyak_user_sessions',
      'system_uptime_truth_ledger',
      'samyak_v12137_platform_config'
    ]);
    const sec32Start = docTxt.indexOf('### 3.2');
    if (sec32Start >= 0) {
      const sec32 = docTxt.slice(sec32Start, sec32Start + 2600);
      for (const m of (sec32.match(/`([a-z][a-z0-9_]+)`/g) || [])) {
        canonicalDbObjects.add(m.slice(1, -1));
      }
    }
    const dbCheckList = Array.from(canonicalDbObjects).filter(tbl => docTxt.includes(tbl));
    const missingDbObjects = dbCheckList.filter(tbl => !serverCorpus.includes(tbl));

    return {
      exists: true,
      fileRefsCount: fileRefs.length,
      routeRefsCount: routeRefs.length,
      dbObjectsCount: dbCheckList.length,
      missingFiles,
      missingRoutes,
      missingDbObjects
    };
  }

  // v12.1.41 Gate 151 (static): fee_receipts writers must use CHECK-valid enums, never a swallowed
  // receipt failure inside the student write-through transaction, and the 2.2s guard must spare cross-view.
  {
    const rd = (rel) => readTextSafe(path.join(SERVER_DIR, rel));
    const w19 = rd('samyak_v12119_canonical_student_fee_ledger_engine.js');
    const w31 = rd('samyak_v12131_hotfix_rollup_kuchaman_targets_engine.js');
    const w35 = rd('samyak_v735_forms_certs_phones_engine.js');
    const w40 = rd('samyak_v12140_cross_view_ssot_engine.js');
    const idx = rd('index.js');
    const rcptBlock = (w19.split('INSERT INTO fee_receipts')[1] || '').slice(0, 2600);
    const checks = {
      v12119NoActive: !/'ACTIVE','PORTAL_V12119_CANONICAL'/.test(w19),
      v12119Savepoint: /SAVEPOINT v12141_receipt/.test(w19) && /ROLLBACK TO SAVEPOINT v12141_receipt/.test(w19),
      v12119NoSilentReceiptCatch: rcptBlock.length > 0 && !/\]\s*\)\.catch\(\(\) => \{\}\);/.test(rcptBlock),
      v12131NoActive: !/'ACTIVE', 'PORTAL_V12119_CANONICAL'/.test(w31),
      v12131Worker: /REVENUE_PARITY_WORKER_MS_V12141/.test(w31) && /isActiveRevisionWorkerLeaderV12136/.test(w31) && /\/api\/health\/revenue-parity/.test(w31),
      v735NoSilentWriteThrough: !/reason: '(New Admission Form Submission|Due Fee Receipt Submission)'\s*\}\)\.catch\(\(\) => \{\}\)/.test(w35),
      fastGuardHeavyMarker: /samyak:heavy-read/.test(idx) && /samyak:heavy-read/.test(w40),
      crossViewKeepLastGood: /staleError/.test(w40)
    };
    const bad = Object.keys(checks).filter(k => !checks[k]);
    rec('STATIC', 'v12.1.41 Gate 151 static: fee_receipts writers CHECK-valid + SAVEPOINT + never-silent + 3-min worker + heavy-read guard + keep-last-good',
      bad.length === 0, bad.length ? `failed=${bad.join(',')}` : `all ${Object.keys(checks).length} invariants hold`);
  }

  const regPath = path.join(DOCS_DIR, 'VALIDATIONS_AND_RULES_REGISTRY.md');
  const regDrift = verifyDocReferences('VALIDATIONS_AND_RULES_REGISTRY.md', regPath);
  rec('STATIC', 'Registry route/file/schema drift check (docs/VALIDATIONS_AND_RULES_REGISTRY.md)',
    regDrift.exists && regDrift.missingFiles.length === 0 && regDrift.missingRoutes.length === 0 && regDrift.missingDbObjects.length === 0,
    regDrift.exists
      ? `files=${regDrift.fileRefsCount} routes=${regDrift.routeRefsCount} db=${regDrift.dbObjectsCount} missingFiles=${regDrift.missingFiles.length} missingRoutes=${regDrift.missingRoutes.length} missingDb=${regDrift.missingDbObjects.length}${regDrift.missingFiles.length ? ' files=' + regDrift.missingFiles.join(',') : ''}${regDrift.missingRoutes.length ? ' routes=' + regDrift.missingRoutes.join(',') : ''}`
      : 'missing docs/VALIDATIONS_AND_RULES_REGISTRY.md'
  );

  const biblePath = path.join(DOCS_DIR, 'SAMYAK_PORTAL_BIBLE.md');
  if (fs.existsSync(biblePath)) {
    const bibleDrift = verifyDocReferences('SAMYAK_PORTAL_BIBLE.md', biblePath);
    rec('STATIC', 'Living-Bible route/file/schema drift check (docs/SAMYAK_PORTAL_BIBLE.md)',
      bibleDrift.missingFiles.length === 0 && bibleDrift.missingRoutes.length === 0 && bibleDrift.missingDbObjects.length === 0,
      `files=${bibleDrift.fileRefsCount} routes=${bibleDrift.routeRefsCount} db=${bibleDrift.dbObjectsCount} missingFiles=${bibleDrift.missingFiles.length} missingRoutes=${bibleDrift.missingRoutes.length} missingDb=${bibleDrift.missingDbObjects.length}${bibleDrift.missingRoutes.length ? ' [' + bibleDrift.missingRoutes.join(',') + ']' : ''}${bibleDrift.missingDbObjects.length ? ' dbMissing=[' + bibleDrift.missingDbObjects.join(',') + ']' : ''}`
    );
  } else {
    defer('STATIC', 'Living-Bible drift check (docs/SAMYAK_PORTAL_BIBLE.md)',
      'docs/SAMYAK_PORTAL_BIBLE.md not present yet (concurrent Worker 1 deliverable) — re-run --static after Worker 1 completes');
  }
}

// ============================================================================
// PART B: LIVE READ-ONLY REGRESSION SUITE (PROBE sessions only)
// ============================================================================
async function runLiveSuite() {
  const { cfSecret, sanitySecret } = loadLiveCredentials();
  if (!cfSecret || !sanitySecret) {
    defer('LIVE', 'Live Cloud Run Read-Only Probes',
      `Skipped gracefully because CF_ORIGIN_SECRET / SAMYAK_SANITY_HMAC_SECRET are absent (target=${BASE_URL}). Run with --static or supply credentials.`);
    return;
  }

  console.log(`\n[INFO] Starting LIVE READ-ONLY probes against ${BASE_URL} (PROBE sessions only)\n`);

  async function req(urlPath, { method = 'GET', cookie = '', body, browser = false, headers = {}, originKey = cfSecret } = {}) {
    const h = Object.assign({ 'Content-Type': 'application/json' }, headers);
    if (originKey !== null && originKey !== undefined) h['X-Samyak-Origin-Key'] = originKey;
    if (cookie) h.Cookie = cookie;
    if (browser) {
      h['Sec-Fetch-Mode'] = 'cors';
      h['Sec-Fetch-Site'] = 'same-origin';
      h['User-Agent'] = 'Mozilla/5.0 (Macintosh) Chrome/140.0.0.0 Safari/537.36';
    }
    const t0 = Date.now();
    const res = await fetch(BASE_URL + urlPath, {
      method,
      headers: h,
      body: body !== undefined ? JSON.stringify(body) : undefined
    });
    const txt = await res.text();
    let j = null;
    try { j = JSON.parse(txt); } catch (_e) {}
    return { status: res.status, j, txt, ms: Date.now() - t0, headers: res.headers };
  }

  async function mintProbe(email) {
    const res = await fetch(BASE_URL + '/api/auth/gate-session', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Samyak-Origin-Key': cfSecret,
        'x-samyak-sanity-token': makeSanityToken(email, sanitySecret)
      },
      body: JSON.stringify({ email })
    });
    const setCookies = typeof res.headers.getSetCookie === 'function'
      ? res.headers.getSetCookie()
      : [res.headers.get('set-cookie') || ''];
    const sid = (setCookies.find(c => /^samyak_sid=/.test(c)) || '').split(';')[0];
    return { status: res.status, cookie: sid };
  }

  // 1. Mint isolated PROBE sessions (never triggers DEVICE_CAP / never kicks real users)
  const [pCmd, pGirish, pCounselor] = await Promise.all([
    mintProbe('mmittal2000@gmail.com'),
    mintProbe('ggoyal75top@gmail.com'),
    mintProbe('gangwalkarishma59@gmail.com')
  ]);
  const cmd = pCmd.cookie;
  const girish = pGirish.cookie;
  const counselor = pCounselor.cookie;
  rec('LIVE', 'PROBE session mint via /api/auth/gate-session (CMD, Girish, Counselor)',
    Boolean(cmd && girish && counselor),
    `cmd=${pCmd.status}:${Boolean(cmd)} girish=${pGirish.status}:${Boolean(girish)} counselor=${pCounselor.status}:${Boolean(counselor)}`
  );
  if (!cmd || !girish || !counselor) return;

  // 2. Unauthenticated POST (401) & Post-Auth Header/Body Identity Spoof Lock (403 via curfew-exempt non-CMD Girish probe)
  const [unauthPost, spoofHeaderPost, spoofBodyPost, spoofRealHdr] = await Promise.all([
    req('/api/v12138/bolna/config', { method: 'POST', body: { enabled: true } }),
    req('/api/v735/forms/submit', {
      method: 'POST', cookie: girish,
      headers: { 'x-samyak-user': 'mmittal2000@gmail.com', 'x-samyak-sanity-dryrun': '1' },
      body: { formType: 'EXPENSE', payload: { sanityDryRun: true } }
    }),
    req('/api/v735/forms/submit', {
      method: 'POST', cookie: girish,
      headers: { 'x-samyak-sanity-dryrun': '1' },
      body: { formType: 'EXPENSE', realEmail: 'mmittal2000@gmail.com', payload: { sanityDryRun: true } }
    }),
    req('/api/v1133/view-as/directory', {
      browser: true, originKey: '', headers: { 'x-samyak-real-user': 'mmittal2000@gmail.com' }
    })
  ]);
  rec('LIVE', 'Unauthenticated POST (401) & Post-Auth Header/Body Spoof Lock (403 IDENTITY_SPOOF_BLOCKED_V12138)',
    unauthPost.status === 401 &&
    spoofHeaderPost.status === 403 && spoofHeaderPost.j && spoofHeaderPost.j.code === 'IDENTITY_SPOOF_BLOCKED_V12138' &&
    spoofBodyPost.status === 403 && /Spoofed realEmail blocked/i.test(String(spoofBodyPost.j && spoofBodyPost.j.error || '')) &&
    (spoofRealHdr.status === 401 || spoofRealHdr.status === 403),
    `unauthPost=${unauthPost.status} spoofHdr=${spoofHeaderPost.status}(${spoofHeaderPost.j && spoofHeaderPost.j.code}) spoofBody=${spoofBodyPost.status}(${spoofBodyPost.j && spoofBodyPost.j.error}) noOriginHdr=${spoofRealHdr.status}`
  );

  // 3. Zero-Hold 400 validation rejections + validationHoldCount === 0 (dry-run; middleware rejects before any save)
  const tinyPng = 'data:image/png;base64,' + Buffer.alloc(900, 7).toString('base64');
  const [badId, badCourse, tinyUpload, zhStatus, canonCourses, truthStatus] = await Promise.all([
    req('/api/v735/forms/submit', {
      method: 'POST', cookie: cmd,
      body: { formType: 'DUE_RECEIPT', payload: { enrolmentId: '2606-21954', studentName: 'Probe Mismatch Name', branch: 'JK - Kathua - Shivpora Lane', paidNowRs: 2000, sanityDryRun: true } }
    }),
    req('/api/v735/forms/submit', {
      method: 'POST', cookie: cmd,
      body: { formType: 'NEW_ADMISSION', payload: { course: 'Quantum Basket Weaving 999', studentName: 'Probe Sanity', branch: 'RJ - Jaipur - Gopalpura', sanityDryRun: true } }
    }),
    req('/api/v735/forms/submit', {
      method: 'POST', cookie: cmd,
      body: { formType: 'DUE_RECEIPT', payload: { enrolmentId: '2609-21954', studentName: 'Riya', paymentScreenshotDataUrl: tinyPng, sanityDryRun: true } }
    }),
    req('/api/v12137/forms/zero-hold/status', { cookie: cmd }),
    req('/api/v12137/courses/canonical', { cookie: cmd }),
    req('/api/v12136/truth/status', { cookie: cmd })
  ]);

  rec('LIVE', 'Zero-Hold 400 rejections (ID/Name mismatch, unlisted course, <8KB upload)',
    badId.status === 400 && badId.j && badId.j.code === 'STUDENT_ID_NAME_MISMATCH_V12137' &&
    badCourse.status === 400 && badCourse.j && badCourse.j.code === 'UNLISTED_COURSE_V12137' &&
    tinyUpload.status === 400 && tinyUpload.j && tinyUpload.j.code === 'UPLOAD_TOO_SMALL_V12137',
    `idMismatch=${badId.status}:${badId.j && badId.j.code} unlistedCourse=${badCourse.status}:${badCourse.j && badCourse.j.code} tiny=${tinyUpload.status}:${tinyUpload.j && tinyUpload.j.code}`
  );
  rec('LIVE', 'Zero-Hold live status (validationHoldCount === 0, canon >= 397, outboxPending30d === 0)',
    zhStatus.status === 200 && zhStatus.j && zhStatus.j.validationHoldCount === 0 && zhStatus.j.canonicalCourseCount >= 397 &&
    canonCourses.status === 200 && canonCourses.j && canonCourses.j.count >= 397 &&
    truthStatus.status === 200 && truthStatus.j && truthStatus.j.outboxPending30d === 0,
    `holds=${zhStatus.j && zhStatus.j.validationHoldCount} canon=${canonCourses.j && canonCourses.j.count} outboxPending30d=${truthStatus.j && truthStatus.j.outboxPending30d}`
  );

  // 4. Digital Fee Receipt still PAUSED (403 even for CMD)
  const [dfrGen, dfrVerify, payCfg] = await Promise.all([
    req('/api/v12132/receipts/generate', { method: 'POST', cookie: cmd, body: { amountRs: 1000, sanityDryRun: true } }),
    req('/verify-receipt/SMYK-REGRESSION-PROBE', { cookie: cmd }),
    req('/api/v12137/pay/config', { cookie: cmd, browser: true })
  ]);
  rec('LIVE', 'Digital Fee Receipt hard PAUSED (403 even for CMD)',
    dfrGen.status === 403 && dfrGen.j && dfrGen.j.disabledByCmd === true &&
    dfrVerify.status === 403 && dfrVerify.j && dfrVerify.j.disabledByCmd === true &&
    payCfg.status === 200 && payCfg.j && payCfg.j.digitalFeeReceiptGenerator === 'PAUSED',
    `generate=${dfrGen.status} verify=${dfrVerify.status} flag=${payCfg.j && payCfg.j.digitalFeeReceiptGenerator}`
  );

  // 5. Girish Partner isolation (403 on CMD / Brand-Owned / HR targets)
  const dirG = await req('/api/v1133/view-as/directory?limit=250', { cookie: girish, browser: true });
  const partnerStaff = (dirG.j && dirG.j.staffDirectory) || [];
  const pTarget = partnerStaff[0] && partnerStaff[0].email;
  const [pvPartner, pvCmd, pvBo, pvHr] = await Promise.all([
    pTarget ? req('/api/v1133/view-as/preview', { method: 'POST', cookie: girish, browser: true, body: { targetEmail: pTarget, viewAsRole: 'Partner' } }) : Promise.resolve({ status: 0 }),
    req('/api/v1133/view-as/preview', { method: 'POST', cookie: girish, browser: true, headers: { 'x-samyak-sanity-dryrun': '1' }, body: { targetEmail: 'mmittal2000@gmail.com' } }),
    req('/api/v1133/view-as/preview', { method: 'POST', cookie: girish, browser: true, headers: { 'x-samyak-sanity-dryrun': '1' }, body: { targetEmail: 'gangwalkarishma59@gmail.com', viewAsRole: 'Counselor' } }),
    req('/api/v1133/view-as/preview', { method: 'POST', cookie: girish, browser: true, headers: { 'x-samyak-sanity-dryrun': '1' }, body: { targetEmail: 'rklodi95@gmail.com' } })
  ]);
  rec('LIVE', 'Girish Partner isolation (Partner target 200; CMD / Brand-Owned / HR 403)',
    dirG.status === 200 && partnerStaff.length > 0 && pvPartner.status === 200 && pvCmd.status === 403 && pvBo.status === 403 && pvHr.status === 403,
    `dirCount=${partnerStaff.length} partnerPreview=${pvPartner.status} cmd=${pvCmd.status} brandOwned=${pvBo.status} hr=${pvHr.status}`
  );

  // 6. Night Curfew & Admin Hub Config RBAC (200 CMD / 403 Counselor + Curfew-exempt Girish)
  const [curfewStatus, cnsProgress, cfgCmd, cfgCns, cfgGirish] = await Promise.all([
    req('/api/v12137/platform/curfew-status', { cookie: cmd, browser: true }),
    req('/api/v12137/progress/me', { cookie: counselor, browser: true, headers: { 'x-samyak-sanity-dryrun': '1' } }),
    req('/api/v12137/platform/config', { cookie: cmd, browser: true }),
    req('/api/v12137/platform/config', { cookie: counselor, browser: true, headers: { 'x-samyak-sanity-dryrun': '1' } }),
    req('/api/v12137/platform/config', { cookie: girish, browser: true, headers: { 'x-samyak-sanity-dryrun': '1' } })
  ]);
  const curfewActive = Boolean(curfewStatus.j && curfewStatus.j.enabled && curfewStatus.j.inWindow);
  const curfewOk = curfewActive
    ? (cnsProgress.status === 403 && cnsProgress.j && cnsProgress.j.code === 'NIGHT_CURFEW')
    : (cnsProgress.status === 200);
  const girishRbacOk = cfgGirish.status === 403 && /Admin Hub controls/i.test(String(cfgGirish.j && cfgGirish.j.error || ''));
  rec('LIVE', 'Night Curfew enforcement & Admin Hub Config RBAC (CMD 200 / Counselor & Girish 403)',
    curfewStatus.status === 200 && curfewOk &&
    cfgCmd.status === 200 && cfgCmd.j && cfgCmd.j.config && cfgCmd.j.config.curfew &&
    cfgCns.status === 403 && girishRbacOk,
    `istHour=${curfewStatus.j && curfewStatus.j.istHour} inWindow=${curfewActive} counselorProgress=${cnsProgress.status}(${cnsProgress.j && cnsProgress.j.code || 'ok'}) cfgCmd=${cfgCmd.status} cfgCounselor=${cfgCns.status} cfgGirish=${cfgGirish.status}(rbac=${girishRbacOk})`
  );

  // 7. Parity Endpoints (/api/health/parity, /api/health/student-fee-parity, /api/v12132/cash/ssot)
  const parity = await req('/api/health/parity', { cookie: cmd });
  let feeParity = await req('/api/health/student-fee-parity', { cookie: cmd });
  if (feeParity.status === 503) {
    await new Promise(r => setTimeout(r, 2500));
    feeParity = await req('/api/health/student-fee-parity', { cookie: cmd });
  }
  const cashSsot = await req('/api/v12132/cash/ssot', { cookie: cmd });
  rec('LIVE', 'Parity & SSOT endpoints (/api/health/parity ok, student-fee-parity driftedCount === 0, cash/ssot ok)',
    parity.status === 200 && parity.j && parity.j.ok === true && parity.j.intraPortalParity && parity.j.intraPortalParity.zeroSplitBrain === true &&
    feeParity.status === 200 && feeParity.j && feeParity.j.ok === true && feeParity.j.driftedCount === 0 && feeParity.j.maxRupeeDiff === 0 &&
    cashSsot.status === 200 && cashSsot.j && cashSsot.j.ok === true,
    `parityOk=${parity.j && parity.j.ok} drifted=${feeParity.j && feeParity.j.driftedCount} maxRupeeDiff=${feeParity.j && feeParity.j.maxRupeeDiff} stale=${Boolean(feeParity.j && feeParity.j.staleSnapshot)} cashSsot=${cashSsot.status}`
  );

  // 8. Live Kanha Brain (Devanagari + Digital Marketing Fee/Duration + Open Vertex Gemini + Zero canned string)
  const [kDeva, kDm, kOpen] = await Promise.all([
    req('/api/v12115/kanha/ask', { method: 'POST', cookie: cmd, browser: true, body: { query: 'फ्रेंचाइजी लीड्स कहां पर है' } }),
    req('/api/v12115/kanha/ask', { method: 'POST', cookie: cmd, browser: true, body: { query: 'Digital Marketing course ki fee aur duration kya hai?' } }),
    req('/api/v12115/kanha/ask', { method: 'POST', cookie: cmd, browser: true, body: { query: 'Which daily counseling habit improves student admissions without offering any demos?' } })
  ]);
  const noCanned = (r) => r && r.reply && !/Admin Governance Hub active hai/i.test(r.reply);
  rec('LIVE', 'Kanha Brain: Devanagari, Digital Marketing Fee/Duration, Open Vertex Gemini & zero canned string',
    kDeva.status === 200 && kDeva.j && kDeva.j.ok && noCanned(kDeva.j) && kDeva.j.reply.length > 10 &&
    kDm.status === 200 && kDm.j && kDm.j.ok && /(17,500|22,500)/.test(kDm.j.reply) && /3\.5|Month/i.test(kDm.j.reply) && noCanned(kDm.j) &&
    kOpen.status === 200 && kOpen.j && kOpen.j.ok && kOpen.j.metrics && /gemini/i.test(String(kOpen.j.metrics.llmProvider || '')) && kOpen.j.reply.length > 20 && noCanned(kOpen.j),
    `deva=${kDeva.status}(action=${kDeva.j && kDeva.j.action && kDeva.j.action.targetTab || kDeva.j && kDeva.j.source || 'ok'}) dm=${kDm.status} open=${kOpen.status}(llm=${kOpen.j && kOpen.j.metrics && kOpen.j.metrics.llmProvider})`
  );

  // 9. Live Shell v2 HTML & CDN asset parity (no duplicate hooks, VER=12139, frameless #s137KanhaStage, [data-k2-panel="gifts"])
  const [liveHtml, liveShellJs, liveShellCss] = await Promise.all([
    req('/', { cookie: cmd, browser: true }),
    req('/portal-cdn/v260/samyak-shell-v2.js?v=12140', { browser: true }),
    req('/portal-cdn/v260/samyak-shell-v2.css?v=12140', { browser: true })
  ]);
  const liveShellRefs = (liveHtml.txt.match(/samyak-shell-v2\.js\?v=12140/g) || []).length;
  const liveBansuriDup = (liveHtml.txt.match(/smyk12118GreenBenchmarkBar|smyk1110BansuriBar/g) || []).length;
  rec('LIVE', 'Live HTML & Shell v2 CDN invariants (single Bansuri hook, VER=12140, #s137KanhaStage, gifts panel)',
    liveHtml.status === 200 && liveShellRefs === 1 && liveBansuriDup === 0 &&
    liveShellJs.status === 200 && /var\s+VER\s*=\s*'12140'/.test(liveShellJs.txt) && /data-k2-panel="gifts"/.test(liveShellJs.txt) &&
    liveShellCss.status === 200 && /#s137KanhaStage/.test(liveShellCss.txt) && /border-radius:\s*0\s*!important/.test(liveShellCss.txt),
    `html=${liveHtml.status}(refs=${liveShellRefs},dupBansuri=${liveBansuriDup}) js=${liveShellJs.status} css=${liveShellCss.status}`
  );

  // 9b. v12.1.40 Cross-View Single-Definition SSOT (Home = Partners = Masters = Students = Leads)
  const [xv, myToday, rolePulse, partnersHub, masters, stuAct, leadsAll, franPg] = await Promise.all([
    req('/api/v12140/cross-view/ssot?nocache=1', { cookie: cmd, browser: true }),
    req('/api/v1063/my-today?email=mmittal2000%40gmail.com', { cookie: cmd, browser: true, headers: { 'x-samyak-user-email': 'mmittal2000@gmail.com' } }),
    req('/api/v1110/role-pulse?email=mmittal2000%40gmail.com&realEmail=mmittal2000%40gmail.com', { cookie: cmd, browser: true, headers: { 'x-samyak-user': 'mmittal2000@gmail.com', 'x-samyak-real-user': 'mmittal2000@gmail.com' } }),
    req('/api/v12128/partners/hub', { cookie: cmd, browser: true }),
    req('/api/v12135/partners/masterdata', { cookie: cmd, browser: true }),
    req('/api/v70/students?cohort=ACTIVE_7180&branch=ALL&pageSize=50&page=1&nocache=1', { cookie: cmd, browser: true }),
    req('/api/v70/leads?queue=ALL&branch=ALL&pageSize=25&page=1&nocache=1', { cookie: cmd, browser: true }),
    req('/api/v854/franchise-leads/pg-page?bucket=ALL_9429&pageSize=10&nocache=1', { cookie: cmd, browser: true })
  ]);
  const X = (xv.j) || {};
  const xa = X.approvals || {}; const xc = (X.cashDues || {}).cash || {}; const xce = X.centers || {}; const xs = X.students || {}; const xf = X.franchiseLeads || {}; const xl = X.studentLeads || {};
  const mtCards = (myToday.j && myToday.j.cards) || [];
  const mtCash = mtCards.find(c => c.id === 'CMD_NETWORK_CASH') || {};
  const mtAppr = mtCards.find(c => c.id === 'CMD_PENDING_APPROVALS') || {};
  const rpNums = (rolePulse.j && (rolePulse.j.numbers || (rolePulse.j.pulse && rolePulse.j.pulse.numbers))) || [];
  const rpCash = rpNums.find(n => n.id === 'cmd_dues_cash') || {};
  const ph = partnersHub.j || {}; const phSc = ph.statusCounts || {};
  const crossOk = Boolean(
    xv.status === 200 && X.ok &&
    Number.isFinite(xa.cmdApprovalsPending) && Number(mtAppr.count) === xa.cmdApprovalsPending &&
    xc.roundedRs != null && mtCash.displayValue === xc.display && rpCash.value === xc.display &&
    xce.partnersTotal === (xce.pills.ACTIVE + xce.pills.HOLD + xce.pills.CLOSED + (xce.pills.OTHER || 0)) && xce.liveCenters === xce.brandOwnedHubs + xce.pills.ACTIVE &&
    phSc.All === xce.partnersTotal && phSc.Active === xce.pills.ACTIVE && phSc.Hold === xce.pills.HOLD && phSc.Closed === xce.pills.CLOSED &&
    masters.j && masters.j.count === xce.mastersTotal &&
    stuAct.j && stuAct.j.pillsV12140 && stuAct.j.pillsV12140.activeCohort === xs.activeCohort && stuAct.j.totalMatched === xs.activeCohort && stuAct.j.totalIndexedUniverse === xs.allRecords &&
    leadsAll.j && leadsAll.j.countsByQueue && leadsAll.j.countsByQueue.ALL === xl.merittoTotal && leadsAll.j.countsByQueue.ADMISSIONS_2026 === xl.admissions2026.count &&
    franPg.j && franPg.j.bucketCounts && franPg.j.bucketCounts.ALL_9429 === xf.merittoLiveTotal && franPg.j.bucketCounts.UNIQUE_MERITTO_LINKED === xf.uniqueMerittoIdsLinked
  );
  rec('LIVE', 'v12.1.40 Cross-View SSOT parity (Approvals = My-Today; Network Cash = Custodian Cash; Partners = Masters = Home; Students & Leads exact PG pills)',
    crossOk,
    `approvals=${xa.cmdApprovalsPending}/myToday=${mtAppr.count} cash=${xc.display}/myToday=${mtCash.displayValue}/pulse=${rpCash.value} partners=${xce.partnersTotal}(${xce.pills && xce.pills.ACTIVE}/${xce.pills && xce.pills.HOLD}/${xce.pills && xce.pills.CLOSED}) hub=${phSc.All} masters=${masters.j && masters.j.count} live=${xce.liveCenters} students=${xs.activeCohort}/${stuAct.j && stuAct.j.totalMatched}/${xs.allRecords} leads=${xl.merittoTotal}/${leadsAll.j && leadsAll.j.countsByQueue && leadsAll.j.countsByQueue.ALL} adm26=${xl.admissions2026 && xl.admissions2026.count} fran=${xf.merittoLiveTotal}/${franPg.j && franPg.j.bucketCounts && franPg.j.bucketCounts.ALL_9429} linked=${xf.uniqueMerittoIdsLinked}`
  );

  // 9c. v12.1.41 Gate 151 — ₹0 MTD Revenue Parity + zero failed fee_receipts inserts on this instance
  const g151 = await req('/api/health/revenue-parity', { cookie: cmd, browser: true });
  const G = g151.j || {};
  const gMiss = G.missing || {};
  const gHealth = G.receiptWriteHealth || {};
  rec('LIVE', 'v12.1.41 Gate 151 ₹0 MTD Revenue Parity (v751 ⊆ fee_receipts after Tier-1/2/3 dedup) + failed receipt inserts = 0',
    g151.status === 200 && G.ok === true && G.pass === true && G.missingTotalRs === 0 && Number(gHealth.failed || 0) === 0,
    `status=${g151.status} missing=₹${G.missingTotalRs} (BO27 ₹${gMiss.BO27} · FR ₹${gMiss.FRANCHISE} · BO-outside-27 ₹${gMiss.BO_OUTSIDE_27}) cards BO27=₹${G.cardsMtdRs && G.cardsMtdRs.BO27} FR=₹${G.cardsMtdRs && G.cardsMtdRs.FRANCHISE} gapForms=${G.gapFormsUnconsolidated} receiptFailed=${gHealth.failed} lastCycle=${G.worker && G.worker.lastCycle ? G.worker.lastCycle.ranAtIst : 'none'}`
  );

  // 10. Public routes (/ccf, /verify-certificate/2604-21674, unauth /api/v990/jobs/catalog) & Child TTS endpoint
  const [pubCcf, pubCert, pubJobs, ttsJson] = await Promise.all([
    req('/ccf', { cookie: cmd, browser: true }),
    req('/verify-certificate/2604-21674', { cookie: cmd, browser: true }),
    req('/api/v990/jobs/catalog', { originKey: null, headers: { Origin: 'https://jobs.samyakinfotech.com' } }),
    req('/api/v12115/companion/speak?format=json', {
      method: 'POST', cookie: cmd, browser: true,
      body: { text: 'Radhe Radhe! Samyak One Portal aapki seva mein hai.', companion: 'kanha', lang: 'auto' }
    })
  ]);
  const ttsEngineStr = String((ttsJson.j && ttsJson.j.engine) || (ttsJson.headers && ttsJson.headers.get && ttsJson.headers.get('x-samyak-tts-engine')) || '');
  const ttsBytes = Number((ttsJson.j && ttsJson.j.audioBytes) || 0);
  const ttsEngineValid = /(gemini-2\.5-flash-tts|Chirp3-HD|Neural2)/i.test(ttsEngineStr) && !/gentle-bansuri-fallback/i.test(ttsEngineStr);
  rec('LIVE', 'Public routes (/ccf 200, /verify-certificate/2604-21674 200, unauth /api/v990/jobs/catalog 200) & Child TTS (>1KB real engine)',
    pubCcf.status === 200 && /html/i.test(pubCcf.txt) &&
    pubCert.status === 200 && /2604-21674/.test(pubCert.txt) &&
    pubJobs.status === 200 &&
    ttsJson.status === 200 && ttsJson.j && ttsJson.j.ok === true && ttsBytes > 1000 && ttsEngineValid,
    `ccf=${pubCcf.status} verifyCert=${pubCert.status} unauthJobs=${pubJobs.status} ttsStatus=${ttsJson.status} ttsBytes=${ttsBytes} ttsEngine=${ttsEngineStr}`
  );
}

(async () => {
  console.log(`\n=== SAMYAK PERMANENT REGRESSION SUITE (${STATIC_ONLY ? 'STATIC GATE-1' : 'FULL STATIC + LIVE READ-ONLY'}) ===`);
  runStaticSuite();
  if (!STATIC_ONLY) {
    await runLiveSuite();
  }
  const passed = results.filter(r => r.pass).length;
  const failed = results.filter(r => !r.pass).length;
  console.log(`\nSUMMARY: ${passed}/${results.length} PASSED, ${failed} FAILED, ${deferred.length} DEFERRED`);
  if (failed > 0) {
    for (const f of results.filter(r => !r.pass)) {
      console.error(`  FAIL -> [${f.group}] ${f.name}: ${f.detail}`);
    }
    process.exit(1);
  }
  process.exit(0);
})().catch((err) => {
  console.error('[FATAL]', err && err.stack ? err.stack : err);
  process.exit(1);
});
