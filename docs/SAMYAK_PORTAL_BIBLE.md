# Samyak One Portal — Official System Architecture, Operations & Recovery Bible

> **AUTHORITATIVE SINGLE SOURCE OF TRUTH (ENGINEERING & OPS)**
> Every route, PostgreSQL table, RBAC tier, UI shell contract, policy lock, GCP job, and Disaster Recovery step below was audited directly against repository source and live read-only GCP state. Updates to code touching any covered surface **MUST** update this file and `docs/VALIDATIONS_AND_RULES_REGISTRY.md` in the same commit (**Living-Bible Docs-with-Code Rule**).

---

## 0. Live Baseline Snapshot (Verified Anchor)

| Layer | Identifier | Live State / Target | Verified Details |
| :--- | :--- | :--- | :--- |
| **Git Repository (`~/SamyakUnifiedRepo`)** | Branch `main` | **`v12.1.40`** (on base `d483b97` `v12.1.39c`) | Cross-View Single-Definition SSOT (Home = Partners = Masters = Students = Leads), strict Meritto-only leads, 587 hot franchise leads restored, Mamta/Arpita/Brand-Owned PG classification, ultra-slim text-free Bansuri bar, no Kanha ribbon, sitemap collapsed by default |
| **Portal Cloud Run (`samyak-portal-v3`)** | Project `samyak-one-portal` · `asia-south1` | **`v12.1.40`** (previous live: `samyak-portal-v3-00360-5fs` = `v12.1.39c`) | Custom domain: `https://portal.samyakinfotech.com` · Direct URL: `https://samyak-portal-v3-o2sib3unyq-el.a.run.app` · `minScale=2`, `maxScale=20`, `cpu-throttling=false`, `startup-cpu-boost=true` |
| **Portal `<10s` Fallback Tag** | Tag `v1057-fallback` | **`samyak-portal-v3-00360-5fs`** (`v12.1.39c`; prior `00359-ltq`) | Pre-warmed tag URL: `https://v1057-fallback---samyak-portal-v3-o2sib3unyq-el.a.run.app` · Env flag kill switch: `SAMYAK_V1057_MODULES_ENABLED=0` |
| **Cloud SQL PostgreSQL** | `samyak-one-portal:asia-south1:samyak-postgres-mumbai` | **`POSTGRES_15`** | Tier `db-custom-2-8192` · `20 GB` disk · Daily backup `21:30` · PITR enabled · 7-day log retention & 7 retained backups |
| **Public Website (`~/SamyakWebsite`)** | Cloud Run `samyak-website` · `asia-south1` | **`samyak-website-00028-t6c`** (`100%`) | Astro SSR `v43.8.9` (`samyak-astro-v43-8-9-flagship`) · `https://samyakinfotech.com` / `https://samyak-website-o2sib3unyq-el.a.run.app` |
| **GAS Master Service (`gas/`)** | Deployment **`@352`** (**STRICTLY FROZEN**) | **Read-Only Legacy Bridge** | `scriptId`: `18H4CjYQncpb2nI2WJ7H0jC9RE-Nayi7QOsIboZZzCvGV_J_gNAjLoiYp` · **66 files** (`54` `.js`, `10` `.html`, `2` `.json`) · **`9,599,818` bytes** (`9,599,542` bytes non-dotfile) · TZ `Asia/Kolkata`, V8, `USER_DEPLOYING` / `ANYONE_ANONYMOUS` |

### 0.1 GAS `@352` Active Webhook & Sync Boundary
- **Hard Governance Lock:** GAS deployment `@352` is strictly frozen. **NEVER** modify `gas/` or run `clasp push` / `clasp deploy` unless explicitly approved by CMD. Portal builds route around `@352` wherever direct APIs exist (`samyak_v12138_direct_google_mail_helper.js`).
- **Active Boundary Files Inside `gas/`:**
  - `gas/SamyakV335CanonicalSync.js`: Inbound Sheet-edit webhook posting deltas to `https://portal.samyakinfotech.com/api/v1218/sync/sheet-webhook`.
  - `gas/MetaFranchise10777AutoResponder.js`: Forwards Meta 10777 Franchise ad leads to `https://portal.samyakinfotech.com/api/v1047/whatsapp/meta-franchise-10777`.
  - `gas/00_SamyakPortal.js`, `gas/SamyakUnifiedMasterService_v29_4_permanent_sync.js`, `gas/ComplianceSelfServiceAndAutoMailerV277.js`, `gas/ZZZZ2_SamyakUltraSlimAndCloudSyncV258.js`, `gas/ZZZZ3_SamyakInstantFeesAnd1ClickUploadV259.js`: Host legacy `doGet`/`doPost` webhooks and Sheet reconciliation helpers targeted at `portal.samyakinfotech.com` / `samyak-portal-v3`.
- **Direct Replacement in Cloud Run (`v12.1.38+`):** `samyak_v12138_direct_google_mail_helper.js` syncs `Dash!I1:J8` directly via Google Sheets API v4 (using `GOOGLE_SERVICE_ACCOUNT_JSON` or GCE metadata token for service account `115631417148-compute@developer.gserviceaccount.com`) and dispatches email via Resend/SendGrid (with P1 `samyak_v1219_tickets` fallback), eliminating new GAS `@352` RPC calls.

---

## 1. Recent Milestone Changelog (`v12.1.36` -> `v12.1.40`)

| Version | Commits | Summary of Verified Changes |
| :--- | :--- | :--- |
| **`v12.1.36` – `v12.1.36e`** | `62cd087` .. `9cc5f4a` | **30-Day Forensic Audit & Global Truth Lock:** Introduced `samyak_global_mutation_epoch` (13 domains + `ACTIVE_REVISION_SEQ` active-revision worker lease stopping fallback instance `00339`/`v1057-fallback` background races); 4-surface HISAB ₹0 cash parity (`₹134,489` post-Dec-14 total across 34 Brand-Owned branches + `₹302,249.50` across 9 Custodians); PG advisory locks on `v800` outbox drain; epoch-cached submitted-forms snapshots eliminating 2-instance drift; outbox validation hold lock (`9cc5f4a`, `f0344e3`, `979a3dd`). |
| **`v12.1.37` – `v12.1.37e`** | `3a10b35` .. `96bc70b` | **Zero-Hold Forms, Security Isolation & Device Controls:** Built `samyak_v12137_zero_hold_form_lock_engine.js` (399 canonical courses SSOT, Student ID <-> Name 400 gate on `/api/v735/forms/submit`, >=8 KB Drive proof guard, outbox auto-resolve + `v12137c` exponential backoff/escalation `88d779c`); Night Curfew (9 PM–7 AM IST) & 1-Desktop+1-Mobile Session Cap (`samyak_user_sessions`, `PROBE` session exemption `96bc70b`); anti-spoof identity lock + custodian ACL on `/api/v12132/cash/ssot` (`d4f6eda`); Partner-only View-As lock; Razorpay checkout + Other Mode (+18% GST Partner purposes); Bansuri progress drawer & Live-3D Kanha stage. |
| **`v12.1.38` – `v12.1.38d`** | `a6647ee` .. `fdf59b7` | **Shell v2, Post-Auth Lock, Direct Google/Mail & Bolna AI:** Shipped `samyak-shell-v2.js`/`.css`; `samyak_v12138_post_auth_lock_middleware.js` enforcing verified `req.samyakVerifiedEmail` on mutating `/api/` calls; `samyak_v12138_direct_google_mail_helper.js` bypassing GAS `@352` for `Dash!I1:J8`; Branch Manager recurring expenses + mark-paid flow; `samyak_v12138_bolna_franchise_engine.js` AI Franchise calling from `7413810777`; HR curfew exemption (`b3fd9d9`), compact CMD Video Guide pill (`dce4612`), and 1280px/1440px zero-overlap header CSS (`f6a5834`, `fdf59b7`). |
| **`v12.1.38e` & `v12.1.38f`** | `b451c77`, `664b422`, `8afbc12` | **Surgical Visual Kill-Switch & Frameless Kanha Stage:** Unplugged lazy `v970` Buddy dock mounts, removed duplicate Bansuri bars & Lv widgets (`b451c77`, `664b422`); moved frameless `160x160` (`116x116` mobile) Live-3D Kanha stage (`#s137KanhaStage`) to bottom-right with 10-clip dual-buffered cycling and scroll-top clearance (`8afbc12`). |
| **`v12.1.38g` & `v12.1.38g2`** | `15f9e58`, `5d7f5fd` | **Live-3D Drawer Hero, Sacred Gifts Vault & Vertex Gemini 3 Flash:** Added Live-3D Kanha drawer hero stage (`#smykK2HeroStage`) + Sacred Gifts Vault (`morpankh`, `makkhan`, `bansuri`, `kamal`); upgraded `/api/v12115/kanha/ask` to `vertex-gemini-3-flash-preview` (`5d7f5fd`) with Devanagari/Hinglish Q&A, single-greeting normalization (`normalizeKanhaQueryV12138g`), and acoustic speech-loop echo firewall (`lastTtsEndedAt` + `lastSpokenTextNorm`). |
| **`v12.1.39`** | `HEAD` (on `5d7f5fd`) | **Continuous Child-Voice Kanha Talk, Merged AI KB & Fortress P0/P1 Fixes:** Upgraded `synthesizeKanhaCompanionAudioV12115` (`v1beta1` `9000ms` -> `v1` `7000ms` `gemini-2.5-flash-tts` warm 7-yr child Hinglish -> `Chirp3-HD` -> `Neural2` `pitch:+4.0`, `X-Samyak-TTS-Engine`); synchronous `unlockKanhaAudioOutputV2()` + WebAudio `AudioContext` playback, continuous `🎤 Talk` auto-enabling `🔊 Voice` & stopping on outside `pointerdown`; `buildMergedKanhaAndAiAgentKnowledgeV12139` merging Right-Edge/Meritto 132K Vault (`voice_ai_engine_v510.js`, `samyak_v1049`, `samyak_v950`) across HTTP & `/ws/kanha-live`; mobile `390x844` header fix; public `jobs.samyakinfotech.com` catalog allowlist; `/ccf`, `/verify`, `/verify-certificate/:id` routes; Website Lead auto-assign + 25 PG leads + 1,816 Brand-Owned due dates; 12 Portal/SSOT fixes (`WISH-130411`, `outbox` drainer, `TKT-2026-1013/1016/1023`, student/cert reconciliations, `v930` Meta 10777 automation, `v854` Prev/Next Lead). |

| **`v12.1.39b` / `v12.1.39c`** | `1025dd9`, `d483b97` | Mobile `390px` header wrap, outside-click Voice reset, TTS fallback timeout, outbox settle; non-blocking `AudioContext` resume / `decodeAudioData` and direct Sheets SA token fix. |
| **`v12.1.40`** | `HEAD` (on `d483b97`) | **Cross-View Single-Definition SSOT + 3 UI polishes (CMD explicit override 15-Dec-2026 09:34 IST):** new `samyak_v12140_cross_view_ssot_engine.js` (one PG definition per number, 20 s snapshot cache, read-only at request time). Home Pending Approvals `50` (48 static Hisab seed rows never persisted + 2 PG) vs `0` (RAM modifications) replaced by **CMD Approvals Pending = 21 PG items** (Hisab `2` + Student corrections `5` + Logged corrections `14` + Financial `0`) on BOTH Home surfaces; **Receipts Awaiting Audit** (`fee_receipts.audit_status='PENDING'`, ~`724`/`₹49.78L`) gets its own card. Stale v37 Hisab card (`₹3.35L` = `₹3,35,390.50`, +`₹33,140.50` drift) replaced by Cash SSOT **`₹3,02,249.50` (₹3,02,250)** so Network Cash = Custodian Cash (`₹0.00` variance); Home Dues headline = **Active Students Dues** with All-Time Dues as labelled sub-metric. Partners `181` (108 seed + 19 padded + 54 sales leads) vs Home `91` (RAM branch names) vs Masters `109` unified: **108 Partners (50 Active / 23 Hold / 35 Closed) + 27 Brand-Owned hubs = 77 Live Centers**; Deal-Done sales leads moved to a separate pipeline chip. PG classification fixed: Mamta's 5 JV branches `center_class='MAMTA_JV'` / `ownership_group='Mamta Owned'`, Arpita 4 JV `'Arpita Owned'`, Brand-Owned `'Brand Owned'`, Franchise `'Partner'` (35 unresolved legacy labels left as `REVIEW`). Students: hard-coded `46,536`/`46,538`/`7,890` removed; **`samyak_active_cohort_v12140` + `v_samyak_active_cohort_v12140`** (7,700 Admissions-2026 seed + post-07-Dec admissions, month via `samyak_enrol_ym_v12140(enrollment_id)`), exact `COUNT(*)` pills, Active page 1 (50 rows) from PG, other pills lazy. Leads "Converted 18,242" relabelled **2026 Admissions** (separate pill). Strict Meritto-only: franchise `meritto_lead_id` present (+ CMD `V12140_HOT_RESTORE`), students `lead_id LIKE 'LD-M%'`; **587 hot archived franchise leads restored** (13 DealDone + 574 HighInterest/Interested/Good Lead); 6-month archive rule fixed (blank `last_called` never qualifies; hot stages protected); boot backfill never resurrects archived leads; `9,629` literal replaced by live unique Meritto-ID count; 1 Franchise IVR (`74138.50777`) lead moved retail -> franchise. UI: ultra-slim (≤16px) text-free Bansuri bar (click-anywhere opens 4-section drawer), Ask Kanha top-left ribbon removed (✕ kept), Sitemap footer collapsed by default (persisted `localStorage` `smyk_sitemap_collapsed_v12128`). |

---

## 2. Backend Runtime & PostgreSQL SSOT Architecture

### 2.1 Entrypoint & Runtime Safety (`portal/server/index.js`)
- **Container & Runtime:** `portal/Dockerfile` runs Node 20 (`node:20-slim`), serves precompressed `.br`/`.gz` static assets from `portal/public/` (`portal/public/portal-cdn/`), and executes `portal/server/index.js`.
- **Health Fast-Path:** `GET /health` returns `<100ms` pre-serialized liveness JSON and is **always exempt** from Cloudflare Origin Lock; `GET /health/deep` verifies live PostgreSQL connectivity and core table readiness.
- **Connection Pool & Timeout Guard (`PG_POOL_FAST_GUARD_V983`):** Connects to Cloud SQL `samyak-one-portal:asia-south1:samyak-postgres-mumbai` via `/cloudsql/...` socket (or `DATABASE_URL` in standalone/DR environments), `max=25` connections, wrapping `pool.query` with `Promise.race` hard ceilings:
  - Standard read (`SELECT`/`WITH`): **`2,200 ms`**
  - Heavy parity read (`v_canonical_student_fee_ledger`, `student_fee_parity`, `financial_ledger_immutable`, etc.): **`6,500 ms`**
  - Write / DDL statement: **`5,000 ms`**
- **Mounted Modular Engines (`100+` files under `portal/server/`):** Core domain engines loaded in `portal/server/index.js` include:
  - Auth, Identity & Zero-Trust: `samyak_v760_rbac_isolation_certs_and_sync_engine.js`, `samyak_v1138_zero_trust_breakglass_dr_engine.js`, `samyak_v12133_p0_emergency_engine.js`, `samyak_v12137_platform_engine.js`, `samyak_v12138_post_auth_lock_middleware.js`, `samyak_v1062_security_antipoaching_lock_engine.js`
  - Core OS & Analytics: `samyak_v700_apple_os_engine.js`, `samyak_v1110_samyak_brain_mv_engine.js`, `samyak_v1212_brand_owned_truth_helper.js`, `samyak_v12136_global_truth_lock_engine.js`, `samyak_v12112_speed_hot_cache_engine.js`
  - Students, Forms, Certs & Canonical SSOT: `samyak_v735_forms_certs_phones_engine.js`, `samyak_v800_clean_students_classic_forms_desks_and_factual_sync_engine.js`, `samyak_v1215_cert_forms_settlement_hisab_engine.js`, `samyak_v1218_canonical_ssot_sync_engine.js`, `samyak_v12119_canonical_student_fee_ledger_engine.js`, `samyak_v12137_zero_hold_form_lock_engine.js`, `mumbai_v34_hybrid_engine.js`
  - Cash, HISAB, Expenses & Receipts: `samyak_v1160_immutable_financial_ledger_engine.js`, `samyak_v12132_cash_ssot_forms_audit_engine.js`, `samyak_v12132_admin_peaceful_receipt_engine.js`, `samyak_v12128_verticals_pg_expenses_mm_parity_engine.js`, `samyak_v1057_hisab_reconcile_settlement_batchc_engine.js` (respects `SAMYAK_V1057_MODULES_ENABLED`)
  - Franchise, Bolna, Partners & Leads: `samyak_v854_franchise_meritto_b2b_crm_engine.js`, `samyak_v12130_partner360_meetings_royalty_engine.js`, `samyak_v12135_night_build_master_engine.js`, `samyak_v12138_bolna_franchise_engine.js`, `samyak_v10777_whatsapp_chat_inbox_engine.js` (respects `SAMYAK_V1057_MODULES_ENABLED`), `samyak_v1145_wa_4channel_wati_hub_engine.js`
  - Kanha AI, Voice & Companion: `samyak_v12115_privacy_firewall_and_kanha_engine.js`, `samyak_v12121_kanha_live_ws_engine.js`, `voice_ai_engine_v510.js`, `samyak_v12113_muse_diagnose_engine.js`
  - HR, Helpdesk, Tasks, Rules, Direct Mail & MM: `samyak_v820_centralized_hr_master_engine.js`, `samyak_v1100_hr_leaves_appraisals_legal_vault_engine.js`, `samyak_v12128_verticals_pagination_hr_letters_engine.js`, `samyak_v1219_helpdesk_ticketing_engine.js`, `samyak_v1213_comms_tasks_bridge_engine.js`, `samyak_v1098_rules_policy_control_center_engine.js`, `samyak_v12138_direct_google_mail_helper.js`, `samyak_v1211_cmd_personal_hub_engine.js`
- **WebSocket Upgrades:** `portal/server/index.js` attaches `ws` upgrade handlers for real-time Kanha (`WS /ws/kanha-live`) and Exotel voice streaming.

### 2.2 Global Truth Lock (`samyak_v12136_global_truth_lock_engine.js`)
- **`samyak_global_mutation_epoch`:** PostgreSQL table coordinating cross-instance cache invalidation across `--min-instances=2` Cloud Run instances across 13 domains (including `GLOBAL`, `STUDENTS_FEES`, `EXPENSES_CASH`, `CUSTODIANS`, `FEES_DUES`, `FORMS_SUBMITTED`, `CERTIFICATES`, `LEADS`, `FRANCHISE`, `PARTNERS`, `HR_ATTENDANCE`, `MM_PROPERTIES`, plus `ACTIVE_REVISION_SEQ`).
- **Active-Revision Worker Lease:** `ACTIVE_REVISION_SEQ` locks background cron/outbox workers to the newest live `K_REVISION` (preventing fallback tag `v1057-fallback` from racing on Sheet syncs or parity updates).
- **In-Memory Epoch Registry (`registerEpochCacheV12136`):** Every domain module registers its RAM cache callback so any PG epoch bump invalidates stale state in `<1s` across all pods.
- **Forensic & Echo Guards:** Deterministic idempotency keys, Sheet-echo detection preventing Sheet re-import loops from double-counting Portal mutations, canonical branch/staff normalizers, IST date helpers, and `samyak_v12136_forensic_quarantine_log`.

### 2.3 Canonical 4 Tables, Closed-Loop Accounting & Outbox Architecture
- **4 Core Canonical Tables (`samyak_v1218_canonical_ssot_sync_engine.js`):**
  1. `admissions`
  2. `fee_receipts`
  3. `mumbai_leados_leads_v530`
  4. `mumbai_certificates_v34`
- **Unified Fee Ledger & Parity:** `v_canonical_student_fee_ledger` joins `admissions`, `branches`, and `fee_receipts` and syncs into `mumbai_certificates_v34`; `payment_audit_log` records fee audit mutations. `GET /api/health/parity` and `GET /api/health/student-fee-parity` (with historical `samyak_v12137_parity_snapshots`) enforce zero drift between UI, PG, and Sheets.
- **Immutable Ledger (`samyak_v1160_immutable_financial_ledger_engine.js`):** `financial_ledger_immutable` stores SHA-256 hash-chained accounting rows protected by a PostgreSQL trigger that rejects `UPDATE`/`DELETE` with `IMMUTABLE_LEDGER_VIOLATION`, paired with `financial_sheet_mirror_outbox_v1160` for **1-way PG -> Sheet** mirroring.
- **4-Surface HISAB Cash SSOT (`samyak_v12132_cash_ssot_forms_audit_engine.js`):**
  - Reconciled cutoff: `2026-12-14T16:20:00.000Z` (`14-Dec-2026 21:50 IST`).
  - **34 Brand-Owned HISAB Branches (`CANONICAL_HISAB_34_BRANCHES_V12132`):** Post-Dec-14 reconciled balance **`₹134,489`** (`NEW ₹193,500 | DUE ₹252,495 | EXP ₹369,206`).
  - **9 Canonical Custodians (`CANONICAL_HISAB_CUSTODIANS_V12132`):** Post-Dec-14 total live cash-in-hand **`₹302,249.50`** (`Zahid ₹155,890`, `Rakesh ₹51,379`, `Anand ₹34,755`, `Ankit ₹30,830.50`, `Shankar ₹28,876`, `Krishna ₹281`, `Sarwar ₹238`, `Dev ₹0`, `Ajit ₹0`), protected by strict custodian ACL scoping (`d4f6eda`).
  - Genuine post-cutoff PG rows in `samyak_v12132_cash_ledger_epoch`, `samyak_v1215_custodian_hisab_ledger`, and `samyak_v12116_cash_to_ho` adjust live balances dynamically across all 4 cash screens while ignoring Sheet echo rows.
- **Outbox & 18 Operational Forms (`v735` / `v800` / `v12132` / `v12137`):**
  - Forms submit into `samyak_submitted_forms_v751` / `mumbai_submitted_forms_v44` and enqueue into `samyak_sheets_sync_outbox_v800` (drained safely under PostgreSQL advisory lock, avoiding GAS timeouts via `samyak_v12137_form_escalations` backoff).
  - Covers all 18 operational forms (the core 15 forms plus 3 native legacy forms added in `v12.1.32`: `samyak_v12132_free_woman_rscit`, `samyak_v12132_catalysts_incentive`, and `samyak_v12132_student_resumes`) with `pdf-lib` Adobe Scan PDF auto-sanitizer (`samyak_v12133_p0_emergency_engine.js`).

### 2.4 Cross-View Single-Definition SSOT (`samyak_v12140_cross_view_ssot_engine.js`, `v12.1.40`)

| Number on screen | Single canonical PostgreSQL definition | Consumers (all read the same snapshot) |
| :--- | :--- | :--- |
| **CMD Approvals Pending** | `samyak_hisab_kitab_entries_v1047` (`checked_status='PENDING'`, custodian set) + `samyak_corrections_queue_v760` (`PENDING`) + `mumbai_logged_corrections_v44` (`PENDING`) + `mumbai_financial_approvals_v460` (`PENDING*`). Zero RAM / zero static seed rows. | `/api/v1063/my-today` (CMD + Accounts), `/api/v70/bootstrap` `homeBento.pendingCmdApprovals` -> Bento card |
| **Receipts Awaiting Audit** | `fee_receipts` `audit_status='PENDING'` (count + `SUM(amount)`) — separate card, never summed into approvals | Bento `🧾 RECEIPTS AWAITING AUDIT` |
| **Custodian Cash = Network Cash** | `computeCanonicalCashSsotV12132().custodianSummary.exactTotalRs` (= `/api/v12132/cash/ssot`) | `/api/v1063/my-today` `CMD_NETWORK_CASH`, `/api/v1110/role-pulse` `cmd_dues_cash` + `acc_hisab` |
| **Active Students Dues (headline) / All-Time Dues (sub)** | `admissions.balance_due` on `v_samyak_active_cohort_v12140` / all non-cancelled `admissions` | Role Pulse `cmd_active_dues`, Bento dues card, `subAdminDashboardV1053.openDueTotalRs` |
| **Partners / Live Centers** | `samyak_partner_master_ssot_v12135` excl. `center_class='BRAND_OWNED'` (Active/Hold/Closed by `current_status`) + `samyak_brand_owned_hubs_v12140` (27) -> Live Centers = 27 + Active | `/api/v12128/partners/hub` pills, `/api/v12135/partners/masterdata` (`centersSsotV12140`), Home Network card (`franchiseSummary.networkCount`) |
| **Pipeline · Deal Done** | `franchise_b2b_leads_v854` `stage='DealDone'` (sales leads, not live) | Partners pipeline chip only (never in partner totals) |
| **Students pills** | `admissions` `COUNT(*)` (All), non-cancelled (Live), `v_samyak_active_cohort_v12140` (Active), `enrollment_id ~ '^26(0[1-9]|1[0-2])-'` (FY-2026), `samyak_center_class_v12140` (Active BO / Partner) | `/api/v70/students` `pillsV12140` (+ `activeCohortTotal`, `totalIndexedUniverse`), `/api/v12140/students/pills` |
| **Franchise leads (strict Meritto)** | `franchise_b2b_leads_v854` with `meritto_lead_id <> ''` OR `restored_tag='V12140_HOT_RESTORE'`; Untouched ⊂ Active; quarantine = no Meritto ID | `/api/v12128/franchise-leads/pg-page` (`bucketCounts`), `/api/v854/franchise-leads` |
| **Student leads (strict Meritto)** | `mumbai_leados_leads_v530` `lead_id LIKE 'LD-M%'` AND `department='COURSE_B2C'`; 2026 admissions = separate `ADMISSIONS_2026` pill | `/api/v70/leads` `countsByQueue` |

- **Rollback-safe:** `SAMYAK_V12140_ACTIVE_PG=0` (env) reverts the Students Active cohort to the legacy RAM path without a rebuild; all v12.1.40 DDL is additive. Pre-migration backups live in PostgreSQL tables prefixed `bak_v12140_` (branches, admissions ownership tags, partner master, franchise archive, live franchise IDs, v530 leads).
- **Classification trigger:** `samyak_v12140_apply_center_class()` (BEFORE INSERT on `admissions` and `branches`) stamps `ownership_group` from `samyak_center_class_v12140`; the legacy v8.8.0 "Mamta = Partner" boot rewrite in `samyak_v880_unified_portal_issues_sims_care_hisab_engine.js` is retired.

---

## 3. Canonical Routes & Canonical PostgreSQL Tables Registry

> **Automated Drift-Check Contract:** All route paths and table/view names below match `portal/server/*.js` verbatim. Any PR adding, renaming, pausing, or removing a canonical route or table MUST update this section in the same commit.

### 3.1 Canonical API & WebSocket Routes

| Domain | Method & Exact Route Path | Governance / Behavior Notes |
| :--- | :--- | :--- |
| **Health & Parity** | `GET /health` · `GET /health/deep` · `GET /api/v44/status` | `<100ms` liveness probe (`/health` always exempt from `CF_ORIGIN_SECRET` Origin Lock) |
| **SSOT Truth & Ledger** | `GET /api/health/parity` · `GET /api/health/student-fee-parity` · `GET /api/v12119/student-fee-ledger/:enrolmentId` · `GET /api/v12136/truth/status` · `GET /api/v1160/ledger/status` · `GET /api/v1216/accounting/closed-loop-parity` | Canonical 4-table sync health, single-student fee ledger SSOT, epoch truth state, SHA-256 ledger status |
| **Auth, Sessions & Curfew** | `GET /api/auth/me` · `GET /api/v70/bootstrap` · `POST /api/auth/google` · `POST /api/auth/otp/send` · `POST /api/auth/otp/verify` · `POST /api/auth/logout` · `POST /api/v1138/auth/break-glass` · `GET /api/v1138/auth/break-glass/verify` · `GET /api/v12137/platform/curfew-status` · `GET / POST /api/v12137/platform/config` · `GET /api/v12137/platform/sessions` · `POST /api/v12137/platform/sessions/revoke` | Zero CMD fallback; HttpOnly HMAC `samyak_sid`; cluster-wide logout revocation; 1 desktop + 1 mobile device cap; Night Curfew (9 PM–7 AM IST); mutating `/api/` calls gated by `samyak_v12138_post_auth_lock_middleware.js` |
| **Cash SSOT & Accounts** | `GET /api/v12132/cash/ssot` · `POST /api/v12132/cash/bump-epoch` · `GET / POST /api/v12128/accounts/recurring-expenses` · `POST /api/v12128/accounts/recurring-expenses/:expId/mark-paid` · `GET / POST /api/v12135/payment-requests` · `POST /api/v12135/payment-requests/:id/discrepancy` · `POST /api/v12135/payment-requests/:id/resubmit` · `POST /api/v12135/payment-requests/:id/accounts-approve` · `POST /api/v12135/payment-requests/:id/cmd-approve` · `POST /api/v12135/payment-requests/:id/mark-paid` · `POST /api/accounts/branch-settlement` | Strict custodian ACL on `/api/v12132/cash/ssot`; BM/Accounts mark-paid recurring expense workflow; Accounts -> CMD approval pipeline on payment requests |
| **Digital Fee Receipts** | `POST /api/v12132/receipts/generate` **[PAUSED 403]** · `GET /api/v12132/receipts/render/:receiptNo` **[PAUSED 403]** · `GET /verify-receipt/:receiptNo` **[PAUSED 403]** | **HARD LOCK:** Returns `HTTP 403` (`disabledByCmd: true`) unless `SAMYAK_DIGITAL_FEE_RECEIPT_ENABLED=1` with explicit CMD sign-off |
| **Forms & 399 Courses** | `GET /api/v735/forms/catalog` · `POST /api/v735/forms/submit` · `GET /api/v735/submitted-forms` · `POST /api/v735/submitted-forms/settle` · `GET /api/v12137/courses/canonical` · `GET /api/v12137/forms/zero-hold/status` · `GET /api/v12132/forms/schema-audit` · `GET / POST /api/v12132/forms/free-woman-rscit` · `GET / POST /api/v12132/forms/catalysts-incentive` · `GET / POST /api/v12132/forms/student-resumes` · `GET /api/v12132/forms/student-resumes/:resumeId/download` · `POST /api/v12132/public/student-resume` | Zero-hold validation on `/api/v735/forms/submit`: 399 official courses SSOT, Student ID <-> Name 400 gate, >=8 KB Drive proof guard (`8,192` bytes) |
| **Kanha AI, Progress & Pay** | `POST / GET /api/v12115/kanha/ask` · `POST / GET /api/v12115/companion/speak` · `POST /api/v12115/companion/stt` · `WS /ws/kanha-live` · `GET /api/v12137/progress/me` · `GET /api/v12135/kanha/sarathi-state` · `POST /api/v12135/kanha/award-gift` · `POST /api/v12135/kanha/slay-asura` · `POST /api/v12135/kanha/kudos` · `POST /api/v12135/kanha/voice-to-form` · `POST /api/v12135/kanha/practice-coach` · `POST /api/v12135/kanha/course-audio` · `GET /api/v12137/pay/config` · `POST /api/v12137/pay/order` · `POST /api/v12137/pay/verify` · `POST /api/v12137/pay/other-mode` | Vertex AI `gemini-3-flash-preview` + `buildMergedKanhaAndAiAgentKnowledgeV12139` KB; 7-yr Indian child-voice TTS (`v1beta1`/`v1` + `X-Samyak-TTS-Engine`); privacy firewalls; Bansuri progress & Sacred Gifts; Razorpay +18% GST Partner checkout |
| **Students, Certs & Public** | `GET /api/v70/students` · `POST /api/v70/students/unmask` · `GET /api/v70/leads` · `GET /api/v735/certificates` · `POST /api/v735/certificates/action` · `GET /api/v735/certificates/render/:id` · `GET /api/v735/certificates/pdf/:id` · `POST /api/v1215/certificates/apply` · `GET /ccf` · `GET /verify` · `GET /verify-certificate/:id` · `GET /api/v990/jobs/catalog` · `GET /api/v1050/alumni/public-showcase` · `GET /api/v1180/alumni/drives` | Strict RBAC branch scoping; masked phone unmask audit; QR certificate PDF (`₹0`/`₹500`); public `/ccf` & `/verify-certificate/:id` views; unauthenticated read-only `GET/HEAD/OPTIONS` jobs/alumni bridge for `*.samyakinfotech.com` |
| **Franchise CRM, Partners & Bolna** | `GET /api/v854/franchise-leads` · `GET /api/v854/franchise-leads/:leadId/360` · `POST /api/v854/franchise-leads/create` · `POST /api/v854/franchise-leads/disposition` · `POST /api/v854/franchise-leads/unmask` · `POST /api/v854/franchise-leads/webhooks/meritto-b2b` · `POST /api/v854/franchise-leads/webhooks/direct-ad-intake` · `GET /api/v12128/franchise-leads/pg-page` · `GET /api/v12130/partners/:branchKey/360` · `GET / POST / PATCH /api/v12130/partners/meetings` · `GET / POST /api/v12130/partners/:branchKey/royalty(/mark-paid)` · `GET / PUT /api/v12135/partners/masterdata(/:branchCode)` · `GET /api/v12135/partners/royalty-calc` · `GET /api/v12135/partners/hiring-eligibility` · `GET / POST /api/v12138/bolna/config` · `GET /api/v12138/bolna/calls` · `POST /api/v12138/bolna/call-lead` · `POST /api/v12138/bolna/webhook` · `POST /api/v1047/whatsapp/meta-franchise-10777` · `GET /api/v10777/threads` | All `/api/v854/franchise-leads/*` PG SSOT routes; Partner 360° & Meetings & Royalty (+18% GST, 15%/11% 3rd cutoff + 10% MoM; 7.5% weekly/MoM); Bolna AI outbound calls from `7413810777`; 10777 WhatsApp inbox |
| **Helpdesk, Tasks & Admin Hub** | `GET /api/v1219/tickets/meta` · `GET /api/v1219/tickets/pulse-summary` · `GET / POST /api/v1219/tickets` · `PATCH /api/v1219/tickets/:ticketId` · `POST /api/v1219/public/website-issue` · `GET / POST / PATCH /api/v1213/tasks` · `GET /api/v12132/admin/hub-overview` · `GET /api/v12132/admin/master-data` · `GET /api/v12132/admin/error-logs-72h` · `POST /api/v12132/admin/force-sync-cache-bust` · `GET / POST /api/v12132/branches/capability-matrix(/update)` · `GET / POST /api/v1138/admin/dr-status` | PG-only ticketing (auto-routing + 2-way `samyak_v1213_tasks` sync + SLA `urgent_4h`/`normal_48h`/`low_7d`); 5-Tab Admin Hub; Peaceful-Work 3-Tier Branch Matrix + Shakarpur unblock; DR receipt log |
| **Cross-View SSOT (`v12.1.40`)** | `GET /api/v12140/cross-view/ssot` · `GET /api/v12140/home/approvals-ssot` · `GET /api/v12140/home/cash-dues-ssot` · `GET /api/v12140/centers/ssot` · `GET /api/v12140/students/pills` · `GET /api/v12140/students/page` · `GET /api/v12140/franchise-leads/pills` · `GET /api/v12140/student-leads/pills` | Read-only; verified-cookie identity; fail-closed `403` (cross-view = CMD/Sub-Admin; approvals/cash = HO + Accounts/Audit; centers = HO/Admin/Franchise team; franchise pills = HO/Admin/Franchise B2B with owner scope; student-leads blocked for Franchise team); students pills/page RBAC branch-scoped; keyset pagination (`after` cursor, 10–200 rows) |
| **Sheets Sync & MM Hub** | `POST /api/v1218/sync/sheet-webhook` · `POST /api/v12137/dash/telemetry-sync` · `GET / POST /api/v12135/mm/properties(/:propertyId/update)` · `GET / POST /api/v12128/mm/properties-rent(/update)` · `GET / POST /api/v12135/hiring/master-2026` · `GET /api/v1211/personal/hub` · `POST /api/v1211/personal/quick-capture` · `POST /api/v1211/personal/item/toggle` · `GET /api/v1210/mm/hub` · `GET /api/v1210/mm/subtab/:subtabId` · `POST /api/v1210/mm/bills/mark-paid` · `POST /api/v1210/mm/acl/update` | `Dash!I1:J8` direct telemetry (`syncDashTelemetryV12137`); `👑 MM` Personal Hub endpoints fail-closed `403` for everyone except real `mmittal2000@gmail.com` NOT in View-As (plus scoped Property Bills delegation on `ASSETS` subtab) |

### 3.2 Canonical PostgreSQL Tables, Views & Master Sources

| Layer | Canonical Object Names (Verbatim) |
| :--- | :--- |
| **Core Baseline & Canonical 4 SSOT** | `admissions`, `fee_receipts`, `mumbai_leados_leads_v530`, `mumbai_certificates_v34`, `branches`, `staff_users`, `v_canonical_student_fee_ledger` (View), `payment_audit_log`, `certificates`, `leads_crm` |
| **Truth, Epoch, Parity & Quarantine** | `samyak_global_mutation_epoch`, `samyak_v12136_forensic_quarantine_log`, `samyak_v12137_parity_snapshots`, `samyak_v12127_cache_sync_epoch`, `samyak_zero_drift_rupee_watchdog_v1013` |
| **Financial, Cash, HISAB & Outbox** | `financial_ledger_immutable`, `financial_sheet_mirror_outbox_v1160`, `samyak_v1215_custodian_hisab_ledger`, `samyak_v12132_cash_ledger_epoch`, `samyak_v12116_cash_to_ho`, `branch_hisab_ledger`, `branch_accounting_settlements`, `samyak_v12128_recurring_expenses`, `samyak_brand_payment_requests_v12135`, `samyak_v12128_sheet_outbox`, `samyak_v12132_fee_receipts_issued` |
| **Forms, Escalations & Course Work** | `samyak_submitted_forms_v751`, `mumbai_submitted_forms_v44`, `samyak_sheets_sync_outbox_v800`, `samyak_v12137_form_escalations`, `samyak_form_attachments_v760`, `samyak_corrections_queue_v760`, `samyak_v12132_free_woman_rscit`, `samyak_v12132_catalysts_incentive`, `samyak_v12132_student_resumes` |
| **Franchise, Bolna, Partners & Comms** | `franchise_b2b_leads_v854`, `franchise_b2b_unmask_audit_v854`, `samyak_v12138_bolna_config`, `samyak_v12138_bolna_calls`, `samyak_partner_master_ssot_v12135`, `samyak_partner_waivers_v12135`, `samyak_partner_charges_payments_v12135`, `partner_royalty_ledger_v12130`, `partner_meetings`, `partner_meeting_precheck`, `partner_meeting_moms`, `samyak_v10777_chat_threads`, `samyak_v10777_chat_messages`, `samyak_v10777_chat_audit_log` |
| **Helpdesk, Tasks & Kanha / Gamification** | `samyak_v1219_tickets`, `samyak_v1213_tasks`, `samyak_kanha_sarathi_profile_v12135`, `samyak_kanha_kudos_v12135`, `samyak_v12137_payments`, `samyak_v12137_payment_proofs`, `samyak_v12137_platform_config` |
| **Security, Sessions, Rules, DR & MM** | `samyak_user_sessions`, `samyak_revoked_sessions_v12133`, `samyak_v12132_branch_capability_matrix`, `portal_rules_registry`, `portal_rules_audit_log`, `security_audit_logs`, `portal_audit_log`, `foulplay_security_alerts`, `dr_backup_snapshots_v1138`, `samyak_mm_properties_ssot_v12135`, `samyak_v12128_mm_properties_rent`, `samyak_hiring_2026_master_ssot_v12135` |
| **Cross-View SSOT (`v12.1.40`)** | `samyak_center_class_v12140`, `samyak_brand_owned_hubs_v12140`, `samyak_active_cohort_v12140`, `v_samyak_active_cohort_v12140` (View), `samyak_v12140_settings`, `franchise_b2b_leads_archived_6mo_v1040`, function `samyak_enrol_ym_v12140`, trigger function `samyak_v12140_apply_center_class`; new columns `samyak_partner_master_ssot_v12135.center_class`, `franchise_b2b_leads_v854.restored_tag` |
| **Materialized Views (Samyak Brain)** | `mv_dashboard_branch_kpis`, `mv_branch_revenue_health`, `mv_lead_conversion_funnel`, `mv_staff_seriousness_360`, `mv_student_retention_placement` |
| **Upstream HR Master Reference** | `_HR_Staff_Master` *(Authoritative HR Sheet master tab / directory enrichment source ingested by `v700`/`v1045`/`v1100` — NOT a raw PG table name; synced into staff/HR PG records)* |

---

## 4. Frontend UI Shell v2, Kanha Stage & Dedicated Hubs

### 4.1 Shell v2 Architecture (`portal/public/portal-cdn/v260/samyak-shell-v2.js` + `.css`)
- **Single-Owner Header (`CANONICAL_TOP_TABS_V700`):** 15 canonical top tabs (`HOME`, `LEADS`, `STUDENTS`, `FRANCHISE`, `ACCOUNTS`, `HR`, `HIRING`, `FACULTY_LMS`, `OPERATIONS`, `INFRA`, `PROJECTS`, `DM`, `TASKS`, `HISAB`, `ADMIN`) filtered dynamically per viewer RBAC, engineered for zero horizontal overlap or clipping at `1280px` and `1440px`, plus `@media (max-width: 768px)` mobile `390x844` zero-clipping layout (`#smyk700TopNavBar` cleanly hidden on mobile). Includes single `#smyk12130PayOnlineWrap` pill and compact `#smykVideoGuideBtn` (visible only for HR/CMD).
- **Surgical Kill-Switch (`v12.1.38e`):** Purges legacy floating Buddy/Muse widgets (`#smyk900BuddyLauncher`, `#smyk910MuseBuddyLauncher`, `#smyk970Muse3dDock`, `#smyk982BuddyRig`, `#smyk982AdminTopSwitchBar`, `#smykMuse1080Root`) and any duplicate `[data-kanha-stage="1"]` nodes on boot and after lazy mounts.
- **Single Golden Bansuri Progress Bar (`#smyk1110BansuriBar`) + 4-Section Drawer:** `v12.1.40` ultra-slim, **text-free** full-width strip (`14px`, max `16px`; `7px` golden track; `#FDFBF5`/transparent background) showing only the tiny Mor Pankh at the left tip, an unlabelled 50% dot and the gliding Makkhan Handi at `pct`. Zero pills/text on the bar (`My Tasks`, `50% Radha Ji`, `NN% · Progress` live inside the drawer). The whole bar is `role=button` (click / Enter / Space) opening the 4-section Sarathi progress & XP drawer backed by `GET /api/v12137/progress/me` and `GET /api/v12135/kanha/sarathi-state`.
- **Ask Kanha Drawer Header (`v12.1.40`):** top-left `🦚 Ask Kanha` + role badge ribbon removed; only the top-right `✕` (`#smykK2CloseBtn`) remains.
- **Samyak One Portal Sitemap Footer (`v12.1.40`):** both renderers (`samyak-v700-apple-os.js` `renderPortalSitemapFooterV12128` and `samyak-v12135-night-build-os.js` `renderGlassmorphicSitemapV12135`) default to **collapsed** until the user expands it (persisted via `localStorage` key `smyk_sitemap_collapsed_v12128`).
- **Right-Edge Utility Dock (`#smyk700RightEdgeDock`):** Single-row edge strip exposing `Forms`, `Chat` (`10777` Inbox / Team Chat), `Issue` (4-tap Helpdesk), `Help` (3-step contextual guide), `Tasks`, `Fees`, and `AI Agent` (non-Partners; opens Shell v2 drawer; legacy `Relax` and `Learn` dock items are suppressed).

### 4.2 Frameless Live-3D Kanha, Sacred Gifts & Vertex Gemini 3 Flash Brain
- **Dual-Stage 10-Clip Rendering:**
  - **Bottom-Right Frameless Stage (`#s137KanhaStage`):** `160x160` desktop (`116x116` mobile) frameless transparent stage with scroll-to-top clearance and dual-buffered `<video>` transitions across 10 curated clips (`radha`, `diya`, `celebrate`, `makkhan`, `sarathi`, `gift`, `asura` plus alpha-channel `floating`, `namaste`, `playful`).
  - **Drawer Hero Stage (`#smykK2HeroStage`):** Synchronized Live-3D Kanha inside the Shell v2 drawer paired with the **Sacred Gifts Vault** (`morpankh`, `makkhan`, `bansuri`, `kamal`) and Kudos/Asura milestones.
- **Hinglish / Devanagari Gemini Brain (`samyak_v12115_privacy_firewall_and_kanha_engine.js` & `samyak_v12121_kanha_live_ws_engine.js`):**
  - Primary model: **`vertex-gemini-3-flash-preview`** (Vertex AI `gemini-3-flash-preview`) grounded by `buildMergedKanhaAndAiAgentKnowledgeV12139` (merging `samyak_v1049_central_automation_tab_unified_help_and_failfast_parity.js`, `samyak_v950_master_governance_joy_forensics_engine.js`, `voice_ai_engine_v510.js` `v5.2.2` Meritto 132K Vault, 399/397 courses, branches, SOPs & live RBAC metrics across HTTP and `/ws/kanha-live`), with graceful fallback to `gemini-2.5-flash-api` / `vertex-gemini-2.5-flash`.
  - Voice & Continuous Talk stack: `/api/v12115/companion/speak` (`gemini-2.5-flash-tts` `v1beta1` `9000ms` -> `v1` `7000ms` playful 7-year-old Indian child `Leda` voice -> `Chirp3-HD` -> `Neural2` `pitch:+4.0`, emitting `X-Samyak-TTS-Engine` & JSON `engine`/`audioBytes`); synchronous `unlockKanhaAudioOutputV2()` + persistent `AudioContext` `AudioBufferSourceNode` playback (`<audio>` fallback only, zero `window.speechSynthesis`); `🎤 Talk` auto-enables `🔊 Voice` continuously across turns until toggled off, drawer closed, or outside `pointerdown` click.
  - Conversation hygiene & firewalls: `normalizeKanhaQueryV12138g` strips repeated leading `"Radhe Radhe"` greetings after turn 1; `<300ms` local tab/course action router executes navigation directly; **Acoustic Echo Firewall** (`lastTtsEndedAt` + `lastSpokenTextNorm`) prevents mic self-triggering; **3-Layer Privacy Firewall** strictly redacts/blocks salary, P&L ROI, staff net-worth, branch counts (`117`/`164` etc.), and HQ ownership terminology for non-CMD callers.

### 4.3 Dedicated Executive Hubs
- **Unified 5-Tab Admin Hub (`renderUnifiedAdminHubV12132` + `/api/v12132/admin/hub-overview`):**
  1. `USERS_ACCESS` — Active/Deactivated directory, role assignments, branch scopes.
  2. `BRANCHES_MATRIX` — Peaceful-Work 3-Tier Branch Capability Matrix (`Active 15%`, `Active 7.5%`, `Active (Brand-Owned)`, `Hold`, `Closed`, `Always_Active_Lock`, Shakarpur unblock).
  3. `RULES_HARDENING` — Governed `portal_rules_registry`, curfew toggles, origin lock & audit rules.
  4. `MASTER_DATA` — Official dropdown constraints, 399 courses, Partner master SSOT.
  5. `PARITY_LOGS` — Cache-bust epoch control, parity monitors, 72h error log inspection.
- **`👑 MM` Executive Personal Hub (`samyak_v1211_cmd_personal_hub_engine.js`):** Strictly fail-closed (`HTTP 403`) for all identities except `mmittal2000@gmail.com` **NOT** operating inside a `View-As` session. Covers 5 personal subtabs (Properties & Rent, Health, 10-Folder Drive Documents, Company, To-Dos & Reminders) backed by `samyak_mm_properties_ssot_v12135` & `samyak_v12128_mm_properties_rent`.

---

## 5. Governance, RBAC Tiers & Security Firewalls

### 5.1 15 Canonical RBAC Tiers & Geographic Isolation
- **15 Roles (`CMD` + `CANONICAL_14_ROLES_V760`):**
  - `CMD` (Rank 100 — superuser only: `mmittal2000@gmail.com` / vault admin aliases; **zero default fallback**)
  - `Sub-Admin` (`cmdOnlyAssign`, Rank 90 — Meghna & Monika), `Accounts` (75), `Audit` (72), `Franchise Team` (68), `Hiring Team` (65), `Due` (64), `DM-Lead` (64), `Exams-Desk` (62), `IVR-Leads` (60), `Operations` (58), `Branch Manager` (50), `Partner` (45), `Counselor` (40), `Faculty` (35).
- **View-As Scoping Firewall (`classifyViewerAccessV700`):** CMD may preview any user/role; Sub-Admins are constrained to branch-level views; Franchise Sales & Support (`FRANCHISE_PARTNER_SCOPE_EMAILS_V872` incl. Dev, Komal, Karan, Gautam, Shilpa, Girish, Priyanka) are **strictly restricted to Partner branches** — zero access to Brand-Owned hubs or Arpita's JV centers.
- **Network Ownership Partitions:**
  - **27 Active Brand-Owned Hubs (`samyak_v1212_brand_owned_truth_helper.js`):** 24 COCO centers + 3 Jaipur FOCO centers (`RJ - Jaipur - Jhotwara`, `RJ - Jaipur - Mansarovar`, `RJ - Jaipur - Bhankrota`; December benchmark `₹82,20,000`).
  - **Arpita Johary 4 Equal-Partner (50:50 JV) Firewall (`ARPITA_BRANCH_BENCHMARKS_V700`):** `HR - Gurugram - Sector-14`, `DL - Delhi - Dwarka`, `HR - Gurugram - Badshahpur`, `UK - Dehradun - Dharampur Chowk`.
  - **Mamta 5 JV Firewall (`MAMTA_BRANCH_BENCHMARKS_V700`):** `RJ - Sikar - Piprali Road`, `RJ - Alwar - Manu Marg`, `RJ - Alwar - Scheme 3`, `RJ - Udaipur - University Road`, `RJ - Udaipur - HM Sec 4`.
  - **Franchise Partner Network:** Scoped individually to own branch(es); royalty rules enforce `+18% GST` mandatory, `15%`/`11%` 3rd-of-month cutoff + `10%` MoM (`7.5%` weekly/MoM tier where applicable).

### 5.2 Hard Platform Locks & Policy Enforcement
1. **Post-Auth Identity Lock (`samyak_v12138_post_auth_lock_middleware.js`):** Every mutating `/api/` route validates `req.samyakVerifiedEmail` from HMAC-signed HttpOnly `samyak_sid` (`samyak_revoked_sessions_v12133` cluster blacklist), blocking client-header/body spoofing and unauthorized View-As with `HTTP 403`.
2. **Night Curfew & Concurrent Device Cap (`samyak_v12137_platform_engine.js`):**
   - **Night Curfew:** Enforces `9:00 PM – 7:00 AM IST` curfew for standard branch staff; **exempts** CMD, Sub-Admins, Partners, multi-branch managers, HR, Accounts, Audit, and Franchise Team.
   - **Device Cap:** `samyak_user_sessions` limits each user to **1 Desktop + 1 Mobile** active session (automated `PROBE` sessions exempt via `96bc70b` so CI probes never evict staff).
3. **Zero-Hold Form Gate (`samyak_v12137_zero_hold_form_lock_engine.js`):** Rejects `POST /api/v735/forms/submit` at intake (`HTTP 400`) unless course matches the 399 official courses SSOT, Student ID matches Student Name, and uploaded payment proof is `>= 8,192 bytes` (`8 KB`).
4. **Paused Digital Fee Receipt (`HTTP 403`):** `POST /api/v12132/receipts/generate`, `GET /api/v12132/receipts/render/:receiptNo`, and `GET /verify-receipt/:receiptNo` are hard-paused (`HTTP 403`, `disabledByCmd: true`) unless `SAMYAK_DIGITAL_FEE_RECEIPT_ENABLED=1`.
5. **Strict No-Demo Policy:** Outbound templates, counseling scripts, WhatsApp 4-channel replies (`NO_DEMO_POLICY_BLOCKED` `HTTP 400`), and website copy prohibit offering free crowd demo classes — pitching **1-on-1 Expert Career Consultation** & Technical Team guidance instead.
6. **Strict Phone Line Separation:**
   - **Retail Admissions & Career Desk:** `9.105.106.105` (`+91-9105106105`)
   - **Franchise Expansion & B2B Desk:** `74138.50777` & `74138.10777` (Bolna outbound calling originates from `7413810777`)
7. **Cloudflare Zero-Trust Origin Lock & Break-Glass CMD Auth (`docs/DR_ORIGIN_LOCK.md`):**
   - When `CF_ORIGIN_SECRET` is set, direct hits to `*.a.run.app` lacking matching `X-Samyak-Origin-Key` return `HTTP 403` (`ORIGIN_LOCK_403`); `GET/HEAD /health` stays open.
   - `POST /api/v1138/auth/break-glass` authenticates **only `mmittal2000@gmail.com`** via `scrypt` (`CMD_BREAK_GLASS_HASH`) + optional TOTP (`CMD_BREAK_GLASS_TOTP_SECRET`), locking any IP for 60 minutes (`HTTP 429`) after 5 failed attempts in 15 minutes and writing to `security_audit_logs`.

---

## 6. Public Website (`~/SamyakWebsite/`, Astro SSR `v43.8.9`)

- **Runtime & Deployment:** Cloud Run service `samyak-website` (`asia-south1`, `samyak-one-portal`), active revision **`samyak-website-00028-t6c`**, Astro SSR (`package.json` `version: 43.8.9`, name `samyak-astro-v43-8-9-flagship`).
- **Certificate Verification Routes:** `/verify`, `/verify-certificate`, `/verify-certificate-with-id`, `/verify-internship-certificate`, and `/verify-internship-certificate-with-id` (`CertificateVerifyPortal.astro` + `middleware.ts`).
- **Editable CTA Utilities (`src/lib/siteConfig.ts`):**
  - **`Pay Online`:** Controlled via `PUBLIC_RAZORPAY_PAY_URL` (default `https://rzp.io/l/Samyak`), `PUBLIC_RAZORPAY_PAY_LABEL`, `PUBLIC_RAZORPAY_PAY_ENABLED`.
  - **`Apply for Certificate ↗`:** Controlled via `PUBLIC_APPLY_CERT_URL` (default `https://portal.samyakinfotech.com/?form=certificate`) and `PUBLIC_APPLY_CERT_LABEL` (and `/apply-for-certificate` showcase page).
  - **Vaishali Nagar 360° Live Virtual Tour:** Lazy-mount Google Street View embed controlled via `PUBLIC_VAISHALI_360_EMBED_URL`.
- **Phone Isolation, No-Demo & Issue Bridge (`src/lib/samyakConstants.ts`):** Retail pages, courses, and `/api/student-lead` bind exclusively to `9105106105`; franchise pages, city-expansion pages, and `/api/franchise-lead` bind exclusively to `7413850777` / `7413810777`. Website footer/error reports forward into Portal Helpdesk via `POST /api/v1219/public/website-issue`.

---

## 7. GCP Reliability, CI/CD Pipeline & `<10s` Rollback Runbook

### 7.1 Automated GCP Jobs & Monitoring (`samyak-one-portal`, `asia-south1`)
- **Daily Encrypted DR Backup (`A6c`):**
  - **Cloud Scheduler:** `samyak-dr-backup-2am` (`0 2 * * *` `Asia/Kolkata`, state `ENABLED`) triggers Cloud Run Job **`samyak-dr-backup-daily`** (last verified run `samyak-dr-backup-daily-qscm2` — `EXECUTION_SUCCEEDED` `2026-12-14T20:31:12Z`).
- **60-Second Uptime Checks (`A6d`):**
  - **`Portal Health 60s`** (`portal-health-60s-rRKiY7gJPYs`): `GET https://portal.samyakinfotech.com/health` every `60s` (`10s` timeout).
  - **`Samyak Website 60s`** (`samyak-website-60s-GEEXcj5vJFs`): `GET https://samyakinfotech.com/` every `60s` (`10s` timeout).

### 7.2 CI/CD Pipeline (`.github/workflows/deploy.yml`)
1. **Weekday Deploy Window Lock (Mon–Fri `09:30 AM – 08:15 PM IST`):** Automatically blocks live Cloud Run and GAS pushes during business hours unless commit message contains `[CMD-EMERGENCY]` or `workflow_dispatch` specifies `emergency_override: true`.
2. **Gate 1 Pre-Check:** Runs `node --check` on every `.js` file in `portal/` and `gas/` plus `python3 portal/samyak_sanity_test.py --local --dir ./portal` before any deployment (`test-only` exits after Gate 1).
3. **Deployment & Automated Tagging:** Tags previous live revision as `v1057-fallback`, runs `gcloud run deploy samyak-portal-v3 --source ./portal --region asia-south1 --project samyak-one-portal --quiet`, probes `/health`, `/api/v44/status`, and `/`. *(Note: `deploy.yml` contains a `clasp push --force` step unless `portal-only`, which **MUST NOT** be triggered unless CMD explicitly approves touching `@352` — pass `portal-only` for portal-only `workflow_dispatch` or obey workspace `@352` freeze rules.)*

### 7.3 `<10s` Instant Rollback & Feature Kill Switch
```bash
# Instant <10s traffic rollback to verified fallback revision:
gcloud run services update-traffic samyak-portal-v3 \
  --to-tags=v1057-fallback=100 \
  --region asia-south1 \
  --project samyak-one-portal

# Optional: disable v1057+ HISAB batch & 10777 inbox modules without rebuild:
gcloud run services update samyak-portal-v3 \
  --update-env-vars SAMYAK_V1057_MODULES_ENABLED=0 \
  --region asia-south1 \
  --project samyak-one-portal
```

---

## 8. Zero-Surprise Clone & Disaster Recovery Runbook

> **SECURITY RULE:** Below are environment variable **NAMES ONLY**. Secret **values** live strictly in Google Secret Manager / offline encrypted vault (1Password/Bitwarden) and **MUST NEVER** be written to Git or docs.

### 8.1 Environment Variable Inventory (Names Only)
- **Live Configured on `samyak-portal-v3` (33 variables):**
  - Core DB, Vault & Origin Security: `DATABASE_URL`, `GCS_VAULT_BUCKET`, `GOOGLE_CLOUD_PROJECT`, `CF_ORIGIN_SECRET`, `CMD_BREAK_GLASS_HASH`, `JWT_SECRET`, `MIGRATION_SECRET`, `SAMYAK_SANITY_HMAC_SECRET`, `SAMYAK_SESSION_HMAC_SECRET`
  - Payments & Policy Flags: `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`, `RULE_ALLOW_OLD_SS_ALL_USERS_DATE`
  - WhatsApp / Meta 10777 & Franchise: `META_10777_ACCESS_TOKEN`, `META_10777_APP_ID`, `META_10777_APP_SECRET`, `META_10777_PHONE_ID`, `META_10777_PHONE_NUMBER_ID`, `META_10777_VERIFY_TOKEN`, `META_10777_WABA_ID`, `WA_FRANCHISE_10777_ACCESS_TOKEN`, `WA_FRANCHISE_10777_PHONE_ID`, `WA_FRANCHISE_10777_VERIFY_TOKEN`, `WA_FRANCHISE_10777_WABA_ID`, `WHATSAPP_10777_ACCESS_TOKEN`, `WHATSAPP_10777_PHONE_ID`, `WHATSAPP_10777_PHONE_NUMBER_ID`, `WHATSAPP_10777_VERIFY_TOKEN`, `WHATSAPP_10777_WABA_ID`, `WHATSAPP_FRANCHISE_ACCESS_TOKEN`, `WHATSAPP_FRANCHISE_PHONE_ID`, `WHATSAPP_FRANCHISE_VERIFY_TOKEN`, `WHATSAPP_FRANCHISE_WABA_ID`
- **Additional Optional / Feature / Integration Variable Names Supported in `portal/server/`:**
  - Cloud SQL & PG Pool: `CLOUD_SQL_CONNECTION_NAME`, `INSTANCE_CONNECTION_NAME`, `DB_HOST`, `DB_NAME`, `DB_USER`, `DB_PASSWORD`, `DB_PASS`, `PGDATABASE`, `PGUSER`, `PGPASSWORD`, `PG_POOL_MAX`, `PORT`, `NODE_ENV`
  - Feature Toggles & Worker Controls: `SAMYAK_DIGITAL_FEE_RECEIPT_ENABLED` (`0` = paused), `SAMYAK_V1057_MODULES_ENABLED` (`1` = enabled), `DISABLE_BG_WORKERS`, `DISABLE_EXTERNAL_GAS_SYNC`, `DISABLE_MERITTO_AUTO_POLL`, `GOOGLE_OAUTH_DOWN`, `CMD_EMERGENCY_MODE`, `CMD_BREAK_GLASS_TOTP_SECRET`
  - AI, Voice, Sheets, Mail & Telephony: `GCP_PROJECT_ID`, `GCLOUD_PROJECT`, `GOOGLE_SERVICE_ACCOUNT_JSON`, `USE_GCP_METADATA`, `GEMINI_API_KEY`, `GEMINI_KANHA_LIVE_MODEL`, `GOOGLE_API_KEY`, `GOOGLE_AI_API_KEY`, `GOOGLE_CLIENT_ID`, `BOLNA_AGENT_ID`, `BOLNA_API_KEY`, `BOLNA_WEBHOOK_SECRET`, `ELEVENLABS_API_KEY`, `ELEVENLABS_B2C_VOICE_ID`, `ELEVENLABS_FRANCHISE_VOICE_ID`, `SARVAM_API_KEY`, `SARVAM_CLONE_VOICE_ID`, `EXOTEL_API_KEY`, `EXOTEL_API_TOKEN`, `EXOTEL_CALLER_ID`, `EXOTEL_FRANCHISE_CALLER_ID`, `EXOTEL_SID`, `EXOTEL_SUBDOMAIN`, `EXOTEL_VOICEBOT_APP_ID`, `MERITTO_ACCESS_KEY`, `MERITTO_SECRET_KEY`, `MERITTO_B2B_ACCESS_KEY`, `MERITTO_B2B_SECRET_KEY`, `MERITTO_B2B_SUBDOMAIN`, `MERITTO_B2B_WEBHOOK_TOKEN`, `MYOPERATOR_API_KEY`, `MYOPERATOR_COMPANY_ID`, `MYOPERATOR_DEFAULT_AGENT_NO`, `MYOPERATOR_PUBLIC_IVR_ID`, `MYOPERATOR_SECRET_TOKEN`, `WATI_ACCESS_TOKEN`, `WATI_API_ENDPOINT`, `WHATSAPP_CLOUD_TOKEN`, `WHATSAPP_PHONE_NUMBER_ID`, `RESEND_API_KEY`, `RESEND_FROM_EMAIL`, `SENDGRID_API_KEY`, `SENDGRID_FROM_EMAIL`, `SAMYAK_GAS_BRIDGE_URL`, `SAMYAK_GAS_WEBAPP_URL`, `GAS_SYNC_SECRET`, `SAMYAK_SYNC_SECRET`, `SAMYAK_FORM_ORIGIN_SECRET`, `SAMYAK_SHEETS_OAUTH_CLIENT_ID`, `SAMYAK_SHEETS_OAUTH_CLIENT_SECRET`, `SAMYAK_SHEETS_OAUTH_REFRESH_TOKEN`, `STUDENT_SHEET_ID`, `INDEXNOW_KEY`
- **Live Configured on `samyak-website` (15 variables):**
  - `PUBLIC_SITE_ORIGIN`, `PUBLIC_GA4_ID`, `NODE_ENV`, `HOST`, `HOME_LAYOUT_VARIANT`, `GEMINI_MODEL`, `SAMYAK_CLOUD_API_V3_URL`, `SAMYAK_CLOUD_SHELL_URL`, `SAMYAK_SHEETS_WEBAPP_URL`, `SAMYAK_PORTAL_ORIGIN_KEY`, `PUBLIC_RAZORPAY_PAY_URL`, `PUBLIC_RAZORPAY_PAY_LABEL`, `PUBLIC_RAZORPAY_PAY_ENABLED`, `PUBLIC_APPLY_CERT_URL`, `PUBLIC_APPLY_CERT_LABEL`
- **Off-Google DR Backup Variables:** `BACKUP_ENCRYPTION_KEY`, `R2_ENDPOINT_URL`, `R2_BUCKET`, `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `LOCAL_DR_DIR`, `DR_SNAPSHOT_FILE`, `PORTAL_URL`

### 8.2 Off-Google Encrypted PostgreSQL Backup & `<10 Min` Standup
1. **Nightly Off-Google Snapshot (`scripts/dr_off_google_backup.sh`):**
   - Runs `pg_dump --no-owner --no-acl`, compresses via `zstd` (or `gzip`), encrypts using OpenSSL `aes-256-cbc -pbkdf2 -iter 100000`, executes a **mandatory round-trip decrypt + decompress SHA-256 checksum check**, uploads to Cloudflare R2 (`s3://samyak-dr-vault`), retains the latest 30 snapshots locally under `$HOME/SamyakDRBackups`, and posts verification telemetry to `POST /api/v1138/admin/dr-status`.
2. **`<10 Min` Standup on Fresh Host (`scripts/dr_standup_anywhere.sh`):**
   - Clones `https://github.com/mmittal2000/SamyakUnifiedRepo.git`, decrypts & restores the verified `.sql.zst.enc` snapshot from Cloudflare R2 / local vault into a target PostgreSQL 15 instance, arms `CMD_BREAK_GLASS_HASH` + `GOOGLE_OAUTH_DOWN=1`, starts Node 20 `portal/server/index.js`, and verifies `/health` + `/api/health/parity`.
3. **Cloudflare Zero-Trust Origin Lock Setup (`docs/DR_ORIGIN_LOCK.md`):**
   - Always configure Cloudflare Dashboard -> `samyakinfotech.com` -> Rules -> Transform Rules -> Modify Request Header (`http.host eq "portal.samyakinfotech.com"` -> set static header `X-Samyak-Origin-Key` matching `CF_ORIGIN_SECRET`) **before** setting `CF_ORIGIN_SECRET` on Cloud Run, then verify direct `*.a.run.app` non-health endpoints return `HTTP 403` while `/health` and `portal.samyakinfotech.com` return `HTTP 200`.

---

## 9. Living-Bible Governance Rule (Enforced Across All AI & Developer Tooling)

Codified simultaneously in `AGENTS.md`, `GEMINI.md` (Rule 7), and `.cursorrules`:
1. **Same-Commit Documentation Lock:** Every future build or PR adding, removing, pausing, or modifying **any** API/WebSocket route, PostgreSQL table/view, validation/RBAC rule, UI shell v2 / Kanha module, or GCP job/scheduler/uptime check **MUST** update the corresponding sections of `docs/SAMYAK_PORTAL_BIBLE.md` and `docs/VALIDATIONS_AND_RULES_REGISTRY.md` in the **exact same commit**.
2. **Hard Freeze Locks (Explicit CMD Approval Required):**
   - **GAS `@352` Freeze:** Never edit `gas/` or run `clasp push` / `clasp deploy` unless explicitly approved by CMD.
   - **Digital Fee Receipt `403` Lock:** Never set `SAMYAK_DIGITAL_FEE_RECEIPT_ENABLED=1` or remove the `403` guard on `/api/v12132/receipts/*` and `/verify-receipt/:receiptNo` without explicit CMD approval.
   - **Weekday Deploy Freeze & Priority #1 Triage:** Always inspect live Portal Issues & `Portal Issues` Sheet before building, pass local `node --check` + targeted gates first, and respect the Monday–Friday `09:30 AM – 08:15 PM IST` deploy freeze.
