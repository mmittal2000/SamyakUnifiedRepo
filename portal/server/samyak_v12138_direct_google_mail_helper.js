/* ============================================================================
 * SAMYAK ONE PORTAL v12.1.38 — DIRECT NODE GOOGLE SHEETS & MAIL ESCALATION
 * Replaces all GAS @352 RPC calls for Dash!I1:J8 telemetry & escalation mail.
 * Zero dependency on clasp deploy or GAS @352 OAuth tokens.
 * ============================================================================ */
'use strict';

const http = require('http');
const https = require('https');
const crypto = require('crypto');

const STUDENT_SHEET_ID_V12138 = process.env.STUDENT_SHEET_ID || '1uq7opKw-JjoK9us7ucRD4d5N4OSJv4iHDvTjv6FY-Q0';
const COMPUTE_SA_EMAIL_V12138 = '115631417148-compute@developer.gserviceaccount.com';

function cleanStr(v) {
  return v == null ? '' : String(v).trim();
}
function cleanLow(v) {
  return cleanStr(v).toLowerCase();
}

function httpRequestJsonV12138(urlStr, opts = {}) {
  return new Promise((resolve, reject) => {
    const u = new URL(urlStr);
    const mod = u.protocol === 'https:' ? https : http;
    const payload = opts.body ? (typeof opts.body === 'string' ? opts.body : JSON.stringify(opts.body)) : null;
    const headers = Object.assign({}, opts.headers || {});
    if (payload && !headers['Content-Type']) headers['Content-Type'] = 'application/json';
    if (payload && !headers['Content-Length']) headers['Content-Length'] = Buffer.byteLength(payload);
    const req = mod.request(
      {
        hostname: u.hostname,
        port: u.port || (u.protocol === 'https:' ? 443 : 80),
        path: u.pathname + u.search,
        method: opts.method || 'GET',
        headers,
        timeout: opts.timeoutMs || 6500
      },
      (res) => {
        const chunks = [];
        res.on('data', (c) => chunks.push(c));
        res.on('end', () => {
          const raw = Buffer.concat(chunks).toString('utf8');
          let parsed = null;
          try { parsed = JSON.parse(raw); } catch (_e) {}
          resolve({ status: res.statusCode || 0, body: parsed, raw });
        });
      }
    );
    req.on('timeout', () => { req.destroy(new Error('HTTP_TIMEOUT')); });
    req.on('error', reject);
    if (payload) req.write(payload);
    req.end();
  });
}

async function getGoogleSaTokenDirectV12138() {
  const saJsonRaw = cleanStr(process.env.GOOGLE_SERVICE_ACCOUNT_JSON);
  if (saJsonRaw) {
    try {
      const sa = JSON.parse(saJsonRaw);
      if (sa.client_email && sa.private_key) {
        const iat = Math.floor(Date.now() / 1000);
        const hdr = Buffer.from(JSON.stringify({ alg: 'RS256', typ: 'JWT' })).toString('base64url');
        const clm = Buffer.from(JSON.stringify({
          iss: sa.client_email,
          scope: 'https://www.googleapis.com/auth/spreadsheets https://www.googleapis.com/auth/gmail.send',
          aud: 'https://oauth2.googleapis.com/token',
          iat,
          exp: iat + 3600
        })).toString('base64url');
        const signer = crypto.createSign('RSA-SHA256');
        signer.update(`${hdr}.${clm}`);
        const sig = signer.sign(sa.private_key, 'base64url');
        const body = `grant_type=urn%3Aietf%3Aparams%3Aoauth%3Agrant-type%3Ajwt-bearer&assertion=${hdr}.${clm}.${sig}`;
        const tokRes = await httpRequestJsonV12138('https://oauth2.googleapis.com/token', {
          method: 'POST',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
          body
        });
        if (tokRes.status === 200 && tokRes.body && tokRes.body.access_token) {
          return { ok: true, token: tokRes.body.access_token, source: 'sa_json_env', email: sa.client_email };
        }
      }
    } catch (_eSa) {}
  }

  // Fallback: Cloud Run GCE metadata server
  try {
    const r = await httpRequestJsonV12138(
      'http://metadata.google.internal/computeMetadata/v1/instance/service-accounts/default/token',
      { headers: { 'Metadata-Flavor': 'Google' }, timeoutMs: 2500 }
    );
    if (r.status === 200 && r.body && r.body.access_token) {
      return { ok: true, token: r.body.access_token, source: 'gcp_metadata', email: COMPUTE_SA_EMAIL_V12138 };
    }
  } catch (_eMeta) {}

  return { ok: false, error: 'NO_GOOGLE_TOKEN_LOCAL_DEV', sa: COMPUTE_SA_EMAIL_V12138 };
}

async function writeStudentSheetDashTelemetryDirectV12138(rows = []) {
  const safeRows = Array.isArray(rows) ? rows.slice(0, 8) : [];
  if (!safeRows.length) return { ok: false, error: 'NO_ROWS' };

  const auth = await getGoogleSaTokenDirectV12138();
  if (!auth.ok) {
    return { ok: false, gateway: 'direct-sheets-v4', skipped: auth.error, sa: auth.sa };
  }

  const endRow = Math.max(1, safeRows.length);
  const range = `Dash!I1:J${endRow}`;
  const url = `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(STUDENT_SHEET_ID_V12138)}/values/${encodeURIComponent(range)}?valueInputOption=USER_ENTERED`;
  const r = await httpRequestJsonV12138(url, {
    method: 'PUT',
    headers: { Authorization: `Bearer ${auth.token}` },
    body: { range, majorDimension: 'ROWS', values: safeRows },
    timeoutMs: 8000
  });

  if (r.status >= 200 && r.status < 300) {
    return {
      ok: true,
      gateway: 'direct-sheets-v4',
      tokenSource: auth.source,
      updatedRange: (r.body && r.body.updatedRange) || range,
      updatedCells: (r.body && r.body.updatedCells) || safeRows.length * 2
    };
  }

  const errMsg = cleanStr((r.body && r.body.error && r.body.error.message) || r.raw || `HTTP_${r.status}`).slice(0, 220);
  return {
    ok: false,
    gateway: 'direct-sheets-v4',
    status: r.status,
    needsSaShare: r.status === 403,
    sa: auth.email || COMPUTE_SA_EMAIL_V12138,
    error: errMsg
  };
}

/** v12.1.68: true when any outbound mail service is configured (Resend, Zoho SMTP or SendGrid). Names only — never values. */
function mailGatewayConfiguredV12138(env) {
  const e = env || process.env;
  return Boolean(cleanStr(e.RESEND_API_KEY) || (cleanStr(e.ZOHO_SMTP_USER) && cleanStr(e.ZOHO_SMTP_PASS)) || cleanStr(e.SENDGRID_API_KEY));
}

async function sendViaResendOrSendGridV12138({ toList, subject, textBody }) {
  const resendKey = cleanStr(process.env.RESEND_API_KEY);
  if (resendKey) {
    try {
      const from = cleanStr(process.env.RESEND_FROM_EMAIL) || 'Samyak One Portal <alerts@samyakinfotech.com>';
      const r = await httpRequestJsonV12138('https://api.resend.com/emails', {
        method: 'POST',
        headers: { Authorization: `Bearer ${resendKey}` },
        body: { from, to: toList, subject, text: textBody },
        timeoutMs: 6500
      });
      if (r.status >= 200 && r.status < 300) {
        return { sent: true, gateway: 'resend-api' };
      }
    } catch (_eRe) {}
  }

  // v12.1.68: Zoho Mail SMTP (ZOHO_SMTP_USER + ZOHO_SMTP_PASS secrets) — tried after Resend, before SendGrid.
  try {
    const zoho = require('./samyak_v12168_smtp_mailer');
    if (zoho.zohoConfigV12168()) {
      const z = await zoho.sendViaZohoSmtpV12168({ toList, subject, textBody });
      if (z && z.sent) return { sent: true, gateway: 'zoho-smtp' };
    }
  } catch (_eZo) {}

  const sgKey = cleanStr(process.env.SENDGRID_API_KEY);
  if (sgKey) {
    try {
      const fromEmail = cleanStr(process.env.SENDGRID_FROM_EMAIL) || 'alerts@samyakinfotech.com';
      const r = await httpRequestJsonV12138('https://api.sendgrid.com/v3/mail/send', {
        method: 'POST',
        headers: { Authorization: `Bearer ${sgKey}` },
        body: {
          personalizations: [{ to: toList.map((email) => ({ email })) }],
          from: { email: fromEmail, name: 'Samyak One Portal' },
          subject,
          content: [{ type: 'text/plain', value: textBody }]
        },
        timeoutMs: 6500
      });
      if (r.status >= 200 && r.status < 300) {
        return { sent: true, gateway: 'sendgrid-api' };
      }
    } catch (_eSg) {}
  }

  return { sent: false, gateway: '' };
}

async function sendEscalationAlertDirectV12138(pool, info = {}) {
  const recips = Array.isArray(info.recipients)
    ? info.recipients.map(cleanLow).filter((e) => /@/.test(e))
    : String(info.to || '').split(',').map(cleanLow).filter((e) => /@/.test(e));

  const subject = cleanStr(info.subject || '[Samyak Portal] Escalation Alert');
  const body = cleanStr(info.body || info.reason || 'Unresolvable form requires admin review.');
  let sent = false;
  let gateway = 'pg-ticket-fallback';

  if (recips.length) {
    const mailOut = await sendViaResendOrSendGridV12138({ toList: recips, subject, textBody: body }).catch(() => ({ sent: false }));
    if (mailOut && mailOut.sent) {
      sent = true;
      gateway = mailOut.gateway;
    }
  }

  // Always create/upsert a P1 urgent_4h PG ticket inside unified helpdesk so zero escalations disappear
  if (pool && typeof pool.query === 'function') {
    const formId = cleanStr(info.formId || 'UNKNOWN');
    const escTicketId = `TKT-ESC-${crypto.createHash('sha1').update(formId).digest('hex').slice(0, 8).toUpperCase()}`;
    const branch = cleanStr(info.branch || 'Head Office').slice(0, 120);
    const assignees = Array.from(new Set(recips.concat(['mmittal2000@gmail.com', 'monikasain223@gmail.com']))).slice(0, 10);
    await pool.query(
      `INSERT INTO samyak_v1219_tickets
        (ticket_id, source_surface, category, urgency, branch, title, description,
         reporter_name, reporter_email, assigned_to_emails, assigned_to_roles, status, created_at, updated_at)
       VALUES ($1, 'portal', 'portal', 'urgent_4h', $2, $3, $4, 'Zero-Hold Escalation', $5, $6::text[], $7::text[], 'OPEN', NOW(), NOW())
       ON CONFLICT (ticket_id) DO UPDATE
         SET description = EXCLUDED.description, updated_at = NOW()`,
      [
        escTicketId,
        branch,
        `P1 Form Escalation: ${formId}`.slice(0, 180),
        body.slice(0, 2000),
        cleanLow(info.submitterEmail || 'system@samyakinfotech.com'),
        assignees,
        ['CMD', 'SUB_ADMIN', 'ACCOUNTS']
      ]
    ).catch(() => {});
  }

  return { ok: true, sent, gateway, recipients: recips };
}

module.exports = {
  STUDENT_SHEET_ID_V12138,
  COMPUTE_SA_EMAIL_V12138,
  getGoogleSaTokenDirectV12138,
  writeStudentSheetDashTelemetryDirectV12138,
  sendEscalationAlertDirectV12138,
  sendViaResendOrSendGridV12138, // v12.1.57 11 AM digest e-mail (only when SAMYAK_V12157_DIGEST_EMAIL=1)
  mailGatewayConfiguredV12138 // v12.1.68 Resend / Zoho SMTP / SendGrid
};
