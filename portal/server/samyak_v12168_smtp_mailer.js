'use strict';
/**
 * v12.1.68 (Gate 187) — minimal SMTP sender for Zoho Mail (implicit TLS, AUTH LOGIN), no extra npm package.
 * Used by samyak_v12138_direct_google_mail_helper.sendViaResendOrSendGridV12138 when ZOHO_SMTP_USER + ZOHO_SMTP_PASS
 * are set on Cloud Run (as secrets). Host defaults to smtp.zoho.in:465 (India data centre); override with ZOHO_SMTP_HOST /
 * ZOHO_SMTP_PORT. From address = ZOHO_SMTP_FROM or the SMTP user. Secret values are never logged.
 */
const tls = require('tls');

function cleanStr(v) { return v == null ? '' : String(v).trim(); }

function zohoConfigV12168(env) {
  const e = env || process.env;
  const user = cleanStr(e.ZOHO_SMTP_USER);
  const pass = cleanStr(e.ZOHO_SMTP_PASS);
  if (!user || !pass) return null;
  return {
    host: cleanStr(e.ZOHO_SMTP_HOST) || 'smtp.zoho.in',
    port: Number(e.ZOHO_SMTP_PORT) || 465,
    user,
    pass,
    from: cleanStr(e.ZOHO_SMTP_FROM) || user
  };
}

/** RFC 5322 message (plain text, UTF-8, base64 body so Hindi / ₹ survive any relay). Pure. */
function buildMimeV12168({ from, to, subject, text, date, messageId }) {
  const enc = (s) => `=?UTF-8?B?${Buffer.from(String(s || ''), 'utf8').toString('base64')}?=`;
  const body = Buffer.from(String(text || ''), 'utf8').toString('base64').replace(/(.{76})/g, '$1\r\n');
  return [
    `From: Samyak One Portal <${from}>`,
    `To: ${to.join(', ')}`,
    `Subject: ${enc(subject)}`,
    `Date: ${(date || new Date()).toUTCString()}`,
    `Message-ID: <${messageId || `${Date.now()}.${Math.random().toString(36).slice(2)}@samyak-portal`}>`,
    'MIME-Version: 1.0',
    'Content-Type: text/plain; charset=UTF-8',
    'Content-Transfer-Encoding: base64',
    '',
    body,
    ''
  ].join('\r\n');
}

/** Dot-stuffing for the DATA phase. Pure. */
function dotStuffV12168(msg) { return String(msg).replace(/\r?\n/g, '\r\n').replace(/^\./gm, '..'); }

function sendViaZohoSmtpV12168({ toList, subject, textBody }, opts = {}) {
  const cfg = opts.config || zohoConfigV12168();
  if (!cfg) return Promise.resolve({ sent: false, gateway: '' });
  const to = (toList || []).map(cleanStr).filter((x) => /@/.test(x));
  if (!to.length) return Promise.resolve({ sent: false, gateway: 'zoho-smtp', error: 'no recipients' });
  const timeoutMs = Number(opts.timeoutMs) || 9000;
  return new Promise((resolve) => {
    let done = false;
    const finish = (r) => { if (done) return; done = true; try { sock.end(); } catch (_e) { /* closed */ } resolve(r); };
    const sock = (opts.connect || tls.connect)({ host: cfg.host, port: cfg.port, servername: cfg.host });
    sock.setTimeout(timeoutMs, () => finish({ sent: false, gateway: 'zoho-smtp', error: 'timeout' }));
    sock.on('error', (e) => finish({ sent: false, gateway: 'zoho-smtp', error: cleanStr(e && e.code) || 'error' }));
    const steps = [
      { expect: 220, send: 'EHLO samyak-portal' },
      { expect: 250, send: 'AUTH LOGIN' },
      { expect: 334, send: Buffer.from(cfg.user).toString('base64') },
      { expect: 334, send: Buffer.from(cfg.pass).toString('base64') },
      { expect: 235, send: `MAIL FROM:<${cfg.from}>` }
    ];
    to.forEach((r) => steps.push({ expect: 250, send: `RCPT TO:<${r}>` }));
    steps.push({ expect: 250, send: 'DATA' });
    steps.push({ expect: 354, send: `${dotStuffV12168(buildMimeV12168({ from: cfg.from, to, subject, text: textBody }))}\r\n.` });
    steps.push({ expect: 250, send: 'QUIT', last: true });
    let buf = '';
    let i = 0;
    sock.on('data', (chunk) => {
      buf += chunk.toString('utf8');
      // Wait for the final line of a (possibly multi-line) reply: "250 ok" not "250-…".
      const lines = buf.split('\r\n').filter(Boolean);
      const lastLine = lines[lines.length - 1] || '';
      if (!/^\d{3} /.test(lastLine) || !buf.endsWith('\r\n')) return;
      const code = Number(lastLine.slice(0, 3));
      buf = '';
      const step = steps[i];
      if (!step) return;
      if (code !== step.expect) return finish({ sent: false, gateway: 'zoho-smtp', error: `smtp ${code} at step ${i}` });
      sock.write(`${step.send}\r\n`);
      if (step.last) return finish({ sent: true, gateway: 'zoho-smtp' });
      i += 1;
    });
  });
}

module.exports = { zohoConfigV12168, buildMimeV12168, dotStuffV12168, sendViaZohoSmtpV12168 };
