# SamyakUnifiedRepo — Permanent Rules & Repo Guide

## Repository Layout
- **`portal/`** — Node.js (Express / PostgreSQL / GCS) Cloud Run service (`samyak-portal-v3`).
  - Entrypoint: `portal/server/index.js` (mounts modular engines in `portal/server/`).
  - Static assets & CDN bundles: `portal/public/` (`portal/public/portal-cdn/`).
  - Sanity suite: `portal/samyak_sanity_test.py`.
- **`gas/`** — Google Apps Script source (`gas/.clasp.json`, `gas/appsscript.json`, `.js` / `.html` files). This is the authoritative Apps Script folder deployed by CI (do not confuse with copies under `portal/gas/`).
- **`.github/workflows/deploy.yml`** — CI/CD workflow (`Samyak One Portal Deploy`) triggered on push to `main` or manual `workflow_dispatch` (`all` | `gas-only` | `portal-only` | `test-only`):
  - Always runs Gate 1 pre-check (`node --check` on all `portal/` and `gas/` JS files + `portal/samyak_sanity_test.py --local --dir ./portal`) before any deploy (`test-only` stops after Gate 1).
  - Runs `cd gas && clasp push --force` (unless `portal-only` or `test-only`).
  - Runs `gcloud run deploy samyak-portal-v3 --source ./portal --region asia-south1 --project samyak-one-portal --quiet`, probes live `/health`, `/api/v44/status`, and `/`, and automatically rolls back 100% traffic to the previous revision in <10s if the live check fails (unless `gas-only` or `test-only`).

## Permanent Rules

1. **Minimal Direct Edits Only (No `.bash` Bundles, No Drive Uploads)**
   - Never generate `.bash` bundles or upload files to Google Drive.
   - Always edit only the minimal target files directly in `gas/` or `portal/`.

2. **Local Syntax & Targeted Verification Before Any Deploy**
   - Run `node --check <modified-file.js>` on every edited JS file in `portal/` or `gas/`.
   - Test only the relevant gate or endpoint locally first (e.g., targeted `curl` against a local server or targeted check in `portal/samyak_sanity_test.py` such as `--local --dir ./portal` or the specific gate flag).

3. **Deploy Only After Local Checks Pass**
   - Never deploy with failing or skipped local checks.
   - Ship changes via `samyak-ship "<commit message>"` (or `git add`, `git commit`, and `git push origin main`), letting `.github/workflows/deploy.yml` handle `clasp push` and Cloud Run deployment.

4. **Monday Weekday Deploy Window Lock (Mon–Fri 9:30 AM – 8:15 PM IST Freeze)**
   - Starting Monday, **zero live Cloud Run or GAS pushes** are permitted during weekday working hours (**Monday–Friday, 09:30 AM – 08:15 PM IST**) unless explicitly emergency-overridden by CMD (`[CMD-EMERGENCY]` in commit message or `emergency_override: true` in GitHub Actions `workflow_dispatch`).
   - All routine production deploys run **after 8:15 PM IST** (or during authorized weekend windows). Enforced automatically by `.github/workflows/deploy.yml`.

5. **Priority #1 Triage Rule (Before Every Build)**
   - Every build/feature session MUST check live **Portal Log Issues** (`/api/v71/portal-wishes` + Cloud Run `severity>=ERROR` / 5xx logs) AND the **`Portal Issues` Google Sheet** (`1ahvcCT6NjRD7BaB62vVNth0r5RzAc1RdVrbmfe5EEsk`) first before starting new feature work, resolving any open P0/P1 blockers first.

6. **7-Day Fallback Toggle & `<10s` Rollback (`v1057+` Modules)**
   - Newly shipped v1057+ modules (`samyak_v1057_hisab_reconcile_settlement_batchc_engine.js`, `samyak_v10777_whatsapp_chat_inbox_engine.js`) respect `SAMYAK_V1057_MODULES_ENABLED` (default `'1'`; set `'0'` via Cloud Run env to disable without rebuild).
   - Every CI deploy tags the previous live revision as `v1057-fallback` so any regression can revert 100% traffic in `<10s` via `gcloud run services update-traffic samyak-portal-v3 --to-tags=v1057-fallback=100 --region asia-south1 --project samyak-one-portal`.

7. **Living-Bible Docs-with-Code Rule & Explicit CMD Approval Locks**
   - Every future release or commit modifying **any** API/WebSocket route, PostgreSQL table or view, validation/RBAC rule, UI shell module (`samyak-shell-v2.js` / Kanha), or GCP job/scheduler/uptime check **MUST** update the matching section of `docs/SAMYAK_PORTAL_BIBLE.md` and `docs/VALIDATIONS_AND_RULES_REGISTRY.md` in the **same commit**.
   - **NEVER** modify `gas/` or deploy/push GAS `@352` (`clasp push` / `clasp deploy`) without explicit CMD approval.
   - **NEVER** unpause Digital Fee Receipt (`HTTP 403`, `SAMYAK_DIGITAL_FEE_RECEIPT_ENABLED=1` or removing the `403` guard on `/api/v12132/receipts/*` and `/verify-receipt/:receiptNo`) without explicit CMD approval.
   - Never log, commit, or embed environment variable secret values — list **NAMES ONLY** in documentation (`docs/SAMYAK_PORTAL_BIBLE.md`, `AGENTS.md`, `.cursorrules`).
