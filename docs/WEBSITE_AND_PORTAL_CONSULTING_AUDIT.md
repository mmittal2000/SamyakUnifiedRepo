# Samyak One Portal (`v12.1.38g`) & Website Funnel — Live UX, Performance & Business ROI Consulting Audit

**Audit Date:** 15 Dec 2026 (03:00–03:40 IST)  
**Target Environment:** `samyak-portal-v3` (`https://samyak-portal-v3-o2sib3unyq-el.a.run.app`, Cloud Run revision `samyak-portal-v3-00357-4c6`) & `samyakinfotech.com` public endpoints  
**Audit Methodology:** Strict read-only live Headless Chrome CDP telemetry (`1280x800`, `1440x900`, `390x844` across CMD, Counselor, Franchise Team, and Partner PROBE sessions), read-only PostgreSQL `BEGIN READ ONLY` `SELECT` queries, live Portal API checks, and static UX/funnel code inspection.

> [!NOTE]
> **Fact vs. Estimate Discipline:** All live timings, byte counts, DOM measurements, and operational counts/rupee totals (`₹`) below come directly from live Chrome CDP, live Portal APIs, and read-only PostgreSQL queries executed during this audit. Forward-looking revenue/savings projections in Section 4 are explicitly tagged **`[ROI ESTIMATE]`** and derived from verified live PG volumes—never presented as historical ledger facts.

---

## Executive Summary & Scorecard

| Audit Pillar | Measured Status | Headline Evidence |
|---|---|---|
| **Desktop Shell & Kanha V2 (`v12.1.38g`)** | **Healthy (Pass)** | `0` console JS errors, `0` uncaught exceptions, `0` 5xx across all 9 Chrome runs; `0px` header overlap/clip at `1280x800` & `1440x900`; `bansuriBarCount === 1`; frameless `160x160` (`0px` radius) bottom-right Kanha with `10` clips; `170px` (`0px` radius) drawer hero with `0` 2D stickers; `4` Sacred Gifts in `🏆 Gifts` & Bansuri Sec 4; `buddyWidgetCount === 0`. |
| **Mobile `390x844` Layout** | **Needs P0 Fix** | Bottom dock (`#smyk1214MobileDock`) + `116x116` Kanha + Back-to-Top have `0px` collision, **but** [samyak-shell-v2.css](file:///Users/mmittal2000/SamyakUnifiedRepo/portal/public/portal-cdn/v260/samyak-shell-v2.css#L93-L111) overrides [samyak-v1130-zen-focus.css](file:///Users/mmittal2000/SamyakUnifiedRepo/portal/public/portal-cdn/v260/samyak-v1130-zen-focus.css#L962-L965), keeping `#smyk700TopNavBar` visible (`inline-flex !important`) and **clipping 6 header controls** (`Partners`, `Admin`, `Menu`, `Streak`, `Personal`, `Profile`) off the `390px` viewport for CMD. |
| **Boot Payload & API Speed** | **Moderate Friction** | Warm load is fast (`455 ms` at `1280`, `119 ms` at `1440`), but **cold TTFB hit `5,013 ms` (Load `6,879 ms`)**; `29` eager `<script>` tags transfer `602.4 KB` Brotli (`622.2 KB` gzipped vs `650 KB` budget, `27.8 KB` headroom left, `3.02 MB` parsed JS), and **7 of 16 boot APIs take `1.65s–4.53s`**. |
| **Website-to-Portal Funnel** | **Critical Leaks (P0)** | `25/25` (`100%`) `"Samyak AI Website Guide"` leads sit **untouched** (`followup_count = 0`, `owner_email = ''`) due to [leados_meritto_v530.js](file:///Users/mmittal2000/SamyakUnifiedRepo/portal/server/leados_meritto_v530.js#L1005); `/ccf` returns **`404`** (while `/student-ccf` works); `/verify` & `/verify-certificate/:id` on Portal return **`404`**; `samyakinfotech.com/verify` challenges crawlers with **`403`** Cloudflare JS gate. |
| **B2C Dues & B2B Pipeline** | **Massive ROI Pool** | `14,945` students carry **`₹11.66 Cr`** (`₹11,65,95,319`) open `balance_due` (**`₹89.22 L`** Brand-Owned in hot `0–90d` cohort `2610–2612`; **`₹2.04 Cr`** in Jul–Dec 2026), but **`14,944/14,945` lack `next_due_date`**. On B2B Franchise (`7,580` leads), **`4,926` (`65.0%`) are untouched** (incl. `91` high-AI-score `>=70` leads) and Bolna AI (`0` calls) is off. |
| **Staff & Feature Adoption** | **Critical Gap (P1)** | `280` active Portal accounts (`289` HR staff), yet only **`15` unique users** appear in `samyak_user_sessions` (7d/24h), **`0`** VoC pulses sent, **`0`** v1180 Alumni profiles, **`14`** Pulse punches (`5` staff), and **`805/825` tasks** stuck `OPEN` (mostly assigned to `branch-growth@*.samyak.local` placeholders). |

---

## 1. Live Headless Chrome UX & Performance Audit (`v12.1.38g`)

### 1.1 Session Minting & Live Night Curfew Verification
PROBE sessions were minted cleanly (`HTTP 200` via `/api/auth/gate-session` with `X-Samyak-Origin-Key` + `x-samyak-sanity-token`):
- **CMD (`mmittal2000@gmail.com` — Superadmin):** `200` mint, `200` authenticated (`Curfew exempt`).
- **Counselor (`gangwalkarishma59@gmail.com` — `RJ - Jaipur - Jagatpura`, `RJ - Jaipur - Sanganer`):** `200` mint, **`403 NIGHT_CURFEW`** on `/api/auth/me` at `03:06 AM IST` (`9:00 PM–7:00 AM IST` curfew active). In Chrome with clean storage, `#s137CurfewScreen` renders properly (*"Samyak One Portal rests from 9:00 PM to 7:00 AM IST"*), though `#smyk710AuthModal` also remains mounted underneath in the DOM (`authState="unauthenticated"`).
- **Franchise Team (`pkg70431@gmail.com` — Priyanka Joshi; `ggoyal75top@gmail.com` — Girish Goyal; 119 Partner branches):** `200` mint, `200` authenticated (`Curfew exempt`).
- **Partner (`shital.shailendraw@gmail.com` — Shital Waray, `MH - Ahmednagar - Savedi`):** `200` mint, `200` authenticated (`Curfew exempt`).

### 1.2 Page Load Performance & Boot Payload Telemetry
*Measured on `https://samyak-portal-v3-o2sib3unyq-el.a.run.app` (`system_uptime_truth_ledger`: **`99.538%`** uptime across `8,221` pings, avg `43.6 ms`, p95 `76 ms`):*

| Run / Role / Viewport | TTFB | DOMInteractive | DOMContentLoaded | Load | FCP | Boot JS Transferred (Brotli/Gzip) | Console Err / 5xx |
|---|---:|---:|---:|---:|---:|---:|---:|
| **CMD `1280x800` (Cold, uncached)** | `5,013 ms` | `6,338 ms` | `6,530 ms` | `6,879 ms` | `6,828 ms` | `602.4 KB` (`29` external scripts; `3,020.5 KB` decoded + `14.5 KB` inline) | `0` / `0` |
| **CMD `1280x800` (Warm cache)** | `136 ms` | `367 ms` | `433 ms` | `455 ms` | `580 ms` | Cached (`615.8 KB` encoded) | `0` / `0` |
| **CMD `1440x900` (Warm cache)** | `50 ms` | `103 ms` | `115 ms` | `119 ms` | `216 ms` | Cached (`615.8 KB` encoded) | `0` / `0` |
| **CMD `390x844` (Mobile warm)** | `57 ms` | `118 ms` | `136 ms` | `141 ms` | `284 ms` | Cached (`615.8 KB` encoded) | `0` / `0` |
| **Partner (`shital`) `1280x800`** | `710 ms` | `816 ms` | `840 ms` | `845 ms` | `948 ms` | Cached (`615.8 KB` encoded) | `0` / `0` *(1x `403`)* |
| **Partner (`shital`) `390x844`** | `48 ms` | `408 ms` | `473 ms` | `493 ms` | `752 ms` | Cached (`615.8 KB` encoded) | `0` / `0` *(1x `403`)* |
| **Franchise Team (`pkg70431`) `1280x800`** | `1,304 ms` | `1,331 ms` | `1,344 ms` | `1,346 ms` | `1,516 ms` | Cached (`641.1 KB` encoded) | `0` / `0` |

**Bundle & Boot API Breakdown:**
- **Bundle Budget (`/api/v12122/bundle/audit`):** **`622.2 KB` gzipped** (`2,576.2 KB` raw across `38` eager assets, `17` declared deferred scripts + `16` lazy modules). Only **`27.8 KB` headroom** remains beneath the `650 KB` ceiling. One monolith file—[samyak-v700-apple-os.js](file:///Users/mmittal2000/SamyakUnifiedRepo/portal/public/portal-cdn/v260/samyak-v700-apple-os.js)—accounts for **`1,598.1 KB` raw / `371.5 KB` gzip (`300.9 KB` Brotli)**, i.e., **~50%** of all boot JS! Cold boot also fetches `3,278.3 KB` of Kanha media clips and `208 KB` of images.
- **Slow Boot APIs (CMD `1280x800` `performance.getEntriesByType('resource')`, `16` boot API calls):**
  1. `/api/v1150/coach-pulse`: **`4,528 ms`**
  2. `/api/v70/leads`: **`3,325 ms`**
  3. `/api/v982/dropdowns-constraints`: **`1,781 ms`**
  4. `/api/v12132/cash/ssot`: **`1,668 ms`**
  5. `/api/v12130/settings/razorpay-pay`: **`1,668 ms`**
  6. `/api/v12118/efficiency-benchmark`: **`1,661 ms`**
  7. `/api/v1047/ux/what-matters-most`: **`1,648 ms`**
  *(By contrast, `/api/v70/bootstrap` is `54 ms`, `/api/v89/my-actions` is `59 ms`, `/api/v78/franchise-suite` is `122 ms`.)*
- **Unnecessary Partner `403` on Boot:** Pure Partner (`shital.shailendraw@gmail.com`) triggers `GET /api/v854/franchise-leads?...&branchScope=BRAND_OWNED` on initial load and receives `403`, adding noise to security/client logs.

### 1.3 Exact Live UI Telemetry (`v12.1.38g`)

| Telemetry Check | Target | CMD `1280x800` | CMD `1440x900` | Partner `1280x800` | Franchise `1280x800` | CMD Mobile `390x844` | Partner Mobile `390x844` |
|---|---|---:|---:|---:|---:|---:|---:|
| **Top Header Height / OverlapPx** | `0 px` | `54 px` / `0 px` | `54 px` / `0 px` | `54 px` / `0 px` | `54 px` / `0 px` | `58 px` / `0 px` | `58 px` / `0 px` |
| **Top Header Clipped Items** | `0` | `0` | `0` | `0` | `0` | **`6` CLIPPED** | `0` |
| **Top Nav No-Overflow** | `true` | `true` | `true` | `true` | `true` | **`false`** | `true` |
| **Bansuri Bar Count & Width** | `1` / Full | `1` / `1,280 px` (shaft `967 px`) | `1` / `1,440 px` (shaft `1,127 px`) | `1` / `1,280 px` (shaft `986 px`) | `1` / `1,280 px` (shaft `986 px`) | `1` / `390 px` (shaft `117 px`) | `1` / `390 px` (shaft `135 px`) |
| **Radha Ji / Handi Overlap** | `false` | `false` | `false` | `false` | `false` | `false` | `false` |
| **Bottom-Right Kanha Stage** | `160x160`, `0px`, `0` border, `10` clips | `160x160`, `0px`, `0` border, `10` clips | `160x160`, `0px`, `0` border, `10` clips | `160x160`, `0px`, `0` border, `10` clips | `160x160`, `0px`, `0` border, `10` clips | `116x116`, `0px`, `0` border, `10` clips | `116x116`, `0px`, `0` border, `10` clips |
| **Drawer Hero Stage** | `>=140px`, `0px`, `0` 2D stickers | `170px`, `0px`, `0` stickers | `170px`, `0px`, `0` stickers | `170px`, `0px`, `0` stickers | `170px`, `0px`, `0` stickers | `170px`, `0px`, `0` stickers | `170px`, `0px`, `0` stickers |
| **Sacred Gifts (`🏆 Gifts` & Bansuri Sec 4)** | Present | `4` cards (`4/4` earned) | `4` cards (`4/4` earned) | `4` cards (`0/4` earned) | `4` cards (`0/4` earned) | `4` cards (`4/4` earned) | `4` cards (`0/4` earned) |
| **`buddyWidgetCount`** | `0` | `0` | `0` | `0` | `0` | `0` | `0` |
| **Doc Horizontal Overflow** | `0 px` | `0 px` | `0 px` | `0 px` | `0 px` | `0 px` *(hdr masked)* | `0 px` |
| **Bottom Dock / Kanha Collisions** | `0 px` | `0 px` *(BTT clear)* | `0 px` *(BTT clear)* | `0 px` *(BTT clear)* | `0 px` | `0 px` (`fixedCollisions: 0`) | `0 px` (`fixedCollisions: 0`) |

### 1.4 Live UX Frictions Diagnosed in Chrome
1. **Mobile `390x844` Header Clipping Bug (`P0`):** [samyak-shell-v2.css](file:///Users/mmittal2000/SamyakUnifiedRepo/portal/public/portal-cdn/v260/samyak-shell-v2.css#L93-L111) forces `html body #smyk700AppleHeader #smyk700TopNavBar { display: inline-flex !important; }` without a `@media (max-width: 768px)` hide rule, overriding [samyak-v1130-zen-focus.css](file:///Users/mmittal2000/SamyakUnifiedRepo/portal/public/portal-cdn/v260/samyak-v1130-zen-focus.css#L962-L965). On CMD (`6` nav pills) and Franchise Team (`pkg70431`), `#smyk700TopNavBar` eats the header width and pushes `🤝 Partners` (`x=323..424`), `🛡️ Admin` (`427..516`), `☰ Menu ▾` (`519..607`), `Streak` (`393..436`), `Personal` (`440..472`), and `Profile` (`476..522`) off-screen behind `overflow: hidden`.
2. **Franchise Leads Table Overflow at `1280x800` (`P1`):** While `STUDENTS` table fits cleanly (`1,240/1,240 px`), `FRANCHISE` table `#smyk854-tbl` (`8` cols, `50` rows) renders at **`1,630 px` inside `1,240 px` (`+390 px` overflow)**, hiding right-hand action columns behind a horizontal scrollbar.
3. **Personalization & Progress Dead-End for Partners / Franchise Team (`P1`):** On `/api/v12137/progress/me`, CMD sees `16/21` (`76%`, `415 XP`, `4/4` Sacred Gifts), whereas `pkg70431` and `shital` both see `0/0` (`0%`, `120 XP`, `0/4` gifts) because `samyak_v1213_tasks` holds `0` tasks mapped to their login emails (while ~`790` tasks sit on `branch-growth@*.samyak.local` placeholders).
4. **Right-Edge Trigger Micro-Overlap (`P2`):** On `1280x800` & `1440x900`, the invisible `20px` `#smyk12111RightEdgeTrigger` (`top: 128..672`) overlaps `#s137KanhaStage` by `4 px` at the bottom corner.
5. **Cached DOM Bloat Across Tab Switches (`P2`):** `smyk1137-view-panel` retains previous tabs hidden in DOM (`display: none`), leaving `2,400+` button nodes accumulated in DOM memory during a multi-tab session.

---

## 2. Live Business Funnel, Operations & Website Audit (Read-Only PG + APIs)

### 2.1 Student Leads Pipeline (`mumbai_leados_leads_v530` -> `admissions`)
- **Active Lead Pool:** **`530` real leads** (`531` total rows, earliest `2026-12-06`, latest `2026-12-14`), **`₹31,93,550`** open quoted pipeline (avg quoted fee **`₹24,756`**).
- **Stage Breakdown:** `Hot Follow-Up` (`300`, `0` untouched), `Visited` (`127`, `0` untouched), `Contacted` (`55`, `0` untouched), **`New` (`26`, `26` untouched — `100%`)**, `Future / Exam Prospect` (`18`), **`Fresh Enquiry` (`3`, `3` untouched — `100%`)**, `Voice AI Intake` (`1`).
- **Critical Conversion & Attribution Leaks:**
  1. **100% Uncontacted Website AI Leads:** All **`25/25`** leads with `primary_source = 'Samyak AI Website Guide'` sit in `stage = 'New'` with **`followup_count = 0`**, `owner_email = ''`, and `counselor_name = 'Samyak AI Website Guide'` (plus `2/2` Walk-In, `1/1` Franchise 74138.50777, and `1/1` Incoming Call = `29` untouched total, `3` >48h old). Root cause verified in [leados_meritto_v530.js](file:///Users/mmittal2000/SamyakUnifiedRepo/portal/server/leados_meritto_v530.js#L1005): `counselor` falls back to `actor.name` (`'Samyak AI Website Guide'`) instead of auto-assigning the branch counselor via `mumbai_portal_access_v52`.
  2. **Broken Owner Email & Zero Closed-Loop Admission Attribution:** **`527 / 530` (`99.4%`)** leads have `owner_email` blank, and **`0 / 530` (`0%`)** have `converted_enrol_id` populated—meaning `mumbai_leados_leads_v530` cannot prove ROI by ad source (`Meritto CRM` `443`, `JustDial` `57`, `Samyak AI Website Guide` `25`) against the **`463` Dec-2026 admissions** in `admissions` (`portal_inline_leads_v970` has only `4` entries; `leads_crm` has `28`).

### 2.2 Active Student Fee Dues Aging & Recoverable `₹` Balance (`admissions` & `fee_receipts`)
- **Overall Cohort Ledger (`admissions`, `47,128` real rows):** Net booked **`₹28.47 Cr`** (`₹28,47,47,637`), collected **`₹16.83 Cr`** (`₹16,83,28,584`), **`14,945` students with open `balance_due > 0` totaling `₹11,65,95,319` (`₹11.66 Cr`)**:
  - `Brand Owned` Active (`14,721` due students): **`₹11,42,85,288`** (`98.0%` of total dues)
  - `Partner` Active (`196` due students): **`₹19,84,531`**
  - `Franchise` Active (`10` due students): **`₹1,54,250`**
  - `Arpita Owned` Active (`9` due students): **`₹1,03,750`**
  - `Cancelled` with residual balance (`9` students): **`₹67,500`**

| Cohort Age Bucket (by `enrollment_id` YYMM prefix) | Due Students (Total) | Total Balance Due (`₹`) | Brand-Owned Due Students | Brand-Owned Balance Due (`₹`) | Collection Priority |
|---|---:|---:|---:|---:|---|
| **2026-12 (0–15 days, `2612-*`)** | `327` | `₹35,99,289` | `184` | `₹19,18,028` | **P0 Immediate** |
| **2026-11 (15–45 days, `2611-*`)** | `340` | `₹35,99,664` | `339` | `₹35,97,664` | **P0 Immediate** |
| **2026-10 (45–75 days, `2610-*`)** | `358` | `₹34,34,412` | `353` | `₹34,06,212` | **P0 Immediate** |
| **2026-Q3 Jul–Sep (`2607–2609`)** | `978` | `₹1,17,31,597` | `941` | `₹1,14,71,347` | **P1 Active Recovery** |
| **2026-H1 Jan–Jun (`2601–2606`)** | `906` | `₹99,08,139` | `872` | `₹95,87,319` | **P1 Retention / Exam Lock** |
| **2025 Cohort (12–24m, `25*`)** | `4,088` | `₹3,98,52,295` | `4,085` | `₹3,98,37,295` | **P2 Audit / Drop-off Cleanse** |
| **2024 Cohort (24–36m, `24*`)** | `2,344` | `₹2,57,83,658` | `2,344` | `₹2,57,83,658` | **P2 Legacy Settlement / Write-off** |
| **2023 & Older Legacy** | `5,604` | `₹1,86,86,265` | `5,604` | `₹1,86,86,265` | **Archive / Write-off Policy** |
| **TOTAL OPEN DUES** | **`14,945`** | **`₹11,65,95,319`** | **`14,722`** | **`₹11,42,87,788`** | *(incl. 1 BO Cancelled ₹2,500)* |

- **Top 5 Jaipur Concentration (`₹3.03 Cr` across 5 hubs):** Vaishali Nagar (`₹71.67 L`, `1,222` students), Gopalpura (`₹67.68 L`, `1,173`), Raja Park (`₹60.90 L`, `945`), Pratap Nagar (`₹52.68 L`, `958`), Vidhyadhar Nagar (`₹50.21 L`, `696`).
- **Dues Collection & Hygiene Bottlenecks:**
  1. **`99.99%` Missing Due Dates:** Only **`1 / 14,945`** open-due students has `next_due_date` populated (`69 / 47,128` have `last_payment_date`), and all `47,128` `admission_date` values carry import dates (`2026-11-19`..`2026-12-14`), blocking automated installment reminders (`0` overdue scheduled alerts except `1` newly added).
  2. **Online Payment Drop-Off (`97%`):** `mumbai_razorpay_orders_v693` shows `65` `PENDING` orders totaling **`₹8,67,124`** vs only `2` `PAID_AUTO_VERIFIED` (`₹7,501`).
  3. **Document & Audit Hygiene:** `100%` of `admissions` rows show `has_admission_form / has_fee_undertaking / has_id_proof = false` (`samyak_physical_form_24h_v880` has `0` rows); `fee_receipts` has `871 / 1,890` unsettled (`₹59,28,534`), alongside `174` open compliance flags (`151` HIGH) and `23` pending payment tamper cases (`₹1,38,462`). *(Note: Dec 2026 Brand-Owned MTD collection parity is exact `₹0` drift at `₹21,24,691` vs `₹39,77,419` pro-rata benchmark; only `2/27` centers currently hit incentive thresholds.)*
  4. **Partner Royalty Dues (`samyak_partner_master_ssot_v12135`):** `63 / 109` partner centers owe **`₹30,07,862`**: `22` Hold centers (**`₹15,62,044`**), `19` Closed centers (**`₹8,86,171`**), `20` Active 15% (`₹2,55,964`), and `2` Active 7.5% (`₹3,03,681`).

### 2.3 Franchise B2B Leads (`franchise_b2b_leads_v854`: `7,580` Active + `5,732` Archived)
- **Massive Untouched Backlog:** Out of **`7,580` active B2B leads** (`6,367` dated `2026-12`), **`4,926` (`65.0%`) have ZERO calls/touches**, `2,654` (`35.0%`) were called, only **`33` (`0.44%`)** have proposals sent, **`0`** have logged Zoom schedules, and **`14` (`0.18%`)** link a `converted_deal_id` (`54` in `DealDone`, of which `32` show `0` calls logged; `samyak_franchise_onboarding_v48` tracks `19` deals, `2` live).
- **High-Intent Neglect:** **`91 / 232` (`39.2%`)** of high AI-score (`>=70`) leads, **`63 / 231` (`27.3%`)** of `HighInterest` leads, and **`197 / 441` (`44.7%`)** of `Interested` leads remain **completely untouched**!
- **Owner Concentration Bottleneck:** `JP - Dev Rathore` owns **`4,755` (`62.7%`)** of all leads with **`3,405` (`71.6%`) untouched**; `Unassigned` holds **`385`** (`306` untouched); `Legacy - Sheetal / Ajeet` (inactive) hold `5`.
- **Top Sources:** `Facebook` (`3,443` leads, `1,236` contacted, `8` converted), `franchise apply` (`679`, `180` contacted, `3` converted), `fi expo` (`630`, `182` contacted, `6` converted), `rocking events` (`507`, `158` contacted, `5` converted), `FI Expo DL 2026` (`463`, `123` contacted, `8` converted), `investor self` (`203`, `6` converted — **`2.96%` conversion**, **12x higher** than Facebook!).
- **Unactivated AI/WA Stack:** `samyak_v12138_bolna_calls` has **`0` calls** (`enabled: false`, `bolnaApiKeyConfigured: false`), and `samyak_wa_10777_conversations_v1048` holds `2` DB rows (`6` threads in API, `3` unread — even while open ticket `TKT-2026-1016` flags `7413810777` WhatsApp message visibility!).

### 2.4 Alumni/Placements, Student VoC, Helpdesk SLA, Staff Accountability & Attendance
- **Alumni & Placements (`v1180` / `v990`):** Near-zero live PG usage despite rich feature surface: **`0`** `alumni_profiles_v1180`, **`0`** `alumni_drive_applications_v1180`, **`0`** `alumni_referral_flywheel_v1063`, **`0`** `samyak_jobsite_applications_v990`, **`0`** `samyak_v12132_student_resumes` (`4` open drives, `2` mock interviews at `84.0%` avg score, `4` job listings / `8` openings, `4` career leads, `6` legacy `mumbai_alumni_network_v660`).
- **Student VoC (`student_voc_*_v1190`):** **`0` pulses triggered, `0` responses, `0` recovery tickets, `0` GBP review invites** across `27` Brand-Owned hubs (`129` GBP locations tracked) and `24,689` certificates!
- **Helpdesk SLA (`samyak_v1219_tickets`):** Strongest operational discipline in the portal—`24` tickets (`23` resolved/closed, **`1`** `IN_PROGRESS` `TKT-2026-1016`), **`0` SLA breaches**, **`7.18 hrs` avg resolution time**. (`samyak_v12128_partner_tickets`: `3` total [`1` Open, `1` In Progress, `1` Resolved]; legacy `partner_support_tickets`: `17` Open).
- **Portal Wishes (`samyak_portal_wish_queue_v710`):** `211` PG rows (`204` active via API): `198` `DEPLOYED`, `1` `RESOLVED_V12138`, `9` P0 `IMMEDIATE_AUTO_FIX_TRIGGERED`, `13` non-deployed open wishes in API.
- **Staff Adoption, Tasks & Attendance:**
  - `280` active Portal users (`385` total) & `289` active HR staff (`307` total), yet only **`15` unique users** seen in `samyak_user_sessions` (24h/7d), `0` rows in `samyak_v900_active_telemetry`, `7` EOD reports (`6` in 7d), `50` checklist ticks across `9` staff (7d), and `4` staff in `staff_work_trend_rollups` (`65.4%` avg seriousness, `2` bluff flags).
  - **`805 / 825` (`97.6%`)** tasks in `samyak_v1213_tasks` sit `OPEN` (`476` overdue) because ~`790` tasks belong to synthetic `branch-growth@*.samyak.local` emails rather than real staff logins.
  - **Pulse Attendance:** `mumbai_pulse_punches_v680` has `14` punches (`5` unique staff, `14/14` geofence OK), `staff_presence_events` has `2` liveness punches, and `samyak_v1048_pulse_punches` has `0` rows (`<2%` digital Pulse adoption vs `289` active HR staff).

### 2.5 Website-to-Portal Funnel Integration (`/verify`, `Pay Online`, `Apply for Certificate ↗`, Lead Capture)
| Funnel Touchpoint | Live Status | Verified Finding / UX Gap |
|---|---|---|
| **Certificate Verification (`/verify`, `/verify-certificate/:id`)** | **Broken (`404` / `403`)** | On Portal, `GET /verify` and `GET /verify-certificate/2608-21901` both return **HTTP `404`**, even though [samyak_v1180_alumni_placements_career_buddy_engine.js](file:///Users/mmittal2000/SamyakUnifiedRepo/portal/server/samyak_v1180_alumni_placements_career_buddy_engine.js#L414-L467) generates `https://portal.samyakinfotech.com/verify-certificate/<id>` URLs and `4` different URL formats exist across engines (`/verify?cert=`, `/verify-certificate-with-id?student-id=`, `/verify-certificate/?student-id=`, `/verify-certificate/:id`). Meanwhile `https://samyakinfotech.com/verify` returns **HTTP `403`** Cloudflare JS challenge to automated fetchers/crawlers. (`/api/v1180/alumni/verify?enrolment_id=...` works `200 JSON`). |
| **`Pay Online` Modal (`#smyk12130PayOnlineBtn`)** | **Works (`200`), 97% Drop-off** | Modal opens cleanly (`Pay with Razorpay` + `📋 Copy Link` + `Other Mode`), **but** `65 / 67` (`97%`) Razorpay orders in `mumbai_razorpay_orders_v693` sit `PENDING` (`₹8,67,124` abandoned) and `samyak_v12137_payments` has `0` rows—no automated 15-min WhatsApp payment-recovery nudge fires on abandoned Razorpay orders. |
| **External Student Certificate (`Apply for Certificate ↗` / `/ccf`)** | **`/ccf` = `404`; `/student-ccf` = `200`** | Students!R103 blocks staff from filling CCF and directs them to share **`/ccf`** ([samyak_v1048_all_in_one_ccf_pulse_audit_partner_rbac_engine.js](file:///Users/mmittal2000/SamyakUnifiedRepo/portal/server/samyak_v1048_all_in_one_ccf_pulse_audit_partner_rbac_engine.js#L566-L567)), **but `GET /ccf` returns HTTP `404`** (only `/student-ccf` and `/ccf-apply` are mounted at line 466!). Result: `0` rows in `samyak_v1048_ccf_applications` & `samyak_v1215_cert_applications`, while **`645` certs** sit queued/held (`397` HOLD, `147` ADMIN_QUEUE, `101` BRANCH_QUEUE). |
| **Website Lead Capture & Public Gateways** | **Route Live, Follow-Up Broken** | `/jobs` (`200`, `53 KB`) and `/career-roadmap` (`200`, `9.3 KB`) load fast, and `/api/v530/webhooks/website` ingests leads—but `25/25` (`100%`) website leads sit untouched with `owner_email=''` and `counselor_name='Samyak AI Website Guide'`. |

---

## 3. Top Diagnosed UX Frictions, Conversion Leaks & Bottlenecks

1. **Mobile Top-Nav CSS Collision (`390x844`):** `samyak-shell-v2.css` clips 6 header buttons off-screen on mobile for multi-tab users (CMD, Franchise Team), breaking mobile Profile, Streak, and Menu access.
2. **Website Lead & Verification Dead-Ends:** `100%` untouched Website AI leads (`25/25`), `404` on `/ccf` & `/verify-certificate/:id`, and `403` Cloudflare challenge blocking link-preview bots/verifiers on `samyakinfotech.com/verify`.
3. **Blind Fee Recovery on `₹11.66 Cr` Dues:** `99.99%` (`14,944/14,945`) of due students lack `next_due_date`, `97%` of Razorpay checkout links (`₹8.67 L`) remain `PENDING`, and `₹1.06 Cr` sits in fresh `0–90d` enrollments without scheduled automated WhatsApp/Razorpay reminders.
4. **`4,926` Untouched B2B Franchise Leads (`65%`):** `Dev Rathore` holds `62.7%` of the entire pipeline (`3,405` untouched), `91` high-score (`>=70`) leads have zero calls, Bolna AI (`0` calls) is idle, and `10777` WhatsApp inbox has visibility tickets (`TKT-2026-1016`).
5. **Dormant Retention & Growth Loops:** `0` Student VoC pulses/GBP invites (`129` centers), `0` v1180 Alumni profiles/referrals, `0` LeadOS-to-Admission `converted_enrol_id` links, and `<6%` 7-day staff login penetration (`15 / 280` active users) caused partly by synthetic `branch-growth@*.samyak.local` task assignment (`0%` Bansuri for real staff) and `1.6s–4.5s` boot API latencies.

---

## 4. ROI Estimates & Prioritized 30-Day Execution Roadmap (P0 / P1 / P2)

> [!IMPORTANT]
> All `₹` figures in the **"Estimated Annual / 30-Day Impact"** column below are **`[ROI ESTIMATE]`** projections anchored strictly to verified live PG volumes above, **not** historical ledger actuals.

### ROI Model Assumptions (Transparent Basis)
- **B2C Fee Recovery (`[ROI ESTIMATE]`):** Focusing automated installment-date + Razorpay UPI links on the **`₹89.22 L`** Brand-Owned `0–90d` cohort (`876` students) and **`₹1.15 Cr`** `Jul–Sep 2026` cohort (`941` students) — a conservative `15%–25%` incremental acceleration/recovery on `₹2.04 Cr` (`6-mo` Brand-Owned dues) = **`₹30.6 L – ₹51.0 L` cash unlocked**.
- **Website & B2C Lead Conversion (`[ROI ESTIMATE]`):** Auto-routing `25` untouched Website AI leads (`~₹24,756` avg quoted fee) + sub-15m follow-up across `~530` weekly leads; converting just `5%–10%` of the `29` currently untouched leads + `2%` lift on `482` active hot/visited leads (`10–15` extra admissions/mo × `₹24,756`) = **`₹2.5 L – ₹3.7 L / month` (`₹30 L – ₹44 L / yr`)**.
- **B2B Franchise Expansion (`[ROI ESTIMATE]`):** Reactivating `91` high-AI-score (`>=70`) + `260` `HighInterest/Interested` untouched leads via Bolna AI + load-balanced BDM round-robin (`4` active BDMs instead of `62.7%` bottlenecked on Dev) — closing just `2–4` incremental FOFO franchises/quarter at `~₹13–15 L` setup / franchise fee + ongoing `15%` royalty (`₹2.47L–₹3.12L` unit EBITDA benchmark in repo config) = **`₹10 L – ₹25 L+` incremental upfront/royalty run-rate**, plus recovering `20%–35%` of **`₹5.60 L`** active + **`₹15.62 L`** Hold partner dues = **`₹4 L – ₹7 L` cash**.
- **VoC -> GBP Organic Leads & Certificate Velocity (`[ROI ESTIMATE]`):** Turning on automated Day-7/Completion VoC across `~460` monthly enrollments & `129` GBPs (~`30–40%` response rate = `140+` reviews/mo), reducing paid CPL dependence while unblocking `645` held/queued certificates.

### 30-Day Execution Roadmap

| Priority & Timeline | Initiative | Exact Technical / Ops Scope | Target Metric / KPI | Estimated Impact `[ROI ESTIMATE]` |
|---|---|---|---|---|
| **P0 · Days 1–3** | **Fix Mobile Header Clip (`390x844`)** | Add `@media (max-width: 768px) { html body #smyk700AppleHeader #smyk700TopNavBar { display: none !important; } }` in [samyak-shell-v2.css](file:///Users/mmittal2000/SamyakUnifiedRepo/portal/public/portal-cdn/v260/samyak-shell-v2.css); test CMD/Franchise Team at `390x844`. | Mobile `clippedCount`: `6 -> 0` | Removes mobile nav lockout for field/branch leaders |
| **P0 · Days 1–3** | **Fix Website Lead Auto-Routing (`0% -> 100%`)** | In [leados_meritto_v530.js](file:///Users/mmittal2000/SamyakUnifiedRepo/portal/server/leados_meritto_v530.js#L1005), map `branchCanon` to active branch counselor `email` + `name` from `mumbai_portal_access_v52` instead of `"Samyak AI Website Guide"`; backfill `527` blank `owner_email` rows. | Untouched Website leads: `25/25 (100%) -> 0%`; `<15m` SLA | **`₹2.5L–₹3.7L/mo`** incremental admissions |
| **P0 · Days 2–5** | **Fix `/ccf`, `/verify`, `/verify-certificate/:id` 404s & Unify Verify URL** | Mount `'/ccf'` alongside `['/student-ccf', '/ccf-apply']` in [samyak_v1048](file:///Users/mmittal2000/SamyakUnifiedRepo/portal/server/samyak_v1048_all_in_one_ccf_pulse_audit_partner_rbac_engine.js#L466); mount `/verify` + `/verify-certificate/:id` HTML lookup page on Portal backed by `/api/v1180/alumni/verify`; normalize all 4 URL variants; configure Cloudflare WAF skip on `samyakinfotech.com/verify` for GET crawlers. | Public `/ccf` & `/verify` HTTP `404/403 -> 200`; clear `645` queued/held certs | Unblocks student self-CCF + employer cert verification |
| **P0 · Days 4–7** | **`0–90d` Fee Dues Sprint + `next_due_date` & Pending Razorpay Recovery** | Backfill `next_due_date` for `2607–2612` open-due students (`1,817` Brand-Owned = `₹2.04 Cr`); send 1-tap WhatsApp + Razorpay reminder for `65` `PENDING` orders (`₹8.67 L`) and `876` `0–90d` BO dues (`₹89.22 L`). | Collect `15%–25%` of `2607–2612` dues; recover `30%` of `65` pending orders | **`₹30.6L–₹51.0L`** B2C cash unlocked + **`₹2.6L`** abandoned RZP recovery |
| **P1 · Days 8–14** | **B2B Franchise Lead Redistribution + Activate Bolna AI & `10777` Inbox** | Rebalance `Dev Rathore`'s `3,405` untouched leads + `385` `Unassigned` across active BDMs (`Komal`, `Karan`, `Shilpa`, `Gautam`); configure Bolna AI API key to auto-dial **`91` `ai_score>=70` + `260` `HighInterest/Interested` untouched leads**; fix `TKT-2026-1016` (`7413810777` WA visibility). | Untouched B2B share: `65% -> <15%`; `100%` of `ai_score>=70` called in 48h | **`₹10L–₹25L+`** B2B deal pipeline unlock + **`₹4L–₹7L`** Hold/Active partner dues recovery |
| **P1 · Days 8–14** | **Re-Map Tasks to Real Emails & Fix Partner `403` Boot Call** | Replace `branch-growth@*.samyak.local` task assignees with real branch counselor/partner emails so Bansuri `0%` & Sacred Gifts activate for all `280` staff; skip `/api/v854/franchise-leads` prefetch when `viewer.isPartner`. | 7d active staff logins: `15 -> 150+`; Partner `403` noise: `1 -> 0` | Higher daily CRM & Pulse adoption (`<2% -> 70%+`) |
| **P1 · Days 10–18** | **Activate Student VoC Pulses & Alumni Referral Flywheel** | Trigger automated Day-7 & Completion VoC (`/feedback/:token`) for all `463` Dec admissions + `2610–2612` cohorts; route scores `9–10` to `129` GBP review links and `<=6` to Helpdesk recovery. | VoC responses: `0 -> 150+/mo`; Alumni profiles: `0 -> 300+` | Compounding GBP organic leads & zero-CAC referrals |
| **P2 · Days 18–25** | **Boot Speed & `samyak-v700-apple-os.js` Code-Splitting + Franchise Table Fit** | Add Redis/PG-MV/in-memory cache on slow boot endpoints (`/api/v1150/coach-pulse` `4.5s`, `/api/v70/leads` `3.3s`, `/api/v982/dropdowns-constraints` `1.8s`); split `samyak-v700-apple-os.js` (`371.5 KB` gzip) into lazy chunks to widen bundle headroom (`27.8 KB -> 180+ KB`); apply `table-layout: fixed` to `#smyk854-tbl` (`1,630px -> 1,240px`). | Cold TTFB `<800 ms`; all boot APIs `<400 ms`; `0px` Franchise table overflow | Faster mobile/branch UX + lower Cloud Run CPU |
| **P2 · Days 22–30** | **Closed-Loop LeadOS -> Admission Attribution + Stale `2023–25` Dues Hygiene** | Auto-link `converted_enrol_id` on mobile match between `admissions` & `mumbai_leados_leads_v530`; tag `2023–2025` residual dues (`₹8.43 Cr` across `12,036` legacy IDs) into Settlement vs Dropout-Write-Off buckets; track admission document uploads (`has_admission_form`). | Lead->Enrol attribution: `0% -> 90%+`; clean active vs dormant receivables | Accurate Meta/Google/JustDial ROAS & clean balance sheet |
