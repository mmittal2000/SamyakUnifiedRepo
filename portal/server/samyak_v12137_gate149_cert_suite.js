'use strict';
/**
 * SAMYAK ONE PORTAL — v12.1.37 GATE 149 CERTIFICATION SUITE (local or live)
 *   GATE149_BASE_URL=https://samyak-portal-v3-o2sib3unyq-el.a.run.app CF_ORIGIN_SECRET=... SAMYAK_SANITY_HMAC_SECRET=... node samyak_v12137_gate149_cert_suite.js
 * Tracks: 0 live errors · 1 Kanha clips/stage · 2 Bansuri progress · 3 Razorpay/Other Mode · 4 curfew/device · 5 View As/top bar · 6 zero-hold locks
 */
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');
const { spawnSync } = require('child_process');
const BASE = (process.env.GATE149_BASE_URL || 'http://127.0.0.1:18149').replace(/\/+$/, '');
const CF = process.env.CF_ORIGIN_SECRET || '';
const SAN = process.env.SAMYAK_SANITY_HMAC_SECRET || 'smyk_v540_local_sandbox_sanity_hmac_key_77889900aabbccddeeff';
const IS_LIVE = /run\.app|samyakinfotech\.com/.test(BASE);
const PUBLIC_DIR = path.join(__dirname, '..', 'public');
function tok(email) { const b = Math.floor(Date.now() / 60000); return `SANITY_HMAC_V540:${b}:${crypto.createHmac('sha256', SAN).update(`${email}:${b}`).digest('hex')}`; }
async function req(path, { method = 'GET', cookie = '', body, browser = false, headers = {} } = {}) {
  const h = Object.assign({ 'Content-Type': 'application/json', 'X-Samyak-Origin-Key': CF }, headers);
  if (cookie) h.Cookie = cookie;
  if (browser) { h['Sec-Fetch-Mode'] = 'cors'; h['Sec-Fetch-Site'] = 'same-origin'; h['User-Agent'] = 'Mozilla/5.0 (Macintosh) Chrome/140'; }
  const t0 = Date.now();
  const r = await fetch(BASE + path, { method, headers: h, body: body ? JSON.stringify(body) : undefined });
  const txt = await r.text(); let j = null; try { j = JSON.parse(txt); } catch (_e) {}
  return { status: r.status, j, txt, ms: Date.now() - t0, headers: r.headers };
}
async function mint(email) {
  const r = await fetch(BASE + '/api/auth/gate-session', { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Samyak-Origin-Key': CF, 'x-samyak-sanity-token': tok(email) }, body: JSON.stringify({ email }) });
  const sc = r.headers.getSetCookie ? r.headers.getSetCookie() : [r.headers.get('set-cookie') || ''];
  return (sc.find(c => /^samyak_sid=/.test(c)) || '').split(';')[0];
}
const results = [];
function rec(name, pass, detail) { results.push({ name, pass: !!pass, detail }); console.log(`${pass ? '[PASS]' : '[FAIL]'} ${name} — ${detail}`); }
(async () => {
  const cmd = await mint('mmittal2000@gmail.com');
  const girish = await mint('ggoyal75top@gmail.com');
  const counselor = await mint('gangwalkarishma59@gmail.com');
  rec('mint', !!cmd && !!girish && !!counselor, `cmd=${!!cmd} girish=${!!girish} counselor=${!!counselor}`);

  // Track 6 hard locks (dry-run payloads never reach save because guard rejects first)
  const badId = await req('/api/v735/forms/submit', { method: 'POST', cookie: cmd, body: { formType: 'DUE_RECEIPT', payload: { enrolmentId: '2606-21954', studentName: 'Riya', branch: 'JK - Kathua - Shivpora Lane', paidNowRs: 2000, sanityDryRun: true } } });
  rec('T6 id/name mismatch -> 400', badId.status === 400 && badId.j && badId.j.code === 'STUDENT_ID_NAME_MISMATCH_V12137', `status=${badId.status} code=${badId.j && badId.j.code}`);
  const badCourse = await req('/api/v735/forms/submit', { method: 'POST', cookie: cmd, body: { formType: 'NEW_ADMISSION', payload: { course: 'Quantum Basket Weaving', studentName: 'Probe Sanity', branch: 'RJ - Jaipur - Gopalpura', sanityDryRun: true } } });
  rec('T6 unlisted course -> 400', badCourse.status === 400 && badCourse.j && badCourse.j.code === 'UNLISTED_COURSE_V12137', `status=${badCourse.status} code=${badCourse.j && badCourse.j.code}`);
  const tinyPng = 'data:image/png;base64,' + Buffer.alloc(900, 7).toString('base64');
  const tiny = await req('/api/v735/forms/submit', { method: 'POST', cookie: cmd, body: { formType: 'DUE_RECEIPT', payload: { enrolmentId: '2609-21954', studentName: 'Riya', paymentScreenshotDataUrl: tinyPng, sanityDryRun: true } } });
  rec('T6 <8KB upload -> 400', tiny.status === 400 && tiny.j && tiny.j.code === 'UPLOAD_TOO_SMALL_V12137', `status=${tiny.status} code=${tiny.j && tiny.j.code}`);
  const zh = await req('/api/v12137/forms/zero-hold/status', { cookie: cmd });
  rec('T6 zero-hold status (validationHoldCount === 0)', zh.status === 200 && zh.j && zh.j.validationHoldCount === 0, `holds=${zh.j && zh.j.validationHoldCount} escalations30d=${zh.j && zh.j.escalations30d} canon=${zh.j && zh.j.canonicalCourseCount}`);
  const ts = await req('/api/v12136/truth/status', { cookie: cmd });
  rec('T6 outboxPending30d === 0', !IS_LIVE || (ts.j && ts.j.outboxPending30d === 0), `outboxPending30d=${ts.j && ts.j.outboxPending30d} falseSettled30d=${ts.j && ts.j.falseSettled30d}`);

  // Track 5 View As
  const dirG = await req('/api/v1133/view-as/directory?limit=250', { cookie: girish, browser: true });
  const dirStaff = (dirG.j && dirG.j.staffDirectory) || [];
  rec('T5 Girish directory partner-only', dirG.status === 200 && dirStaff.length > 0, `status=${dirG.status} staff=${dirStaff.length} presets=${((dirG.j && dirG.j.presets) || []).map(p => p.id).join(',')}`);
  const pTarget = dirStaff[0] && dirStaff[0].email;
  const pv1 = pTarget ? await req('/api/v1133/view-as/preview', { method: 'POST', cookie: girish, browser: true, body: { targetEmail: pTarget, viewAsRole: 'Partner' } }) : { status: 0 };
  rec('T5 Girish -> Partner target 200', pv1.status === 200, `target=${pTarget} status=${pv1.status}`);
  const pv2 = await req('/api/v1133/view-as/preview', { method: 'POST', cookie: girish, browser: true, body: { targetEmail: 'mmittal2000@gmail.com' } });
  const pv3 = await req('/api/v1133/view-as/preview', { method: 'POST', cookie: girish, browser: true, body: { targetEmail: 'gangwalkarishma59@gmail.com', viewAsRole: 'Counselor' } });
  const pv4 = await req('/api/v1133/view-as/preview', { method: 'POST', cookie: girish, browser: true, body: { targetEmail: 'rklodi95@gmail.com' } });
  rec('T5 Girish -> CMD/BO/HR 403', pv2.status === 403 && pv3.status === 403 && pv4.status === 403, `cmd=${pv2.status} brandOwned=${pv3.status} hr=${pv4.status}`);
  const spoof = await req('/api/v1133/view-as/directory', { browser: true, headers: { 'x-samyak-real-user': 'mmittal2000@gmail.com', 'X-Samyak-Origin-Key': '' } });
  rec('T5 header spoof blocked', spoof.status === 403 || spoof.status === 401, `status=${spoof.status}`);

  // Track 4 curfew + platform config
  const cs = await req('/api/v12137/platform/curfew-status', { cookie: cmd, browser: true });
  rec('T4 curfew status', cs.status === 200, JSON.stringify(cs.j));
  const cnsHome = await req('/api/v12137/progress/me', { cookie: counselor, browser: true });
  rec('T4 counselor during curfew window', cs.j && cs.j.inWindow ? (cnsHome.status === 403 && cnsHome.j && cnsHome.j.code === 'NIGHT_CURFEW') : cnsHome.status === 200, `inWindow=${cs.j && cs.j.inWindow} status=${cnsHome.status} code=${cnsHome.j && cnsHome.j.code}`);
  const cfg = await req('/api/v12137/platform/config', { cookie: cmd, browser: true });
  rec('T4 admin config (CMD)', cfg.status === 200 && cfg.j && cfg.j.config && cfg.j.config.curfew, `status=${cfg.status}`);
  const cfgC = await req('/api/v12137/platform/config', { cookie: counselor, browser: true, headers: {} });
  rec('T4 admin config blocked for counselor', cfgC.status === 403, `status=${cfgC.status}`);

  // Track 2 progress (CMD exempt from curfew)
  const pr = await req('/api/v12137/progress/me', { cookie: cmd, browser: true });
  rec('T2 progress drawer API', pr.status === 200 && pr.j && pr.j.today && Array.isArray(pr.j.milestones) && pr.j.milestones.length === 4, `status=${pr.status} today=${JSON.stringify(pr.j && pr.j.today && { t: pr.j.today.total, d: pr.j.today.done, p: pr.j.today.pct })} ms=${pr.ms}`);

  // Track 3 pay
  const pc = await req('/api/v12137/pay/config', { cookie: cmd, browser: true });
  rec('T3 pay config', pc.status === 200 && pc.j && pc.j.digitalFeeReceiptGenerator === 'PAUSED', `checkoutReady=${pc.j && pc.j.checkoutReady} live=${pc.j && pc.j.isLiveKey}`);
  const rg = await req('/api/v12132/receipts/generate', { method: 'POST', cookie: cmd, body: { amountRs: 1000 } });
  rec('T3 Digital Fee Receipt still 403', rg.status === 403, `status=${rg.status}`);
  const badSig = await req('/api/v12137/pay/verify', { method: 'POST', cookie: cmd, browser: true, body: { razorpay_order_id: 'order_FAKE', razorpay_payment_id: 'pay_FAKE', razorpay_signature: 'a'.repeat(64) } });
  rec('T3 forged signature rejected', badSig.status === 400 || badSig.status === 503, `status=${badSig.status} code=${badSig.j && badSig.j.code}`);

  // Courses + assets
  const cc = await req('/api/v12137/courses/canonical');
  rec('T6 canonical courses list', cc.status === 200 && cc.j && cc.j.count >= 350, `count=${cc.j && cc.j.count}`);
  const clip = await fetch(BASE + '/assets/kanha/opt/radha-krishna-blessing.mp4?v=12137', { method: 'HEAD', headers: { 'X-Samyak-Origin-Key': CF } });
  rec('T1 clip immutable cache', clip.status === 200 && /immutable/.test(clip.headers.get('cache-control') || ''), `status=${clip.status} cc=${clip.headers.get('cache-control')} len=${clip.headers.get('content-length')}`);
  const js = await fetch(BASE + '/portal-cdn/v260/samyak-v12137-platform.js?v=12137');
  rec('T1-6 platform JS served', js.status === 200, `status=${js.status}`);
  const sfp = await req('/api/health/student-fee-parity', { cookie: cmd });
  rec('T0 student-fee-parity never 500', sfp.status === 200 || sfp.status === 503, `status=${sfp.status} drifted=${sfp.j && sfp.j.driftedCount} stale=${sfp.j && sfp.j.staleSnapshot}`);

  // Track 1: clip encoding (faststart moov-before-mdat, <= 700 KB) + JS budget
  const clips = ['radha-krishna-blessing', 'radha-krishna-diya', 'kanha-celebrate', 'kanha-makkhan-chori', 'kanha-asura-vadh', 'kanha-sacred-gift', 'kanha-sarathi-guide'];
  const clipInfo = clips.map(n => {
    const buf = fs.readFileSync(path.join(PUBLIC_DIR, 'assets', 'kanha', 'opt', n + '.mp4'));
    const moov = buf.indexOf('moov'); const mdat = buf.indexOf('mdat');
    return { n, kb: Math.round(buf.length / 1024), faststart: moov > 0 && mdat > 0 && moov < mdat };
  });
  rec('T1 7 clips <= 700 KB + faststart', clipInfo.every(c => c.kb <= 700 && c.faststart), clipInfo.map(c => `${c.n}:${c.kb}KB${c.faststart ? '' : '(NO-FASTSTART)'}`).join(' '));
  const plat = fs.readFileSync(path.join(PUBLIC_DIR, 'portal-cdn', 'v260', 'samyak-v12137-platform.js'), 'utf8');
  rec('T1 dual-buffered masked stage, muted, no auto audio', /mask-image:radial-gradient/.test(plat) && (plat.match(/<video muted playsinline loop/g) || []).length === 2 && !/speechSynthesis|new Audio\(/.test(plat), 'stage=2 buffers, radial mask, muted, zero TTS');
  const html = await fetch(BASE + '/', { headers: { 'X-Samyak-Origin-Key': CF } }).then(r => r.text()).catch(() => '');
  const scriptSrcs = Array.from(html.matchAll(/<script[^>]+src="(\/portal-cdn\/[^"]+\.js)[^"]*"/g)).map(m => m[1].split('?')[0]);
  let gzTotal = 0;
  for (const s of scriptSrcs) { try { gzTotal += zlib.gzipSync(fs.readFileSync(path.join(PUBLIC_DIR, s))).length; } catch (_e) {} }
  rec('Build: boot JS gzipped <= 600 KB', scriptSrcs.length > 0 && gzTotal <= 600 * 1024, `scripts=${scriptSrcs.length} gz=${Math.round(gzTotal / 1024)}KB platformIncluded=${scriptSrcs.some(s => /samyak-v12137-platform/.test(s))}`);

  // v12.1.36 parity locks preserved (Gate 148 5x multi-instance) — live only
  if (IS_LIVE && process.env.GATE149_SKIP_G148 !== '1') {
    const g = spawnSync('node', [path.join(__dirname, 'samyak_v12136_zero_discrepancy_gate148.js')], { env: Object.assign({}, process.env, { GATE148_LIVE: '1', GATE148_BASE_URL: BASE }), encoding: 'utf8', timeout: 240000 });
    const m = /GATE 148 SUMMARY: (\d+)\/(\d+) PASSED/.exec(g.stdout || '');
    rec('v12.1.36 parity locks (Gate 148 re-run)', Boolean(m && m[1] === m[2]), m ? `${m[1]}/${m[2]}` : 'no summary');
  }

  const passed = results.filter(r => r.pass).length;
  console.log(`\n=== GATE 149 SUMMARY: ${passed}/${results.length} PASSED ===`);
  try { fs.writeFileSync(path.join(require('os').tmpdir(), `gate149_${IS_LIVE ? 'live' : 'local'}.json`), JSON.stringify(results, null, 1)); } catch (_e) {}
  process.exit(passed === results.length ? 0 : 1);
})().catch(e => { console.error(e); process.exit(2); });
