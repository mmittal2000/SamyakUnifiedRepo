#!/usr/bin/env bash
# ==============================================================================
# Samyak One Portal v11.3.8 — Off-Google Encrypted PostgreSQL DR Snapshot Export
# ==============================================================================
# Runs `pg_dump --no-owner --no-acl`, compresses with `zstd` (fallback `gzip`),
# encrypts with AES-256-CBC (PBKDF2), verifies restore checksum via full
# round-trip decrypt+decompress SHA-256 comparison, and stores into:
#   - Cloudflare R2 / S3-compatible off-Google bucket (if R2_BUCKET & R2_ENDPOINT_URL set)
#   - Local iMac DR folder (LOCAL_DR_DIR, default: ~/SamyakDRBackups)
#
# Required env vars:
#   DATABASE_URL           PostgreSQL connection URI
#   BACKUP_ENCRYPTION_KEY  Strong >= 16-char AES-256 passphrase
#
# Optional env vars:
#   LOCAL_DR_DIR           Local DR vault folder (default: $HOME/SamyakDRBackups)
#   R2_ENDPOINT_URL        Cloudflare R2 S3 endpoint (e.g. https://<acct>.r2.cloudflarestorage.com)
#   R2_BUCKET              Cloudflare R2 bucket name (e.g. samyak-dr-vault)
#   AWS_ACCESS_KEY_ID / AWS_SECRET_ACCESS_KEY  R2 API token credentials
#   PORTAL_URL             Optional portal URL to record snapshot receipt (e.g. https://portal.samyakinfotech.com)
#   CF_ORIGIN_SECRET       Optional header if posting receipt directly
#   DR_DRY_RUN_SQL_FILE    Optional SQL file path to test encrypt/verify without live pg_dump
# ==============================================================================
set -euo pipefail

if [[ -z "${BACKUP_ENCRYPTION_KEY:-}" ]] || [[ ${#BACKUP_ENCRYPTION_KEY} -lt 12 ]]; then
  echo "[DR ERROR] BACKUP_ENCRYPTION_KEY must be set (>= 12 chars)." >&2
  exit 1
fi

TS_UTC="$(date -u +%Y%m%d_%H%M%SZ)"
SNAP_ID="SMYK-DR-${TS_UTC}"
LOCAL_DR_DIR="${LOCAL_DR_DIR:-${HOME}/SamyakDRBackups}"
WORK_DIR="$(mktemp -d "${TMPDIR:-/tmp}/samyak_dr_${TS_UTC}_XXXXXX")"
trap 'rm -rf "${WORK_DIR}"' EXIT

mkdir -p "${LOCAL_DR_DIR}"

sha256_file() {
  if command -v sha256sum >/dev/null 2>&1; then
    sha256sum "$1" | awk '{print $1}'
  else
    shasum -a 256 "$1" | awk '{print $1}'
  fi
}

RAW_SQL="${WORK_DIR}/${SNAP_ID}.sql"
if [[ -n "${DR_DRY_RUN_SQL_FILE:-}" ]] && [[ -f "${DR_DRY_RUN_SQL_FILE}" ]]; then
  cp "${DR_DRY_RUN_SQL_FILE}" "${RAW_SQL}"
else
  if [[ -z "${DATABASE_URL:-}" ]]; then
    echo "[DR ERROR] DATABASE_URL is required (or pass DR_DRY_RUN_SQL_FILE for offline verification)." >&2
    exit 1
  fi
  echo "[DR] Dumping PostgreSQL (--no-owner --no-acl)..."
  pg_dump --no-owner --no-acl --format=plain "${DATABASE_URL}" > "${RAW_SQL}"
fi

PLAIN_SHA256="$(sha256_file "${RAW_SQL}")"
PLAIN_BYTES="$(wc -c < "${RAW_SQL}" | tr -d ' ')"

if command -v zstd >/dev/null 2>&1; then
  COMP_TOOL="zstd"
  COMP_EXT="sql.zst"
  COMP_FILE="${WORK_DIR}/${SNAP_ID}.${COMP_EXT}"
  zstd -q -6 "${RAW_SQL}" -o "${COMP_FILE}"
else
  COMP_TOOL="gzip"
  COMP_EXT="sql.gz"
  COMP_FILE="${WORK_DIR}/${SNAP_ID}.${COMP_EXT}"
  gzip -6 -c "${RAW_SQL}" > "${COMP_FILE}"
fi

ENC_FILE="${LOCAL_DR_DIR}/${SNAP_ID}.${COMP_EXT}.enc"
MANIFEST_FILE="${LOCAL_DR_DIR}/${SNAP_ID}.manifest.json"

echo "[DR] Encrypting with AES-256-CBC (PBKDF2 100k iter)..."
openssl enc -aes-256-cbc -pbkdf2 -iter 100000 -salt \
  -in "${COMP_FILE}" \
  -out "${ENC_FILE}" \
  -pass env:BACKUP_ENCRYPTION_KEY

ENC_SHA256="$(sha256_file "${ENC_FILE}")"
ENC_BYTES="$(wc -c < "${ENC_FILE}" | tr -d ' ')"

# Mandatory Restore Checksum Verification (round-trip decrypt + decompress + SHA-256 match)
echo "[DR] Verifying encrypted snapshot restore checksum..."
VERIFY_COMP="${WORK_DIR}/verify.${COMP_EXT}"
VERIFY_SQL="${WORK_DIR}/verify.sql"
openssl enc -d -aes-256-cbc -pbkdf2 -iter 100000 \
  -in "${ENC_FILE}" \
  -out "${VERIFY_COMP}" \
  -pass env:BACKUP_ENCRYPTION_KEY

if [[ "${COMP_TOOL}" == "zstd" ]]; then
  zstd -q -d "${VERIFY_COMP}" -o "${VERIFY_SQL}"
else
  gzip -d -c "${VERIFY_COMP}" > "${VERIFY_SQL}"
fi

RESTORED_SHA256="$(sha256_file "${VERIFY_SQL}")"
if [[ "${RESTORED_SHA256}" != "${PLAIN_SHA256}" ]]; then
  echo "[DR FATAL] Restore checksum mismatch! expected=${PLAIN_SHA256} actual=${RESTORED_SHA256}" >&2
  rm -f "${ENC_FILE}"
  exit 2
fi
echo "[DR] Restore checksum VERIFIED 100% (plain_sha256=${PLAIN_SHA256})"

TARGET_DEST="LOCAL_IMAC_DR"
if [[ -n "${R2_BUCKET:-}" ]] && [[ -n "${R2_ENDPOINT_URL:-}" ]]; then
  if command -v aws >/dev/null 2>&1; then
    echo "[DR] Uploading verified encrypted snapshot to Cloudflare R2 (s3://${R2_BUCKET}/samyak-dr/)..."
    aws s3 cp "${ENC_FILE}" "s3://${R2_BUCKET}/samyak-dr/$(basename "${ENC_FILE}")" --endpoint-url "${R2_ENDPOINT_URL}" --only-show-errors
    TARGET_DEST="CLOUDFLARE_R2+LOCAL_IMAC_DR"
  else
    echo "[DR WARN] aws CLI not installed; snapshot saved locally at ${ENC_FILE}." >&2
  fi
fi

cat > "${MANIFEST_FILE}" <<EOF
{
  "snapshotId": "${SNAP_ID}",
  "createdAtUtc": "${TS_UTC}",
  "targetDestination": "${TARGET_DEST}",
  "cipher": "aes-256-cbc-pbkdf2-100k",
  "compression": "${COMP_TOOL}",
  "encryptedFile": "$(basename "${ENC_FILE}")",
  "plainBytes": ${PLAIN_BYTES},
  "encryptedBytes": ${ENC_BYTES},
  "plainSha256": "${PLAIN_SHA256}",
  "artifactSha256": "${ENC_SHA256}",
  "checksumVerified": true
}
EOF

if [[ -n "${R2_BUCKET:-}" ]] && [[ -n "${R2_ENDPOINT_URL:-}" ]] && command -v aws >/dev/null 2>&1; then
  aws s3 cp "${MANIFEST_FILE}" "s3://${R2_BUCKET}/samyak-dr/$(basename "${MANIFEST_FILE}")" --endpoint-url "${R2_ENDPOINT_URL}" --only-show-errors
fi

# Retain last 30 encrypted snapshots locally
ls -1t "${LOCAL_DR_DIR}"/SMYK-DR-*.enc 2>/dev/null | tail -n +31 | xargs -r rm -f || true

# Optional receipt callback to Samyak Portal DR Status ledger
if [[ -n "${PORTAL_URL:-}" ]]; then
  HDR_ARGS=(-H "Content-Type: application/json" -H "x-samyak-real-user: mmittal2000@gmail.com")
  if [[ -n "${CF_ORIGIN_SECRET:-}" ]]; then
    HDR_ARGS+=(-H "X-Samyak-Origin-Key: ${CF_ORIGIN_SECRET}")
  fi
  curl -fsS -X POST "${PORTAL_URL%/}/api/v1138/admin/dr-status" \
    "${HDR_ARGS[@]}" \
    -d "{\"action\":\"record_snapshot\",\"snapshotId\":\"${SNAP_ID}\",\"targetDestination\":\"${TARGET_DEST}\",\"cipher\":\"aes-256-cbc\",\"compression\":\"${COMP_TOOL}\",\"plainSha256\":\"${PLAIN_SHA256}\",\"artifactSha256\":\"${ENC_SHA256}\",\"encryptedBytes\":${ENC_BYTES},\"checksumVerified\":true}" >/dev/null || true
fi

echo "[DR OK] Snapshot ${SNAP_ID} saved & verified -> ${ENC_FILE} (${ENC_BYTES} bytes)"
