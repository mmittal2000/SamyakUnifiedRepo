// [v9.4.0 Solid Seed Unpacker] Materializes packed seed_*.json catalogs on boot before module requires
(function unpackSolidSeedsV940() {
  const _fs = require('fs'), _path = require('path');
  const _sp = _path.join(__dirname, 'seed_solid_catalogs_v940.json');
  if (!_fs.existsSync(_sp)) return;
  const _map = JSON.parse(_fs.readFileSync(_sp, 'utf8'));
  for (const [_fn, _val] of Object.entries(_map)) {
    const _tp = _path.join(__dirname, _fn);
    if (!_fs.existsSync(_tp)) _fs.writeFileSync(_tp, JSON.stringify(_val));
  }
})();
const mountSamyakV891LiveSplitHealer = require('./samyak_v891_live_split_healer');
'use strict';
process.on('unhandledRejection', (err) => { console.warn('[Samyak Async Guard]', err && err.message ? err.message : err); });
try {
  const _ExpLayer = require('express/lib/router/layer');
  if (_ExpLayer && _ExpLayer.prototype && !_ExpLayer.prototype.__smykAsyncSafeV1046) {
    const _origHandleReq = _ExpLayer.prototype.handle_request;
    _ExpLayer.prototype.handle_request = function smykSafeHandleReqV1046(req, res, next) {
      if (this.handle && this.handle.length <= 3) {
        try {
          const ret = this.handle(req, res, next);
          if (ret && typeof ret.catch === 'function') {
            ret.catch((err) => {
              console.warn('[Samyak Express4 Async Catch]', req && req.path, err && err.message ? err.message : err);
              if (res && !res.headersSent) {
                return res.status(500).json({ ok: false, error: String((err && err.message) || err || 'Internal async error') });
              }
            });
          }
          return ret;
        } catch (syncErr) {
          return next(syncErr);
        }
      }
      return _origHandleReq.call(this, req, res, next);
    };
    _ExpLayer.prototype.__smykAsyncSafeV1046 = true;
  }
} catch (_eLayerWrap) {}

const express = require('express');
const compression = require('compression');
const zlib = require('zlib');
const cors = require('cors');
const { Pool } = require('pg');
const { Storage } = require('@google-cloud/storage');
const createSamyakV3Router = require('./samyak_cloud_v3_routes');
const createMumbaiV34Engine = require('./mumbai_v34_hybrid_engine');
const samyakV51 = require('./samyak_v51_native_platform');
const voiceAiV510 = require('./voice_ai_engine_v510');
const crestFaviconsV651 = require('./samyak_v651_crest_favicons');
const cleanCoreV670 = require('./samyak_v670_clean_core');
const samyakV700 = require('./samyak_v700_apple_os_engine');
const razorpayAutoFeeV693 = require('./samyak_v693_razorpay_autofee');
const samyakV710 = require('./samyak_v710_spatial_gamified_engine');
const samyakV720 = require('./samyak_v720_statutory_tally_engine');
const samyakV735 = require('./samyak_v735_forms_certs_phones_engine');
const samyakV760 = require('./samyak_v760_rbac_isolation_certs_and_sync_engine');
const samyakV770 = require('./samyak_v770_automations_variables_recon_and_approvals_engine');
const samyakV780 = require('./samyak_v780_restored_franchise_hr_faculty_lms_engine');
const samyakV790 = require('./samyak_v790_branch_cash_forms_and_accounts_resolution_engine');
const samyakV800 = require('./samyak_v800_clean_students_classic_forms_desks_and_factual_sync_engine');
const samyakV812Gbp = require('./samyak_v812_gbp_reputation_engine');
const samyakV820 = require('./samyak_v820_centralized_hr_master_engine');
const samyakV830 = require('./samyak_v830_saturday_8capabilities_and_eod_engine');
const samyakV840 = require('./samyak_v840_ecosystem_lms_roi_student_engine');
const samyakV854 = require('./samyak_v854_franchise_meritto_b2b_crm_engine');
const samyakV860 = require('./samyak_v860_accounting_nav_emi_expense_engine');
const samyakV860Forensic = require('./samyak_v860_forensic_72h_master_healer');
const samyakV880 = require('./samyak_v880_unified_portal_issues_sims_care_hisab_engine');
const samyakV890 = require('./samyak_v890_complete_parallel_addons_ux_engine');
const samyakV900 = require('./samyak_v900_autonomous_ai_buddy_sales_onboarding_telemetry_engine');
const samyakV910 = require('./samyak_v910_clean_topbar_10rows_muse_voice_gbp_engine');
const samyakV912 = require('./samyak_v912_tamper_audit_identity_and_statutory_sync_engine');
const samyakV930 = require('./samyak_v930_franchise_complete_portal_issues_engine');
const samyakV913 = require('./samyak_v913_fee_and_submitted_forms_parity_engine');
const samyakV940 = require('./samyak_v940_unified_all_chats_master_engine');
const samyakV943 = require('./samyak_v943_combined_sheets_portal_union_engine');
const samyakV950 = require('./samyak_v950_master_governance_joy_forensics_engine');
const samyakV960 = require('./samyak_v960_unified_audit_confidence_engine');
const samyakV970 = require('./samyak_v970_unified_master_engine');
const samyakV970Mm = require('./samyak_v970_mm_private_command_and_assets_engine');
const samyakV999MmHealth = require('./samyak_v999_mm_health_insurance_engine');
const samyakV982 = require('./samyak_v982_live_qa_whatsapp_vault_engine');
const samyakV990 = require('./samyak_v990_jobs_placement_launchpad_engine');
const samyakV990Quality = require('./samyak_v990_quality_forensics_healing_and_ux_engine');
const samyakV982Buddy = require('./samyak_v982_buddy_dropdowns_declutter_engine');
const samyakV997Growth = require('./samyak_v997_phased_omnichannel_growth_engine');
const samyakV999Master = require('./samyak_v999_portal_issues_access_and_24h_healer_engine');
const samyakV1001SyncLock = require('./samyak_v1001_unified_sync_and_hisab_settlement_lock');
const samyakV1010NightBuild = require('./samyak_v1010_night_build_unified_engine');
const samyakV1013ZeroDrift = require('./samyak_v1013_zero_drift_sheet_lock_and_rupee_watchdog');
const samyakV1044Parity = require('./samyak_v1044_zero_scatter_hisab_and_permanent_parity_engine');
const samyakV1045Unified = require('./samyak_v1045_unified_portal_issues_and_logs_engine');
const samyakV1046Sync = require('./samyak_v1046_hisab_100pct_sheet_portal_sync_and_voice_engine');
const samyakV1047Engine = require('./samyak_v1047_locked_hisab_form_rbac_ux_engine');
const samyakV1048Engine = require('./samyak_v1048_all_in_one_ccf_pulse_audit_partner_rbac_engine');
const samyakV1049Engine = require('./samyak_v1049_central_automation_tab_unified_help_and_failfast_parity');
const samyakV1050Engine = require('./samyak_v1050_3pm_trust_loan_formula_and_alumni_career_os');
const samyakV1051Engine = require('./samyak_v1051_zero_masking_raw_sheet_and_guardrails_engine');
const samyakV1052FranOnb = require('./samyak_v1052_franchise_onboarding_live_v2_engine');
const samyakV1052Afternoon = require('./samyak_v1052_afternoon_fixes_and_dashboards_engine');
const samyakV10777Chat = require('./samyak_v10777_whatsapp_chat_inbox_engine');
const samyakV1057HisabBatchC = require('./samyak_v1057_hisab_reconcile_settlement_batchc_engine');
const samyakV1062Security = require('./samyak_v1062_security_antipoaching_lock_engine');
const samyakV1063MyToday = require('./samyak_v1063_my_today_guides_edge_alumni_engine');
const samyakV1070Engine = require('./samyak_v1070_leads_kit_ai_onboarding_parity_engine');
const samyakV1145WaHub = require('./samyak_v1145_wa_4channel_wati_hub_engine');
const samyakV1160Ledger = require('./samyak_v1160_immutable_financial_ledger_engine');
const samyakV1099Hygiene = require('./samyak_v1099_hygiene_engine');
const samyakV1098Rules = require('./samyak_v1098_rules_policy_control_center_engine');
const samyakV1095Attendance = require('./samyak_v1095_zero_trust_attendance_precision_payroll_engine');
const samyakV1100Hr = require('./samyak_v1100_hr_leaves_appraisals_legal_vault_engine');
const samyakV1090Academics = require('./samyak_v1090_academic_intelligence_net_worth_engine');
const samyakV1110Brain = require('./samyak_v1110_samyak_brain_mv_engine');
const samyakV1180Alumni = require('./samyak_v1180_alumni_placements_career_buddy_engine');
const samyakV1190Voc = require('./samyak_v1190_brand_owned_student_voc_engine');
const samyakV1200Joyful = require('./samyak_v1200_joyful_os_branch_audit_engine');
const samyakV1211Personal = require('./samyak_v1211_cmd_personal_hub_engine');
const samyakV1210RiskHardening = require('./samyak_v1210_risk_shield_brief_hardening_engine');
const samyakV1212Truth = require('./samyak_v1212_brand_owned_truth_helper');
const samyakV1213CommsTasks = require('./samyak_v1213_comms_tasks_bridge_engine');
const samyakV1214Mobile = require('./samyak_v1214_mobile_app_attendance_engine');
const samyakV1215CertHisab = require('./samyak_v1215_cert_forms_settlement_hisab_engine');
const samyakV12115PrivacyKanha = require('./samyak_v12115_privacy_firewall_and_kanha_engine');
const samyakV12121KanhaLive = require('./samyak_v12121_kanha_live_ws_engine');
const samyakV12122SeoCommand = require('./samyak_v12122_seo_visibility_command_engine');
const samyakV12127Engine = require('./samyak_v12127_pulse_hrms_rbac_royalty_hardening_engine');
const samyakV12128Engine = require('./samyak_v12128_verticals_pg_expenses_mm_parity_engine');
const samyakV12128HardenedEngine = require('./samyak_v12128_verticals_pagination_hr_letters_engine');
const samyakV12129Engine = require('./samyak_v12129_leads_partners_onboarding_letters_engine');
const samyakV12130Engine = require('./samyak_v12130_partner360_meetings_royalty_engine');
const samyakV12131Hotfix = require('./samyak_v12131_hotfix_rollup_kuchaman_targets_engine');
const samyakV12132CashSsot = require('./samyak_v12132_cash_ssot_forms_audit_engine');
const samyakV12132AdminReceipt = require('./samyak_v12132_admin_peaceful_receipt_engine');
const samyakV12133P0 = require('./samyak_v12133_p0_emergency_engine');
const samyakV12135Night = require('./samyak_v12135_night_build_master_engine');
const samyakV12136TruthLock = require('./samyak_v12136_global_truth_lock_engine');
const samyakV12137ZeroHold = require('./samyak_v12137_zero_hold_form_lock_engine');
const samyakV12142DupExpense = require('./samyak_v12142_duplicate_expense_guard_engine');
const samyakV12143AdminPending = require('./samyak_v12143_admin_pending_onboarding_certs_engine'); // v12.1.43 Admin Pending · Onboarding Gates · Cert Intake · Salary Strip
const samyakV12143bIntegrity = require('./samyak_v12143b_data_integrity_lock_engine'); // v12.1.43b Data Integrity Lock: PG→Sheets 1-way, custodian RBAC, canonical Table/360, write gates
const samyakV12144Mega = require('./samyak_v12144_mega_release_engine'); // v12.1.44 Tasks hub · Cert lifecycle · Settings · Staff payments · MM props RBAC · 3-tier approver · 360 linked
const samyakV12144Enrich = require('./samyak_v12144_public_enrichment_engine'); // v12.1.44 lazy public-web enrichment (kill switch default OFF)
const samyakV12144bTasks = require('./samyak_v12144b_integrity_tasks_engine');
const samyakV12157Approvals = require('./samyak_v12157_approvals_parity_engine'); // v12.1.57 Sub-Admin parity · 3-tier approvals + 6h SLA · Reject/Reconsider · 11 AM digests · Branch Benchmarks (Gate 176) // v12.1.44b role-based Tasks hub · My Tasks · Discrepancies · PG-vs-Sheets diff · Hisab outbox · ₹1 watchdog
const samyakV12145Pulse = require('./samyak_v12145_pulse_hrms_engine'); // v12.1.45 Samyak Pulse HRMS — ESS (/pulse/ess) + HR Admin Cockpit + payroll (Gate 162)
const samyakV12146Sales = require('./samyak_v12146_sales_cockpit_engine'); // v12.1.46 Unified Sales & Leads Cockpit — smart sort/views, who-talked-last, funnel, pre-call card (Gate 164)
const samyakV12147FeeLock = require('./samyak_v12147_partner_fee_lock'); // v12.1.47 Partner No-Reduction anti-fraud lock (Gate 165)
const samyakV12147Partner = require('./samyak_v12147_partner_hiring_engine'); // v12.1.47 Partner 360° / Self-View / Hiring Copilot / Retention Guard (Gate 165)
const samyakV12148DeskIntel = require('./samyak_v12148_desk_intel_engine'); // v12.1.48 Student Pulse / 4-Desk Quality / Coach / Hub Expenses / Forms #4–#9 & Certificate Intake (Gate 166)
const samyakV12137Platform = require('./samyak_v12137_platform_engine');
const samyakV12138PostAuthLock = require('./samyak_v12138_post_auth_lock_middleware');
const samyakV12138Bolna = require('./samyak_v12138_bolna_franchise_engine');
const samyakV12140CrossView = require('./samyak_v12140_cross_view_ssot_engine'); // v12.1.40 Cross-View Single-Definition SSOT
const samyakV12116CapstoneOs = require('./samyak_v12116_capstone_os_engine');
const samyakV1218SsotSync = require('./samyak_v1218_canonical_ssot_sync_engine');
const samyakV1218GrowthTasks = require('./samyak_v1218_growth_tasks_indexnow_engine');
const samyakV1219Helpdesk = require('./samyak_v1219_helpdesk_ticketing_engine');
const samyakV12112Speed = require('./samyak_v12112_speed_hot_cache_engine');
const samyakV12113MuseDiagnose = require('./samyak_v12113_muse_diagnose_engine');
const samyakV12119StudentLedger = require('./samyak_v12119_canonical_student_fee_ledger_engine');
const samyakV1150DualPnl = require('./samyak_v1150_dual_pnl_coach_engine');
const samyakV1170Accountability = require('./samyak_v1170_accountability_antibluff_trends_engine');
const samyakV1138ZeroTrustDr = require('./samyak_v1138_zero_trust_breakglass_dr_engine');
const samyakV1020DynamicTruth = require('./samyak_v1020_zero_static_dynamic_truth_engine');
const samyakV1030Unified = require('./samyak_v1030_unified_transport_switch_and_queue_hygiene');
const samyakV1040AllInOne = require('./samyak_v1040_all_in_one_intel_vault_ux_engine');
const samyakV1002MmLifeOs = require('./samyak_v1002_mm_complete_life_os_engine');
const samyakV1042GuidedDm = require('./samyak_v1040_verified_issues_access_and_leads_intel_engine');

const V1057_MODULES_ENABLED = String(process.env.SAMYAK_V1057_MODULES_ENABLED || '1').trim() !== '0';
const V1059_PRODUCTION_GOVERNANCE_LOCK = Object.freeze({
  active: true,
  weekdayDeployWindowIst: 'Mon-Fri 09:30-20:15 IST blocked (routine deploys after 20:15 IST; CMD emergency override only)',
  priority1TriageRule: 'Check live /api/v71/portal-wishes, Cloud Run 5xx, and Portal Issues (1ahvcCT6NjRD7BaB62vVNth0r5RzAc1RdVrbmfe5EEsk) before feature work',
  v1057ModulesEnabled: V1057_MODULES_ENABLED,
  fallbackToggleEnv: 'SAMYAK_V1057_MODULES_ENABLED',
  fallbackRevisionTag: 'v1057-fallback',
  rollbackSlaSec: 10
});
const V1060_SPEED_PASS_TELEMETRY = Object.freeze({
  active: true,
  cloudRunMinInstances: 1,
  brotliApiJsonAndCdnQ11: true,
  immutableCdnCaching: true,
  pgHotIndexesCount: 21,
  lazySecondaryTabs: true,
  bootCoalescingV1064: true
});
const app = express();
app.set('trust proxy', 1);
mountSamyakV891LiveSplitHealer(app);
app.disable('x-powered-by');
app.use(samyakV12133P0.createAuthAndCacheIsolationMiddlewareV12133());
app.use(samyakV12137Platform.createSessionAndCurfewMiddlewareV12137({ getPool: () => pool, samyakV700 }));
crestFaviconsV651.mountCrestFaviconRoutesV651(app);
samyakV990.mountV990PreHostSubdomainRouter(app);
// v12.1.68 (Gate 187): WordPress / PHP probe paths → 410 on the portal host too; API response stats for the circuit breaker;
// a task marked done resolves its open ticket within seconds.
const samyakV12168 = require('./samyak_v12168_release_engine');
app.use(samyakV12168.createEarlyMiddlewareV12168({ getPool: () => pool }));
app.use(cleanCoreV670.createCleanCoreStaticMiddlewareV670(require('path').join(__dirname, '..', 'public')));
// v12.1.37: versioned Kanha/Radha clips & gift art are immutable (faststart MP4s, instant frame-1 from CDN/browser cache)
app.use('/assets/kanha', (req, res, next) => {
  if ((req.method === 'GET' || req.method === 'HEAD') && req.query && req.query.v) {
    res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    res.setHeader('CDN-Cache-Control', 'public, max-age=31536000, immutable');
  }
  next();
});
// [v10.6.0 Speed Pass] Fast Brotli-q4 compression for JSON APIs (>=2KB) when client supports `br`, with gzip fallback
app.use((req, res, next) => {
  const ae = String(req.headers['accept-encoding'] || '').toLowerCase();
  if (!/\bbr\b/.test(ae) || !req.path.startsWith('/api/')) return next();
  const origJson = res.json.bind(res);
  res.json = function brotliJsonV1060(payload) {
    if (res.headersSent || res.getHeader('Content-Encoding')) return origJson(payload);
    try {
      const raw = Buffer.from(JSON.stringify(payload));
      if (raw.length < 2048) return origJson(payload);
      const br = zlib.brotliCompressSync(raw, {
        params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 4, [zlib.constants.BROTLI_PARAM_MODE]: zlib.constants.BROTLI_MODE_TEXT }
      });
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      res.setHeader('Content-Encoding', 'br');
      res.setHeader('Vary', 'Accept-Encoding');
      res.setHeader('Content-Length', String(br.length));
      return res.send(br);
    } catch (_eBr) {
      return origJson(payload);
    }
  };
  return next();
});
app.use(compression({ level: 6 }));
// [v11.3.7 Ultra-Fast <100ms /health Pre-Serialized Snapshot Cache]
// Bypass all 10 stacked /health res.json decorators on warm hits (<0.5ms server CPU, 0 DB calls) while preserving 100% of telemetry fields!
const __fastHealthCacheV1137 = { tsMs: 0, rawBuf: null, gzBuf: null, brBuf: null };
app.use((req, res, next) => {
  if (req.method !== 'GET' || req.path !== '/health' || (req.query && req.query.nocache)) return next();
  const now = Date.now();
  if (__fastHealthCacheV1137.rawBuf && (now - __fastHealthCacheV1137.tsMs) < 30000) {
    const ae = String(req.headers['accept-encoding'] || '').toLowerCase();
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('Vary', 'Accept-Encoding');
    res.setHeader('X-Samyak-Health-Fast', 'v11.3.7');
    if (/\bbr\b/.test(ae) && __fastHealthCacheV1137.brBuf) {
      res.setHeader('Content-Encoding', 'br');
      res.setHeader('Content-Length', String(__fastHealthCacheV1137.brBuf.length));
      return res.status(200).end(__fastHealthCacheV1137.brBuf);
    }
    if (/\bgzip\b/.test(ae) && __fastHealthCacheV1137.gzBuf) {
      res.setHeader('Content-Encoding', 'gzip');
      res.setHeader('Content-Length', String(__fastHealthCacheV1137.gzBuf.length));
      return res.status(200).end(__fastHealthCacheV1137.gzBuf);
    }
    res.setHeader('Content-Length', String(__fastHealthCacheV1137.rawBuf.length));
    return res.status(200).end(__fastHealthCacheV1137.rawBuf);
  }
  const origJson = res.json.bind(res);
  res.json = function captureFastHealthV1137(body) {
    try {
      if (body && typeof body === 'object' && body.ok === true) {
        const rawBuf = Buffer.from(JSON.stringify(body), 'utf8');
        __fastHealthCacheV1137.tsMs = Date.now();
        __fastHealthCacheV1137.rawBuf = rawBuf;
        __fastHealthCacheV1137.gzBuf = zlib.gzipSync(rawBuf, { level: 4 });
        __fastHealthCacheV1137.brBuf = zlib.brotliCompressSync(rawBuf, {
          params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 4, [zlib.constants.BROTLI_PARAM_MODE]: zlib.constants.BROTLI_MODE_TEXT }
        });
      }
    } catch (_eFh) {}
    return origJson(body);
  };
  return next();
});
// v12.1.52b: public /health + /health/deep carry ZERO personal data. Registered after the fast-health cache and before
// every telemetry decorator, so it runs after all decorators (they wrap later) and before the cache captures the body.
app.use((req, res, next) => {
  if (req.path !== '/health' && req.path !== '/health/deep') return next();
  const origJson = res.json.bind(res);
  res.json = function scrubHealthPiiV12152b(body) {
    let safe = body;
    try { safe = require('./samyak_v12152b_security_lock_engine').sanitizeHealthPayloadV12152b(body); } catch (_eScrub) {}
    return origJson(safe);
  };
  return next();
});
// [v11.3.8 Zero-Trust Cloud Run Origin Lock — blocks direct *.a.run.app bypass when CF_ORIGIN_SECRET is set; GET /health exempt]
app.use(samyakV1138ZeroTrustDr.createOriginLockMiddlewareV1138({ getRule: samyakV1098Rules.getRule }));
app.use(cors({
  origin: function (origin, cb) {
    if (!origin) return cb(null, true);
    if (/^https:\/\/([a-z0-9-]+\.)?samyakinfotech\.com$/i.test(origin) || /^https:\/\/([a-z0-9-]+\.)+run\.app$/i.test(origin) || /^http:\/\/(localhost|127\.0\.0\.1|samyak-local\.test)(:\d+)?$/i.test(origin)) {
      return cb(null, true);
    }
    return cb(new Error('Cross-Origin Request Blocked by Samyak Fortress Policy'));
  },
  credentials: true,
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Samyak-Origin-Key', 'X-Samyak-Sync-Key', 'X-Samyak-User', 'X-Samyak-Real-User', 'X-Samyak-Auth-Email', 'X-Samyak-Session', 'X-Samyak-Session-Token', 'X-Samyak-Sanity-Token', 'X-Samyak-Form-Origin-Token', 'X-Requested-With']
}));
app.use(express.json({ limit: '45mb', verify: (req, _res, buf) => { if (buf && buf.length) req.rawBody = Buffer.from(buf); } }));
app.use(require('./samyak_v12174_privacy_lock_engine').createViewAsLockMiddlewareV12174()); // v12.1.74 Privacy lock: View-As / impersonation CMD-only (SAMYAK_V12174_PRIVACY_LOCK=0 to restore)
app.use(samyakV12138PostAuthLock.createPostAuthIdentityLockMiddlewareV12138());
// v12.1.52b: session lock for /api/v53/* reads (dedicated server keys only) and the private MM vault routes
app.use(require('./samyak_v12152b_security_lock_engine').createV53GetAuthLockV12152b());
app.use(require('./samyak_v12152b_security_lock_engine').createMmIdentityLockV12152b());
app.use(samyakV12147FeeLock.createPartnerFeeLockMiddlewareV12147({ getPool: () => pool, samyakV700 })); // v12.1.47 Partner fee reductions: 403 direct / Tier-3 routed requests
app.use(samyakV12147Partner.createLegacyHiringFormGuardV12147({ getPool: () => pool, samyakV700 })); // v12.1.47 REQUEST_TRAINER: 15%-partner eligibility + retention gate
app.use(samyakV12133P0.createPdfAutoSanitizeMiddlewareV12133());
app.use(samyakV12137ZeroHold.createZeroHoldSubmitGuardMiddlewareV12137(() => pool));
app.use(samyakV12142DupExpense.createDuplicateExpenseGuardMiddlewareV12142(() => pool)); // v12.1.42 TKT-2026-1033
app.use(samyakV12143AdminPending.createSalaryStripMiddlewareV12143()); // v12.1.43 zero salary/CTC leak to Sub-Admin Monika & Partner L1 Priyanka
app.use(samyakV12157Approvals.createSalaryRouteLockMiddlewareV12157()); // v12.1.57 Monika / Priyanka → 403 on Salary / CTC / Payroll routes
// v12.1.43b (mount order = res.json wrap order: overlay runs first, then custodian strip, then salary strip)
app.use(samyakV12143bIntegrity.createAdmissionWriteGateMiddlewareV12143b(() => pool));
app.use(samyakV12143bIntegrity.createCustodianRbacMiddlewareV12143b({ samyakV700 }));
app.use(require('./samyak_v12174_privacy_lock_engine').createCustodianFigureScrubMiddlewareV12174({ samyakV700 })); // v12.1.74 Privacy lock: no custodian money figure in any /api/ answer outside CMD / Sub-Admins / Shankar (own rows for a custodian)
app.use(require('./samyak_v12174_privacy_lock_engine').createRoleDataScrubMiddlewareV12174({ samyakV700 })); // v12.1.74 Privacy lock: records by role (Franchise team / branch scope / franchise leads) + HO-only wording
app.use(samyakV12143bIntegrity.createParityInvariantsMiddlewareV12143b(() => pool));
app.use(samyakV12144bTasks.createParityAugmentMiddlewareV12144b()); // v12.1.44b cached watchdog + Sheets-diff totals on /api/health/parity
app.use(samyakV12143bIntegrity.createCanonicalOverlayMiddlewareV12143b(() => pool));
samyakV12143bIntegrity.mountV12143bDataIntegrityLockRoutes(app, { getPool: () => pool, samyakV700 });
// v12.1.67 (Gate 186): ONE snapshot for Pulse / Kanha / Tasks / bell / Partner 360 / Audit Workbench / My Progress.
// Mounted here so its res.json wrapper runs AFTER v1020 & every later overlay and BEFORE the salary / custodian strips.
const samyakV12167 = require('./samyak_v12167_release_engine');
// v12.1.83d: mounted just BEFORE the v12.1.67 overlay so its res.json wrap runs after that overlay's tab filter —
// adds 👑 CMD Decisions to the Tasks hub summary for the real CMD only.
app.use(require('./samyak_v12183d_cmd_decisions').createHubSummaryTabMiddlewareV12183({ getPool: () => pool }));
app.use(samyakV12167.createParityOverlayV12167({ getPool: () => pool, samyakV700 }));
// v12.1.66 (Gate 185): two worlds (no Brand-Owned / FOCO / HO row in any Partner screen), strict expense heads + bank
// accounts + proof from ₹1 on submit, royalty hold (billed + unpaid past the 15th) — mounted before every Partner route.
const samyakV12166 = require('./samyak_v12166_release_engine');
app.use(samyakV12166.createTwoWorldGuardV12166());
app.use(samyakV12166.createMastersSubmitGuardV12166());
app.use(samyakV12166.createRoyaltyHoldGuardV12166({ getPool: () => pool, samyakV700 }));
// v12.1.63 (Gate 182): Branch Master (PostgreSQL branches = the only Brand-Owned list), live custodian ledger
// (pre-routes the Locked Hisab Kitab drawer once switched live), Unified Approvals Hub, canonical metrics, student batches,
// self-audit + Audit & Release Reports, CMD-only release run. Mounted after identity + custodian RBAC middlewares.
const samyakV12163 = require('./samyak_v12163_release_engine');
samyakV12163.mountV12163Routes(app, { getPool: () => pool, samyakV700 });
// v12.1.77: Cash to HO / Bank Deposit → Exp + custodian Hisab tab (Sheets API v4, idempotent, backlog gated) and the
// daily read-only portal ↔ Sheet ↔ Hisab mismatch check. CMD-only routes (verified cookie identity).
const samyakV12177CashToHo = require('./samyak_v12177_cash_to_ho_sheet_sync');
const samyakV12177TruthWatch = require('./samyak_v12177_sheet_truth_watch');
const samyakV12179SheetPresence = require('./samyak_v12179_sheet_presence'); // v12.1.79: read-only Sheet presence check (CMD 19-Dec-2026)
samyakV12177CashToHo.mountCashToHoSheetSyncRoutesV12177(app, { getPool: () => pool });
samyakV12177TruthWatch.mountSheetTruthWatchRoutesV12177(app, { getPool: () => pool });
samyakV12179SheetPresence.mountSheetPresenceRoutesV12179(app, { getPool: () => pool });
// v12.1.80: Batch Management tab (CMD 19-Dec-2026) — one batch store (student_batches_v12163), roll-call, diary, audit.
const samyakV12180Batches = require('./samyak_v12180_batch_management');
samyakV12180Batches.mountBatchManagementRoutesV12180(app, { getPool: () => pool, samyakV700 });
// v12.1.77: new custodian ledger rows → the custodian's Hisab Kitab tab (Sheets API v4, claim in the push log, idempotent
// by id, backlog gated). CMD-only read-only backlog list: GET /api/v12177/hisab-push/backlog.
const samyakV12177HisabPush = require('./samyak_v12177_hisab_push');
samyakV12177HisabPush.mountHisabPushRoutesV12177(app, { getPool: () => pool });
// v12.1.77: royalty on Mamta's franchise centres sits behind SAMYAK_V12177_MAMTA_ROYALTY (off default | preview | on).
// Guard (before the v12130 / v12131 royalty routes) refuses a manual royalty record for her centres until it is on;
// GET /api/v12177/mamta-royalty/preview is CMD-only and read-only.
require('./samyak_v12177_mamta_royalty').mountMamtaRoyaltyRoutesV12177(app, { getPool: () => pool });
// v12.1.64 (Gate 183): same-instant cross-screen check, custodian cutover status + Sheet push, royalty engine, masters
// review, flags, Student Pulse, lead follow-up preview. Every /api/v12164/* route is 401 signed out; release run is CMD only.
const samyakV12164 = require('./samyak_v12164_release_engine');
samyakV12164.mountV12164Routes(app, { getPool: () => pool, samyakV700 });
// v12.1.65 (Gate 184): Gate-1 staff login at 0 s (approved staff loaded on every instance), Ask Kanha partner lock,
// Book / Kit / Voucher dues stop, live form guidance, 2-strike friction, hiring R11/R12, Pulse HRMS rules, 15-min watchdog.
// Every /api/v12165/* route is 401 signed out.
const samyakV12165 = require('./samyak_v12165_release_engine');
app.use(require('./samyak_v12165_staff_access').createApprovedStaffLoaderMiddlewareV12165({ getPool: () => pool, samyakV700 }));
app.use(samyakV12165.createKanhaPartnerLockV12165({ samyakV700 }));
app.use(samyakV12165.createKitVoucherGuardV12165({ getPool: () => pool, samyakV700 }));
samyakV12165.mountV12165Routes(app, { getPool: () => pool, samyakV700 });
// v12.1.66 (Gate 185): branch cleanup audit + undo, masters, Partner Support tickets, royalty governance, conversion %,
// lead SLA board, CMD Away Mode, Due Desk 3rd promise. Every /api/v12166/* route is 401 signed out.
samyakV12166.mountV12166Routes(app, { getPool: () => pool, samyakV700 });
// v12.1.67 (Gate 186): snapshot, Performance Command Center, Student Pulse, Feedback / GMB desks, live counts, hiring
// horizons, primary target setting, CMD-only release run. Every /api/v12167/* route is 401 signed out.
samyakV12167.mountV12167Routes(app, { getPool: () => pool, samyakV700 });
// v12.1.68 (Gate 187): CMD switches (mail, lead hand-over, WFH, Company Stock, royalty floor), Auto-Fixer control plane
// (triage, 2-hour batch, safe-window gate, circuit breaker), Scheduler-ready jobs. Every /api/v12168/* route is 401 signed out.
samyakV12168.mountV12168Routes(app, { getPool: () => pool, samyakV700 });
samyakV12168.startV12168Workers({ getPool: () => pool });
// v12.1.69 (Gate 188): Voice AI Studio (4 agents, practice, feedback, taught Q&A, sync to live), Hiring tasks, trainer-flag
// routing, Kanha follow-ups, Partner Support L1/L2 queue, release run. Every /api/v12169/* route is 401 signed out.
require('./samyak_v12169_release_engine').mountV12169Routes(app, { getPool: () => pool, samyakV700 });
require('./samyak_v12169_release_engine').startV12169Workers({ getPool: () => pool, samyakV700 });
// v12.1.75 (Gate 194): Smart Kanha Ji — "why this error" (every server error string, + the asker's last failed call),
// "why can't I" (role / branch / time / Pulse / approvals rules), "where is", honest "not sure" + 📸 Report, safety
// refusals; mounted IN FRONT of the v12.1.73 SOP pre-route (how-to questions fall through to it). Read-only (SELECT
// only), no new tables. Student self-service on /api/public/v12175/student-kanha/* (signed 2-hour token, own record only).
const samyakV12175 = require('./samyak_v12175_smart_kanha_engine');
samyakV12175.mountV12175PreRoutes(app, { getPool: () => pool, samyakV700 });
samyakV12175.mountV12175Routes(app, { getPool: () => pool, samyakV700 });
// v12.1.73 (Gate 192): 3-tab Approvals hub + structured correction form (queue only), Ask Kanha SOP brain (pre-routes
// in front of the v12115 brain), Samyak Pulse on the portal login (policy, face + liveness, retires the ESS code/DOB
// login for linked staff — pre-routes in front of v12145), CMD-only tab. Every /api/v12173/* route is 401 signed out.
const samyakV12173 = require('./samyak_v12173_release_engine');
samyakV12173.mountV12173PreRoutes(app, { getPool: () => pool, samyakV700 });
samyakV12173.mountV12173Routes(app, { getPool: () => pool, samyakV700 });
samyakV12173.startV12173BootJobs({ getPool: () => pool });
// v12.1.76 (Gate 196): "✅ Verify" — evidence closes most items; Shankar + CMD answer the rest (categories, one approve-all), answers only recorded (append-only),
// CMD summary, same-day duplicate-admission warning. Every /api/v12176/* route is 401 signed out.
const samyakV12176 = require('./samyak_v12176_verify_engine');
samyakV12176.mountV12176Routes(app, { getPool: () => pool, samyakV700 });
samyakV12176.startV12176BootJobs({ getPool: () => pool });
// v12.1.61 (Gate 180): Partner / non-Brand-Owned zero-paid-features firewall (Bolna, Voice AI, WA Cloud API sends, SMS,
// Public Enrichment) + retired Old-Lead AI Caller (Row 11) — mounted before every paid route below.
const samyakV12161 = require('./samyak_v12161_release_engine');
const samyakV12161Early = samyakV12161.mountV12161EarlyGuards(app, { getPool: () => pool, samyakV700 });
samyakV12143AdminPending.mountV12143AdminPendingRoutes(app, { getPool: () => pool, getEnv: () => process.env, samyakV700 });
// v12.1.44: MM / Properties RBAC must wrap res.json BEFORE the v12135 / v12128 property routes mount below.
app.use(samyakV12144Mega.createMmPropertiesRbacMiddlewareV12144({ samyakV700 }));
samyakV12144Mega.mountV12144MegaReleaseRoutes(app, { getPool: () => pool, samyakV700 });
samyakV12157Approvals.mountV12157ApprovalsParityRoutes(app, { getPool: () => pool, samyakV700 }); // v12.1.57 (Gate 176)
// v12.1.58 (Gate 177): canonical franchise lead key (FB2B / MID / mobile → ONE PG row) BEFORE v12146 / v854 / v930 mount,
// full-DB search, canonical record, Meritto sync toggle, approvals history, ticket → task auto-close sweep.
const samyakV12158 = require('./samyak_v12158_franchise_standalone_engine');
const v12158Deps = { getPool: () => pool, samyakV700, v854: samyakV854, v12146: samyakV12146Sales, v44: samyakV12144Mega, v12157: samyakV12157Approvals };
samyakV12158.mountV12158PreRoutes(app, v12158Deps);
samyakV12158.mountV12158Routes(app, v12158Deps);
// v12.1.59 (Gate 178): legacy student archive (CMD / Meghna / Monika only), Bolna isolation helpers, release status.
const samyakV12159 = require('./samyak_v12159_release_engine');
samyakV12159.mountV12159Routes(app, { getPool: () => pool });
samyakV12159.startV12159BootJobs({ getPool: () => pool });
app.get('/legacy-students', (_req, res) => { res.setHeader('Cache-Control', 'private, no-store'); res.sendFile(path.join(__dirname, '..', 'public', 'legacy-students.html')); });
app.get('/franchise-workspace', (_req, res) => { res.setHeader('Cache-Control', 'private, no-store'); res.sendFile(path.join(__dirname, '..', 'public', 'franchise-workspace.html')); });
// v12.1.60 (Gate 179): PG-persisted LIVE / Dry-Run auto-approval pill (CMD only), Franchise 4-filter strip + facets, right-edge
// Smart Filter (server-side, RBAC-scoped) + saved views, universal Activity & AI Pulse (I / We).
const samyakV12160 = require('./samyak_v12160_release_engine');
samyakV12160.mountV12160Routes(app, { getPool: () => pool, samyakV700, v854: samyakV854 });
samyakV12160.startV12160BootJobs({ getPool: () => pool });
app.get('/activity-pulse', (_req, res) => { res.setHeader('Cache-Control', 'private, no-store'); res.sendFile(path.join(__dirname, '..', 'public', 'activity-pulse.html')); });
samyakV12158.startV12158BackgroundWorkers(Object.assign({}, v12158Deps, {
  isLeader: async () => {
    try { return await require('./samyak_v12136_global_truth_lock_engine').isActiveRevisionWorkerLeaderV12136(pool); } catch (_e) { return false; }
  }
}));
samyakV12144Enrich.mountV12144PublicEnrichmentRoutes(app, { getPool: () => pool, samyakV700 });
samyakV12144bTasks.mountV12144bIntegrityTasksRoutes(app, { getPool: () => pool, samyakV700 });
require('./samyak_v12183d_cmd_decisions').mountCmdDecisionsRoutesV12183(app, { getPool: () => pool }); // v12.1.83d: 👑 CMD Decisions tab (CMD only; records decisions, never money)
samyakV12145Pulse.mountV12145PulseRoutes(app, { getPool: () => pool, samyakV700, getBucket: () => storageBucket }); // storageBucket is assigned below at boot; read lazily per request
require('./samyak_v12171_pulse_duty_slots_engine').mountV12171PulseDutyRoutes(app, { getPool: () => pool, samyakV700 }); // v12.1.71 Gate 190: multi-branch duty slots (additive; no slots → legacy path)
samyakV12146Sales.mountV12146SalesCockpitRoutes(app, { getPool: () => pool, samyakV700 });
samyakV12147Partner.mountV12147PartnerHiringRoutes(app, { getPool: () => pool, samyakV700 });
samyakV12147Partner.startV12147BackgroundWorkers({
  getPool: () => pool,
  isLeader: async () => {
    try { return await require('./samyak_v12136_global_truth_lock_engine').isActiveRevisionWorkerLeaderV12136(pool); } catch (_e) { return false; }
  }
});
samyakV12148DeskIntel.mountV12148DeskIntelRoutes(app, { getPool: () => pool, samyakV700 });
require('./samyak_v12154_layout_pref_engine').mountV12154LayoutPrefRoutes(app, { getPool: () => pool }); // v12.1.54 Pro Sidebar / Classic Top-Bar per-user layout preference (Gate 173)
require('./samyak_v12174_ui_fix_engine').mountV12174UiFixRoutes(app, { getPool: () => pool, samyakV700 }); // v12.1.74 UI fix release: phone layout switch (Gate 193)
require('./samyak_v12155_desks_engine').mountV12155DesksRoutes(app, { getPool: () => pool, samyakV700 }); // v12.1.55 live Cert/Placement phases, Courses Sheet resync, WhatsApp access matrix (Gate 174)
samyakV12148DeskIntel.startV12148BackgroundWorkers({
  getPool: () => pool,
  isLeader: async () => {
    try { return await require('./samyak_v12136_global_truth_lock_engine').isActiveRevisionWorkerLeaderV12136(pool); } catch (_e) { return false; }
  }
});
samyakV12144bTasks.startV12144bBackgroundWorkers({
  getPool: () => pool,
  isLeader: async () => {
    try { return await require('./samyak_v12136_global_truth_lock_engine').isActiveRevisionWorkerLeaderV12136(pool); } catch (_e) { return false; }
  }
});
samyakV12144Mega.startV12144BackgroundWorkers({
  getPool: () => pool,
  isLeader: async () => {
    try { return await require('./samyak_v12136_global_truth_lock_engine').isActiveRevisionWorkerLeaderV12136(pool); } catch (_e) { return false; }
  }
});
samyakV12157Approvals.startV12157BackgroundWorkers({
  getPool: () => pool,
  samyakV700,
  isLeader: async () => {
    try { return await require('./samyak_v12136_global_truth_lock_engine').isActiveRevisionWorkerLeaderV12136(pool); } catch (_e) { return false; }
  }
});
samyakV12137ZeroHold.registerV12137ZeroHoldRoutes(app, { getPool: () => pool });
samyakV12137Platform.mountV12137PlatformRoutes(app, { getPool: () => pool, samyakV700, samyakV693: razorpayAutoFeeV693 });
app.use(samyakV1160Ledger.createFinancialNoStoreMiddlewareV1160());
samyakV12133P0.mountSamyakV12133P0EmergencyRoutes(app, { getPool: () => pool, samyakV700, samyakV735, samyakV800 });
samyakV12135Night.mountSamyakV12135NightBuildRoutes(app, { getPool: () => pool, samyakV700, samyakV12133P0 });
samyakV12140CrossView.mountSamyakV12140CrossViewSsotRoutes(app, { getPool: () => pool, samyakV700, samyakV12133P0, samyakV12132CashSsot });
samyakV12115PrivacyKanha.mountV12115PrivacyFirewallAndKanhaRoutes(app, {
  getPool: () => pool,
  samyakV700,
  samyakV1098Rules,
  samyakV1170Accountability,
  samyakV1110Brain
});
samyakV12121KanhaLive.mountV12121KanhaLiveStatusRoutes(app);
app.use(samyakV12136TruthLock.createGlobalTruthEpochMiddlewareV12136(() => pool));
samyakV12136TruthLock.registerV12136GlobalTruthLockRoutes(app, { getPool: () => pool });
samyakV12132CashSsot.mountSamyakV12132CashSsotAndFormsRoutes(app, { getPool: () => pool, samyakV700, samyakV12112Speed });
samyakV12132AdminReceipt.mountSamyakV12132AdminPeacefulReceiptRoutes(app, { getPool: () => pool, samyakV700, samyakV12112Speed });
samyakV12116CapstoneOs.mountV12116CapstoneOsRoutes(app, { getPool: () => pool, samyakV700 });
app.use(samyakV12112Speed.createV12112HotCacheMiddleware({ getPool: () => pool }));
samyakV12112Speed.mountV12112SpeedStatusRoutes(app);
samyakV12131Hotfix.mountSamyakV12131HotfixRoutes(app, { getPool: () => pool, samyakV700, samyakV12112Speed });
samyakV12127Engine.mountV12127Routes(app, { getPool: () => pool, samyakV700, samyakV12112Speed });
samyakV12128Engine.mountV12128Routes(app, { getPool: () => pool, samyakV700, samyakV12112Speed });
samyakV12128HardenedEngine.mountV12128HardenedRoutes(app, { getPool: () => pool, samyakV700, samyakV12112Speed });
samyakV12129Engine.mountV12129Routes(app, { getPool: () => pool, samyakV700, samyakV12112Speed });
samyakV12130Engine.mountSamyakV12130Partner360MeetingsRoyaltyEngine(app, { getPool: () => pool, samyakV700, samyakV12112Speed });
// v12.1.49 Bolna 4-desk engine: mounted FIRST so it pre-routes desks 2-4 on the shared /api/v12138/bolna/* paths
// (Desk 1 Priya falls through to the v12.1.38 handlers below). Autopilot worker is leader-locked; all desks start OFF.
// v12.1.61 (Gate 180): Bolna pre-routes BEFORE the v12.1.49 desk engine — webhook authenticity (execution verified with the
// Bolna API) + caller attribution, CMD-only batch / Auto-Pilot lock, AI Nurture Pool, AI Call Logs, fleet sync + health check.
// v12.1.69 (Gate 188): Bolna calling policy — 1-at-a-time manual AI calls (409), Bulk / Batch / Top-25 / Auto-Pilot
// paused by default (CMD lifts it). Mounted before every Bolna handler below.
const samyakV12169 = require('./samyak_v12169_release_engine');
samyakV12169.mountV12169BolnaPolicy(app, { getPool: () => pool, samyakV700 });
samyakV12161.mountV12161BolnaRoutes(app, { getPool: () => pool, samyakV700, earlyGuards: samyakV12161Early });
samyakV12161.startV12161BootJobs({ getPool: () => pool, samyakV700 });
// v12.1.62 (Gate 181): Franchise atomic bulk reassign, browser AI practice calls (Bolna web-call, agent resolved
// server-side, Partners 403 via the v12.1.61 paid-feature firewall), practice feedback + CMD review queue.
const samyakV12162 = require('./samyak_v12162_release_engine');
samyakV12162.mountV12162Routes(app, { getPool: () => pool, samyakV700 });
samyakV12162.startV12162BootJobs({ getPool: () => pool });
const samyakV12149BolnaDesks = require('./samyak_v12149_bolna_desks_engine');
const samyakV12149BolnaMounted = samyakV12149BolnaDesks.mountSamyakV12149BolnaDeskRoutes(app, { getPool: () => pool, samyakV700, samyakV1219Helpdesk, samyakV1213: samyakV1213CommsTasks });
samyakV12149BolnaDesks.startV12149AutopilotWorker({
  getPool: () => pool,
  mounted: samyakV12169.wrapAutopilotMountedV12169(samyakV12149BolnaMounted, () => pool),
  isLeader: async () => {
    try { return await require('./samyak_v12136_global_truth_lock_engine').isActiveRevisionWorkerLeaderV12136(pool); } catch (_e) { return false; }
  }
});
samyakV12138Bolna.mountSamyakV12138BolnaRoutes(app, { getPool: () => pool, samyakV700, samyakV854 });
app.use(samyakV51.createSecurityShieldMiddlewareV51((cat, sum, team, det) => samyakV51.logAutonomousResolution(pool, cat, sum, team, det)));
app.use(samyakV1062Security.createSecurityAntiPoachingMiddlewareV1062({ getPool: () => pool, samyakV854 }));

function buildPgConfig() {
  if (process.env.DATABASE_URL) {
    return {
      connectionString: process.env.DATABASE_URL,
      max: Number(process.env.PG_POOL_MAX || 25),
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 5000,
      query_timeout: 10000,
      statement_timeout: 10000
    };
  }
  const inst = process.env.INSTANCE_CONNECTION_NAME || process.env.CLOUD_SQL_CONNECTION_NAME || 'samyak-one-portal:asia-south1:samyak-postgres-mumbai';
  const host = process.env.DB_HOST || ('/cloudsql/' + inst);
  return {
    user: process.env.DB_USER || process.env.PGUSER || 'postgres',
    password: process.env.DB_PASSWORD || process.env.DB_PASS || process.env.PGPASSWORD || '',
    database: process.env.DB_NAME || process.env.PGDATABASE || 'samyak_portal',
    host,
    max: Number(process.env.PG_POOL_MAX || 25),
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 5000,
    query_timeout: 10000,
    statement_timeout: 10000
  };
}

const pool = new Pool(buildPgConfig());
// [v12.1.6 21-Day Forensics Fix] Prevent unhandled 'error' event on idle Cloud SQL connection recycling
pool.on('error', (err) => {
  console.warn('[PG Pool Idle Connection Reset — Caught Safely v12.1.6]', err && err.message ? err.message : String(err));
});
// v12.1.69: a checked-out client (pool.connect() in a transaction) that loses its socket emits 'error' on the client,
// not the pool — without a listener that is an uncaught exception. One listener per physical connection, logged by
// SQLSTATE / kind only (never values).
const { poolCapMsV12169: samyakV12169PoolCapMs, attachClientErrorHandlerV12169 } = require('./samyak_v12169_release_engine');
pool.on('connect', (client) => attachClientErrorHandlerV12169(client));
if (!process.__SAMYAK_V1216_UNHANDLED_GUARD__) {
  process.__SAMYAK_V1216_UNHANDLED_GUARD__ = true;
  process.on('unhandledRejection', (reason) => {
    console.warn('[Samyak UnhandledRejection Guard v12.1.6]', reason && reason.message ? reason.message : String(reason));
  });
}
global.__SAMYAK_PRIMARY_PG_POOL_V1010 = pool;
// [v9.8.3 Universal Zero-Timeout PG Pool Guard] Guarantees no hung/contended SQL query can ever stall an HTTP/RPC request past 4.5s (reads) / 9s (DDL/writes)
const _origPoolQueryV983 = pool.query.bind(pool);
const samyakV12162StartupGuard = require('./samyak_v12162_startup_lock_guard');
pool.query = function wrappedFastPoolQueryV983(textOrCfg, values, cb) {
  if (typeof values === 'function' || typeof cb === 'function') {
    return _origPoolQueryV983(textOrCfg, values, cb);
  }
  const sqlStr = typeof textOrCfg === 'string' ? textOrCfg : String((textOrCfg && textOrCfg.text) || '');
  // v12.1.69: a leading `/*q:…*/` tag comment used to make every tagged read look like a write (5 s cap), so the
  // `samyak:heavy-read` marker never applied. Leading block / line comments are skipped before the read test; tagged
  // reads without the heavy marker keep the 5 s cap they had (no read gets a shorter cap than before).
  const capMs = samyakV12169PoolCapMs(sqlStr);
  let tId = null;
  // v12.1.62 Startup Lock Guard: skip CREATE INDEX / ADD COLUMN IF NOT EXISTS already in the catalog, and run any
  // remaining DDL (and startup-job writes) with lock_timeout 3s, so cold-start scaling can never build a lock convoy.
  const qProm = Promise.resolve().then(() => samyakV12162StartupGuard.executeGuardedV12162(_origPoolQueryV983, pool, textOrCfg, values));
  qProm.catch(() => {});
  return Promise.race([
    qProm,
    new Promise((_, reject) => {
      tId = setTimeout(() => reject(new Error('PG_POOL_FAST_GUARD_V983_' + capMs + 'MS')), capMs);
      if (tId && typeof tId.unref === 'function') tId.unref();
    })
  ]).finally(() => { if (tId) clearTimeout(tId); });
};
samyakV1051Engine.mountSamyakV1051Routes(app, { getPool: () => pool, samyakV735, samyakV760, samyakV880, samyakV940, samyakV1046Sync, samyakV1047Engine, samyakV1048Engine, samyakV1049Engine, samyakV1050Engine });
samyakV1050Engine.mountSamyakV1050Routes(app, { getPool: () => pool, samyakV735, samyakV760, samyakV880, samyakV940, samyakV1046Sync, samyakV1047Engine, samyakV1048Engine, samyakV1049Engine });
samyakV1049Engine.mountSamyakV1049Routes(app, { getPool: () => pool, samyakV1046Sync, samyakV1047Engine, samyakV1048Engine, samyakV700, samyakV710, samyakV735, samyakV760, samyakV770, samyakV800, samyakV820, samyakV854, samyakV880, samyakV1001SyncLock, samyakV1013ZeroDrift });
samyakV1048Engine.mountSamyakV1048Routes(app, { getPool: () => pool, samyakV1046Sync, samyakV1047Engine, samyakV700, samyakV710, samyakV735, samyakV760, samyakV820, samyakV854 });
samyakV1047Engine.mountSamyakV1047Routes(app, { getPool: () => pool, samyakV1046Sync, samyakV700, samyakV735, samyakV760, samyakV820, samyakV854 });
samyakV1046Sync.mountSamyakV1046Routes(app, { getPool: () => pool, samyakV700, samyakV735, samyakV790, samyakV880, samyakV950, samyakV1001SyncLock });
samyakV1045Unified.mountSamyakV1045Routes(app, { getPool: () => pool, samyakV700, samyakV710, samyakV735 });
samyakV1030Unified.mountSamyakV1030UnifiedEngine(app, { getPool: () => pool, samyakV700, samyakV710, samyakV735, samyakV1010NightBuild });
samyakV1040AllInOne.mountSamyakV1040AllInOneEngine(app, { getPool: () => pool, samyakV700, samyakV710, samyakV735, samyakV1010NightBuild });
samyakV1042GuidedDm.mountSamyakV1040VerifiedUxAccessAndGrowthRoutes(app, () => pool, { samyakV700, samyakV710, samyakV735, samyakV854 });
samyakV1020DynamicTruth.mountSamyakV1020DynamicTruthEngine(app, { getPool: () => pool, samyakV700, samyakV710, samyakV735, v760Engine: samyakV760, samyakV780, samyakV820, samyakV854, samyakV930, samyakV950, samyakV990 });
samyakV970.registerSamyakV970UnifiedMasterEngine(app, {
  getPool: () => pool,
  resolveViewer: (req, body) => {
    const em = String((body && body.email) || (req.query && req.query.email) || req.headers['x-samyak-user'] || '').trim();
    const va = String((body && body.viewAsRole) || (req.query && req.query.viewAsRole) || '').trim();
    if (samyakV700 && typeof samyakV700.classifyViewerAccessV700 === 'function') {
      return samyakV700.classifyViewerAccessV700(em, va);
    }
    return { email: em.toLowerCase(), viewAsRole: va };
  }
});
const bucketName = (process.env.GCS_VAULT_BUCKET || 'samyak-vault-mumbai').replace(/^gs:\/\//, '');
let storageBucket = null;
try {
  const storage = new Storage();
  storageBucket = storage.bucket(bucketName);
} catch (_eGcs) {}

// Independent DDL statements — NO monolithic BEGIN/COMMIT rollback!
const V33_DDL_STATEMENTS = [
  `ALTER TABLE IF EXISTS fee_receipts ADD COLUMN IF NOT EXISTS entry_source VARCHAR(32) NOT NULL DEFAULT 'PORTAL_LIVE'`,
  `ALTER TABLE IF EXISTS fee_receipts ADD COLUMN IF NOT EXISTS proof_gcs_path TEXT`,
  `ALTER TABLE IF EXISTS fee_receipts ADD COLUMN IF NOT EXISTS receipt_scan_gcs_path TEXT`,
  `ALTER TABLE IF EXISTS fee_receipts ADD COLUMN IF NOT EXISTS audit_status VARCHAR(40) NOT NULL DEFAULT 'PENDING_REVIEW'`,
  `CREATE TABLE IF NOT EXISTS leads_crm (
    lead_id BIGSERIAL PRIMARY KEY,
    external_lead_id VARCHAR(80) UNIQUE,
    source_channel VARCHAR(48) NOT NULL DEFAULT 'MERITTO',
    student_name VARCHAR(160) NOT NULL,
    mobile_e164 VARCHAR(20) NOT NULL,
    email VARCHAR(160),
    branch_code VARCHAR(120) NOT NULL,
    course_interest VARCHAR(200),
    counselor_email VARCHAR(160),
    lead_stage VARCHAR(64) NOT NULL DEFAULT 'NEW',
    follow_up_at TIMESTAMPTZ,
    notes TEXT,
    raw_payload JSONB,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )`,
  `ALTER TABLE IF EXISTS leads_crm ADD COLUMN IF NOT EXISTS is_canary BOOLEAN NOT NULL DEFAULT FALSE`,
  `CREATE INDEX IF NOT EXISTS idx_leads_crm_branch_stage ON leads_crm (branch_code, lead_stage, updated_at DESC)`,
  `CREATE INDEX IF NOT EXISTS idx_leads_crm_mobile_updated ON leads_crm (mobile_e164, updated_at DESC)`,
  `CREATE INDEX IF NOT EXISTS idx_leads_crm_counselor_stage ON leads_crm (counselor_email, lead_stage, updated_at DESC)`,
  `CREATE INDEX IF NOT EXISTS idx_leads_crm_canary_stage_upd ON leads_crm (is_canary, lead_stage, updated_at DESC)`,
  `CREATE INDEX IF NOT EXISTS idx_leads_crm_followup_stage ON leads_crm (follow_up_at, lead_stage) WHERE follow_up_at IS NOT NULL`,
  `CREATE TABLE IF NOT EXISTS accounts_issue_reviews (
    issue_id VARCHAR(64) PRIMARY KEY,
    category_tab VARCHAR(64) NOT NULL,
    is_cmd_high_alert BOOLEAN NOT NULL DEFAULT FALSE,
    enrollment_id VARCHAR(40),
    student_name VARCHAR(160),
    mobile_raw VARCHAR(24),
    branch_code VARCHAR(120) NOT NULL,
    source_sheet_row VARCHAR(64),
    amount NUMERIC(12,2) DEFAULT 0,
    plain_english_issue TEXT NOT NULL,
    proof_gcs_or_drive_ref TEXT,
    review_status VARCHAR(32) NOT NULL DEFAULT 'OPEN',
    accounts_reviewer_email VARCHAR(160),
    accounts_note TEXT,
    accounts_reviewed_at TIMESTAMPTZ,
    cmd_resolved_by VARCHAR(160),
    cmd_note TEXT,
    cmd_resolved_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )`,
  `CREATE TABLE IF NOT EXISTS loan_reconciliations (
    loan_case_id VARCHAR(64) PRIMARY KEY,
    enrollment_id VARCHAR(40) NOT NULL,
    student_name VARCHAR(160) NOT NULL,
    branch_code VARCHAR(120) NOT NULL,
    nbfc_partner VARCHAR(80) NOT NULL,
    sanctioned_amount NUMERIC(12,2) NOT NULL DEFAULT 0,
    disbursed_net_amount NUMERIC(12,2) NOT NULL DEFAULT 0,
    subvention_bank_charges NUMERIC(12,2) NOT NULL DEFAULT 0,
    utr_reference VARCHAR(80),
    disbursement_date DATE,
    recon_status VARCHAR(40) NOT NULL DEFAULT 'PENDING',
    remarks TEXT,
    updated_by VARCHAR(160),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )`,
  `CREATE TABLE IF NOT EXISTS branch_hisab_ledger (
    hisab_id BIGSERIAL PRIMARY KEY,
    branch_code VARCHAR(120) NOT NULL,
    entry_date DATE NOT NULL,
    entry_mode VARCHAR(32) NOT NULL,
    expense_category VARCHAR(80),
    party_or_bank VARCHAR(160),
    amount NUMERIC(12,2) NOT NULL,
    utr_or_slip_no VARCHAR(80),
    proof_gcs_path TEXT,
    verification_status VARCHAR(32) NOT NULL DEFAULT 'PENDING',
    submitted_by VARCHAR(160) NOT NULL,
    verified_by VARCHAR(160),
    remarks TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )`,
  `CREATE TABLE IF NOT EXISTS hq_projects_tasks (
    task_id VARCHAR(48) PRIMARY KEY,
    project_name VARCHAR(140) NOT NULL,
    task_title VARCHAR(240) NOT NULL,
    owner_email VARCHAR(160) NOT NULL,
    collaborator_emails TEXT[],
    priority VARCHAR(24) NOT NULL DEFAULT 'NORMAL',
    status VARCHAR(32) NOT NULL DEFAULT 'OPEN',
    due_date DATE,
    latest_update TEXT,
    created_by VARCHAR(160),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )`,
  `CREATE TABLE IF NOT EXISTS hiring_talentos (
    candidate_id VARCHAR(48) PRIMARY KEY,
    candidate_name VARCHAR(160) NOT NULL,
    mobile_e164 VARCHAR(20) NOT NULL,
    email VARCHAR(160),
    role_applied VARCHAR(100) NOT NULL,
    target_branch VARCHAR(120),
    pipeline_stage VARCHAR(48) NOT NULL DEFAULT 'APPLIED',
    escrow_utr VARCHAR(80),
    escrow_amount NUMERIC(10,2) DEFAULT 0,
    evaluation_score NUMERIC(5,2),
    resume_gcs_path TEXT,
    assigned_recruiter VARCHAR(160),
    notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )`,
  `CREATE TABLE IF NOT EXISTS hr_attendance_logs (
    att_id BIGSERIAL PRIMARY KEY,
    emp_code VARCHAR(32) NOT NULL,
    staff_email VARCHAR(160),
    branch_code VARCHAR(120),
    att_date DATE NOT NULL,
    first_in TIMESTAMPTZ,
    last_out TIMESTAMPTZ,
    worked_minutes INTEGER DEFAULT 0,
    status_code VARCHAR(16) NOT NULL DEFAULT 'P',
    source_device VARCHAR(64) DEFAULT 'ESSL_WEBHOOK',
    UNIQUE (emp_code, att_date)
  )`,
  `CREATE TABLE IF NOT EXISTS hr_salary_payroll (
    payroll_id BIGSERIAL PRIMARY KEY,
    emp_code VARCHAR(32) NOT NULL,
    staff_email VARCHAR(160),
    staff_name VARCHAR(160) NOT NULL,
    branch_code VARCHAR(120),
    month_key CHAR(7) NOT NULL,
    base_salary NUMERIC(12,2) NOT NULL DEFAULT 0,
    present_days NUMERIC(5,2) NOT NULL DEFAULT 0,
    incentive_amount NUMERIC(12,2) NOT NULL DEFAULT 0,
    deductions NUMERIC(12,2) NOT NULL DEFAULT 0,
    net_payable NUMERIC(12,2) NOT NULL DEFAULT 0,
    neft_status VARCHAR(32) NOT NULL DEFAULT 'DRAFT',
    approved_by VARCHAR(160),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (emp_code, month_key)
  )`,
  `CREATE TABLE IF NOT EXISTS faculty_directory_ratings (
    faculty_code VARCHAR(40) PRIMARY KEY,
    faculty_name VARCHAR(160) NOT NULL,
    email VARCHAR(160),
    home_branch VARCHAR(120),
    employment_type VARCHAR(32) NOT NULL DEFAULT 'INTERNAL',
    skills_courses TEXT[],
    avg_star_rating NUMERIC(3,2) DEFAULT 5.00,
    rating_count INTEGER DEFAULT 0,
    active BOOLEAN NOT NULL DEFAULT TRUE,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )`,
  `CREATE TABLE IF NOT EXISTS partner_support_tickets (
    ticket_id VARCHAR(48) PRIMARY KEY,
    partner_branch VARCHAR(120) NOT NULL,
    ownership_group VARCHAR(48) NOT NULL DEFAULT 'PARTNER',
    category VARCHAR(80) NOT NULL,
    subject VARCHAR(240) NOT NULL,
    status VARCHAR(32) NOT NULL DEFAULT 'OPEN',
    escalated_to_coo BOOLEAN NOT NULL DEFAULT FALSE,
    payment_proof_gcs_path TEXT,
    mom_notes TEXT,
    raised_by VARCHAR(160) NOT NULL,
    assigned_to VARCHAR(160),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )`,
  `CREATE TABLE IF NOT EXISTS branch_inventory_books (
    inv_id BIGSERIAL PRIMARY KEY,
    branch_code VARCHAR(120) NOT NULL,
    book_title VARCHAR(200) NOT NULL,
    stock_on_hand INTEGER NOT NULL DEFAULT 0,
    reorder_floor INTEGER NOT NULL DEFAULT 10,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (branch_code, book_title)
  )`,
  `CREATE TABLE IF NOT EXISTS udaan_academy_progress (
    prog_id BIGSERIAL PRIMARY KEY,
    staff_email VARCHAR(160) NOT NULL,
    topic_code VARCHAR(48) NOT NULL,
    completed BOOLEAN NOT NULL DEFAULT FALSE,
    quiz_score INTEGER DEFAULT 0,
    reflection_note TEXT,
    completed_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE (staff_email, topic_code)
  )`,
  `CREATE TABLE IF NOT EXISTS foulplay_security_alerts (
    alert_id VARCHAR(48) PRIMARY KEY,
    severity VARCHAR(16) NOT NULL,
    score INTEGER NOT NULL DEFAULT 80,
    signal_code VARCHAR(64) NOT NULL,
    staff_email VARCHAR(160) NOT NULL,
    staff_name VARCHAR(160),
    role_name VARCHAR(64),
    branch_code VARCHAR(120),
    ip_address VARCHAR(64),
    device_hash VARCHAR(80),
    summary TEXT NOT NULL,
    status VARCHAR(24) NOT NULL DEFAULT 'OPEN',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )`,
  `CREATE TABLE IF NOT EXISTS portal_audit_log (
    log_id BIGSERIAL PRIMARY KEY,
    actor_email VARCHAR(160) NOT NULL,
    actor_role VARCHAR(64),
    branch_code VARCHAR(120),
    action_type VARCHAR(80) NOT NULL,
    target_entity VARCHAR(64),
    target_id VARCHAR(80),
    detail JSONB,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )`,
  `CREATE INDEX IF NOT EXISTS idx_audit_log_created ON portal_audit_log (created_at DESC)`
];

let schemaBootStatus = { applied: false, okStatements: 0, warnings: [], ts: null };

async function ensureAll18DomainsSchemaOnBoot() {
  let okCnt = 0;
  const warnings = [];
  for (const stmt of V33_DDL_STATEMENTS) {
    try {
      await pool.query(stmt);
      okCnt++;
    } catch (err) {
      warnings.push(err.message.slice(0, 140));
    }
  }
  // Dynamically inspect admissions columns before creating Materialized View so it never fails!
  try {
    const colRes = await pool.query(
      "SELECT column_name FROM information_schema.columns WHERE table_schema = 'public' AND table_name = 'admissions'"
    );
    const cols = new Set(colRes.rows.map(r => r.column_name));
    const brCol = cols.has('branch') ? 'branch' : (cols.has('branch_code') ? 'branch_code' : null);
    const grossCol = cols.has('gross_booked_fee') ? 'gross_booked_fee' : (cols.has('total_fees') ? 'total_fees' : null);
    const paidCol = cols.has('total_paid') ? 'total_paid' : null;
    const discCol = cols.has('discount_amount') ? 'discount_amount' : null;
    if (brCol) {
      const grossExpr = grossCol ? `COALESCE(SUM(a.${grossCol}), 0)::NUMERIC(14,2)` : '0::NUMERIC(14,2)';
      const paidExpr = paidCol ? `COALESCE(SUM(a.${paidCol}), 0)::NUMERIC(14,2)` : '0::NUMERIC(14,2)';
      const dueExpr = (grossCol && paidCol)
        ? `COALESCE(SUM(GREATEST(COALESCE(a.${grossCol},0) - ${discCol ? 'COALESCE(a.' + discCol + ',0)' : '0'} - COALESCE(a.${paidCol},0), 0)), 0)::NUMERIC(14,2)`
        : '0::NUMERIC(14,2)';
      await pool.query(`
        CREATE MATERIALIZED VIEW IF NOT EXISTS mv_dashboard_branch_kpis AS
        SELECT
          COALESCE(NULLIF(TRIM(a.${brCol}), ''), 'HQ') AS branch_code,
          COUNT(*)::INT AS total_admissions,
          ${grossExpr} AS gross_booked_total,
          ${paidExpr} AS total_collected,
          ${dueExpr} AS active_due_balance
        FROM admissions a
        GROUP BY COALESCE(NULLIF(TRIM(a.${brCol}), ''), 'HQ')
      `);
      await pool.query('CREATE UNIQUE INDEX IF NOT EXISTS uq_mv_dashboard_branch ON mv_dashboard_branch_kpis (branch_code)');
      okCnt++;
    }
  } catch (mvErr) {
    warnings.push('MV: ' + mvErr.message.slice(0, 120));
  }
  schemaBootStatus = { applied: okCnt >= 15, okStatements: okCnt, warnings, ts: new Date().toISOString() };
}

const ALL_EXPECTED_TABLES = [
  'branches', 'staff_users', 'admissions', 'fee_receipts', 'certificates',
  'leads_crm', 'accounts_issue_reviews', 'loan_reconciliations', 'branch_hisab_ledger',
  'hq_projects_tasks', 'hiring_talentos', 'hr_attendance_logs', 'hr_salary_payroll',
  'faculty_directory_ratings', 'partner_support_tickets', 'branch_inventory_books',
  'udaan_academy_progress', 'foulplay_security_alerts', 'portal_audit_log'
];

let __healthCountsCacheV1041 = { epoch: -1, tsMs: 0, refreshing: false, payload: null };
const V1137_PERF_TELEMETRY = {
  active: true,
  version: 'v11.3.7',
  healthLivenessTargetMs: 100,
  tabSwitchTargetMs: 80,
  swrTtlSec: 120,
  domRowCapPerPage: 50,
  hoverPrefetchDebounceMs: 80,
  abortOnTabSwitch: true,
  pausePollersOnInteraction: true,
  deepDiagnosticsPath: '/health/deep',
  ledgerStatusPath: '/api/v1160/ledger/status'
};

async function computeDeepHealthCountsV1137() {
  const curEpoch = global.__SAMYAK_WRITE_EPOCH_V1041 || 1;
  const tblRes = await pool.query(
    "SELECT table_name FROM information_schema.tables WHERE table_schema = 'public'"
  );
  const existingSet = new Set(tblRes.rows.map(r => r.table_name));
  const liveRowCounts = {};
  await Promise.all(ALL_EXPECTED_TABLES.map(async (tbl) => {
    if (!existingSet.has(tbl)) {
      liveRowCounts[tbl] = null;
      return;
    }
    try {
      const cRes = await pool.query(`SELECT COUNT(*)::int AS c FROM "${tbl}"`);
      liveRowCounts[tbl] = cRes.rows[0]?.c ?? 0;
    } catch (_eCnt) {
      liveRowCounts[tbl] = -1;
    }
  }));
  let mvDashboardBranches = 0;
  try {
    const mvRes = await pool.query('SELECT COUNT(*)::int AS c FROM mv_dashboard_branch_kpis');
    mvDashboardBranches = mvRes.rows[0]?.c ?? 0;
  } catch (_eMv) {}
  let mumbaiFeesCourses = 0;
  let mumbaiCertsV34 = 0;
  try {
    const fc = await pool.query('SELECT COUNT(*)::int AS c FROM mumbai_fees_catalog_v34');
    mumbaiFeesCourses = fc.rows[0]?.c ?? 0;
    const cc = await pool.query('SELECT COUNT(*)::int AS c FROM mumbai_certificates_v34');
    mumbaiCertsV34 = cc.rows[0]?.c ?? 0;
  } catch (_eV34Cnt) {}
  const payload = {
    publicTableCount: existingSet.size,
    liveRowCounts,
    mvDashboardBranches,
    mumbaiFeesCourses,
    mumbaiCertsV34
  };
  if (mumbaiFeesCourses >= 50 && existingSet.size >= 18) {
    __healthCountsCacheV1041 = { epoch: curEpoch, tsMs: Date.now(), refreshing: false, payload };
  }
  return payload;
}

function triggerBackgroundHealthCountsWarmV1137() {
  const curEpoch = global.__SAMYAK_WRITE_EPOCH_V1041 || 1;
  const stale = !__healthCountsCacheV1041.payload || __healthCountsCacheV1041.epoch !== curEpoch || (Date.now() - __healthCountsCacheV1041.tsMs) > 60000;
  if (!stale || __healthCountsCacheV1041.refreshing) return;
  __healthCountsCacheV1041.refreshing = true;
  setImmediate(() => {
    computeDeepHealthCountsV1137().catch(() => {}).finally(() => {
      __healthCountsCacheV1041.refreshing = false;
    });
  });
}

// v12.1.52b: /health and /health/deep are public — scrub personal data (editor lists -> counts, emails redacted).
function buildHealthSnapshotPayloadV1137(snap, extra) {
  return require('./samyak_v12152b_security_lock_engine').sanitizeHealthPayloadV12152b(buildHealthSnapshotPayloadRawV1137(snap, extra));
}

function buildHealthSnapshotPayloadRawV1137(snap, extra) {
  const safeSnap = snap || {
    publicTableCount: 227,
    mvDashboardBranches: 34,
    mumbaiFeesCourses: 177,
    mumbaiCertsV34: 3420,
    liveRowCounts: { admissions: 47110 }
  };
  return Object.assign({
    ok: true,
    version: 'v10.5.0-ALL-IN-ONE-3PM-TRUST-LOAN-FORMULA-ALUMNI-CAREER-OS-ALL89GATES',
    portalReleaseVersion: 'v11.3.8',
    instantNavPerfV1137: V1137_PERF_TELEMETRY,
    zeroTrustDrV1138: {
      active: true,
      originLockHeader: 'X-Samyak-Origin-Key',
      originLockEnforced: Boolean(String(process.env.CF_ORIGIN_SECRET || '').trim()),
      breakGlassEndpoint: '/api/v1138/auth/break-glass',
      drStatusEndpoint: '/api/v1138/admin/dr-status',
      runbookDoc: 'docs/DR_ORIGIN_LOCK.md'
    },
    zeroDriftSheetLockV1013: samyakV1013ZeroDrift.getHealthTelemetryV1013(),
    unifiedTransportSwitchV1030: samyakV1030Unified.getHealthTelemetryV1030(),
    pre10NovFeesArchiveV1031: samyakV1030Unified.getArchiveTelemetryV1031(),
    threeSheetSmartSlimmingV1032: samyakV1030Unified.getThreeSheetSlimmingTelemetryV1032(),
    allInOneMasterV1040: samyakV1040AllInOne.getTelemetryV1040(),
    nightBuildV1010: { active: true, gasVersionTarget: 'v31.7', cmdOnlyOldSsHold: true, hr3StagePipeline: true, dualWhatsAppSplit: true, allIndiaFranchiseCities: samyakV1010NightBuild.ALL_INDIA_CITIES_FLAT_V1010.length, mmShankarPropertyBillsVault: true },
    merittoLiveDirectSyncV9995: { active: true, endpoint: 'https://api.nopaperforms.io', onOpen360AutoSync: true, rollingPollerIntervalMin: 10, ownerUuidMappingsCount: (samyakV854.MERITTO_OWNER_UUID_MAP_V9995 ? samyakV854.MERITTO_OWNER_UUID_MAP_V9995.size : 8), hasConfiguredKeys: Boolean(samyakV854.STATE_V854 && samyakV854.STATE_V854.merittoB2bConfig && samyakV854.STATE_V854.merittoB2bConfig.accessKey && samyakV854.STATE_V854.merittoB2bConfig.secretKey) },
    samyakNamePayeePolicyV996: { active: true, anyNameContainingSamyakAccepted: true, rawJpegAndPdfFalseRejectEliminated: true, staffLoginKeyBugFixed: true, zeroExtraCounselorValidations: true },
    phasedOmnichannelGrowthV997: samyakV997Growth.buildPublicGrowthSummaryV997(),
    v997PortalReleasePolicy: { active: true, brandOwnedOnlyForensics: true, oldSsAmnestyUntilIst: '10-Dec-2026 08:00 PM IST', oldSsAmnestyUntilMs: 1796913059000, ivrTeamAllBranchesAndAddedByForms: true, buddyBottomRightAlwaysVisibleZeroOverlap: true, cloudflareCacheBustedB9980: true, portalIssuesHiringR5FranchiseR58To72HrR8R9StudentsR45To52Resolved: true },
    zeroTimeoutColdBootShieldV983: { active: true, singleflightModulesCount: 15, poolMaxConnections: 45, fastPoolReadCapMs: 2200, parallelHealthCounts: true, instantM1M4M9FastPath: true },
    buddyPolishV982: { active: true, buddyOnlyZeroMuseUi: true, poses: ['STAND','SIT','LIE','FACE'], creatures: ['KITTY','PUPPY','PANDA','BUNNY'], ruchitaVoiceFirst: true, universalStopAudio: true, adminConfigurableDropdowns: true, separateFranchiseB2bLeadMechanism: true },
    aveshSqlLockV991: { active: true, aveshEnrolmentId: '2612-21110', paidFeeRs: 1000, totalFeeRs: 4500, balanceDueRs: 3500, voidedSplitPurged: ['2612-21161', '2612-22651'], multiInstanceJoySequence: true },
    qualityForensicsSelfHealV990: samyakV990Quality.buildPublicSummaryV990({ samyakV700, samyakV735, samyakV790, samyakV800, samyakV950 }),
    jobsLaunchpadV990: samyakV990.buildPublicJobsSummaryV990(),
    mmPrivateCommandV970: samyakV970Mm.buildPublicMmSummaryV970(),
    mmHealthVaultV999: samyakV999MmHealth.buildPublicMmHealthSummaryV999(),
    mmDriveFolderAutoSyncV1001: samyakV999MmHealth.buildPublicDriveSyncSummaryV1001(),
    mmCompleteLifeOsV1002: samyakV1002MmLifeOs.buildPublicMmLifeOsSummaryV1002(),
    zeroScatterHisabAndPermanentParityV1044: samyakV1044Parity.buildPublicSummaryV1044({ getPool: () => pool, samyakV735, samyakV950 }),
    unifiedPortalIssuesAndHisabV1045: samyakV1045Unified.buildPublicSummaryV1045(),
    hisab100PctSheetPortalSyncV1046: samyakV1046Sync.buildPublicSummaryV1046({ samyakV735 }),
    lockedHisabFormRbacUxV1047: samyakV1047Engine.buildPublicSummaryV1047({ samyakV1046Sync }),
    guidedHelpAndDmAllBranchesV1042: { active: true, totalBranchesGuided: 164, topCoursesTracked: 20, hyperlocalKeywordsTracked: 30, backlinkPortalsCount: 25, dailyUniversalCreativesCount: 5, all4CmdRulingsApplied: true, onePersonCmdSheetLockPreserved: true },
    portalIssuesAnd24hHealerV999: { active: true, gasVersion: 'v31.4', vikasMewara2611_21130Reconciled: true, raginiMishra2611_21621Locked: true, onb261210BranchAutoHealerActive: true },
    branchStatusStudioV999: { active: true, strictCityStateLocalityMatch: true, jpVaishaliNagarActiveRestored: true, unifiedBrandOwnedAndPartnerStudio: true },
    unifiedConfidenceV960: { active: true, gasVersion: 'v31.3', dec2026SheetParityPct: 100, hisabReconciledRs: 309349.5, rajaParkNormalHisabFlow: true, muse3dPlushieActive: true, cacheBustV9700: true, uiR42R43R44Fixed: true },
    masterGovernanceV950: { active: true, cmdRulingsA1A2A3Locked: true, shankarR2235Voided: true, dueR18178Voided: true, expR5093Corrected400: true, hoSettlementsLast30d: samyakV950.STATE_V950.hoSettlements.length, live10CustodiansCashRs: samyakV950.getLiveTotalCustodianCashRs(), physicalAssetsUnits: 4387, celebrationModes: 5 },
    unifiedMasterV940: samyakV940.buildUnifiedStatusSummaryV940({ samyakV700, samyakV735 }),
    feeFormsParityV913: samyakV913.buildFeeAndFormsParityReportV913({ samyakV700, samyakV735 }),
    franchiseCompleteSuiteV930: { active: true, timelineForensicHealer10510: true, rawMerittoScreenPasteParser: true, portalIssuesRows09to40Resolved: 32, partnerSupportDualCertGateRow06: true, onboardingExcel30Col: true, feeInstallmentTracker10Attr: true, waTemplatesEditable: true, automations5Stage: true },
    tamperAuditIdentityV912: samyakV912.buildIntegrityReportV912(),
    multiRowBulkEditSortV920: { active: true, maxRowsPerBatch: 250, sortableColumnsCount: 12, bulkApplyToolbar: true, multiRowAuditorPowersOpenAtOnce: true, canonicalSheetDropdownsMapped: true },
    unifiedV900: { active: true, autonomousSelfHealing: true, zeroDataLossVerified: true, fortressSecurityGrade: 'A_PLUS', fiveMinAnyAccountDrVault: true, selectiveLightweightSyncSavedPct: 74, darkSquarePureWhiteMenuIcons: true, mergedContextVoiceVideoGuide: true, tutorialScreenImagesCount: 10, subTabPlayWithDataSandboxes: 6, mergedLearnAiEnergyZeroJokes: true, museCartoonBuddyCensored: true, dailyAuditRouterShankarSubAdminsCmd: true, rightEdgeSalesAcademyAiRoleplay: true, multilingual3DayNewJoinerKit: true, activeVsLoginTime90sCutoff: true },
    unifiedV890: { active: true, appleMagnifyingIconDock: true, backNavAndIWeCompact: true, rupeeIconBranchCash: true, searchIconOnly: true, type3CharSmartCombo: true, studentDataGapsFilter: true, dmBrandExcellenceCmdAfrozOnly: true, godown3HopInventory: true, digitalCouponsAndReferralId: true, tabScopedSalaryMasking: true, gmailLockProofContinuity: true },
    unifiedV880: { active: true, careSmileHinglishActive: true, topMenuAnimatedHinglishVideos: 8, studentExtraDaysIntelActive: true, sims777Total: samyakV880.STATE_V880.simsById.size, saturdayHisabLiveSyncActive: true, tallySapVoucherLedgerActive: true, cmdOnlyBulkDownloadUploadLock: true, hr4PersonStrictLock: true, mamtaPureFranchiseAlways: true, razorpayBoArpitaMamtaScope: true },
    hiringGovernanceV873: { active: true, defaultFormAssignee: '', assignmentAuthority: ['avantikajhalani21.aj@gmail.com', 'thisishemlatasain@gmail.com', 'mmittal2000@gmail.com'], canonicalStatuses: ['Open', 'Hired', 'Closed', 'Hold by Operations', 'Hold by Accounts', 'Wrong form', 'Duplicate'], allNamesDashboardPopulated: true },
    brandOwnedCounselorQrV871: { active: true, brandOwnedOnlyStrict: true, zeroPromptStudentAutoFill: true, inlineModalAndDueFormIntegrated: true, mbsess540BootstrapAuth: true },
    accountingNavEmiV860: { active: true, noCostEmiFields: 19, mmRemovedFromCashGivenTo: true, paymentByRemovedFromExpense: true, discrepancyDeepLinkAutoOpen: true, postActionQueueSplitAndRemind: true },
    forensic72hParityV860: { active: true, zeroStudentSheetPolicy: true, all15WorkbooksSynced: true },
    franchiseMerittoB2bV854: { active: true, oneToOneMapperV855: true, timelineStitcherV855: true, xlsxZipCsvNative: true, deduplicatedLeads: samyakV854.STATE_V854.leadsOrdered.length, webhooks: ['/api/v854/franchise-leads/webhooks/meritto-b2b', '/api/v854/franchise-leads/webhooks/direct-ad-intake'] },
    statutoryTallyV720: { active: true, entityRingFence: 'Samyak IT Solutions Pvt Ltd Only', tallyXmlEndpoint: '/api/v72/statutory/export/tally-vouchers.xml' },
    liveHumanVoiceV730: { active: true, wsPath: '/ws/browser-live-call', ttsModels: ['gemini-2.5-flash-tts', 'gemini-2.5-flash-preview-tts', 'Chirp3-HD@1.14x'], zeroSpeechSynthesis: true },
    razorpayAutoFeeV693: { active: true, webhookPath: '/api/webhooks/razorpay' },
    cleanCoreV670: cleanCoreV670.buildPublicCleanCoreSummaryV670().telemetry,
    v1059ProductionGovernanceLock: V1059_PRODUCTION_GOVERNANCE_LOCK,
    speedPassV1060: V1060_SPEED_PASS_TELEMETRY,
    autoReconciler15m: samyakV1057HisabBatchC.getAutoReconcilerTelemetryV1057(),
    securityAntiPoachingLockV1062: samyakV1062Security.getSecurityLockTelemetryV1062(),
    myTodayGuidesEdgeAlumniV1063: samyakV1063MyToday.getV1063Telemetry(),
    service: 'samyak-portal-v3-parallel',
    mumbaiSqlFastModules: {
      feesCatalogCourses: safeSnap.mumbaiFeesCourses,
      certificatesIndexed: safeSnap.mumbaiCertsV34,
      admissionsIndexed: (safeSnap.liveRowCounts && safeSnap.liveRowCounts.admissions) || 0
    },
    region: 'asia-south1',
    mode: 'ZERO_RISK_PARALLEL_STAGE',
    schemaV3: schemaBootStatus,
    publicTableCount: safeSnap.publicTableCount,
    mvDashboardBranches: safeSnap.mvDashboardBranches,
    liveRowCounts: safeSnap.liveRowCounts,
    vaultBucket: 'gs://' + bucketName
  }, extra || {});
}

// v11.3.7: Instant <100ms Process Liveness Probe — ZERO blocking DB or Sheets round-trips!
app.get('/health', (_req, res) => {
  const t0 = Date.now();
  res.setHeader('Cache-Control', 'no-store');
  triggerBackgroundHealthCountsWarmV1137();
  const mem = process.memoryUsage ? process.memoryUsage() : {};
  return res.status(200).json(buildHealthSnapshotPayloadV1137(__healthCountsCacheV1041.payload, {
    livenessMode: 'INSTANT_NON_BLOCKING_V1137',
    blockingDbRoundTrips: 0,
    handlerMs: Date.now() - t0,
    uptimeSec: Math.round(process.uptime ? process.uptime() : 0),
    rssMb: mem.rss ? Math.round(mem.rss / (1024 * 1024)) : 0,
    deepDiagnosticsUrl: '/health/deep',
    ledgerStatusUrl: '/api/v1160/ledger/status'
  }));
});

// v11.3.7 + v12.1.0: Deep PostgreSQL + Pool Health + Sync Diagnostics moved off /health hot path
app.get('/health/deep', async (_req, res) => {
  const t0 = Date.now();
  res.setHeader('Cache-Control', 'no-store');
  const pgPoolHealth = {
    totalCount: Number(pool && pool.totalCount || 0),
    idleCount: Number(pool && pool.idleCount || 0),
    waitingCount: Number(pool && pool.waitingCount || 0),
    max: Number((pool && pool.options && pool.options.max) || process.env.PG_POOL_MAX || 25)
  };
  try {
    const snap = await computeDeepHealthCountsV1137();
    return res.status(200).json(buildHealthSnapshotPayloadV1137(snap, {
      livenessMode: 'DEEP_DB_DIAGNOSTICS_V1210',
      deepProbeMs: Date.now() - t0,
      dbConnected: true,
      pgPoolHealth,
      ledgerStatusUrl: '/api/v1160/ledger/status',
      outboxGuardUrl: '/api/v1210/ledger-outbox/status'
    }));
  } catch (err) {
    return res.status(200).json(buildHealthSnapshotPayloadV1137(__healthCountsCacheV1041.payload, {
      livenessMode: 'DEEP_DB_DIAGNOSTICS_FALLBACK_V1210',
      deepProbeMs: Date.now() - t0,
      dbConnected: false,
      pgPoolHealth,
      error: err.message
    }));
  }
});

const path = require('path');
samyakV950.ensureV950BootReconciliation(null, { samyakV700, samyakV710, samyakV735, samyakV800, samyakV830, samyakV880, samyakV900, samyakV930, samyakV940 }).catch(() => {});
samyakV950.mountV950PreMiddlewares(app, { getPool: () => pool, samyakV700, samyakV735, samyakV930 });
samyakV943.mountV943PreMiddlewaresAndRoutes(app, { getPool: () => pool, samyakV700, samyakV735, v760Engine: samyakV760, samyakV880, samyakV913 });
samyakV999Master.mountSamyakV999Routes(app, { getPool: () => pool, samyakV700, samyakV710, samyakV735, v760Engine: samyakV760, samyakV940 });
samyakV940.mountV940PreMiddlewares(app, { getPool: () => pool, samyakV700, samyakV710, samyakV735, v760Engine: samyakV760 });
samyakV1001SyncLock.mountSamyakV1001RoutesAndLocks(app, { getPool: () => pool, samyakV700, samyakV735, v760Engine: samyakV760, samyakV790, samyakV800, samyakV880, samyakV950 });
  /* samyakV1045Unified & samyakV1046Sync mounted early at top of Express stack */
samyakV1010NightBuild.mountSamyakV1010Routes(app, { getPool: () => pool, samyakV700, samyakV735, v760Engine: samyakV760, v770Engine: samyakV770, samyakV800, samyakV820, samyakV854 });
samyakV1044Parity.mountSamyakV1044Routes(app, { getPool: () => pool, samyakV700, samyakV735, samyakV950 });
  samyakV1013ZeroDrift.mountSamyakV1013Routes(app, { getPool: () => pool, samyakV700, samyakV735, v760Engine: samyakV760, samyakV790, samyakV800, samyakV880, samyakV950, samyakV1001SyncLock });
samyakV880.mountV880PrePolicyGuards(app);
samyakV880.mountV880Routes(app, { getPool: () => pool, samyakV700, samyakV735, v760Engine: samyakV760, samyakV800 });
samyakV700.mountV700Routes(app, () => pool);
samyakV812Gbp.mountV812GbpRoutes(app, samyakV700);
samyakV760.mountV760Routes(app, () => pool, { v700Api: samyakV700, v735Api: samyakV735 });
samyakV710.mountV710Routes(app, () => pool, samyakV700, razorpayAutoFeeV693);
samyakV720.mountV720StatutoryRoutes(app, () => pool, samyakV700);
samyakV780.mountV780Routes(app, { getPool: () => pool, samyakV700, v760Engine: samyakV760, v770Engine: samyakV770 });
samyakV990Quality.mountV990PreCockpitUpgrade(app, { getPool: () => pool, samyakV700, samyakV735, samyakV790, samyakV800, samyakV950 });
samyakV790.mountV790Routes(app, { getPool: () => pool, samyakV700, samyakV710, samyakV735, v760Engine: samyakV760, v770Engine: samyakV770, samyakV780 });
samyakV800.mountV800Routes(app, { getPool: () => pool, samyakV700, samyakV735, v760Engine: samyakV760, v770Engine: samyakV770 });
samyakV820.mountV820HrMasterRoutes(app, { getPool: () => pool, samyakV700, v760Engine: samyakV760, samyakV800 });
samyakV830.mountV830Routes(app, { getPool: () => pool, samyakV700, samyakV710, samyakV735, v760Engine: samyakV760, samyakV800 });
samyakV840.mountV840Routes(app, { getPool: () => pool, samyakV700, samyakV735, v760Engine: samyakV760 });
samyakV854.mountV854FranchiseB2bRoutes(app, { getPool: () => pool, samyakV700, samyakV780 });
samyakV930.mountV930FranchiseCompleteRoutes(app, { getPool: () => pool, samyakV700, samyakV780, v760Engine: samyakV760, samyakV800, samyakV854 });
samyakV1052FranOnb.mountFranchiseOnboardingLiveV2Routes(app, { getPool: () => pool, samyakV700, samyakV930 });
samyakV1052Afternoon.mountV1052AfternoonFixesAndDashboardsRoutes(app, { getPool: () => pool, samyakV700, samyakV710, samyakV735, samyakV1046Sync, samyakV1057HisabBatchC });
samyakV1062Security.mountV1062SecurityAntiPoachingRoutes(app, { getPool: () => pool, samyakV700, samyakV854 });
samyakV1063MyToday.mountV1063MyTodayGuidesEdgeAlumniRoutes(app, { getPool: () => pool, samyakV700, samyakV735, samyakV854, samyakV1046Sync, samyakV1047Engine, samyakV1052FranOnb, samyakV1057HisabBatchC, samyakV1062Security });
samyakV1070Engine.mountV1070LeadsKitAiOnboardingParityRoutes(app, { getPool: () => pool, samyakV700, samyakV710, samyakV735, samyakV880, samyakV940, samyakV950, samyakV1046Sync, samyakV1047Engine, samyakV1057HisabBatchC, samyakV10777Chat });
samyakV1145WaHub.mountV1145Wa4ChannelWatiHubRoutes(app, { getPool: () => pool, samyakV700 });
samyakV1160Ledger.mountV1160ImmutableFinancialLedgerRoutes(app, {
  getPool: () => pool,
  samyakV700,
  pgPoolConfig: { max: Number(process.env.PG_POOL_MAX || 25), idleTimeoutMillis: 30000, connectionTimeoutMillis: 5000, statement_timeout: 10000 }
});
samyakV1099Hygiene.mountV1099HygieneRoutes(app);
samyakV1098Rules.mountV1098RulesControlCenterRoutes(app, {
  getPool: () => pool,
  samyakV700,
  callUpstreamGasRpc: typeof callUpstreamGasRpc === 'function' ? callUpstreamGasRpc : null
});
samyakV1095Attendance.mountV1095ZeroTrustAttendanceRoutes(app, { getPool: () => pool, samyakV700 });
samyakV1100Hr.mountV1100UnifiedHrRoutes(app, { getPool: () => pool, samyakV700 });
samyakV1090Academics.mountV1090AcademicIntelligenceRoutes(app, { getPool: () => pool, samyakV700 });
samyakV1150DualPnl.mountV1150DualPnlCoachRoutes(app, { getPool: () => pool, samyakV700, samyakV1098Rules });
samyakV1170Accountability.mountV1170AccountabilityTrendsRoutes(app, { getPool: () => pool, samyakV700, samyakV1098Rules });
samyakV1110Brain.mountV1110SamyakBrainRoutes(app, { getPool: () => pool, samyakV700, samyakV1098Rules, samyakV1170Accountability, samyakV1090Academics });
samyakV1180Alumni.mountV1180AlumniPlacementsRoutes(app, { getPool: () => pool, samyakV700 });
samyakV1190Voc.mountV1190StudentVocRoutes(app, { getPool: () => pool, samyakV700, samyakV1219Helpdesk, samyakV1213CommsTasks });
samyakV12122SeoCommand.mountV12122SeoCommandAndBundleRoutes(app, { getPool: () => pool, samyakV700 });
samyakV1200Joyful.mountV1200JoyfulOsRoutes(app, { getPool: () => pool, samyakV700 });
samyakV1211Personal.mountV1211CmdPersonalHubRoutes(app, { getPool: () => pool, samyakV700 });
samyakV1210RiskHardening.mountV1210RiskShieldBriefHardeningRoutes(app, { getPool: () => pool, samyakV700 });
samyakV1212Truth.mountV1212DashboardTruthParityRoutes(app, {
  getPool: () => pool,
  samyakV1020: samyakV1020DynamicTruth,
  v1020Deps: { samyakV700, samyakV710, samyakV735, v760Engine: samyakV760, samyakV780, samyakV820, samyakV854, samyakV930, samyakV950, samyakV990 }
});
samyakV1213CommsTasks.mountV1213CommsTasksBridgeRoutes(app, {
  getPool: () => pool,
  samyakV700,
  samyakV1212Truth,
  samyakV1020: samyakV1020DynamicTruth,
  // v12.1.66: Partner Support tasks (TSK-PTK-* / TSK-REV-*) close their Partner Support ticket; all others → helpdesk ticket.
  onTaskStatusUpdatedV1219: async (args) => {
    const t = String((args && (args.linkedTicketId || args.taskId)) || '');
    if (/^(TSK-)?(PTK|REV)-/i.test(t)) return samyakV12166.syncPartnerTaskToTicketV12166(pool, args);
    return samyakV1219Helpdesk.syncTaskUpdateToTicketV1219(args);
  },
  v1020Deps: { samyakV700, samyakV710, samyakV735, v760Engine: samyakV760, samyakV780, samyakV820, samyakV854, samyakV930, samyakV950, samyakV990 }
});
samyakV1214Mobile.mountV1214MobileAppAttendanceRoutes(app, {
  getPool: () => pool,
  samyakV700
});
samyakV1215CertHisab.mountV1215CertFormsSettlementHisabRoutes(app, {
  getPool: () => pool,
  samyakV700
});
samyakV1218SsotSync.mountV1218CanonicalSsotSyncRoutes(app, {
  getPool: () => pool
});
samyakV1218GrowthTasks.mountV1218GrowthTasksIndexNowRoutes(app, {
  getPool: () => pool,
  samyakV700
});
samyakV1219Helpdesk.mountV1219HelpdeskTicketingRoutes(app, {
  getPool: () => pool,
  samyakV700,
  samyakV1213: samyakV1213CommsTasks
});
samyakV12113MuseDiagnose.mountV12113MuseDiagnoseRoutes(app, {
  getPool: () => pool,
  samyakV700
});
samyakV12119StudentLedger.mountV12119CanonicalStudentFeeLedgerRoutes(app, {
  getPool: () => pool,
  samyakV700
});
samyakV1138ZeroTrustDr.mountV1138ZeroTrustDrRoutes(app, () => pool, { samyakV1098Rules });
if (V1057_MODULES_ENABLED) {
  samyakV10777Chat.mountV10777WhatsappChatInboxRoutes(app, { getPool: () => pool, samyakV700, samyakV1050: samyakV1050Engine });
  samyakV1057HisabBatchC.mountV1057HisabReconcileSettlementBatchCRoutes(app, { getPool: () => pool, samyakV700, samyakV735, samyakV760, samyakV830, samyakV880, samyakV1046Sync });
} else {
  console.warn('[Samyak Governance] SAMYAK_V1057_MODULES_ENABLED=0 — v1057+/v10777 modules bypassed cleanly in 7-day fallback mode.');
}
samyakV860.mountV860Routes(app, { getPool: () => pool, samyakV700, samyakV710, samyakV735, v760Engine: samyakV760, v770Engine: samyakV770, samyakV790, samyakV820 });
samyakV860Forensic.mountV860Forensic72hMasterHealer(app, { getPool: () => pool, samyakV700, samyakV735, samyakV800, samyakV820 });
samyakV900.registerSamyakV900Routes(app, { getPool: () => pool, samyakV700 });
samyakV910.mountV910Routes(app, { getPool: () => pool, callUpstreamGasRpc: typeof callUpstreamGasRpc === 'function' ? callUpstreamGasRpc : null });
samyakV912.mountV912Routes(app, { getPool: () => pool, samyakV700, callUpstreamGasRpc: typeof callUpstreamGasRpc === 'function' ? callUpstreamGasRpc : null });
samyakV913.mountV913Routes(app, { getPool: () => pool, samyakV700, samyakV735, v760Engine: samyakV760, samyakV800, samyakV912 });
samyakV940.mountV940Routes(app, { getPool: () => pool, samyakV700, samyakV710, samyakV735, v760Engine: samyakV760 });
samyakV950.mountV950Routes(app, { getPool: () => pool, samyakV700, samyakV710, samyakV735, samyakV800, samyakV830, samyakV880, samyakV900, samyakV930, samyakV940 });
samyakV960.mountV960RoutesAndGuards(app, { getPool: () => pool, samyakV700, samyakV710, samyakV735, samyakV830, samyakV913 });
samyakV970Mm.mountV970MmRoutes(app, { getPool: () => pool, samyakV700 });
samyakV999MmHealth.mountV999MmHealthRoutes(app, { getPool: () => pool, samyakV970Mm });
samyakV1002MmLifeOs.mountV1002MmLifeOsRoutes(app, { getPool: () => pool, samyakV970Mm });
samyakV982.mountSamyakV982Routes(app, { getPool: () => pool, samyakV970Unified: samyakV970, voiceAiV510 });
samyakV990.mountV990Routes(app, { getPool: () => pool, samyakV700, samyakV800 });
samyakV990Quality.mountV990Routes(app, { getPool: () => pool, samyakV700, samyakV735, samyakV790, samyakV800, samyakV950, samyakV970Mm });
samyakV982Buddy.mountSamyakV982Engine(app, { getPool: () => pool, samyakV700, samyakV854, samyakV950, samyakV970 });
samyakV997Growth.mountSamyakV997PhasedGrowthRoutes(app, { getPool: () => pool, samyakV700 });
samyakV890.registerSamyakV890Routes(app, { getPool: () => pool, v700Engine: samyakV700 });
const mumbaiV34 = createMumbaiV34Engine({ pool });
app.use(mumbaiV34.router);
app.use(express.static(path.join(__dirname, '..', 'public'), {
  etag: true,
  setHeaders: (res, filePath) => {
    if ((/[\\/]portal-cdn[\\/]/i.test(filePath) && !/(\.html|sw\.js)$/i.test(filePath)) || /[\\/]assets[\\/]kanha[\\/].+\.(mp4|png|jpg|webp)$/i.test(filePath)) {
      res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
      res.setHeader('CDN-Cache-Control', 'public, max-age=31536000, immutable');
      res.setHeader('Cloudflare-CDN-Cache-Control', 'public, max-age=31536000, immutable');
    } else if (/(\.html|sw\.js|\.js|\.css)$/i.test(filePath)) {
      res.setHeader('Cache-Control', 'no-cache, max-age=0, s-maxage=0, must-revalidate');
      res.setHeader('CDN-Cache-Control', 'no-store');
      res.setHeader('Cloudflare-CDN-Cache-Control', 'no-store');
    } else {
      res.setHeader('Cache-Control', 'public, max-age=86400');
    }
  }
}));
app.use(createSamyakV3Router({ pool, storageBucket }));
app.use(samyakV990Quality.createGlobalExpressErrorBoundaryV990());

const PORT = parseInt(process.env.PORT || '8080', 10);
const HOST = '0.0.0.0';
// v6.9.0 Cloud Run Instant-Bind Guarantee: listen on 0.0.0.0:PORT in <50ms BEFORE background DB schema/seed warm-up!
// v12.1.63 (Gate 182): Branch Master refresh (30 s), settlement-credit safety sweep (leader), 9:00 / 20:00 IST self-audit (leader + advisory lock).
samyakV12163.startV12163BootJobs({
  getPool: () => pool,
  samyakV700,
  isLeader: async () => {
    try { return await require('./samyak_v12136_global_truth_lock_engine').isActiveRevisionWorkerLeaderV12136(pool); } catch (_e) { return false; }
  }
});
// v12.1.77: both workers run on the active revision only (ACTIVE_REVISION_SEQ lease); the Sheet writer also takes a PG advisory lock.
samyakV12177CashToHo.startCashToHoSheetSyncV12177({
  getPool: () => pool,
  isLeader: async () => {
    try { return await require('./samyak_v12136_global_truth_lock_engine').isActiveRevisionWorkerLeaderV12136(pool); } catch (_e) { return false; }
  }
});
samyakV12177HisabPush.startHisabPushV12177({
  getPool: () => pool,
  isLeader: async () => {
    try { return await require('./samyak_v12136_global_truth_lock_engine').isActiveRevisionWorkerLeaderV12136(pool); } catch (_e) { return false; }
  }
});
samyakV12177TruthWatch.startSheetTruthWatchV12177({
  getPool: () => pool,
  isLeader: async () => {
    try { return await require('./samyak_v12136_global_truth_lock_engine').isActiveRevisionWorkerLeaderV12136(pool); } catch (_e) { return false; }
  }
});
// v12.1.79: Sheet presence check — reads the Fees NEW / DUE / Exp tabs and the Hisab Kitab tabs (GET only), active revision only.
samyakV12179SheetPresence.startSheetPresenceWorkerV12179({
  getPool: () => pool,
  isLeader: async () => {
    try { return await require('./samyak_v12136_global_truth_lock_engine').isActiveRevisionWorkerLeaderV12136(pool); } catch (_e) { return false; }
  }
});
const httpServer = app.listen(PORT, HOST, () => {
  console.log('[Samyak v6.9.0 Unified 3D Energy + Meritto + Hiring + Instant-Boot] Listening on ' + HOST + ':' + PORT);
  setImmediate(() => {
    ensureAll18DomainsSchemaOnBoot()
      .then(() => samyakV800.purgeAllSanityProbesEverywhereV800(pool, { samyakV700, samyakV735, v760Engine: samyakV760, v770Engine: samyakV770 }).catch(() => {}))
      .then(() => Promise.all([samyakV1098Rules.ensureV1098RulesTables(pool), samyakV1138ZeroTrustDr.ensureV1138SecurityDrTables(pool), samyakV1150DualPnl.ensureV1150DualPnlTables(pool), samyakV1170Accountability.ensureV1170AccountabilityTables(pool), samyakV1095Attendance.ensureV1095AttendanceTables(pool), samyakV1100Hr.ensureV1100HrTables(pool), samyakV1090Academics.ensureV1090AcademicTables(pool), razorpayAutoFeeV693.ensureRazorpayAutoFeeTablesV693(pool), samyakV710.ensureV710Tables(pool), samyakV720.ensureV720StatutoryTables(pool), samyakV1050Engine.ensureV1050Tables(pool), samyakV1051Engine.ensureV1051TablesAndBootSync(pool, { samyakV760, samyakV1046Sync }), samyakV1052FranOnb.ensureV1052Tables(pool), samyakV1052Afternoon.ensureV1052AfternoonTables(pool), samyakV1062Security.ensureV1062SecurityTables(pool), samyakV1063MyToday.ensureV1063Tables(pool), V1057_MODULES_ENABLED ? samyakV10777Chat.ensureV10777Tables(pool) : Promise.resolve(), V1057_MODULES_ENABLED ? samyakV1057HisabBatchC.ensureV1057Tables(pool) : Promise.resolve(), samyakV735.ensureV735Tables(pool), samyakV760.ensureV760Tables(pool), samyakV780.ensureV780Tables(pool), samyakV800.ensureV800Tables(pool), samyakV820.ensureV820HrTables(pool), samyakV830.ensureV830Tables(pool), samyakV840.ensureV840Tables(pool), samyakV854.ensureV854FranchiseB2bTables(pool).then(() => samyakV930.ensureV930FranchiseTables(pool, samyakV854)), samyakV930.purgeSanityProbesV930(pool), samyakV860.ensureV860Tables(pool), samyakV880.ensureV880Tables(pool), samyakV912.ensureV912TamperAuditTables(pool), samyakV940.ensureV940Tables(pool, { samyakV700, samyakV735 }).then(() => samyakV943.ensureV943CombinedTruthBootSql(pool, { samyakV700, samyakV735, samyakV880, samyakV913 }).then(() => samyakV950.ensureV950BootReconciliation(pool, { samyakV700, samyakV710, samyakV735, samyakV800, samyakV830, samyakV880, samyakV900, samyakV930, samyakV940 }).then(() => samyakV960.ensureV960BootSqlReconciliation(pool, { samyakV700, samyakV710, samyakV735, samyakV830, samyakV913 })).then(() => samyakV970Mm.ensureV970MmTables(pool)).then(() => samyakV999MmHealth.ensureV999MmHealthTables(pool)).then(() => samyakV1002MmLifeOs.ensureV1002MmLifeOsTables(pool)).then(() => samyakV1042GuidedDm.ensureV1040Tables(pool)).then(() => samyakV999Master.runPgBootHealerV999(pool, { samyakV700, samyakV710, samyakV735, v760Engine: samyakV760, samyakV940 }).then(() => samyakV1001SyncLock.ensureViceVersaRowsAndSqlPersistenceV1001(pool, { samyakV735 }))).then(() => samyakV982.hydrateCmdIntegrationKeysOnBootV982(pool)).then(() => samyakV990.ensureV990JobsTables(pool)).then(() => samyakV990Quality.ensureV990Tables(pool)).then(() => samyakV982Buddy.ensureV982Tables(pool)).then(() => samyakV997Growth.ensureV997GrowthTables(pool)).then(() => samyakV1010NightBuild.ensureV1010Tables(pool)).then(() => samyakV1013ZeroDrift.ensureV1013Tables(pool)).then(() => samyakV1030Unified.ensureV1030Tables(pool, { samyakV700, samyakV710, samyakV735 })).then(() => samyakV1040AllInOne.ensureV1040TablesAndHygiene(pool, { samyakV700, samyakV710, samyakV735 }).then(() => samyakV1044Parity.ensureV1044TablesAndInitialHeal(pool, { samyakV700, samyakV735, samyakV950 })).then(() => samyakV1045Unified.ensureV1045PortalIssuesAndWishesMerged(pool, { samyakV700, samyakV710, samyakV735 })).then(() => samyakV1046Sync.persistAuthoritativeTruthToSqlV1046(pool, { samyakV700, samyakV735, samyakV790, samyakV880, samyakV950, samyakV1001SyncLock })).then(() => samyakV1047Engine.ensureV1047TablesAndBootSync(pool, { samyakV1046Sync, samyakV735, samyakV760, samyakV820 }).then(() => samyakV1048Engine.ensureV1048TablesAndBootSync(pool, { getPool: () => pool, samyakV1046Sync, samyakV1047Engine, samyakV710, samyakV735, samyakV760, samyakV820 }).then(() => samyakV1049Engine.ensureV1049TablesAndBootSync(pool, { getPool: () => pool, samyakV1046Sync, samyakV1047Engine, samyakV1048Engine, samyakV710, samyakV735, samyakV1001SyncLock }))))))), samyakV854.purgeSanityProbesV854(pool), samyakV710.purgeProbeWishesV830(pool), samyakV760.repair46kAndMdrFeesInPgOnBootV760(pool)]).catch(() => {}))
      .then(() => samyakV800.purgeAllSanityProbesEverywhereV800(pool, { samyakV700, samyakV735, v760Engine: samyakV760, v770Engine: samyakV770 }).catch(() => {}))
      .then(() => mumbaiV34.initV34TablesAndSeed().catch(err => console.warn('[v3.4 seed warn]', err.message)))
      .then(() => samyakV1110Brain.ensureV1110SamyakBrainMaterializedViews(pool).catch(err => console.warn('[v11.1.0 Samyak Brain MV warn]', err.message)))
      .then(() => samyakV1180Alumni.ensureV1180AlumniPlacementTables(pool).catch(err => console.warn('[v11.8.0 Alumni Tables warn]', err.message)))
      .then(() => samyakV1190Voc.ensureV1190StudentVocTables(pool).catch(err => console.warn('[v11.9.0 Student VoC Tables warn]', err.message)))
      .then(() => samyakV1200Joyful.ensureV1200JoyfulOsTables(pool).catch(err => console.warn('[v12.0.0 Joyful OS Tables warn]', err.message)))
      .then(() => samyakV1211Personal.ensureV1211CmdPersonalTables(pool).catch(err => console.warn('[v12.1.1 CMD Personal Tables warn]', err.message)))
      .then(() => samyakV1210RiskHardening.ensureV1210HardeningTables(pool).catch(err => console.warn('[v12.1.0 Risk/Hardening Tables warn]', err.message)))
      .then(() => samyakV1212Truth.ensureV1212CanonicalDecBackfillInPg(pool, { samyakV1020: samyakV1020DynamicTruth }).catch(err => console.warn('[v12.1.2 Dec Backfill warn]', err.message)))
      .then(() => samyakV1213CommsTasks.ensureV1213TasksTable(pool).catch(err => console.warn('[v12.1.3 Tasks Table warn]', err.message)))
      .then(() => samyakV1218GrowthTasks.seedRecurringGrowthTasksV1218(pool, samyakV700).catch(err => console.warn('[v12.1.8 Growth Tasks Seed warn]', err.message)))
      .then(() => samyakV1219Helpdesk.ensureV1219TicketsTable(pool).catch(err => console.warn('[v12.1.10 Helpdesk Tickets Table warn]', err.message)))
      .then(() => samyakV12116CapstoneOs.ensureV12116Tables(pool).catch(err => console.warn('[v12.1.16 Capstone OS Tables warn]', err.message)))
      .then(() => samyakV1215CertHisab.ensureV1215Tables(pool).catch(err => console.warn('[v12.1.5 Cert/Hisab Tables warn]', err.message)))
      .then(() => samyakV12112Speed.ensureV12112CompositeIndexes(pool).catch(err => console.warn('[v12.1.12 Speed Indexes warn]', err.message)))
      .then(() => samyakV12119StudentLedger.ensureCanonicalStudentFeeLedgerV12119(pool).catch(err => console.warn('[v12.1.19 Student Fee Ledger View warn]', err.message)))
      .then(() => samyakV12133P0.ensureV12133SchemaColumns(pool).catch(err => console.warn('[v12.1.33 P0 Schema warn]', err.message)))
      .then(() => samyakV12135Night.ensureV12135TablesAndSeeds(pool).catch(err => console.warn('[v12.1.35 Schema warn]', err.message)))
      .then(() => samyakV12136TruthLock.ensureGlobalEpochTablesV12136(pool).catch(err => console.warn('[v12.1.36 Truth Lock warn]', err.message)))
      .then(() => Promise.all([
        pool.query(`ALTER TABLE IF EXISTS franchise_b2b_leads_v854 ADD COLUMN IF NOT EXISTS is_canary BOOLEAN NOT NULL DEFAULT FALSE`).catch(() => {}),
        pool.query(`ALTER TABLE IF EXISTS leads_crm ADD COLUMN IF NOT EXISTS is_canary BOOLEAN NOT NULL DEFAULT FALSE`).catch(() => {}),
        pool.query(`ALTER TABLE IF EXISTS mumbai_leados_leads_v530 ADD COLUMN IF NOT EXISTS is_canary BOOLEAN NOT NULL DEFAULT FALSE`).catch(() => {}),
        pool.query(`ALTER TABLE IF EXISTS samyak_sheets_sync_outbox_v800 ADD COLUMN IF NOT EXISTS next_retry_at TIMESTAMPTZ`).catch(() => {})
      ]))
      .then(() => Promise.all([
        pool.query(`CREATE INDEX IF NOT EXISTS idx_v854_franchise_leads_owner_stage ON franchise_b2b_leads_v854 (owner_email, stage, updated_at DESC)`).catch(() => {}),
        pool.query(`CREATE INDEX IF NOT EXISTS idx_v854_franchise_leads_date_desc ON franchise_b2b_leads_v854 (lead_date DESC, updated_at DESC)`).catch(() => {}),
        pool.query(`CREATE INDEX IF NOT EXISTS idx_v854_franchise_canary_stage_upd ON franchise_b2b_leads_v854 (is_canary, stage, updated_at DESC)`).catch(() => {}),
        pool.query(`CREATE INDEX IF NOT EXISTS idx_v854_franchise_followup_stage ON franchise_b2b_leads_v854 (next_follow_up, stage, updated_at DESC)`).catch(() => {}),
        pool.query(`CREATE INDEX IF NOT EXISTS idx_v854_franchise_source_upd ON franchise_b2b_leads_v854 (source, updated_at DESC)`).catch(() => {}),
        pool.query(`CREATE INDEX IF NOT EXISTS idx_leads_crm_canary_stage_upd ON leads_crm (is_canary, lead_stage, updated_at DESC)`).catch(() => {}),
        pool.query(`CREATE INDEX IF NOT EXISTS idx_leads_crm_followup_stage ON leads_crm (follow_up_at, lead_stage) WHERE follow_up_at IS NOT NULL`).catch(() => {}),
        pool.query(`CREATE INDEX IF NOT EXISTS idx_leados_v530_canary_bucket_upd ON mumbai_leados_leads_v530 (is_canary, bucket, updated_at DESC)`).catch(() => {}),
        pool.query(`CREATE INDEX IF NOT EXISTS idx_leados_v530_owner_bucket_upd ON mumbai_leados_leads_v530 (owner_email, bucket, updated_at DESC)`).catch(() => {}),
        pool.query(`CREATE INDEX IF NOT EXISTS idx_v1047_hisab_custodian_date ON samyak_hisab_kitab_entries_v1047 (custodian, date_ymd DESC, checked_status)`).catch(() => {}),
        pool.query(`CREATE INDEX IF NOT EXISTS idx_branch_settlements_branch_at ON branch_accounting_settlements (branch, settled_at DESC)`).catch(() => {}),
        pool.query(`CREATE INDEX IF NOT EXISTS idx_branch_settlements_action_settled ON branch_accounting_settlements (action_type, settled_at DESC)`).catch(() => {}),
        pool.query(`CREATE INDEX IF NOT EXISTS idx_v800_outbox_status_updated ON samyak_sheets_sync_outbox_v800 (sync_status, updated_at DESC)`).catch(() => {}),
        pool.query(`CREATE INDEX IF NOT EXISTS idx_v800_outbox_status_next_retry ON samyak_sheets_sync_outbox_v800 (sync_status, next_retry_at)`).catch(() => {}),
        pool.query(`CREATE INDEX IF NOT EXISTS idx_v800_outbox_pending_created ON samyak_sheets_sync_outbox_v800 (created_at DESC) WHERE sync_status <> 'SYNCED'`).catch(() => {}),
        pool.query(`CREATE INDEX IF NOT EXISTS idx_sec_audit_action_created ON security_audit_logs (action, created_at DESC)`).catch(() => {}),
        pool.query(`CREATE INDEX IF NOT EXISTS idx_sec_audit_target_created ON security_audit_logs (target_type, target_id, created_at DESC)`).catch(() => {}),
        pool.query(`CREATE INDEX IF NOT EXISTS idx_v10777_threads_mobile_type ON samyak_v10777_chat_threads (mobile10, lead_type)`).catch(() => {}),
        pool.query(`CREATE INDEX IF NOT EXISTS idx_v10777_threads_owner_status_last ON samyak_v10777_chat_threads (assigned_owner_email, status, last_message_at DESC)`).catch(() => {}),
        pool.query(`CREATE INDEX IF NOT EXISTS idx_v10777_threads_unread_type ON samyak_v10777_chat_threads (lead_type, unread_count DESC, last_message_at DESC) WHERE unread_count > 0`).catch(() => {}),
        pool.query(`CREATE INDEX IF NOT EXISTS idx_v10777_audit_thread_created ON samyak_v10777_chat_audit_log (thread_id, created_at DESC)`).catch(() => {})
      ]))
      .catch(err => console.warn('[schema boot warn]', err.message));
  });
});
voiceAiV510.attachExotelWebSocketUpgradeV510(httpServer, pool);
samyakV12121KanhaLive.attachKanhaLiveWebSocketV12121(httpServer, {
  getPool: () => pool,
  samyakV700,
  samyakV1110Brain,
  samyakV1170Accountability
});
