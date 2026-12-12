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
