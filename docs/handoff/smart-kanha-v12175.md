# Handoff — Smart Kanha Ji v12.1.75 (Gate 194; was Gate 193 before the v12.1.74 merge)

Written 18-Dec-2026 ~11:55 IST by the MacBook Air session, which is stopping (CMD travelling). The iMac session takes over from here.

## Update 18-Dec-2026 (iMac session): merged with v12.1.74

- `origin/release/v12.1.74` (`c43c109`) merged in (merge commit, no rebase). v12.1.75 is now **Gate 194, Bible §2.49, Registry §54**, marked IN BUILD.
- Boot bundles rebuilt; error catalog rebuilt (2,215 / 197 files); Gate 173 classic count 45 / 27.
- Merge checks: Gate 194 66/66, eval 280/281 (Y09), Gate 193 97/97, Gate 192 100/100, Gate 173 158/158, bundles `--check` OK.
- Step 2 below (rebase) is replaced by this merge. Still to do: Verify landing on main (merge main again if it moves), the full R-REL-01 robot on the merged build, deploy, traffic, LIVE docs, email.
- Go-live order now: v12.1.74 → v12.1.75 → v12.1.77 → v12.1.76.

## Where the code is

- **Branch:** `feat/v12.1.75-smart-kanha` (GitHub `origin`). Base: `origin/main` at `aca276c` (v12.1.73 merge).
- **Last code commit tested:** `f170d4b`. The handoff commit sits on top (this file only).
- **Not live.** The live portal is v12.1.73 on `samyak-portal-v3-00854-wej` (tag `v12173h`) at 100%. No v12.1.75 revision or tag exists yet.
- **Docs:** Bible §2.48 and Registry §53 (marked NOT LIVE). Eval report: `docs/reports/V12175_KANHA_EVAL.md`.

## What is done

- Ask Kanha answers "why this error / how to fix", using a catalog of 2,208 error messages taken from the code.
  - It explains the user's own last failed action.
- It also answers "why can't I" (role-aware, 24 rules), "where is" (39 screens with an Open Screen link) and an honest "not sure → 📸 Report to team".
- Students get their own fees, receipts, course, batch and certificate, through a signed token on `/api/public/v12175/student-kanha/*`.
- Read-only safeguards: `roQueryV12175` and `roPoolV12175`. No new tables, migrations or write routes.
- CMD rules added on 18-Dec:
  1. Kanha follows the portal's own tab rule: `classifyViewerAccessV700` → `allowedTabs`, `canSeeStudentLeads`, `canSeeFranchiseB2bLeads`.
     - Leads are role-wise. Counselors never get Franchise Leads. The Franchise team gets franchise data only, never students or student leads.
     - Staff "leave / attendance" questions point to Samyak Pulse ESS (`/pulse/ess`).
  2. v12.1.73's Franchise Leads guide `LEA-05` is locked to an audience of `FRANCHISE` (CMD approved). `resolveViewerV12144` now carries `canSeeFranchiseB2bLeads`.
  3. "Partner", "Brand Owned" and "JV" are shown only to Brand-Owned HO staff (v12115 `isHoTerminologyAllowed`). Everyone else gets a swap that keeps the meaning, on every Kanha answer route (a `res.json` wrap in the v12175 pre-route). The Partner-lock text now says "Franchise support".

## Test status (on f170d4b)

| Check | Result |
|---|---|
| Error catalog `node portal/scripts/build_v12175_error_catalog.js --check` | OK (2,208 / 194 files) |
| Eval `node portal/tests/run_v12175_kanha_eval.js` | 280 / 281 (99.6 %), 0 leaks (incl. HO words), 0 made-up. Only miss: Y09, which is v12.1.73's SOP matcher |
| Held-out first run (honest unseen score) | 57 / 65 = 87.7 % |
| Gate 194 (was 193) `node portal/tests/test_v12175_gate194_suite.js` | 66 / 66 |
| Gate 192, Gate 192 data-trust, Gate 184, Gate 177, Gate 176 | 99 / 99 · pass · 68 / 68 · 50 / 50 · 119 / 119 |
| Gate 173 (boot bundles + browser) | 158 / 158 (on c36042c; client unchanged since) |
| Gate 160 | 82 / 84. The 2 failures (5h, 5i approvals queues) fail the same way on unchanged main |
| Sanity `python3 portal/samyak_sanity_test.py --local --dir ./portal` | 12 / 12. CMD ran it on f170d4b at 09:43 IST |
| R-REL-01 robot (local read-only copy of 817e308) | 26 runs, 520 screens, 5,917 buttons, 440 forms. 2 load-only `503 /api/v12164/parity`, then the ADMIN re-check came back GREEN |

**CMD decision (18-Dec ~09:40 IST):** after rebasing onto v12.1.74 + Verify, no fresh sanity run is needed. Rely on the checks above plus a GREEN full R-REL-01 robot.

## What is left (in this order — CMD's go-live order)

1. **Wait.** Go-live order: (1) v12.1.74 screen fixes, then (2) the data session's Verify release (tag `v12176`, `00859-joz`, no traffic at 11:34 IST), then (3) Smart Kanha.
   - Move no traffic and create no tag until Verify is at 100%, stable (5xx zero for about 30 min) and merged to main.
   - Never touch another release's traffic or tags.
   - At 11:34 IST main was still `aca276c` and v12.1.74 was not deployed.
2. **Rebase** onto main once each one lands. Expect number clashes: v12.1.74 also claimed "Gate 193 / Bible §2.48". Renumber whichever lands second.
   - Rebuild bundles with `node portal/scripts/build_boot_bundles_v12154.js`.
   - Re-run every check in the table (sanity not needed, per CMD).
3. **Full R-REL-01 robot** on a local copy, read-only, as every role at 1440×900 and 390×844: `portal/tests/samyak_release_full_coverage_robot.js` (Bible §7.1b, Registry §52). The harness used here lived in a scratch folder on the MacBook Air, so it is rebuilt from this recipe:
   - Save the live service spec: `gcloud run services describe samyak-portal-v3 --region asia-south1 --project samyak-one-portal --format=json`. Then `chmod 600` the file. It holds secret values, so never print it, and delete it afterwards.
   - Start `cloud-sql-proxy --port 5435 samyak-one-portal:asia-south1:samyak-postgres-mumbai`.
   - Start a small node wrapper that does the following, then requires `portal/server/index.js`:
     - load the spec's env values into `process.env`;
     - delete the `BOLNA_ / META_ / WA_ / WHATSAPP_ / RAZORPAY_ / MERITTO_ / MIGRATION_SECRET / GCS_VAULT_BUCKET / RESEND_ / SENDGRID_ / ZOHO_ / TWILIO_ / EXOTEL_` keys;
     - set `GOOGLE_APPLICATION_CREDENTIALS` to a missing file;
     - rewrite `DATABASE_URL` to `127.0.0.1:5435`, `sslmode=disable`, `options=-c default_transaction_read_only=on`;
     - set `PORT=8095 DISABLE_BG_WORKERS=1 SAMYAK_V12168_WORKERS=OFF SAMYAK_V12173_SCHEMA=OFF PG_POOL_MAX=20`;
     - delete `CF_ORIGIN_SECRET K_SERVICE K_REVISION K_CONFIGURATION`;
     - in this process only, hook `Module.prototype._compile` to add `if (hour == null) return false;` at the top of `isInCurfewWindowV12137`, so the curfew doesn't stop the robot.
   - Run the robot with `SAMYAK_UX_ROBOT_DATABASE_URL` set to the same read-only URL: `--base http://127.0.0.1:8095 --out <dir>`. It takes about 90 min.
   - If the only failures are `503 /api/v12164/parity` under load, re-check with `--roles cmd,monika --modules ADMIN --concurrency 1`. Call the parity check on its own to confirm ₹0.
   - Stop the proxy and server, and delete the spec file, when done.
4. **Deploy as a no-traffic tag `v12175`.** Keep ≤ 6 tags: free the oldest non-protected one (`v12172` at 11:34 IST). Never touch `v1057-fallback`, the live tag or the previous release's tag.
   - Smoke-check it with `curl -sS -K -`.
   - Remember: preview boot DDL hits live PG.
5. **Move about 10% of staff.** `--to-revisions` rewrites the whole split, so name the live revision explicitly.
   - Watch 5xx and severity≥ERROR for 20–30 min, then go to 100% once errors stay at zero.
   - Keep the <10 s rollback (`--to-revisions <previous>=100`).
6. **Same commit:** update Bible §2.48 / Registry §53 to LIVE with revision and time. Merge to main per repo practice, using `[skip ci]`.
7. **Email CMD** a plain-English summary:
   - what Kanha can do now;
   - test scores, including held-out 87.7 %;
   - not done.
   - The interim thread is Gmail thread `1a2876680ba82acf`. CMD is away until Sun 20-Dec 16:00 IST and approved going live without waiting.

## Not done / limits (put in the email)

- Students cannot log an issue from their own Kanha (no student wish path exists).
- v12.1.73 SOP steps are Hinglish only.
- The v12115 free LLM still answers non-help questions that contain a portal word.
- The v84 student-portal login was not tested here.
- Y09 is v12.1.73's SOP matcher picking FEE-11 for "fee correction verify".
- The v12121 live WebSocket (voice) Kanha surface is not covered by the v12175 role or word rules.

## Guardrails (unchanged)

- GAS @352 frozen.
- Digital receipt 403 pause stays.
- No Drive / IAM / ACL changes.
- Portal Issues Sheet is read-only.
- No hard deletes.
- Every commit uses `[skip ci]`.
- Env var names only, never values.
- Night Curfew 21:00–07:00 IST blocks Faculty / Counselor / Partner robot roles on the live service.
- The privacy hook blocks the sanity suite and grep/sed on files holding the CMD email: ask CMD to run them with `!`.
