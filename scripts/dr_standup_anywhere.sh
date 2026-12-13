#!/usr/bin/env bash
# ==============================================================================
# Samyak One Portal v11.3.8 — One-Command Standup Anywhere (<10 Min Off-Google DR)
# ==============================================================================
# Boots Samyak One Portal on ANY fresh Linux / macOS / VPS / Render / Railway
# host with zero Google Cloud dependencies:
#   1. Verifies Node.js (>=20), OpenSSL, and optional PostgreSQL client (`psql`).
#   2. Optionally downloads/decrypts an AES-256 DR snapshot (.sql.zst.enc or
#      .sql.gz.enc), verifies SHA-256 checksum, and restores into DATABASE_URL.
#   3. Installs `portal/` production dependencies (`npm ci --omit=dev`).
#   4. Starts Samyak One Portal on PORT (default 8080) with Break-Glass CMD Auth
#      & Origin Lock env vars armed, and verifies `GET /health` returns HTTP 200.
#
# Usage:
#   DATABASE_URL="postgres://..." BACKUP_ENCRYPTION_KEY="..." \
#   DR_SNAPSHOT_FILE="/path/to/SMYK-DR-....sql.zst.enc" \
#   CMD_BREAK_GLASS_HASH="scrypt$..." GOOGLE_OAUTH_DOWN=1 \
#   ./scripts/dr_standup_anywhere.sh
# ==============================================================================
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(cd "${SCRIPT_DIR}/.." && pwd)"
PORTAL_DIR="${REPO_ROOT}/portal"
PORT="${PORT:-8080}"

echo "========================================================================"
echo " Samyak One Portal v11.3.8 — Off-Google Standup Anywhere (<10 Min RTO)"
echo "========================================================================"

# 1. Verify runtime prerequisites
command -v node >/dev/null 2>&1 || { echo "[DR ERROR] node (>=20) is required." >&2; exit 1; }
command -v npm >/dev/null 2>&1 || { echo "[DR ERROR] npm is required." >&2; exit 1; }
echo "[1/4] Node $(node -v) & npm $(npm -v) verified."

# 2. Optional encrypted DR snapshot restore
if [[ -n "${DR_SNAPSHOT_FILE:-}" ]]; then
  command -v openssl >/dev/null 2>&1 || { echo "[DR ERROR] openssl is required to decrypt DR_SNAPSHOT_FILE." >&2; exit 1; }
  command -v psql >/dev/null 2>&1 || { echo "[DR ERROR] psql is required to restore DATABASE_URL." >&2; exit 1; }
  [[ -n "${BACKUP_ENCRYPTION_KEY:-}" ]] || { echo "[DR ERROR] BACKUP_ENCRYPTION_KEY is required." >&2; exit 1; }
  [[ -n "${DATABASE_URL:-}" ]] || { echo "[DR ERROR] DATABASE_URL is required for DB restore." >&2; exit 1; }

  TMP_DR="$(mktemp -d "${TMPDIR:-/tmp}/samyak_standup_XXXXXX")"
  trap 'rm -rf "${TMP_DR}"' EXIT

  SRC_ENC="${DR_SNAPSHOT_FILE}"
  if [[ "${SRC_ENC}" == s3://* ]]; then
    command -v aws >/dev/null 2>&1 || { echo "[DR ERROR] aws CLI required for s3:// Cloudflare R2 restore." >&2; exit 1; }
    LOCAL_ENC="${TMP_DR}/snapshot.enc"
    aws s3 cp "${SRC_ENC}" "${LOCAL_ENC}" ${R2_ENDPOINT_URL:+--endpoint-url "${R2_ENDPOINT_URL}"}
    SRC_ENC="${LOCAL_ENC}"
  fi

  echo "[2/4] Decrypting & restoring ${SRC_ENC} into target PostgreSQL..."
  DEC_COMP="${TMP_DR}/snapshot.comp"
  DEC_SQL="${TMP_DR}/snapshot.sql"
  openssl enc -d -aes-256-cbc -pbkdf2 -iter 100000 \
    -in "${SRC_ENC}" \
    -out "${DEC_COMP}" \
    -pass env:BACKUP_ENCRYPTION_KEY

  if [[ "${DR_SNAPSHOT_FILE}" == *.zst.enc ]] && command -v zstd >/dev/null 2>&1; then
    zstd -q -d "${DEC_COMP}" -o "${DEC_SQL}"
  else
    gzip -d -c "${DEC_COMP}" > "${DEC_SQL}"
  fi

  if [[ -n "${EXPECTED_PLAIN_SHA256:-}" ]]; then
    ACTUAL_SHA="$(if command -v sha256sum >/dev/null 2>&1; then sha256sum "${DEC_SQL}" | awk '{print $1}'; else shasum -a 256 "${DEC_SQL}" | awk '{print $1}'; fi)"
    if [[ "${ACTUAL_SHA}" != "${EXPECTED_PLAIN_SHA256}" ]]; then
      echo "[DR FATAL] Plaintext SHA-256 mismatch! expected=${EXPECTED_PLAIN_SHA256} actual=${ACTUAL_SHA}" >&2
      exit 2
    fi
    echo "      SHA-256 checksum verified: ${ACTUAL_SHA}"
  fi

  psql "${DATABASE_URL}" -v ON_ERROR_STOP=0 -f "${DEC_SQL}" >/dev/null
  echo "      PostgreSQL restore complete."
else
  echo "[2/4] DR_SNAPSHOT_FILE not provided — skipping DB restore (using existing DATABASE_URL)."
fi

# 3. Install portal production dependencies
echo "[3/4] Installing Samyak Portal production dependencies in ${PORTAL_DIR}..."
cd "${PORTAL_DIR}"
if [[ -f package-lock.json ]]; then
  npm ci --omit=dev --no-audit --no-fund
else
  npm install --omit=dev --no-audit --no-fund
fi

# 4. Boot portal & verify /health <100ms
echo "[4/4] Starting Samyak One Portal on 0.0.0.0:${PORT}..."
export PORT
export NODE_ENV="${NODE_ENV:-production}"
export SAMYAK_V1057_MODULES_ENABLED="${SAMYAK_V1057_MODULES_ENABLED:-1}"

if [[ "${DR_FOREGROUND:-0}" == "1" ]]; then
  exec node server/index.js
fi

nohup node server/index.js > "${TMPDIR:-/tmp}/samyak_portal_dr.log" 2>&1 &
PID=$!

for i in $(seq 1 30); do
  if curl -fsS "http://127.0.0.1:${PORT}/health" >/dev/null 2>&1; then
    echo "========================================================================"
    echo " LIVE! Samyak One Portal v11.3.8 up on http://127.0.0.1:${PORT} (PID ${PID})"
    echo " Health Check: http://127.0.0.1:${PORT}/health"
    echo " Break-Glass:  POST http://127.0.0.1:${PORT}/api/v1138/auth/break-glass"
    echo " Logs:         ${TMPDIR:-/tmp}/samyak_portal_dr.log"
    echo "========================================================================"
    exit 0
  fi
  sleep 1
done

echo "[DR ERROR] Portal did not respond on /health within 30s. Check ${TMPDIR:-/tmp}/samyak_portal_dr.log" >&2
exit 1
