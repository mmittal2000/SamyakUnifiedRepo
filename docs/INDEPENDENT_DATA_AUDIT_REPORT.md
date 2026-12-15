# Independent Data Parity, Security & DR Audit Report (Phase 2)

**Audit Timestamp:** `2026-12-14T21:35:00Z` (`2026-12-15 03:05 IST`)  
**Auditor Role:** Worker 4 — Independent Data Parity & Security Auditor (Read-Only)  
**Target Service:** `samyak-portal-v3` (`https://samyak-portal-v3-o2sib3unyq-el.a.run.app`, active revision `samyak-portal-v3-00357-4c6`, `minScale=2`, `maxScale=20`, fallback tag `v1057-fallback` on `samyak-portal-v3-00356-prx`)  
**Snapshot Baseline:** `/tmp/samyak_overnight_snapshot/` (`exportedAtUtc: 2026-12-14T21:24:45Z`, `exportedBy: mmittal2000@gmail.com`)  
**Database Connection:** Direct read-only PostgreSQL `SELECT` queries (`BEGIN READ ONLY`) via Cloud SQL proxy (`samyak-one-portal:asia-south1:samyak-postgres-mumbai`)  

---

## Executive Summary

| Audit Domain | Result | Exact Live Verified Metrics |
|---|---|---|
| **34 Brand-Owned Branches HISAB** | **PASS (₹0 Drift)** | **₹1,34,489** across Sheet CSV (`fees_hisab.csv`), PG post-cutoff baseline, & all Portal surfaces (`0/34` drifted) |
| **9 Custodians Across 4 Surfaces** | **PASS (₹0 Drift)** | **₹3,02,249.50** exact (**₹3,02,250** rounded display) across Sheet CSVs, PG, & all 4 Portal surfaces (`0/9` drifted) |
| **Active 2026 Student Fee Ledgers** | **PASS (₹0 Drift)** | **18,242** active 2026 admissions, **7,787** joined 2026 certs, `driftedCount = 0`, `maxRupeeDiff = ₹0` |
| **Certificates 3-Way Parity & ₹250 Check** | **PASS w/ Minor Sheet Findings** | PG `24,689` (`SMYK = 943`, `OLD = 23,746`) = `/api/health/parity` (`943`); `0` `₹250` fee refs in PG/Portal/CSV (`1` stale `_Brand_Cert_Admin_Config` Sheet row; `3` Dec-14 `STUDENT_DIRECT` rows not yet in PG) |
| **Outbox, Zero-Hold & Duplicate Twins** | **PASS w/ 1 Pre-Existing Split-ID Orphan** | `outboxPending30d = 0`, `validationHoldCount = 0`, `falseSettled30d = 0`, `quarantineCount = 860`; **0** `fee_receipts` retry twins post-v12.1.36; **1** unmerged `admissions` split-ID orphan (`Hitesh Aswani`: `2612-26748` + `2612-22529`) |
| **5x Multi-Instance Master Stability** | **PASS (100% Consistent)** | `5/5` HTTP `200` identical counts on `Franchise Leads` (`3,033` active / `7,580` total), `Partners` (`109`), `MM Properties` (`9`), `Hiring` (`4,054`), `Cash SSOT`, `Student Fee Parity` |
| **Live Security & RBAC Audit** | **PASS** | Origin lock `403`, unauth `401`, POST-body/header spoof `403`, Recurring Expenses RBAC `200`/`403`, Bolna RBAC `200`/`403`, Custodian ACL `200` scoped, Digital Fee Receipt paused `403` |
| **GCP DR (`A6c`) & Uptime (`A6d`)** | **WARN (DR Callback 403 / Empty PG Receipt Log)** | `samyak-dr-backup-2am` & `samyak-dr-backup-daily` dump/encrypt/verify/R2-upload **SUCCEEDED** (`444,776,128` bytes), but callback `POST /api/v1138/admin/dr-status` returned **`403`** (`dr_backup_snapshots_v1138` = `0` rows); Uptime `60s` + Alerting active |

---

## 1. 3-Way PG vs Snapshot CSV vs Portal API Rupee Parity

### 1.1 34 Brand-Owned Branches HISAB (`0/34` Drift)

Compared `/tmp/samyak_overnight_snapshot/fees_hisab.csv` (rows 3–36, 34 Brand-Owned branches + Row 37 Grand Total) against live PostgreSQL `samyak_submitted_forms_v751` post-cutoff (`created_at > '2026-12-14T16:20:00.000Z'`) and live Portal API surfaces (`/api/v12132/cash/ssot`, `/api/v76/cash-settlement/workspace`, `/api/v79/branch-cash/workspace`, `/api/v1215/hisab-kitab/passbook`, `/api/v70/hisab`).

| Metric / Surface | Branches | Cash NEW | Cash DUE | Cash EXP | Settled | Live Balance | Drift vs Sheet |
|---|---:|---:|---:|---:|---:|---:|---|
| **Snapshot CSV (`fees_hisab.csv`)** | 34 | ₹1,93,500 | ₹2,52,495 | ₹3,69,206 | — | **₹1,34,489** | Baseline |
| **PG Post-Cutoff Delta (`samyak_submitted_forms_v751`)** | 34 | +₹0 | +₹0 | +₹0 | +₹0 | +₹0 | `0` unsettled post-cutoff HISAB cash txns |
| **Portal `/api/v12132/cash/ssot`** | 34 | ₹1,93,500 | ₹2,52,495 | ₹3,69,206 | ₹0 | **₹1,34,489** | **0/34 branches drifted (₹0)** |
| **Portal `/api/v76/cash-settlement/workspace`** | 34 | ₹1,93,500 | ₹2,52,495 | ₹3,69,206 | ₹0 | **₹1,34,489** | **0/34 branches drifted (₹0)** |
| **Portal `/api/v79/branch-cash/workspace`** | 34 | — | — | — | — | **₹1,34,489** | **0/34 branches drifted (₹0)** |
| **Portal `/api/v1215/hisab-kitab/passbook` & `/api/v70/hisab`** | 34 | — | — | — | — | **₹1,34,489** | **₹0** |

*Note:* Individual branch sum `₹1,34,489` reflects `MAX(0, NEW + DUE - EXP)` per branch (`RJ - Ajmer - Vaishali Nagar` has `EXP ₹57,700` and `Balance ₹0`). Minor cosmetic detail: `/api/v12132/cash/ssot` returns `branchSummary.sheetReferenceTotalRs: 134499` (a stale ₹10 static metadata constant; live computed `totalLiveCashInHandRs` is exact `134489`).

### 1.2 9 Custodians Across 4 Surfaces (`0/9` Drift)

Verified all 9 custodians across Sheet snapshots (`hisab_individual_cash_in_hand.csv`, `hisab_dashboard.csv`, and non-overwritten tab CSVs), PostgreSQL (`samyak_v1215_custodian_hisab_ledger` and `samyak_hisab_kitab_entries_v1047` post-cutoff `> '2026-12-14T16:20:00.000Z'`), and all 4 Portal Cash UI surfaces plus `/api/v12132/cash/ssot`:

| Custodian | Sheet Credits | Sheet Debits | `Individual_Cash_In_Hand` | `Dashboard` | Surface 1 (`/api/v12116/forms/custodian-balances`) | Surface 2 (`/api/v1215/hisab-kitab/passbook`) | Surface 3 (`/api/v1047/hisab-kitab/custodian-ledger-30d`) | Surface 4 (`/api/v70/hisab`) | `/api/v12132/cash/ssot` | Drift |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---|
| **Zahid** | 2,44,43,952 | 2,42,88,062 | ₹1,55,890 | ₹1,55,890 | ₹1,55,890 | ₹1,55,890 | ₹1,55,890 | ₹1,55,890 | ₹1,55,890 | **₹0** |
| **Rakesh** | 18,90,807 | 18,39,428 | ₹51,379 | ₹51,379 | ₹51,379 | ₹51,379 | ₹51,379 | ₹51,379 | ₹51,379 | **₹0** |
| **Anand** | 1,70,54,151 | 1,70,19,396 | ₹34,755 | ₹34,755 | ₹34,755 | ₹34,755 | ₹34,755 | ₹34,755 | ₹34,755 | **₹0** |
| **Ankit** | 1,27,74,231 | 1,27,43,400.5 | ₹30,831 *(rounded)* | ₹30,831 | ₹30,830.50 | ₹30,830.50 | ₹30,830.50 | ₹30,830.50 | ₹30,830.50 | **₹0** |
| **Shankar** | 2,66,53,368 | 2,66,24,492 | ₹28,876 | ₹28,876 | ₹28,876 | ₹28,876 | ₹28,876 | ₹28,876 | ₹28,876 | **₹0** |
| **Krishna** | 12,47,493 | 12,47,212 | ₹281 | ₹281 | ₹281 | ₹281 | ₹281 | ₹281 | ₹281 | **₹0** |
| **Sarwar** | 96,518 | 96,280 | ₹238 | ₹238 | ₹238 | ₹238 | ₹238 | ₹238 | ₹238 | **₹0** |
| **Dev** | 93,28,620 | 93,28,620 | ₹0 | ₹0 | ₹0 | ₹0 | ₹0 | ₹0 | ₹0 | **₹0** |
| **Ajit** | 82,00,505 | 82,00,505 | ₹0 | ₹0 | ₹0 | ₹0 | ₹0 | ₹0 | ₹0 | **₹0** |
| **Total (9 Custodians)** | — | — | **₹3,02,249.50** | **₹3,02,250** | **₹3,02,249.50** | **₹3,02,249.50** | **₹3,02,249.50** | **₹3,02,249.50** | **₹3,02,249.50** | **0/9 Drifted** |

- Legacy `Ranjeet` tab (`hisab_ranjeet.csv`): `755,410 - 755,410 = ₹0`, matched (`Ranjeet: 0` on `/api/v1047/hisab-kitab/custodian-ledger-30d` and `/api/v70/hisab`).
- PG `samyak_v1215_custodian_hisab_ledger` and `samyak_hisab_kitab_entries_v1047`: `0` post-cutoff (`> 2026-12-14T16:20:00.000Z`) rows; pre-cutoff PG rows (`Shankar` `₹790` debit at `13:22:41Z`, `Anand` `₹15,500` spend at `14:23:30Z`) are already included in the reconciled baseline.
- Cosmetic metadata detail: `/api/v12132/cash/ssot` carries stale `custodianSummary.sheetReferenceTotalRs: 307040` while live `exactTotalRs` is `302249.5` (`302250` display).
- **Snapshot Manifest Findings:**
  1. **`SAMYAK_STUDENT_SHEET` SA Access Gap:** `snapshot_manifest.json` records that `SAMYAK_STUDENT_SHEET` (`1uq7opKw-JjoK9us7ucRD4d5N4OSJv4iHDvTjv6FY-Q0`: `Students` 7,205 rows, `Dues` 23,504 rows, `Certificate` 10,220 rows) is accessible to `mmittal2000@gmail.com`, whereas the Cloud Run service account (`115631417148-compute@developer.gserviceaccount.com`) returned HTTP **404** in Gate 150 Track 3 (`Dash!I1:J8` telemetry write via `portal/server/samyak_v12138_direct_google_mail_helper.js`) because the spreadsheet is not shared with that SA.
  2. **Snapshot Filename Collision:** In `snapshot_manifest.json`, audit tabs `_Zahid` (9 rows), `_Ankit` (12 rows), `_Anand` (7 rows), `_Shankar` (5 rows), and `_Krishna` (6 rows) were exported to the same `/tmp/samyak_overnight_snapshot/hisab_{name}.csv` filenames as the full `Zahid` (3,905), `Ankit` (1,282), `Anand` (2,035), `Shankar` (2,251), and `Krishna` (327) tabs, overwriting the raw transaction tabs in the local snapshot folder (header summaries & `hisab_individual_cash_in_hand.csv` remain intact).

### 1.3 Active 2026 Student Fee Ledgers (`0` Drifted)

Verified directly in PG (`admissions`, `mumbai_certificates_v34`, `v_canonical_student_fee_ledger`, `payment_audit_log`, `samyak_v12137_parity_snapshots`) and live `GET /api/health/student-fee-parity`:

| Check | Direct PG (`SELECT`) | Live `/api/health/student-fee-parity` | Status |
|---|---|---|---|
| `active2026Count` | **18,242** | **18,242** | MATCH |
| `joined2026CertificatesCount` | **7,787** | **7,787** | MATCH |
| `driftedCount` | **0** | **0** | PASS |
| `maxRupeeDiff` | **₹0** | **₹0** | PASS |
| `pctPaidCorruptionCount` | **0** | **0** | PASS |
| `balanceFormulaDriftCount` | **0** | **0** | PASS |
| `certRowJsonDriftCount` | **0** | **0** | PASS |
| `receiptExceedsPaidCount` | **0** | **0** | PASS |
| `outboxDeadLetterCount` (24h) | **0** | **0** | PASS |
| `sample20DriftedCount` | **0** | **0** | PASS |

### 1.4 Certificates 3-Way Parity & Legacy `₹250` Fee Check

| Source | Total Rows | `SMYK` / Active Rows | Stages Breakdown / Notes |
|---|---:|---:|---|
| **PG `mumbai_certificates_v34`** | **24,689** | **943** (`SMYK`, `row_number` `0..942`, `726` unique enrols + `194` blank-enrol legacy rows) + `23,746` (`OLD`, `23,717` unique enrols) | `HOLD: 397`, `ISSUED: 298`, `ADMIN_QUEUE: 147`, `BRANCH_QUEUE: 101` (`= 943`) |
| **Portal `/api/health/parity`** | **24,689** | **943** (`mumbai_certificates_v34_smyk`) | `HOLD: 397`, `ISSUED: 298`, `ADMIN_QUEUE: 147`, `BRANCH_QUEUE: 101`, `certificatesCommandCenterMatchesPg: true`, `poojaLeuvaReadyInApi: true` (`2604-21674`), `zeroSplitBrain: true` |
| **Snapshot CSV (`certs_smyk_certificate.csv` + `certs_verify.csv`)** | `949` lines (`Smyk Certificate`) + `10,220` lines (`Verify`) | `948` data rows (`939` non-empty, `744` w/ Enrol ID, `722` unique Enrol IDs) | See lag & config findings below |

- **Legacy `₹250` Fee Reference Audit:**
  - PG `mumbai_certificates_v34`: **0** fee references matching `₹250` / `Rs. 250`.
  - `certs_smyk_certificate.csv`: **0** fee references matching `250` (all `250` substrings in CSV are phone digits, email usernames, enrollment IDs `250x-*`/`*250*`, or `Rs. 12500`).
  - Portal server/CDN JS: **0** legacy `₹250` fee charges (`CERT_FEE_ZERO_FIRST_500_SECOND_POLICY` enforces `₹0` 1st issue / `₹0` 1st correction / `₹500` 2nd+).
  - **Finding (Sheet Config Tab Only):** `/tmp/samyak_overnight_snapshot/certs_brand_cert_admin_config.csv` (`_Brand_Cert_Admin_Config` tab) Row 2 (`SAMYAK_QR`) still displays stale text `Student_Reapply_Fee_Rs = ₹250` and `Policy_Note = "...Rs.250 from 3rd attempt (max 5)"`.
- **Certificate Sheet-to-PG Incremental Sync Lag (3 Rows):** Rows 943–945 of `certs_smyk_certificate.csv` (`2607-22391` Nain, `2607-22390` Deoy, `2610-21125` Vivek Lodwal, all `14-Dec-2026` `Submitted (STUDENT_DIRECT)`) are present in the Sheet snapshot but not yet synced into `mumbai_certificates_v34` (whereas Portal-originated rows 946–949 from `14-Dec-2026` are already in PG as `SMYK-CERT-LIVE-*`).

### 1.5 Outbox, Zero-Hold & Duplicate Twins Since `v12.1.36` (`2026-12-14`)

- **Outbox & Truth Lock (`/api/v12136/truth/status` + PG):**
  - `outboxPending30d`: **0** (all-time `samyak_sheets_sync_outbox_v800`: `SYNCED = 1,786`, `SKIPPED_SHEET_ECHO = 80`, `VOID_DUPLICATE = 7`, `0` pending/failed). Note: `/api/health/parity` reports `syncWorker.outbox.queued = 87` because its `GROUP BY` sums all non-`SYNCED`/non-`FAILED` terminal rows (`80 + 7`).
  - `financial_ledger_outbox` pending: **0**; `financial_sheet_mirror_outbox_v1160` pending: **0**.
  - `samyak_v12128_sheet_outbox`: **3** `QUEUED` rows (`PORTAL_ACCESS_ADMIN_EDIT` for `manishapathriya@gmail.com`, `2026-12-14T11:40–12:04Z`).
  - `outboxValidationHold30d`: **0**; `falseSettled30d`: **0**; `quarantineCount`: **860**; `globalMutationEpoch`: **463**; `cash_ledger_epoch`: **488**.
- **Zero-Hold Status (`/api/v12137/forms/zero-hold/status` + PG):**
  - `validationHoldCount`: **0**
  - `escalations30d`: **1** (`ESC12137-NEW_-196060-9955`, `NEW_-196060-9955`, resolved via Sheets API; `email_sent = false`, fell back to P1 PG ticket because `RESEND_API_KEY` / `SENDGRID_API_KEY` are absent)
  - `canonicalCourseCount`: **397**, `minUploadBytes`: **8,192**
- **Duplicate Retry Twins Audit (On/After `2026-12-14` & Post-`v12.1.36` Boot at `2026-12-14T15:43:22Z`):**
  - **`fee_receipts`:** `33` rows created `>= 2026-12-14 00:00 IST`. **0 active duplicate retry twins.** The only same-day same-amount pair (`2612-21800`, `₹2,000` UPI at `04:03:48Z` & `04:05:09Z`, pre-`v12.1.36`) has `DUE-1354-2612-21800` already quarantined (`audit_status = 'REJECTED'`). **0** twins created post-`v12.1.36`.
  - **`admissions`:** `40` rows created `>= 2026-12-14 00:00 IST`. **0 Portal retry twins**, **1 unmerged provisional-vs-canonical ID pair (`Hitesh Aswani`, `9079310493`, `RJ_JAIPUR_MANSAROVAR`, `CAP ₹17,000`):** Portal created provisional `2612-26748` (`2026-12-14T13:43:17Z`, `total_paid = 0`, `balance_due = 17000`, with `PENDING` receipt `DUE-0388-2612-26748` at `15:52:04Z`) and Sheet sync imported canonical Sheet ID `2612-22529` (`2026-12-14T15:55:34Z`, `total_paid = 15000`, `balance_due = 2000`, matching `admissions_samyak.csv` row 13628 & `fees_due.csv` row 10929). Both remain `ACTIVE` in `admissions` and should be merged to `2612-22529`.
  - **`samyak_submitted_forms_v751` (supplementary check):** 1 pre-`v12.1.36` unsettled duplicate expense pair (`EXP-100912-307` `UNSETTLED` at `08:31:40Z` vs `EXP-420418-541` `ACCOUNTED_ON_LIVE_FEES_SHEET_V1046` at `08:37:00Z`, `RJ - Kota - Station Road`, `₹263`, excluded from post-cutoff cash delta), plus `19` Sheet-imported `DUE-109xx` vs `DUE_-xxxxxx-xxxx` pairs synced at `21:18:43–21:20:02Z` (all `settled = true`, `₹0` cash SSOT impact).

### 1.6 5x Consecutive Multi-Instance Master Count Stability (`min-instances=2`)

All calls executed consecutively against `https://samyak-portal-v3-o2sib3unyq-el.a.run.app` (`kRevision = samyak-portal-v3-00357-4c6`, `globalEpoch = 463`):

| Domain | Endpoint | PG Count | 5x Results (Hit 1..5) | Unique Signatures | Latency Range |
|---|---|---:|---|---:|---|
| **Franchise Leads (Active)** | `/api/v854/franchise-leads?limit=5` | 3,033 active / 7,580 total | `200` (`totalMatched: 3033`, `ALL_9429: 7580`) x5 | **1/1** | 57–188 ms |
| **Franchise Leads (PG Audit)** | `/api/v12135/franchise/pg-audit` | 7,580 total / 3,033 active | `200` (`totalCount: 7580`, `activeCount: 3033`) x5 | **1/1** | 83–98 ms |
| **Partners Master** | `/api/v12135/partners/masterdata` | 109 | `200` (`count: 109`) x5 | **1/1** | 65–69 ms |
| **MM Properties** | `/api/v12135/mm/properties` | 9 | `200` (`count: 9`) x5 | **1/1** | 48–50 ms |
| **Hiring 2026 Master** | `/api/v12135/hiring/master-2026?limit=5` | 4,054 | `200` (`totalMasterCount: 4054`) x5 | **1/1** | 53–56 ms |
| **Cash SSOT** | `/api/v12132/cash/ssot` | — | `200` (`34` br `₹134,489`, `9` cust `₹302,249.5`) x5 | **1/1** | 51–55 ms |
| **Student Fee Parity** | `/api/health/student-fee-parity` | 18,242 | `200` (`active: 18242`, `drifted: 0`, `maxDiff: 0`) x5 | **1/1** | 45–1,325 ms |

---

## 2. Independent Live Security & RBAC Audit (Read-Only / Dry-Run Probes)

| Control / Endpoint | Test Scenario | Expected | Live Observed | Pass |
|---|---|---:|---|---|
| **Origin Lock (`CF_ORIGIN_SECRET`)** | `GET /health` without `X-Samyak-Origin-Key` | `200` | `200` (`ok: true`) | PASS |
| **Origin Lock (`CF_ORIGIN_SECRET`)** | `GET /` & `GET /api/v12132/cash/ssot` without `X-Samyak-Origin-Key` | `403` | `403` (`ORIGIN_LOCK_403`) | PASS |
| **Unauth Read / Auth Me** | `GET /api/auth/me` (no cookie) | `401` | `401`, zero `mmittal2000` leak | PASS |
| **Unauth Write Lock** | `POST /api/v12138/bolna/config` & `POST /api/v735/forms/submit` (no cookie) | `401` | `401` (`Authentication required for Portal mutations (v12.1.38).`) | PASS |
| **POST-Body Spoof Lock (`realEmail`)** | `POST /api/v735/forms/submit` (Partner / Counselor raw HTTPS, `body.realEmail='mmittal2000@gmail.com'`, `sanityDryRun: true`) | `403` | `403` (`Spoofed realEmail blocked (403).`) | PASS |
| **POST-Body Spoof Lock (`actorEmail`)** | `POST /api/v735/forms/submit` (Partner, `body.actorEmail='mmittal2000@gmail.com'`, `sanityDryRun: true`) | `403` | `403` (`Spoofed actorEmail blocked (403).`) | PASS |
| **Header Spoof Lock (`x-samyak-user`)** | `POST /api/v735/forms/submit` (Partner / Counselor raw HTTPS, header `x-samyak-user: mmittal2000@gmail.com`, `sanityDryRun: true`) | `403` | `403` (`IDENTITY_SPOOF_BLOCKED_V12138`) | PASS |
| **Recurring Expenses RBAC** | `GET /api/v12128/accounts/recurring-expenses?month=2026-12` (CMD, Accounts) | `200` | `200` (`6` items, `zeroFranchisePartnerBranches: true`) | PASS |
| **Recurring Expenses RBAC** | `GET /api/v12128/accounts/recurring-expenses?month=2026-12` (Counselor raw HTTPS, Partner) | `403` | `403` (`RECURRING_EXPENSES_BRAND_OWNED_ADMIN_ACCOUNTS_ONLY`) *(browser mode during 21:00–07:00 IST hits `403 NIGHT_CURFEW` first for Counselor)* | PASS |
| **Bolna AI Config RBAC** | `GET /api/v12138/bolna/config` (CMD vs Dev / Counselor / Partner) | `200` / `403` | CMD `200` (`enabled: false`, `callerId: 7413810777`); Dev `403`, Counselor `403`, Partner `403` | PASS |
| **Bolna AI Calls & Dry-Run Call** | `GET /api/v12138/bolna/calls` & `POST /api/v12138/bolna/call-lead` (`dryRun: true, sanityDryRun: true`) | `200` / `403` | CMD `200`, Dev `200` (`DRY_RUN_VALIDATED`); Counselor `403`, Partner `403` | PASS |
| **Cash SSOT ACL (`/api/v12132/cash/ssot`)** | CMD, Accounts, Custodian (`Ankit`), Counselor, Partner | Scoped `200` | CMD `200` (`34` br / `9` cust); Accounts `200` (`34` br / `9` cust); Ankit raw HTTPS `200` (`0` br / `1` cust: `Ankit ₹30,830.50`); Counselor raw HTTPS `200` (`2` own br / `0` cust); Partner `200` (`3` partner br / `0` cust) | PASS |
| **Digital Fee Receipt Paused** | `POST /api/v12132/receipts/generate` (CMD), `GET /api/v12132/receipts/render/SMYK-TEST` (CMD), `GET /verify-receipt/SMYK-TEST` | `403` | All 3 returned `403` (`disabledByCmd: true`, `"Digital Fee Receipt is paused by CMD"`) | PASS |

### Cloud Run `samyak-portal-v3` Environment Variable Names Audit

- **Configured on `samyak-portal-v3` (33 env var names verified; zero values printed):**
  `DATABASE_URL`, `GCS_VAULT_BUCKET`, `GOOGLE_CLOUD_PROJECT`, `JWT_SECRET`, `MIGRATION_SECRET`, `SAMYAK_SANITY_HMAC_SECRET`, `SAMYAK_SESSION_HMAC_SECRET`, `RULE_ALLOW_OLD_SS_ALL_USERS_DATE`, `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`, `META_10777_ACCESS_TOKEN`, `META_10777_APP_ID`, `META_10777_APP_SECRET`, `META_10777_PHONE_ID`, `META_10777_PHONE_NUMBER_ID`, `META_10777_VERIFY_TOKEN`, `META_10777_WABA_ID`, `WA_FRANCHISE_10777_VERIFY_TOKEN`, `WA_FRANCHISE_10777_ACCESS_TOKEN`, `WA_FRANCHISE_10777_WABA_ID`, `WA_FRANCHISE_10777_PHONE_ID`, `WHATSAPP_10777_ACCESS_TOKEN`, `WHATSAPP_10777_PHONE_ID`, `WHATSAPP_10777_PHONE_NUMBER_ID`, `WHATSAPP_10777_VERIFY_TOKEN`, `WHATSAPP_10777_WABA_ID`, `WHATSAPP_FRANCHISE_ACCESS_TOKEN`, `WHATSAPP_FRANCHISE_PHONE_ID`, `WHATSAPP_FRANCHISE_VERIFY_TOKEN`, `WHATSAPP_FRANCHISE_WABA_ID`, `CF_ORIGIN_SECRET`, `CMD_BREAK_GLASS_HASH`.
- **Absent / Unset Optional Integration Env Vars on `samyak-portal-v3`:**
  - `BOLNA_API_KEY`, `BOLNA_AGENT_ID`, `BOLNA_WEBHOOK_SECRET` (Bolna AI returns `bolnaApiKeyConfigured: false` / `webhookSecretConfigured: false` until armed).
  - `RESEND_API_KEY`, `SENDGRID_API_KEY` (Zero-Hold email escalation falls back to P1 PG tickets in `samyak_v1219_tickets`, observed on `ESC12137-NEW_-196060-9955`).
  - `SAMYAK_DIGITAL_FEE_RECEIPT_ENABLED` (unset -> defaults `'0'` -> DFR endpoints strictly paused `403`).
  - `SAMYAK_V1057_MODULES_ENABLED` (unset -> defaults `'1'`).
  - `CMD_BREAK_GLASS_TOTP_SECRET`, `CMD_BREAK_GLASS_OTP_SECRET`, `WEBSITE_BRIDGE_ORIGIN_KEY`, `STUDENT_SHEET_ID` (code defaults to `1uq7opKw-JjoK9us7ucRD4d5N4OSJv4iHDvTjv6FY-Q0`).
  - `BACKUP_ENCRYPTION_KEY`, `R2_BUCKET`, `R2_ENDPOINT_URL` (configured on the `samyak-dr-backup-daily` Cloud Run Job, not on `samyak-portal-v3`; **`CF_ORIGIN_SECRET` is missing on `samyak-dr-backup-daily`**).
  - *(Verified present: `WA_FRANCHISE_10777_*` keys are all configured on `samyak-portal-v3`.)*

---

## 3. GCP Disaster Recovery (`A6c`) & Uptime (`A6d`) Verification

### 3.1 Disaster Recovery (`A6c`)

- **Cloud Scheduler (`samyak-dr-backup-2am`):**
  - Location: `asia-south1`, Schedule: `0 2 * * *` (`Asia/Kolkata`), State: `ENABLED`.
  - Target: `POST https://run.googleapis.com/v2/projects/samyak-one-portal/locations/asia-south1/jobs/samyak-dr-backup-daily:run` (OAuth SA: `115631417148-compute@developer.gserviceaccount.com`).
  - Last attempt: `2026-12-14T20:30:05.692802Z` (`2026-12-15 02:00:05 IST`) — Scheduler HTTP `200`.
- **Cloud Run Job (`samyak-dr-backup-daily`):**
  - Latest execution: `samyak-dr-backup-daily-qscm2` (`2026-12-14T20:30:05.758Z` to `2026-12-14T20:31:12.188Z`, `1m4.32s`, status `EXECUTION_SUCCEEDED`).
  - Job container env var names: `DATABASE_URL`, `BACKUP_ENCRYPTION_KEY`, `R2_ENDPOINT_URL`, `R2_BUCKET`, `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `PORTAL_URL`.
  - Execution log verification (`qscm2` & `gszt7`):
    1. `pg_dump --no-owner --no-acl` succeeded.
    2. `zstd` compression + AES-256-CBC (PBKDF2 100k iter) encryption succeeded (`444,776,128` bytes).
    3. Round-trip decrypt/decompress SHA-256 checksum **VERIFIED 100%** (`plain_sha256=c7fa230ad272e6eda69587aa9c13599bca88d9afc669f2bb579c846878908ba5`).
    4. Upload to Cloudflare R2 (`s3://samyak-dr-backups/samyak-dr/` via `aws s3 cp ... --only-show-errors`) succeeded without error under `set -euo pipefail`.
  - **CRITICAL DR CALLBACK FINDING:**
    - `scripts/dr_off_google_backup.sh` posts receipt confirmation to `${PORTAL_URL%/}/api/v1138/admin/dr-status` (note: `/api/v1138/dr/r2-backup` does not exist in `portal/server/`).
    - Both `samyak-dr-backup-daily-gszt7` (`2026-12-14T18:46:24.298Z`) and `samyak-dr-backup-daily-qscm2` (`2026-12-14T20:31:09.061Z`) logged **`curl: (22) The requested URL returned error: 403`** immediately after the R2 upload, swallowed by `|| true`.
    - Zero requests to `/api/v1138/admin/dr-status` reached `samyak-portal-v3` Cloud Run logs (`PORTAL_URL=https://portal.samyakinfotech.com` was blocked `403` at Cloudflare before reaching Cloud Run, AND `CF_ORIGIN_SECRET` is absent from `samyak-dr-backup-daily`).
    - Direct PG check: `SELECT * FROM dr_backup_snapshots_v1138` returned **`0` rows (`[]`)** — confirming that although encrypted backups are landing on Cloudflare R2, the Portal DR audit table has **zero** recorded backup receipts.

### 3.2 Uptime Monitoring & Alerting (`A6d`)

- **Uptime Check Configs (`projects/samyak-one-portal`):**
  1. **`Portal Health 60s`** (`portal-health-60s-rRKiY7gJPYs`): `GET https://portal.samyakinfotech.com:443/health`, `period: 60s`, `timeout: 10s`, `useSsl: true`, `validateSsl: true`, `STATUS_CLASS_2XX`.
  2. **`Samyak Website 60s`** (`samyak-website-60s-GEEXcj5vJFs`): `GET https://samyakinfotech.com:443/`, `period: 60s`, `timeout: 10s`, `useSsl: true`, `validateSsl: true`, `STATUS_CLASS_2XX`.
- **Alert Policies & Notification Channels:**
  - `Portal Health 60s uptime failure` (`enabled: true`) & `Samyak Website 60s uptime failure` (`enabled: true`).
  - Both notify `Manish Mittal` via Email (`mmittal2000@gmail.com`) and SMS (`+919549475000`).
- **Cloud Run Error Logs (`samyak-portal-v3-00357-4c6`):**
  - **0** `severity>=ERROR` or HTTP `5xx` events on active revision `samyak-portal-v3-00357-4c6` (previous `/api/health/student-fee-parity` `500`s occurred solely on older revisions `00341-4lg`/`00342-zl2` at `16:30–16:40Z`).

---

## 4. Prioritized Actionable Remediation Backlog

1. **[P1] Fix DR Backup Callback `403` & Empty `dr_backup_snapshots_v1138` Table:**
   - Pass `CF_ORIGIN_SECRET` to `samyak-dr-backup-daily` (and either point `PORTAL_URL` directly to the Cloud Run URL with `X-Samyak-Origin-Key` or allowlist the backup job's callback User-Agent/WAF rule in Cloudflare) so `POST /api/v1138/admin/dr-status` records `SMYK-DR-*` receipts in PostgreSQL instead of failing silently with `curl: (22) 403`.
2. **[P1] Share `SAMYAK_STUDENT_SHEET` (`1uq7opKw-JjoK9us7ucRD4d5N4OSJv4iHDvTjv6FY-Q0`) with Cloud Run SA:**
   - Grant Editor access to `115631417148-compute@developer.gserviceaccount.com` on `SAMYAK_STUDENT_SHEET` so `/api/v12137/dash/telemetry-sync` (`Dash!I1:J8`) stops returning `404` from Google Sheets API v4.
3. **[P2] Merge Split-ID Admission Orphan (`Hitesh Aswani`) & Quarantine Pre-v12.1.36 Expense Duplicate:**
   - Merge provisional PG admission `2612-26748` (and its `PENDING` receipt `DUE-0388-2612-26748`) into canonical Sheet ID `2612-22529`, and settle/void duplicate `EXP-100912-307` (`₹263` pre-cutoff twin of `EXP-420418-541`).
4. **[P2] Sync 3 Pending `14-Dec-2026` `STUDENT_DIRECT` Certificate Rows & Clean Stale `_Brand_Cert_Admin_Config` Row:**
   - Trigger incremental sync for `Smyk Certificate` rows 943–945 (`2607-22391`, `2607-22390`, `2610-21125`) into `mumbai_certificates_v34`, and update `_Brand_Cert_Admin_Config` row `SAMYAK_QR` (`Student_Reapply_Fee_Rs` / `Policy_Note`) to remove legacy `₹250` text (`₹0` 1st issue / `₹0` 1st correction / `₹500` 2nd+).
5. **[P3] Minor Hygiene:**
   - Update static `sheetReferenceTotalRs` metadata constants in `portal/server/samyak_v12132_cash_ssot_forms_audit_engine.js` (`134499` -> `134489`, `307040` -> `302249.50`), drain/verify the 3 pre-v12.1.36 `QUEUED` `Portal_Access` outbox rows in `samyak_v12128_sheet_outbox`, and prefix `_`-tab snapshot filenames (`hisab__zahid.csv` etc.) in future Sheet snapshot scripts so audit tabs do not overwrite main ledger tabs.
