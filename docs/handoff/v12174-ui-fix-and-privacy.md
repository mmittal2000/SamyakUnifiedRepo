# Handoff — v12.1.74 UI fix release + privacy lock (18-Dec-2026, 12:45 IST)

Moved from the MacBook Air to the iMac at the CMD's request. **Nothing is live from this branch yet.**

## Where the work is
- **Branch:** `release/v12.1.74`, based on `origin/main` `aca276c` (main has not moved since). Last commit: `d98078a`.
- Every commit uses `[skip ci]`, and the Bible §2.48, Registry §53 and Gate 193 changes are in the same commits as the code.
- **Live right now:** `samyak-portal-v3-00854-wej`, tag `v12173h`, 100%. This is the switch-back target.
- **Tags (6 of 6):** v12172 (00414-9x5), v1057-fallback (00670-moj), v12173 (00843-cel), v12173g (00849-miw), v12173h (00854-wej, live), v12176 (00860-zav, the data session's, 0%; **not ours, never touch**).
- No v12174 revision or tag has been deployed yet.

## What is done (all committed)
- **UI fix batches A–F, C2, E2, B8/B8b, D2/D2b:**
  - one phone shell + bottom bar, with a CMD ON/OFF switch
  - Branch Cash / Pulse screens
  - retry instead of endless spinners
  - 44 px phone inputs, phone cards
  - top bar fits
  - row opens 360°, legacy approvals folded behind "Legacy view"
  - one number everywhere, no past drive dates
  - v12.1.73 carry-overs: the Partners page fits at 1440 px and its phone cards; Esc closes the top pop-up (Log Hisab, Create Batch, Branch Review QR, DUE Logs, Raise Ticket), and a half-filled form needs a second Esc
- **Privacy lock (Shankar's report; CMD 18-Dec):** `portal/server/samyak_v12174_privacy_lock_engine.js`. Kill switch: `SAMYAK_V12174_PRIVACY_LOCK=0`.
  1. Custodian cash: only CMD, Monika, Meghna and Shankar see all custodians. A custodian sees only their own; everyone else sees none. Enforced in the v12143b filter and by a server-wide scrub of every `/api/` answer.
  2. View-As / log-in-as is CMD only everywhere: v700 classifier, v89 validate, v1040 previews, v12138 save lock, classic-screen impersonation (unified_master_v44, mumbai_v34), plus stripping of any act-as field or header.
  3. Records by role on every `/api/` answer:
     - Franchise team: no student or student-lead records.
     - Branch-scoped logins: own branches only.
     - Counselors, branch staff and partners: no franchise leads.
  4. Brand-Owned / Partner / JV wording is rewritten for non-HO logins (v12.1.15 wording). One-word codes, links and the plural "partners" are left as they are.
  5. Accounts brief: the custodian-cash card shows only for CMD, Sub-Admins and Shankar.
- **Leak scanner:** `portal/tests/samyak_v12174_privacy_leak_scanner.js`, 13 roles.

| Role | Live v12.1.73 (before) | New build (after) |
|---|---|---|
| HR / Rakesh | CUSTODIAN 8, BRANCH 10 | 0 |
| Franchise team (manager) | FRANCHISE 28, CUSTODIAN 5, WORDS 27 | WORDS 21 |
| Partner centre | BRANCH 11, CUSTODIAN 3, WORDS 18 | WORDS 12 |
| Counselor | CUSTODIAN 6, WORDS 21 | WORDS 15 |
| Faculty | CUSTODIAN 5, WORDS 19 | WORDS 15 |
| Audit | CUSTODIAN 7 | 0 |
| HQ / IVR | CUSTODIAN 6, BRANCH 13 | 0 |
| Dev (Franchise BDM) | FRANCHISE 12, BRANCH 7, CUSTODIAN 3, WORDS 17 | WORDS 21 |
| Priyanka (Partner Support) | FRANCHISE 31, BRANCH 14, CUSTODIAN 6, WORDS 28 | WORDS 23 |
| Arpita (JV partner) | CUSTODIAN 6, WORDS 22 | WORDS 15 |
| CMD, Monika, Shankar | 0 | 0 |

  - Figures are numbers of routes.
  - The "after" WORDS numbers come from the build **before** commit `d98078a` (status texts and role names). The remaining WORDS are mostly one-word codes, links, the plural "partners", and the Franchise voice-AI sales script. These are expected; re-scan to confirm.
- **Who had View-As before** (for the CMD report):
  - Monika and Meghna: anyone below CMD.
  - Girish, Komal, Dev and Priyanka: branch-level; Girish and Priyanka for partner centres only.
  - Classic-screen act-as: Meghna, Monika, Ajit, Palak, Mamta, Girish, Kanu, Rakesh, Shamshad, Shankar, Manisha, Preeti.
  - The save lock let Monika, Meghna and Shankar save under another name.
  - Nobody could act as CMD on the new screens.
- **Gates on `d98078a`:**
  - Pass: Gate 193 92/92, Gate 173 158/158, Gate 192 99/99, Gate 192 data-trust PASS, Gate 191 44/44, Gate 180 59/59, Gate 181 67/67, Gate 134 PASS, `node --check` on all changed files.
  - Gate 102C ("CMD must get HTTP 200 on View As directory") and Gate 112 ("SSR must load Samyak Brain UI") **fail the same way on today's live code**. They were already failing, not caused by this release.
- **12-screen audit, new build:** 24 of 24 screens fit, with 0 px sideways overflow. Cut-off controls: 129 on live, 0 on the new build after B8b. Before/after images are on the MacBook only, in `~/Desktop/samyak_ui_fix_v12174/before_after/`; regenerate them on the iMac if needed.
- **Click test (live → new build, working/found):**

| Role · size | Live | New build |
|---|---|---|
| CMD desktop | 212/227 | 155/165 |
| CMD mobile | 181/202 | 152/173 |
| Accounts desktop | 168/179 | 152/165 |
| Accounts mobile | 183/200 | 161/178 |
| Counselor desktop | 135/148 | 121/137 |
| Counselor mobile | 135/150 | 105/119 |

  New console errors: 0. The counselor "regressions" re-clicked fine, or were the test's own Esc closing the form, which the second-Esc guard now handles.

## What is left, in order
1. **Local checks on `d98078a`** (one local server at a time; read-only DB via the Cloud SQL proxy):
   - **a.** Privacy re-scan:
     ```
     SAMYAK_UX_ROBOT_DATABASE_URL=<read-only url> node portal/tests/samyak_v12174_privacy_leak_scanner.js --base http://127.0.0.1:8090 --out <dir> --roles cmd,manager,branch,counselor,faculty,dev,priyanka,arpita
     ```
     Expect 0 for CUSTODIAN / BRANCH / FRANCHISE / VIEWAS.
   - **b.** Esc probe on the 5 pop-ups and the Partners phone cards (390×844).
   - **c.** **R-REL-01 robot** (required before go-live):
     ```
     node portal/tests/samyak_release_full_coverage_robot.js --base http://127.0.0.1:8090 --out <dir> --concurrency 2
     ```
     About 100 minutes. Finish before 21:00 IST, because Night Curfew blocks Faculty, Counselor and Partner logins.
   - **d.** Sanity: `python3 portal/samyak_sanity_test.py --local --dir ./portal`. The privacy hook blocks Claude from running it, so the CMD runs it with `!`.
2. **Release.** The CMD said "go live for everything" at 09:32 IST today and wants a stepped rollout with switch-back ready.
   - Free one tag slot by removing the oldest release tag:
     ```
     gcloud run services update-traffic samyak-portal-v3 --region asia-south1 --project samyak-one-portal --remove-tags v12172
     ```
     Keep v1057-fallback and v12173h; never touch v12176.
   - Deploy from a clean `git archive HEAD portal` export:
     ```
     gcloud run deploy samyak-portal-v3 --source <dir> --region asia-south1 --project samyak-one-portal --no-traffic --tag v12174 --quiet
     ```
   - Smoke checks with `curl -sS -K -`:
     - `/api/health/parity` 200
     - `/` 200
     - `/verify-receipt/TEST` 403
     - MM Vault 403
     - jobs-subdomain 410
     - `/api/v12174/*` signed-out 401
   - Before every traffic shift, re-read `status.traffic`: other sessions share this service. Then `--to-tags v12174=10` → `50` → `100`.
   - Watch for one hour (5xx and `severity>=ERROR`). Switch back with `--to-tags v12173h=100`.
   - Merge into main, tag `v12174`, mark the Bible §2.48 / Registry §53 status LIVE, and write `docs/reports/v12.1.74_ui_fix_release_summary.md`.
3. **Say plainly to the CMD when it is at 100% and stable**, so the data session (Verify tab, v12176) can go next, then Smart Kanha v12.1.75.
4. **Plain-English email to the CMD (this Gmail account):**
   - what staff will notice
   - before/after for the top 3 fixes
   - one-number findings:
     - revenue ₹29,12,997 canonical (net ₹28,71,597; refunds ₹41,400; 33 centres)
     - approvals 17 / 908 / 1,106 are different measures
     - custodian cash ₹4,27,383 (6) vs ₹4,27,867 (8); the ₹484 gap goes to data trust
     - 83 live centres = 50 + 33
   - Legacy view items
   - data-trust items (the Sudarshan Balani junk record)
   - Portal Issues: 9 open rows, none resolved by this release; the sheet stays READ-ONLY
   - click-test counts
   - the privacy list (see `docs/SAMYAK_PORTAL_BIBLE.md` §2.48 "Privacy lock")
5. **After live (read-only, CMD asks relayed 18-Dec):**
   - **A.** Check every "Deployed" row of the Portal Issues sheet with the robot, for the roles in its Access Role column.
   - **B.** Role-visibility audit plus a role-wise Home plan:
     - cash nudges only for people who hold money
     - CMD, Monika and Meghna see the overall summary
     - Rakesh: HR and payroll
     - Shankar: accounts
     - Girish and Priyanka: partner roll-up
     - Franchise team: franchise only
     - Placements and Jobs need to be rich
     - top items per role, ranked, for a yes/no
   - **C.** Add the mobile rule ("phone = actions + search + Kanha, per role") to the Registry and Bible, and write a plan for the release after Smart Kanha.
   - AGENTS.md still says "Partner-only View-As for Franchise Sales/Support"; the CMD has replaced it with CMD-only.

## Rules followed
- **GAS @352 frozen.** No Drive sharing, IAM or ACL changes. Portal Issues Sheet is read-only.
- **No database writes** in this release. No hard deletes. Never set `SAMYAK_DIGITAL_FEE_RECEIPT_ENABLED=1`.
- **Tags ≤ 6.** Always keep v1057-fallback and the previous release tag. Touch only our own traffic and tags.
- **curl:** use `curl -sS -K -`; tokens never go in arguments. Env var names only; no secret values.
- **Code changes:** never rename or remove existing ids, data attributes, classes, routes or global functions. Small committed batches.
- **Go-live order:** v12.1.74 → data session Verify (v12176) → Smart Kanha v12.1.75.
