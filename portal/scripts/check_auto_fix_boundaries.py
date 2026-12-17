#!/usr/bin/env python3
"""
Auto-Fixer 3-lane firewall (v12.1.68, Gate 187). Mirror of PROTECTED_GLOBS_V12168 / classifyDiffLaneV12168 in
portal/server/samyak_v12168_release_engine.js — keep the two lists identical (Gate 187 checks).

  Lane 1  auto-fixable now      screen / copy only (portal/public/**.css|js|html, docs/**), <= 80 lines, <= 5 files
  Lane 2  safe-window fix       within the boundary below; ships only 8:20 PM–9:00 AM or 12:00–4:00 PM IST,
                                after the UX Robot + smoke + parity are green
  Lane 3  CMD only (exit 1)     touches a protected file (GAS @352, receipts pause, money ledgers, identity / security
                                locks, royalty, MM vault, migrations, CI, secrets, AGENTS.md), > 5 files, > 250 lines,
                                or adds DROP / DELETE / TRUNCATE

Usage:
  python3 portal/scripts/check_auto_fix_boundaries.py                       # staged changes
  python3 portal/scripts/check_auto_fix_boundaries.py --base origin/main    # branch vs base
  python3 portal/scripts/check_auto_fix_boundaries.py --diff-file x.patch [--json]
Exit: 0 = Lane 1 or 2, 1 = Lane 3.
"""
import argparse
import fnmatch
import json
import re
import subprocess
import sys

MAX_FILES = 5
MAX_LINES = 250
LANE1_MAX_LINES = 80
PROTECTED = [
    "gas/*",
    "AGENTS.md",
    ".github/*",
    "*.env", ".env*", "*credentials*.json", "*secret*",
    "portal/server/samyak_v12132_*",                                     # digital fee receipt (paused, HTTP 403)
    "portal/server/samyak_v12138_post_auth_lock_middleware.js",
    "portal/server/samyak_v12133_p0_emergency_engine.js",                 # cookie identity
    "portal/server/samyak_v1062_security_antipoaching_lock_engine.js",
    "portal/server/samyak_v12143b_data_integrity_lock_engine.js",
    "portal/server/samyak_v12164_parity_gate.js",
    "portal/server/samyak_v970_mm_private_command_and_assets_engine.js",  # private MM vault
    "portal/server/samyak_v12152b_security_lock_engine.js",
    "portal/server/unified_master_v44.js",                                # session + sanity token verification
    "portal/server/samyak_v12164_royalty_engine.js",                      # royalty money rules
    "portal/server/samyak_v12163_custodian_ledger.js",
    "portal/server/samyak_v1160_immutable_financial_ledger_engine.js",
    "portal/migrations/*",
    "portal/Dockerfile", "Dockerfile", "cloudbuild*.yaml",
]
LANE1_PATH = re.compile(r"^portal/public/.*\.(css|js|html)$|^docs/")
DANGEROUS = re.compile(r"\b(DROP|DELETE|TRUNCATE)\b", re.IGNORECASE)


def read_diff(args):
    if args.diff_file:
        with open(args.diff_file, encoding="utf-8", errors="replace") as fh:
            return fh.read()
    cmd = ["git", "diff", "--no-color", "--unified=0"]
    cmd += [f"{args.base}...HEAD"] if args.base else ["--cached"]
    return subprocess.run(cmd, check=True, capture_output=True, text=True).stdout


def analyse(diff_text):
    files, added, removed, hits = [], 0, 0, []
    current = None
    for line in diff_text.splitlines():
        if line.startswith("diff --git "):
            m = re.match(r"diff --git a/(.+?) b/(.+)$", line)
            current = m.group(2) if m else line
            files.append(current)
            continue
        if line.startswith("+++") or line.startswith("---"):
            continue
        if line.startswith("+"):
            added += 1
            if DANGEROUS.search(line):
                hits.append(f"{current}: {line[1:].strip()[:120]}")
        elif line.startswith("-"):
            removed += 1
    protected = [f for f in files if any(fnmatch.fnmatch(f, p) or fnmatch.fnmatch(f.split("/")[-1], p) for p in PROTECTED)]
    return {"files": files, "added": added, "removed": removed, "dangerous": hits, "protected": protected}


def classify(r):
    lines = r["added"] + r["removed"]
    reasons = []
    if r["protected"]:
        reasons.append("protected files touched: " + ", ".join(r["protected"]))
    if r["dangerous"]:
        reasons.append("DROP / DELETE / TRUNCATE added: " + " | ".join(r["dangerous"][:5]))
    if len(r["files"]) > MAX_FILES:
        reasons.append(f"{len(r['files'])} files changed (limit {MAX_FILES})")
    if lines > MAX_LINES:
        reasons.append(f"{lines} lines changed (limit {MAX_LINES})")
    if reasons:
        return 3, reasons
    if r["files"] and all(LANE1_PATH.match(f) for f in r["files"]) and lines <= LANE1_MAX_LINES:
        return 1, ["screen / copy files only, small"]
    return 2, ["within the boundary — ship only inside a safe window (8:20 PM–9:00 AM or 12:00–4:00 PM IST)"]


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--base", help="compare HEAD with this ref (default: staged changes)")
    ap.add_argument("--diff-file", help="read a unified diff from a file instead of git")
    ap.add_argument("--json", action="store_true", help="print the verdict as JSON")
    args = ap.parse_args()
    r = analyse(read_diff(args))
    lane, reasons = classify(r)
    if args.json:
        print(json.dumps({"lane": lane, "reasons": reasons, "files": r["files"], "added": r["added"], "removed": r["removed"]}))
        return 1 if lane == 3 else 0
    print(f"Auto-fix firewall: {len(r['files'])} files, +{r['added']} / -{r['removed']} lines -> Lane {lane}")
    for x in reasons:
        print("  - " + x)
    if lane == 3:
        print("FAIL — Lane 3: CMD only.")
        return 1
    print("PASS — Lane 1 (auto-fix now)." if lane == 1 else "PASS — Lane 2 (safe-window fix).")
    return 0


if __name__ == "__main__":
    sys.exit(main())
