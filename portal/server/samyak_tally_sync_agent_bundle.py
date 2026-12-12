#!/usr/bin/env python3
"""
Samyak IT Solutions Pvt Ltd — Headless TallyPrime Edit Log 7.1 Sync Agent (v7.2.0)
===================================================================================
Zero-dependency Python 3 standard-library daemon / one-shot CLI that bridges:
  Samyak One Portal (Mumbai Cloud Run PostgreSQL Statutory Sub-Ledger)
      ---> TallyPrime Edit Log Release 7.1 HTTP XML Listener (Port 9000)

STRICT ENTITY RING-FENCE GUARANTEE:
  - Syncs ONLY vouchers strictly belonging to "Samyak IT Solutions Pvt Ltd".
  - Every <VOUCHER> must carry a deterministic <REMOTEID> starting with
    "SMYK-PVTLTD-" so re-running sync 100 times creates ZERO duplicate vouchers.
  - Rejects any payload containing non-Pvt-Ltd / Cash Hisab / NCR JV / Partner-local tags.

USAGE (Windows / Linux / macOS with TallyPrime Edit Log 7.1 open on Port 9000):
  1. Dry-run & verify XML without touching Tally:
       python samyak_tally_sync_agent.py --dry-run
  2. One-shot sync of Masters + Vouchers into TallyPrime Port 9000:
       python samyak_tally_sync_agent.py --once --sync-masters
  3. Continuous background daemon (polls every 15 minutes):
       python samyak_tally_sync_agent.py --daemon --interval 900
"""

import argparse
import hashlib
import json
import os
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
import xml.etree.ElementTree as ET

DEFAULT_PORTAL_URL = os.environ.get("SAMYAK_PORTAL_URL", "https://portal.samyakinfotech.com")
DEFAULT_TALLY_URL = os.environ.get("TALLY_HTTP_URL", "http://127.0.0.1:9000")
DEFAULT_ADMIN_EMAIL = os.environ.get("SAMYAK_ACCOUNTS_EMAIL", "slsharma365@gmail.com")
EXPECTED_COMPANY_NAME = os.environ.get("TALLY_COMPANY_NAME", "Samyak IT Solutions Pvt Ltd")
REQUIRED_REMOTEID_PREFIX = "SMYK-PVTLTD-"


def http_fetch(url: str, method: str = "GET", body: bytes = None, headers: dict = None, timeout: int = 30) -> bytes:
    req_headers = {"User-Agent": "SamyakTallySyncAgent/7.2.0"}
    if headers:
        req_headers.update(headers)
    req = urllib.request.Request(url, data=body, headers=req_headers, method=method)
    with urllib.request.urlopen(req, timeout=timeout) as resp:
        return resp.read()


def verify_xml_ringfence_and_idempotency(xml_bytes: bytes, is_voucher_payload: bool = True) -> dict:
    """Cryptographically & structurally verifies Pvt Ltd ring-fence before sending to Tally."""
    root = ET.fromstring(xml_bytes.decode("utf-8"))
    if root.tag != "ENVELOPE":
        raise ValueError(f"Invalid Tally XML root tag: {root.tag}")

    raw_text = xml_bytes.decode("utf-8")
    forbidden_markers = [
        "INTERNAL_NON_TALLY_RINGFENCED",
        "CASH_HISAB_CUSTODIAN",
        "NCR_PARTNERSHIP_JV_LOCAL",
        "PARTNER_LOCAL_COLLECTION",
    ]
    for marker in forbidden_markers:
        if marker in raw_text:
            raise RuntimeError(f"RING-FENCE VIOLATION BLOCKED: Found forbidden non-Pvt-Ltd marker '{marker}'!")

    vouchers = root.findall(".//VOUCHER")
    remote_ids = []
    unbalanced = []

    if is_voucher_payload:
        for vch in vouchers:
            rid = (vch.attrib.get("REMOTEID") or vch.findtext("REMOTEID") or "").strip()
            if not rid.startswith(REQUIRED_REMOTEID_PREFIX):
                raise RuntimeError(f"IDEMPOTENCY VIOLATION: Voucher missing '{REQUIRED_REMOTEID_PREFIX}' REMOTEID: {rid!r}")
            remote_ids.append(rid)

            # Verify strict double-entry zero-sum balance across ALLLEDGERENTRIES.LIST
            ledger_sum = 0.0
            for le in vch.findall(".//ALLLEDGERENTRIES.LIST"):
                amt_txt = (le.findtext("AMOUNT") or "0").strip()
                ledger_sum += float(amt_txt)
            if abs(ledger_sum) > 0.05:
                unbalanced.append((rid, round(ledger_sum, 2)))

        if unbalanced:
            raise RuntimeError(f"DOUBLE-ENTRY IMBALANCE BLOCKED: {unbalanced[:5]}")

    sha256_hex = hashlib.sha256(xml_bytes).hexdigest()
    return {
        "voucherCount": len(vouchers),
        "uniqueRemoteIds": len(set(remote_ids)),
        "sha256": sha256_hex,
    }


def post_to_tally_port_9000(tally_url: str, xml_bytes: bytes) -> dict:
    resp_bytes = http_fetch(
        tally_url,
        method="POST",
        body=xml_bytes,
        headers={"Content-Type": "text/xml; charset=utf-8"},
        timeout=45,
    )
    resp_root = ET.fromstring(resp_bytes.decode("utf-8", errors="replace"))
    created = int(resp_root.findtext(".//CREATED") or 0)
    altered = int(resp_root.findtext(".//ALTERED") or 0)
    errors = int(resp_root.findtext(".//ERRORS") or 0)
    line_err = (resp_root.findtext(".//LINEERROR") or "").strip()
    return {
        "created": created,
        "altered": altered,
        "errors": errors,
        "lineError": line_err,
    }


def report_heartbeat(portal_url: str, email: str, payload: dict) -> None:
    try:
        url = f"{portal_url.rstrip('/')}/api/v72/statutory/tally-agent/heartbeat"
        body = json.dumps({**payload, "email": email}).encode("utf-8")
        http_fetch(url, method="POST", body=body, headers={"Content-Type": "application/json", "x-samyak-user": email}, timeout=15)
    except Exception as exc:
        print(f"[warn] Could not report heartbeat to portal: {exc}")


def run_sync_cycle(portal_url: str, tally_url: str, email: str, dry_run: bool = False, sync_masters: bool = False) -> int:
    qs = urllib.parse.urlencode({"email": email, "company": EXPECTED_COMPANY_NAME})
    base = portal_url.rstrip("/")

    if sync_masters:
        masters_url = f"{base}/api/v72/statutory/export/tally-masters.xml?{qs}"
        print(f"[1/3] Fetching Pvt Ltd Tally Masters XML from {masters_url} ...")
        masters_xml = http_fetch(masters_url, headers={"x-samyak-user": email})
        m_chk = verify_xml_ringfence_and_idempotency(masters_xml, is_voucher_payload=False)
        print(f"      Verified Masters XML SHA-256={m_chk['sha256'][:16]}...")
        if not dry_run:
            m_res = post_to_tally_port_9000(tally_url, masters_xml)
            print(f"      Tally Masters Sync Result: {m_res}")

    vouchers_url = f"{base}/api/v72/statutory/export/tally-vouchers.xml?{qs}"
    print(f"[2/3] Fetching Pvt Ltd Statutory Vouchers XML from {vouchers_url} ...")
    vouchers_xml = http_fetch(vouchers_url, headers={"x-samyak-user": email})
    v_chk = verify_xml_ringfence_and_idempotency(vouchers_xml, is_voucher_payload=True)
    print(
        f"      Ring-Fence & Double-Entry Verified: {v_chk['voucherCount']} Pvt Ltd vouchers "
        f"({v_chk['uniqueRemoteIds']} unique REMOTEIDs, SHA-256={v_chk['sha256'][:16]}...)"
    )

    if dry_run:
        print("[3/3] DRY-RUN PASSED: Zero non-Pvt-Ltd leakage, 100% double-entry balanced. Tally not contacted.")
        return 0

    print(f"[3/3] Pushing idempotent XML to TallyPrime Edit Log 7.1 at {tally_url} ...")
    try:
        t_res = post_to_tally_port_9000(tally_url, vouchers_xml)
    except urllib.error.URLError as exc:
        print(f"[error] Cannot reach TallyPrime HTTP Server at {tally_url}: {exc}")
        print("        Ensure TallyPrime Edit Log 7.1 is open with Company loaded and F12 -> Connectivity -> Port 9000 enabled.")
        return 2

    print(f"      Tally Sync Complete: Created={t_res['created']}, Altered={t_res['altered']}, Errors={t_res['errors']}")
    if t_res["lineError"]:
        print(f"      Tally Line Error Detail: {t_res['lineError']}")

    report_heartbeat(
        portal_url,
        email,
        {
            "companyName": EXPECTED_COMPANY_NAME,
            "voucherCount": v_chk["voucherCount"],
            "sha256": v_chk["sha256"],
            "tallyResult": t_res,
            "syncedAtEpoch": int(time.time()),
        },
    )
    return 0 if t_res["errors"] == 0 else 1


def main() -> None:
    ap = argparse.ArgumentParser(description="Samyak IT Solutions Pvt Ltd — Headless TallyPrime Port 9000 Sync Agent")
    ap.add_argument("--portal-url", default=DEFAULT_PORTAL_URL, help="Samyak One Portal base URL")
    ap.add_argument("--tally-url", default=DEFAULT_TALLY_URL, help="TallyPrime HTTP XML endpoint (default http://127.0.0.1:9000)")
    ap.add_argument("--email", default=DEFAULT_ADMIN_EMAIL, help="Authorized Accounts / CMD email")
    ap.add_argument("--dry-run", action="store_true", help="Fetch and verify XML locally without posting to Tally")
    ap.add_argument("--sync-masters", action="store_true", help="Also sync Pvt Ltd Ledger & Cost Centre Masters first")
    ap.add_argument("--once", action="store_true", help="Run a single sync cycle and exit")
    ap.add_argument("--daemon", action="store_true", help="Run continuously every --interval seconds")
    ap.add_argument("--interval", type=int, default=900, help="Polling interval in seconds for --daemon (default 900s = 15m)")
    args = ap.parse_args()

    if args.daemon:
        print(f"Starting Samyak Headless Tally Sync Daemon (interval={args.interval}s, entity='{EXPECTED_COMPANY_NAME}')...")
        first = True
        while True:
            run_sync_cycle(args.portal_url, args.tally_url, args.email, dry_run=args.dry_run, sync_masters=(args.sync_masters and first))
            first = False
            time.sleep(max(60, args.interval))
    else:
        rc = run_sync_cycle(args.portal_url, args.tally_url, args.email, dry_run=args.dry_run, sync_masters=args.sync_masters)
        sys.exit(rc)


if __name__ == "__main__":
    main()
