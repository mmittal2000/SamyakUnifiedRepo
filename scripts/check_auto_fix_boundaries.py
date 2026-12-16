#!/usr/bin/env python3
"""
Auto-fix boundary check (v12.1.65, Track 6 — ticket lane LANE_B_AUTOFIX).

An automatic fix may only be a small, safe change. This script fails (exit 1) when the diff:
  * touches a protected file (GAS @352, receipts pause, money ledgers, identity / security locks, CI, secrets, AGENTS.md),
  * changes more than 5 files or more than 250 lines (added + removed), or
  * adds a line containing DROP, DELETE or TRUNCATE (SQL or code).

Usage:
  python3 scripts/check_auto_fix_boundaries.py                 # staged changes (git diff --cached)
  python3 scripts/check_auto_fix_boundaries.py --base origin/main   # branch vs base
  python3 scripts/check_auto_fix_boundaries.py --diff-file some.patch
Anything over the line goes to Lane C (CMD).
"""
import argparse
import fnmatch
import re
import subprocess
import sys

MAX_FILES = 5
MAX_LINES = 250
PROTECTED = [
    "gas/*",
    "AGENTS.md",
    ".github/*",
    "*.env", ".env*", "*credentials*.json", "*secret*",
    "portal/server/samyak_v12132_*",                       # digital fee receipt (paused, HTTP 403)
    "portal/server/samyak_v12138_post_auth_lock_middleware.js",
    "portal/server/samyak_v12133_p0_emergency_engine.js",   # cookie identity
    "portal/server/samyak_v1062_security_antipoaching_lock_engine.js",
    "portal/server/samyak_v12143b_data_integrity_lock_engine.js",
    "portal/server/samyak_v12164_parity_gate.js",
    "portal/server/samyak_v970_mm_private_command_and_assets_engine.js",
    "portal/server/samyak_v12152b_security_lock_engine.js",
    "portal/migrations/*",
    "portal/Dockerfile", "Dockerfile", "cloudbuild*.yaml",
]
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


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--base", help="compare HEAD with this ref (default: staged changes)")
    ap.add_argument("--diff-file", help="read a unified diff from a file instead of git")
    args = ap.parse_args()
    r = analyse(read_diff(args))
    lines = r["added"] + r["removed"]
    problems = []
    if r["protected"]:
        problems.append("protected files touched: " + ", ".join(r["protected"]))
    if len(r["files"]) > MAX_FILES:
        problems.append(f"{len(r['files'])} files changed (limit {MAX_FILES})")
    if lines > MAX_LINES:
        problems.append(f"{lines} lines changed (limit {MAX_LINES})")
    if r["dangerous"]:
        problems.append("DROP / DELETE / TRUNCATE added:\n    " + "\n    ".join(r["dangerous"][:20]))
    print(f"Auto-fix boundary check: {len(r['files'])} files, +{r['added']} / -{r['removed']} lines")
    if problems:
        print("FAIL — send this change to Lane C (CMD):")
        for p in problems:
            print("  - " + p)
        return 1
    print("PASS — within the auto-fix boundary.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
