# AGENTS.md — AI Coding & Operations Rules for `SamyakUnifiedRepo`

> Mandatory instructions for all AI agents (Codex, Antigravity/Gemini, Claude, Cursor, Copilot) working inside `/Users/mmittal2000/SamyakUnifiedRepo` (`samyak-portal-v3`, `~/SamyakWebsite`, and legacy `gas/`).

## 1. Living-Bible Docs-with-Code Rule (Mandatory)
- **Same-Commit Documentation Update:** Every release, PR, or commit that modifies **any** API or WebSocket route, PostgreSQL table/view, validation or RBAC rule, Shell v2 / Kanha UI module, or GCP job/scheduler/uptime check **MUST** update the matching section of both:
  1. `docs/SAMYAK_PORTAL_BIBLE.md`
  2. `docs/VALIDATIONS_AND_RULES_REGISTRY.md`
  in the **exact same commit**.
- **Never Invent State:** Anchor all counts, routes, table names, and Cloud Run revision IDs strictly to directly verified repo files or live GCP/CLI inspection — never copy stale numbers from memory.

## 2. Hard Governance Freeze Locks (Explicit CMD Approval Required)
1. **GAS `@352` Strictly Frozen:** **NEVER** modify `gas/` files or run `clasp push` / `clasp deploy` unless explicitly instructed by CMD (`mmittal2000@gmail.com`). Route Portal features around `@352` using direct Sheets API v4 / Cloud Run helpers (`portal/server/samyak_v12138_direct_google_mail_helper.js`).
2. **Digital Fee Receipt Paused (`HTTP 403`):** **NEVER** set `SAMYAK_DIGITAL_FEE_RECEIPT_ENABLED=1` or bypass/remove the `HTTP 403` (`disabledByCmd: true`) pause on `/api/v12132/receipts/generate`, `/api/v12132/receipts/render/:receiptNo`, or `/verify-receipt/:receiptNo` without explicit CMD approval.

## 3. Priority #1 Triage & Engineering Discipline
- **Triage Before Feature Work:** Check live Portal Issues (`/api/v71/portal-wishes`), Cloud Run `severity>=ERROR` / 5xx logs, and the `Portal Issues` Google Sheet (`1ahvcCT6NjRD7BaB62vVNth0r5RzAc1RdVrbmfe5EEsk`) before starting new work; resolve open P0/P1 blockers first.
- **Minimal Direct Edits:** Never generate `.bash` bundles or upload files to Google Drive. Edit minimal target files directly in `portal/`.
- **Verify Locally First:** Run `node --check <file.js>` on every modified JS file and run `python3 portal/samyak_sanity_test.py --local --dir ./portal` plus relevant targeted checks before any push.
- **Release Rule R-REL-01 (CMD, 18-Dec-2026):** No release goes live unless `portal/tests/samyak_release_full_coverage_robot.js` is GREEN on the local test copy (read-only DB, writes blocked). It must sign in as every role at 1440×900 and 390×844, click every button, open every screen and submit every form. Any dead button, blank screen, error or failed submit blocks the release. Then roll out traffic in steps, keeping the `<10s` rollback tags. See Registry §52.
- **Keep Fallbacks Safe:** Respect `SAMYAK_V1057_MODULES_ENABLED` on `v1057`/`v10777` engines, maintain `v1057-fallback` `<10s` rollback compatibility, and lock background workers to active revision (`ACTIVE_REVISION_SEQ`).

## 4. Non-Negotiable Architecture, Data & Security Invariants
- **PostgreSQL SSOT:** `admissions`, `fee_receipts`, `mumbai_leados_leads_v530`, `mumbai_certificates_v34`, `v_canonical_student_fee_ledger`, `financial_ledger_immutable` (trigger-locked), `samyak_global_mutation_epoch`, and `samyak_v12132_cash_ledger_epoch` are truth; preserve ₹0 parity on `/api/health/parity`, `/api/health/student-fee-parity`, and `/api/v12132/cash/ssot`.
- **Identity & RBAC:** Zero CMD fallback; verify cookie identity (`req.samyakVerifiedEmail`) via `samyak_v12138_post_auth_lock_middleware.js`; enforce 1-Desktop+1-Mobile cap (`PROBE` exempt), Night Curfew (9 PM–7 AM IST, exempt roles preserved), Partner-only View-As for Franchise Sales/Support, Brand-Owned (27) vs Arpita (4 JV) vs Mamta (5 Franchise, own owner-group wall — not JV, no 50/50; CMD 18-Dec-2026) vs Franchise firewalls, and fail-closed `403` on `👑 MM` Hub.
- **Forms, Brand & Comms:** Zero-hold 399-course & Student ID <-> Name 400 gate + >=8 KB upload guard; strict **No-Demo Policy** (1-on-1 Expert Career Consultation only); strict phone separation (**Retail `9.105.106.105`** vs **Franchise `74138.50777` & `74138.10777`**).
- **Secret Hygiene:** List environment variable **NAMES ONLY** in docs/code/messages — **NEVER** print, commit, or expose secret values.
