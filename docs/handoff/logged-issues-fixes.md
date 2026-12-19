# Handoff — logged Portal issues sweep (v12.1.77)

Written 18-Dec-2026 ~12:35 IST, when the work moved from the MacBook Air to the iMac.

- **Branch:** `fix/v12.1.77-portal-issues`, off `origin/main` `aca276c` (v12.1.73 live). The last commit is the one that adds this file (`git log -1 origin/fix/v12.1.77-portal-issues`).
- **Not deployed.** No Cloud Run deploy, no traffic change and no live database write was made for this work. Live stays `samyak-portal-v3-00854-wej` (tag `v12173h`, 100 %).
- **CMD's ask (18-Dec, relayed):** "look into all the issues that are logged ... if we can fix them as well, we can take it in some build."

## Rules followed
- Fix only real bugs (something broken, a screen error, a server error). New features, rule changes and money changes go on CMD's yes/no list.
- Don't touch money: no edits to fee / dues / cash / ledger / settlement / custodian / receipt code or tables, no Sheet writes, no GAS (`@352` frozen), receipt pause untouched. Never reduce a money amount without sure proof.
- Go-live order: v12.1.74 (UI audit) → v12.1.76 (Verify, data-trust session) → v12.1.75 (Smart Kanha) → then this build. Don't deploy or run `update-traffic` while another session's rollout is in progress. `--to-revisions` rewrites the whole split, so one session owns traffic at a time.
- Fast lane for this build:
  1. Run the R-REL-01 robot on the touched screens, plus a sign-in check for every role on desktop 1440×900 and phone 390×844.
  2. Roll out in stages.
  3. Keep the `<10 s` rollback tags (≤ 6 tags; always `v1057-fallback` and the previous release).
- Before deploy: fetch main and rebase. If another session has released in between, keep its changes and take the next free version number. Bible §2.48 / Registry §53 may need renumbering after the other sessions merge.

## What was checked
- 94 open portal tickets (`samyak_v1219_tickets`).
- The Portal Issues sheet (read-only, 10 rows).
- Cloud Run 5xx / ERROR logs, last 24 h. Live `00854-wej` had only a handful: 2 × 503 practice turn, 2 × 503 branch benchmarks, 1 × 500 each on saved-views, pulse pills and pulse batch. Not chased.

## Fixed on this branch (Gate 195, was Gate 193 before the v12.1.74 merge; 31/31)
| Ticket(s) | Problem | Fix |
|---|---|---|
| TKT-2026-1146, 1148, 1119 | Correction approved but still shows "Pending"; corrections raised by counselors not visible to the approver | The corrections queue was loaded into memory once per server copy. With 2+ copies, an approval on one copy was invisible on the others. Example: `CR-261207-5739` was approved in the database at 16:21; the ticket came at 16:22. The list now re-reads status from PostgreSQL (≤ every 15 s), and approve / reject re-reads that one request first. |
| (safety, found with the above) | A stale screen could approve an already-approved fee correction again (double apply) | The server answers 409 "already decided by X" and the screen reloads. |
| TKT-2026-1115, 1116 | Done corrections still look like pending work in Tasks | The Approve button shows only on open rows; open rows are listed first. |
| TKT-2026-1171, 1109 + background (a) "onboarding approval column gone" | Onboarding tab looks empty / "gone" | Nothing was removed and nothing is pending: all 22 joiners since 14-Dec passed both gates by 17-Dec 11:43. The empty tab now shows the last 14 days' decided joiners, read-only (no salary). |
| TKT-2026-1172 | Pulse punch bar covers other buttons | Drag handle ⠿ and fold to a small round button –; remembered per device. |
| TKT-2026-1104 | Due Fee Receipt: correct Student ID flagged "Mobile 10 digit ka hona chahiye" and the search box squeezed tiny | The hint now accepts an ID or a mobile in "ID or mobile" boxes and sits under the row. |
| background (b) `last_seen` stale | `samyak_user_sessions.last_seen` never updated after sign-in | Touched at most every 5 min per active session (fire-and-forget). |

Files changed:
- `server/samyak_v760_rbac_isolation_certs_and_sync_engine.js`
- `server/samyak_v12137_platform_engine.js`: Bash grep on this file is blocked by the privacy hook; use the Read tool.
- `public/portal-cdn/v260/samyak-v12144b-tasks-hub.js`, `samyak-v12173-release.js/.css`, `samyak-v12165-release.js`
- `samyak-v700-apple-os.js` and `client-src/v700-apple-os/01-core-dock-os-v700.js`: always patch both, and never rebuild v700 from sources.
- Boot bundles rebuilt.
- `tests/test_v12177_gate195_suite.js` (renamed from `test_v12177_gate193_suite.js`: v12.1.74 owns Gate 193)
- `tests/robot-tools/` (local read-only test server + robot launcher)
- Bible §2.50, Registry §55 (v12.1.74 owns §2.48 / §53; §2.49 / §54 are left for v12.1.75 / v12.1.76).

## Found, no code change needed
- **Custodian "Cash to HO / Bank Deposit" blocked** (TKT-2026-1150 + the Accounts row on the Issues sheet, "Direct/external form submission blocked"). Logs show 17 POSTs on 17-Dec between 16:18 and 17:09 IST, all 403, each right after a 200 token fetch. v12.1.70 fixed the token field name and went live at 18:13 IST that day. No Cash to HO has been tried since. A local browser run as custodian ZAHID now sends a valid token that verifies. **Staff should simply retry.** Watch the first live attempts: `httpRequest.requestUrl:"forms/cash-to-ho"`.
- **Anshee can't log in** (TKT-2026-1133 / 1134). That account signed in at 14:14 on 17-Dec, so it's resolved. The HR record for that address carries the name "JP …"; HR may want to check it.
- **Correction form "won't submit"** (TKT-2026-1123). The screenshot shows the required "Requested Correction Details" left empty, on the old form. v12.1.73 replaced it with the Old → New form.

## Left — needs CMD yes/no (rule or feature, not a bug)
1. **Show full student / lead mobile numbers** to Sub-Admins and branch staff in Leads and Students (TKT-1124, 1125, 1169, 1170, 1118). Since v12.1.46 only CMD sees the full number; others call through the calling card. They also ask for a follow-up **time** (not only a date).
2. **Onboarding Gate-1: show more of the joiner's form** to Monika (TKT-1109): documents / ID, still no salary.
3. **Hiring Tasks: hiring tasks only** (Issues sheet). The server filter `?dept=HIRING` exists (v12.1.69) but no screen uses it. Which people count as the hiring team?
4. **Hold Partner certificates** (royalty due) should not count as pending tasks (TKT-1107).
5. **Franchise leads:** city/state editable (TKT-1102, 1163); a note box with a submit button (TKT-1136); no calling before assignment (TKT-1100); admin reassign (TKT-1099); Follow-up date filter Today / Yesterday / 7 / 15 / 30 days (Issues sheet).
6. **Course list:** add "Paid for Certificate" category (TKT-1158); MS Office missing (TKT-1121). Catalogue change.
7. **Separate Tally / CCC / Distance forms** (TKT-1113); certification tutorial video (TKT-1042); Pulse: 2–3 geofences per person (TKT-1126).

## Left — for the data-trust session (money / student data; do not touch here)
- Dues / paid amounts wrong or not updating after a payment:
  - TKT-1168, 1167, 1166, 1165, 1164, 1149, 1144 / 1143, 1139, 1138, 1130 / 1129, 1097, 1089, 1079, 1074, 1066, 1038.
  - Includes "paid 10,000 but shows 25,000" ×3 and RSCIT minimum fee 1700 (TKT-1071).
- Duplicate admissions / double entries / wrong status:
  - TKT-1162, 1161, 1140, 1137, 1128, 1127, 1120, 1117, 1110, 1098, 1072, 1160 (form filled, not in the sheet).
- Branch cash / custodian cash-in-hand wrong:
  - TKT-1156, 1153 / 1152, 1135, 1077 (₹11,000 expense saved instead of ₹300), 1075, 1073, 1048.
- Issues-sheet "Disrepency" rows still open:
  - Muhana ₹78,800 (Zahid collection 11-Dec), Kota-Borkheda ₹19,700, Kota-Station Road ₹1,500, Banipark Expense ID 457 ₹6,035.
  - The Kota-Station duplicate Sheet row 10778 needs a Sheet delete, which this session must not do.
- Slow Head Office cash workspace, already handed over: `/api/v76/cash-settlement/workspace` takes 6–10 s.

## Not portal bugs / no action
- 8 "AI Support — General" tickets are Bolna calls that disconnected at 0 s. Auto-close candidates.
- TKT-WD-FRMETA-2026-12-17 (no Facebook / WhatsApp franchise leads for 4 h) is with CMD.
- Wi-Fi at Banipark (TKT-1108) is IT.
- Old certificates not verifying on the new website (TKT-1157) is website work.
- "How do I…" questions: 1151, 1090, 1103, 1106, KMXR… Kanha chats.
- TKT-1154 (AP Anantpur partner can't see Registry / Applied certificates) and 1096 / 1141 (call option / feedback tab missing): screenshots saved, but not reproduced yet. Check partner / branch permissions next.

## Test status
- **Gate 193:** 28/28.
- **Gate 192:** 99/99; data-trust suite 60/60.
- **Gates 165–191:** all pass, including 172 61/61, 173 158/0 and 174 153/0.
- **Same failures as main** (pre-existing): 160 82/84, 161 91/92, 162 99/100, 164 137/141, 170 9/10, 175 33/37 (CMD Approvals row timing).
- **R-REL-01 fast-lane robot: NOT RUN YET.** It was stopped after ~1 minute for the move.
- **Sanity suite** `python3 portal/samyak_sanity_test.py --local --dir ./portal`: not run. The privacy hook blocks it for the agent, so CMD runs it with `!`.

## Next steps on the iMac
1. Fetch, check out `fix/v12.1.77-portal-issues`, rebase on the latest `origin/main`, re-run Gate 193 and `node portal/scripts/build_boot_bundles_v12154.js --check`. If bundles conflict, rebuild them; never rebuild v700 from sources.
2. Start the local read-only test copy. It needs the Cloud SQL proxy on 127.0.0.1:5433 and a service JSON from `gcloud run services describe samyak-portal-v3 --region asia-south1 --project samyak-one-portal --format=json`, kept outside the repo:
   `SVC_JSON=<file> node portal/tests/robot-tools/local_cov_server.js $PWD/portal 8094`
3. Run the fast lane: all 13 roles, desktop + phone, touched screens only:
   `PORTAL_DIR=$PWD/portal SVC_JSON=<file> node portal/tests/robot-tools/run_coverage.js --base http://127.0.0.1:8094 --modules TASKS,STUDENTS --concurrency 3 --out <scratch dir>`
   - Run it before 21:00 IST; Night Curfew is patched off only inside the test process.
   - There is no module called `HOME` (an earlier version of this note said so). Every role signs in on the home screen anyway; a role whose dock has neither TASKS nor STUDENTS shows "no modules listed", which is a sign-in pass, not a screen failure.
   - Send output to a file, not a pipe.
4. Wait until v12.1.74, v12.1.76 and v12.1.75 are live and their sessions have finished their traffic changes. Then deploy:
   - `--no-traffic --tag v12177`, from a `git archive` copy of `portal/`.
   - Stage 10 → 50 → 100, watching 5xx.
   - Keep ≤ 6 tags, including `v1057-fallback` and the previous release.
5. Update Bible §2.50 / Registry §55 to LIVE with the revision id, merge to main `[skip ci]`, and send CMD the plain-English summary.

## Update 18-Dec-2026 evening — merged for go-live after v12.1.74
- Merged (not rebased) `origin/release/v12.1.74` (head `c43c109`), `origin/feat/royalty-hold-tab` and `origin/feat/attendance-photo-beautify` into this branch. Royalty Hold and the selfie touch-up ride with v12.1.77 (Bible §2.50 sub-bullets, Registry §55.1 / §55.2).
- Punch bar: the default (not dragged) place stays v12.1.73a (desktop `right: 196px`, phone `right: 140px`). v12.1.74 C3b now stacks Kanha / page room above the strip only while it is docked; a dragged strip leaves them in place (Gate 195 C5–C7).
- Results: Gate 195 31/31, Gate 192 100/100, Gate 173 158/0, Royalty Hold 19/19, selfie 16/16, bundles `--check` OK. Gate 193 95/97 (Z10 / Z11 are branch-scope checks that also see this build's and Royalty Hold's changes; not a v12.1.74 regression).
- `samyak_v735_forms_certs_phones_engine.js` (Royalty Hold change) could not be `node --check`ed by the agent (privacy hook); CMD can run it with `!`. Sanity suite still not run.
- Rollout: v12.1.74c's rule applies. Until the live revision has v12.1.74c, a build with new bundle names goes 0 → 100 in one step after tag-URL testing.
