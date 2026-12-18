// Local TEST COPY for the release-rule coverage robot. Env values come from the live service JSON and are never printed.
// - DB: live Cloud SQL via the local proxy with default_transaction_read_only=on (no row can be written); no workers; no boot DDL.
// - No outside world: WhatsApp / Meta / Bolna / Razorpay / migration credentials removed; Google ADC pointed at a missing file.
// - Night Curfew window treated as closed IN THIS PROCESS ONLY (repo code and live service unchanged), so night roles can be walked.
const fs = require('fs'); const path = require('path'); const Module = require('module');
const PORTAL = process.argv[2]; const PORT = process.argv[3] || '8094';
const d = JSON.parse(fs.readFileSync(process.env.SVC_JSON, 'utf8'));
for (const e of d.spec.template.spec.containers[0].env || []) if (e.value != null) process.env[e.name] = e.value;
for (const k of Object.keys(process.env)) if (/^(BOLNA_|META_|WA_|WHATSAPP_|RAZORPAY_|MERITTO_|MIGRATION_SECRET|GCS_VAULT_BUCKET|RESEND_|SENDGRID_|ZOHO_|TWILIO_|EXOTEL_)/.test(k)) delete process.env[k];
process.env.GOOGLE_APPLICATION_CREDENTIALS = '/nonexistent/robot-no-google.json';
const u = new URL(process.env.DATABASE_URL.replace(/^postgres(ql)?:\/\//, 'http://'));
u.host = '127.0.0.1:' + (process.env.PGPORT_LOCAL || '5433'); u.search = '';
u.searchParams.set('sslmode', 'disable'); u.searchParams.set('options', '-c default_transaction_read_only=on');
process.env.DATABASE_URL = u.toString().replace(/^http:\/\//, 'postgresql://');
Object.assign(process.env, { PORT, DISABLE_BG_WORKERS: '1', SAMYAK_V12168_WORKERS: 'OFF', SAMYAK_V12173_SCHEMA: 'OFF', PG_POOL_MAX: '20' });
for (const k of ['CF_ORIGIN_SECRET', 'K_SERVICE', 'K_REVISION', 'K_CONFIGURATION']) delete process.env[k];
const orig = Module.prototype._compile;
Module.prototype._compile = function (content, filename) {
  if (filename.endsWith('samyak_v12137_platform_engine.js')) {
    const needle = 'function isInCurfewWindowV12137(cfg, hour) {';
    if (!content.includes(needle)) throw new Error('curfew hook needle missing');
    content = content.replace(needle, needle + ' if (hour == null) return false;');
  }
  return orig.call(this, content, filename);
};
process.chdir(PORTAL);
require(path.join(PORTAL, 'server', 'index.js'));
