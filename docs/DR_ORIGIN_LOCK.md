# Samyak One Portal v11.3.8 — Zero-Trust Origin Lock, Break-Glass CMD Login & Off-Google DR Runbook

This runbook covers the 3 Zero-Trust & Disaster Recovery defenses shipped in **v11.3.8**:
1. **Cloudflare Zero-Trust Origin Lock** (blocks direct `*.a.run.app` bypass hits with HTTP `403`, keeps `GET /health` `<100ms` & exempt).
2. **Break-Glass Emergency CMD Login** (`POST /api/v1138/auth/break-glass` — works even if Google OAuth is down or locked).
3. **Off-Google AES-256 Encrypted PostgreSQL DR Backups & `<10 min` Standup Anywhere**.

---

## 1. Cloud Run Zero-Trust Origin Lock (Block Direct `*.a.run.app` Bypass)

### How It Works
- Implemented in `portal/server/samyak_v1138_zero_trust_breakglass_dr_engine.js` and mounted globally at the top of `portal/server/index.js` right after `compression()` + the `<100ms` `/health` fast-path.
- Controlled by env var **`CF_ORIGIN_SECRET`**:
  - **Unset** (local dev / pre-arm): fail-open so local development and existing rollout stay uninterrupted.
  - **Set** (production armed): requires HTTP header **`X-Samyak-Origin-Key`** matching `CF_ORIGIN_SECRET` via constant-time `crypto.timingSafeEqual`. Direct hits to `https://samyak-portal-v3-o2sib3unyq-el.a.run.app` without the header return **`HTTP 403`** (`code: "ORIGIN_LOCK_403"`).
  - **`GET /health` and `HEAD /health` are ALWAYS exempt** so Cloud Run liveness probes remain `200 OK` in `<100ms`.

### Step A — Generate a 256-Bit Origin Secret
```bash
export CF_ORIGIN_SECRET="$(openssl rand -hex 32)"
echo "Save securely in 1Password/Bitwarden: $CF_ORIGIN_SECRET"
```

### Step B — Configure Cloudflare Request Header Transform Rule (DO THIS FIRST!)
In **Cloudflare Dashboard → `samyakinfotech.com` → Rules → Transform Rules → Modify Request Header**:
1. Click **Create rule**.
2. **Rule name:** `Samyak Portal Zero-Trust Origin Key`
3. **When incoming requests match → Custom filter expression:**
   - Field: `Hostname`
   - Operator: `equals`
   - Value: `portal.samyakinfotech.com`
   - *(Expression preview: `(http.host eq "portal.samyakinfotech.com")`)*
4. **Then → Modify request header:**
   - Action: **Set static**
   - Header name: `X-Samyak-Origin-Key`
   - Value: `<paste exact CF_ORIGIN_SECRET from Step A>`
5. Click **Deploy** and wait ~15 seconds for Cloudflare edge propagation.

### Step C — Arm `CF_ORIGIN_SECRET` on Cloud Run
```bash
gcloud run services update samyak-portal-v3 \
  --region asia-south1 \
  --project samyak-one-portal \
  --update-env-vars "CF_ORIGIN_SECRET=${CF_ORIGIN_SECRET}"
```

### Step D — Verify Origin Lock Live
```bash
# 1. Direct Cloud Run hit WITHOUT header -> MUST return HTTP 403!
curl -s -o /dev/null -w "direct_root=%{http_code}\n" \
  https://samyak-portal-v3-o2sib3unyq-el.a.run.app/api/v70/bootstrap

# 2. Cloud Run /health probe WITHOUT header -> MUST return HTTP 200 (<100ms)!
curl -s -o /dev/null -w "health=%{http_code} total=%{time_total}s\n" \
  https://samyak-portal-v3-o2sib3unyq-el.a.run.app/health

# 3. Custom domain via Cloudflare (auto-injects X-Samyak-Origin-Key) -> MUST return HTTP 200!
curl -s -o /dev/null -w "cloudflare_domain=%{http_code}\n" \
  https://portal.samyakinfotech.com/
```

---

## 2. Break-Glass Emergency CMD Login (Independent of Google OAuth)

- **Endpoint:** `POST /api/v1138/auth/break-glass` (Verify: `GET /api/v1138/auth/break-glass/verify`)
- **Strict Locks:**
  - Allowed ONLY for **`mmittal2000@gmail.com`** (`HTTP 403` for all other emails).
  - Rate-limited per IP: **max 5 failed attempts per 15 minutes**, followed by an automatic **1-hour (60-minute) IP lockout** (`HTTP 429`) + write to `security_audit_logs`.
  - Issues a **2-hour HMAC-SHA256 signed `HttpOnly; Secure; SameSite=Strict` cookie** (`smyk_bg_cmd_v1138`) completely independent of Google Sign-In.
  - Only usable when `GOOGLE_OAUTH_DOWN=1`, `CMD_EMERGENCY_MODE=1`, Admin Emergency Mode toggle is ON, or `googleOauthUnreachable: true` is declared.

### Generate Offline `scrypt` Hash & Optional TOTP Secret
```bash
node -e "
const m = require('./portal/server/samyak_v1138_zero_trust_breakglass_dr_engine');
console.log('CMD_BREAK_GLASS_HASH=' + m.hashBreakGlassPassphraseScrypt('REPLACE_WITH_STRONG_CMD_PASSPHRASE'));
"
# Optional 2FA Base32 TOTP secret (add into Google Authenticator / Authy / Bitwarden):
# CMD_BREAK_GLASS_TOTP_SECRET=JBSWY3DPEHPK3PXP...
```

### Arm on Cloud Run
```bash
gcloud run services update samyak-portal-v3 \
  --region asia-south1 \
  --project samyak-one-portal \
  --update-env-vars "CMD_BREAK_GLASS_HASH=${CMD_BREAK_GLASS_HASH},CMD_BREAK_GLASS_TOTP_SECRET=${CMD_BREAK_GLASS_TOTP_SECRET}"
```

### Emergency Login Call (When Google OAuth Is Down)
```bash
curl -s -c /tmp/cmd_bg.cookies -X POST https://portal.samyakinfotech.com/api/v1138/auth/break-glass \
  -H "Content-Type: application/json" \
  -d '{"email":"mmittal2000@gmail.com","passphrase":"<PASS>","totp":"<6-DIGIT>","googleOauthUnreachable":true,"reason":"Google OAuth outage"}'
```

---

## 3. Off-Google Encrypted PostgreSQL DR Backup & `<10 Min` Standup Anywhere

### Nightly Encrypted Snapshot (Cloudflare R2 + Local iMac DR Vault)
```bash
export DATABASE_URL="postgres://..."
export BACKUP_ENCRYPTION_KEY="$(openssl rand -base64 32)" # Save offline!
export R2_ENDPOINT_URL="https://<cloudflare-account-id>.r2.cloudflarestorage.com"
export R2_BUCKET="samyak-dr-vault"
export AWS_ACCESS_KEY_ID="<r2-access-key>"
export AWS_SECRET_ACCESS_KEY="<r2-secret-key>"
export LOCAL_DR_DIR="$HOME/SamyakDRBackups"
export PORTAL_URL="https://portal.samyakinfotech.com"

./scripts/dr_off_google_backup.sh
```
Every run automatically:
1. Executes `pg_dump --no-owner --no-acl`.
2. Compresses with `zstd` (or `gzip` fallback).
3. Encrypts with OpenSSL `aes-256-cbc -pbkdf2 -iter 100000`.
4. Performs a **mandatory round-trip decrypt + decompress SHA-256 checksum verification** (aborts and removes corrupt files on any mismatch).
5. Uploads to **Cloudflare R2** AND keeps the latest 30 snapshots on the local iMac DR folder, recording the verified receipt via `POST /api/v1138/admin/dr-status`.

### Stand Up on Any Fresh Linux / VPS / Render / Railway Instance in `<10 Minutes`
```bash
git clone https://github.com/mmittal2000/SamyakUnifiedRepo.git && cd SamyakUnifiedRepo
DATABASE_URL="postgres://user:pass@new-pg-host:5432/samyak" \
BACKUP_ENCRYPTION_KEY="<your-key>" \
DR_SNAPSHOT_FILE="s3://samyak-dr-vault/samyak-dr/SMYK-DR-YYYYMMDD_HHMMSSZ.sql.zst.enc" \
R2_ENDPOINT_URL="https://<acct>.r2.cloudflarestorage.com" \
CMD_BREAK_GLASS_HASH="<your-scrypt-hash>" \
GOOGLE_OAUTH_DOWN=1 \
./scripts/dr_standup_anywhere.sh
```

---

## 4. Governed Rules in `portal_rules_registry` (v10.9.8)
All three defenses are registered as `is_cmd_locked: true` rules in `Admin → Rules & Automations`:
- `ZERO_TRUST_CF_ORIGIN_LOCK`
- `CMD_BREAK_GLASS_AUTH_LOCK`
- `OFF_GOOGLE_DR_ENCRYPTED_BACKUP`
