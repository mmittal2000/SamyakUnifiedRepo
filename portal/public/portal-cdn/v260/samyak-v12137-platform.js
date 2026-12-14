/* SAMYAK ONE PORTAL — v12.1.37 Platform UI (Bansuri Progress, Pay Checkout, Curfew/Device Screens, Admin Controls, Live 3D Kanha Stage) */
(function (window, document) {
  'use strict';
  if (window.__SMYK_V12137_PLATFORM_LOADED) return;
  window.__SMYK_V12137_PLATFORM_LOADED = true;

  var VER = '12138f';
  var CLIP_BASE = '/assets/kanha/opt/';
  var ALPHA_EXT = /^((?!chrome|android).)*safari/i.test(navigator.userAgent || '') ? '.mov' : '.webm';
  var CLIPS = {
    radha: CLIP_BASE + 'radha-krishna-blessing.mp4?v=' + VER,
    radhaDiya: CLIP_BASE + 'radha-krishna-diya.mp4?v=' + VER,
    diya: CLIP_BASE + 'radha-krishna-diya.mp4?v=' + VER,
    celebrate: CLIP_BASE + 'kanha-celebrate.mp4?v=' + VER,
    makkhan: CLIP_BASE + 'kanha-makkhan-chori.mp4?v=' + VER,
    asura: CLIP_BASE + 'kanha-asura-vadh.mp4?v=' + VER,
    gift: CLIP_BASE + 'kanha-sacred-gift.mp4?v=' + VER,
    sarathi: CLIP_BASE + 'kanha-sarathi-guide.mp4?v=' + VER,
    floating: '/portal-cdn/v260/kanha-3d-floating' + ALPHA_EXT + '?v=' + VER,
    namaste: '/portal-cdn/v260/kanha-3d-namaste' + ALPHA_EXT + '?v=' + VER,
    playful: '/portal-cdn/v260/kanha-3d-playful' + ALPHA_EXT + '?v=' + VER
  };
  function clipUrl(k) { return CLIPS[k] || CLIPS.sarathi; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function viewer() { var st = window.STATE || {}; return (st.bootstrap && st.bootstrap.viewer) || {}; }
  function myEmail() { var v = viewer(); return String(v.realEmail || v.email || (window.STATE && window.STATE.email) || '').toLowerCase(); }
  function firstName() {
    var v = viewer(); var n = String(v.realDisplayName || v.displayName || myEmail().split('@')[0] || '').replace(/^[A-Z]{2,4}\s*-\s*/, '').trim();
    var t = (n.split(/[\s._-]+/)[0] || '').trim(); return t ? t.charAt(0).toUpperCase() + t.slice(1).toLowerCase() : '';
  }
  function toast(msg) {
    if (typeof window.toast === 'function') { try { return window.toast(msg); } catch (_e) {} }
    var d = document.createElement('div'); d.className = 's137-toast'; d.textContent = msg; document.body.appendChild(d);
    setTimeout(function () { d.remove(); }, 4200);
  }
  var nativeFetch = window.fetch.bind(window);
  function api(url, opts) {
    opts = opts || {}; opts.credentials = 'include';
    opts.headers = Object.assign({ 'Content-Type': 'application/json' }, opts.headers || {});
    return nativeFetch(url, opts).then(function (r) { return r.json().catch(function () { return { ok: false, status: r.status }; }).then(function (j) { if (j && typeof j === 'object') j.__status = r.status; return j; }); });
  }

  // ---------------------------------------------------------------- styles
  var css = [
    '.s137-toast{position:fixed;left:50%;bottom:28px;transform:translateX(-50%);background:#111827;color:#fff;padding:10px 16px;border-radius:12px;font:600 13px system-ui;z-index:2147483600;box-shadow:0 10px 30px rgba(0,0,0,.3)}',
    '.s137-full{position:fixed;inset:0;z-index:2147483640;display:flex;align-items:center;justify-content:center;background:radial-gradient(circle at 50% 35%,#1e1b4b,#0b1020 70%);color:#fde68a;text-align:center;padding:24px;font-family:system-ui}',
    '.s137-full h2{margin:14px 0 8px;font-size:clamp(20px,4vw,30px);color:#fff}.s137-full p{max-width:520px;color:#e0e7ff;font-size:15px;line-height:1.5}',
    '.s137-btn{border:none;border-radius:999px;padding:9px 16px;font-weight:800;cursor:pointer;font-size:13px}.s137-btn.pri{background:linear-gradient(135deg,#0f766e,#0d9488);color:#fff}.s137-btn.ghost{background:#fff;border:1px solid #cbd5e1;color:#0f172a}',
    '.s137-bansuri{display:flex;align-items:center;gap:8px;padding:4px 10px;cursor:pointer;user-select:none}',
    '.s137-pill{flex:0 0 auto;border:1px solid rgba(15,118,110,.35);background:rgba(240,253,250,.95);color:#0f766e;border-radius:999px;padding:3px 10px;font:800 11.5px system-ui;white-space:nowrap}',
    '.s137-track{position:relative;flex:1 1 auto;height:14px;border-radius:999px;background:linear-gradient(90deg,#fee2e2,#fef3c7 50%,#d1fae5);box-shadow:inset 0 1px 3px rgba(0,0,0,.15);min-width:80px}',
    '.s137-fill{position:absolute;left:0;top:0;bottom:0;border-radius:999px;background:linear-gradient(90deg,#f59e0b,#10b981);opacity:.85;transition:width .6s cubic-bezier(.2,.8,.2,1)}',
    '.s137-mid{position:absolute;left:50%;top:-1px;transform:translateX(-50%);font:800 9.5px system-ui;color:#92400e;background:rgba(255,251,235,.92);padding:0 6px;border-radius:999px;line-height:15px;white-space:nowrap;pointer-events:none}',
    '.s137-handi{position:absolute;top:50%;width:26px;height:26px;transform:translate(-50%,-55%);filter:drop-shadow(0 2px 4px rgba(146,64,14,.45)) drop-shadow(0 0 6px rgba(253,224,71,.6));animation:s137float 2.4s ease-in-out infinite;transition:left .6s cubic-bezier(.2,.8,.2,1);pointer-events:none}',
    '@keyframes s137float{0%,100%{transform:translate(-50%,-58%)}50%{transform:translate(-50%,-44%)}}',
    '.s137-drawer{position:fixed;top:0;right:0;height:100dvh;width:min(440px,100vw);background:var(--bg-card,#fff);color:var(--text-primary,#0f172a);z-index:2147483500;box-shadow:-12px 0 40px rgba(0,0,0,.25);overflow:auto;padding:16px 16px 40px;font-family:system-ui}',
    '.s137-drawer h3{margin:0 0 6px;font-size:16px}.s137-sec{border:1px solid var(--border-subtle,#e2e8f0);border-radius:14px;padding:12px;margin:10px 0}.s137-sec h4{margin:0 0 8px;font-size:13px}',
    '.s137-row{display:flex;justify-content:space-between;gap:8px;font-size:12.5px;padding:4px 0;border-bottom:1px dashed rgba(148,163,184,.35)}',
    '.s137-ms{display:flex;gap:6px;flex-wrap:wrap}.s137-ms span{border-radius:999px;padding:4px 9px;font-size:11.5px;font-weight:800;border:1px solid #e2e8f0}.s137-ms .on{background:#ecfdf5;border-color:#10b981;color:#065f46}',
    '.s137-modal{position:fixed;inset:0;z-index:2147483550;background:rgba(15,23,42,.55);display:flex;align-items:center;justify-content:center;padding:12px}',
    '.s137-card{background:var(--bg-card,#fff);color:var(--text-primary,#0f172a);border-radius:18px;width:min(460px,100%);max-height:92dvh;overflow:auto;padding:16px;font-family:system-ui;box-shadow:0 24px 60px rgba(0,0,0,.35)}',
    '.s137-tabs{display:flex;gap:6px;margin:10px 0}.s137-tabs button{flex:1;border-radius:10px;border:1px solid #cbd5e1;background:#f8fafc;padding:8px;font-weight:800;cursor:pointer}.s137-tabs button.on{background:#0f766e;color:#fff;border-color:#0f766e}',
    '.s137-card label{display:block;font-size:11.5px;font-weight:800;margin:8px 0 3px;color:#475569}.s137-card input,.s137-card select,.s137-card textarea{width:100%;box-sizing:border-box;border:1px solid #cbd5e1;border-radius:10px;padding:8px;font-size:13px;background:var(--bg-input,#fff);color:inherit}',
    '.s137-bd{background:#f0fdfa;border:1px solid #99f6e4;border-radius:12px;padding:8px 10px;margin-top:8px;font-size:12.5px}',
    '/* Live 3D Kanha stage: dual buffers, organic radial mask, golden rim glow, GPU composited */'
  ].concat(window.__SMYK_SHELL_V2_ACTIVE ? [] : [
    '#s137KanhaStage{position:fixed;right:clamp(12px,2vw,28px);bottom:clamp(96px,14vh,150px);width:clamp(150px,22vw,250px);aspect-ratio:1/1;z-index:2147483300;pointer-events:none;opacity:0;transform:translate3d(0,24px,0) scale(.92);transition:opacity .35s ease,transform .45s cubic-bezier(.2,.8,.2,1);will-change:opacity,transform}',
    '#s137KanhaStage.show{opacity:1;transform:translate3d(0,0,0) scale(1);pointer-events:auto;cursor:pointer}',
    '#s137KanhaStage .s137-glow{position:absolute;inset:-8%;border-radius:50%;background:radial-gradient(circle,rgba(253,224,71,.38) 0%,rgba(245,158,11,.18) 45%,transparent 70%);filter:blur(6px)}',
    '#s137KanhaStage video{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;border-radius:50%;-webkit-mask-image:radial-gradient(circle at 50% 50%,#000 56%,rgba(0,0,0,.6) 64%,transparent 71%);mask-image:radial-gradient(circle at 50% 50%,#000 56%,rgba(0,0,0,.6) 64%,transparent 71%);transform:translate3d(0,0,0);opacity:0;transition:opacity .25s linear;background:transparent}',
    '#s137KanhaStage video.on{opacity:1}',
    '#s137KanhaStage .s137-cap{position:absolute;left:50%;bottom:calc(100% + 6px);transform:translateX(-50%);width:max-content;max-width:min(320px,80vw);background:rgba(255,251,235,.97);color:#78350f;border:1px solid #fcd34d;border-radius:14px;padding:8px 12px;font:700 12.5px/1.4 system-ui;box-shadow:0 8px 24px rgba(146,64,14,.25)}',
    '#s137KanhaStage .s137-cap:empty{display:none}',
    '#s137KanhaStage img.s137-gift{position:absolute;right:-6%;top:-6%;width:34%;filter:drop-shadow(0 0 10px rgba(253,224,71,.9));animation:s137float 2.2s ease-in-out infinite}',
    '@media (max-width:768px){#s137KanhaStage{bottom:calc(88px + env(safe-area-inset-bottom,0px));width:clamp(120px,36vw,170px)}}'
  ]).concat([
    '#smyk982GlobalAudioStopBar,[data-voice-playing-pill]{display:none!important}'
  ]).join('\n');
  var st = document.createElement('style'); st.id = 's137Styles'; st.textContent = css; document.head.appendChild(st);

  // ---------------------------------------------------------------- 1. Curfew & device-session screens
  var screenShown = false;
  function showCurfew(j) {
    if (screenShown) return; screenShown = true;
    var d = document.createElement('div'); d.className = 's137-full'; d.id = 's137CurfewScreen';
    d.innerHTML = '<div><div style="font-size:54px">🌙🪷</div><h2>Samyak One Portal is resting</h2><p>' + esc((j && j.error) || 'Samyak One Portal rests from 9:00 PM to 7:00 AM IST. See you fresh at 7:00 AM!') + '</p>' +
      '<p style="font-size:13px;color:#c7d2fe">Radhe Radhe! Rest well — tomorrow is a fresh flute of opportunities.</p></div>';
    document.body.appendChild(d);
  }
  function showReplaced(j) {
    if (screenShown) return; screenShown = true;
    var d = document.createElement('div'); d.className = 's137-full'; d.id = 's137SessionReplaced';
    d.innerHTML = '<div><div style="font-size:48px">📱💻</div><h2>Signed in on another device</h2><p>' + esc((j && j.error) || 'This session was closed because you signed in on another device of the same type.') + '</p>' +
      '<button class="s137-btn pri" onclick="location.reload()">Sign in again here</button></div>';
    document.body.appendChild(d);
  }

  // ---------------------------------------------------------------- 2. Fetch observer (non-blocking; never alters responses)
  window.fetch = function (input, init) {
    var p = nativeFetch(input, init);
    p.then(function (res) {
      try {
        var url = typeof input === 'string' ? input : ((input && input.url) || '');
        if (url.indexOf('/api/') === -1) return;
        if (res.status === 401 || res.status === 403) {
          res.clone().json().then(function (j) {
            if (j && j.code === 'NIGHT_CURFEW') showCurfew(j);
            else if (j && j.code === 'SESSION_REPLACED') showReplaced(j);
          }).catch(function () {});
          return;
        }
        if (!res.ok) return;
        var method = String((init && init.method) || 'GET').toUpperCase();
        if (method === 'GET') return;
        var bodyStr = (init && typeof init.body === 'string') ? init.body : '';
        if (/\/api\/v735\/forms\/submit/.test(url) || /\/api\/v12137\/pay\/verify/.test(url)) {
          res.clone().json().then(function (j) { if (j && j.ok !== false) moment('celebrate', { caption: 'Waah ' + (firstName() || '') + ' Ji! Entry saved perfectly 🎉', ms: 4200 }); }).catch(function () {});
        } else if (/\/api\/v1213\/tasks/.test(url) && /"(status|newStatus)"\s*:\s*"DONE"/i.test(bodyStr)) {
          moment('celebrate', { caption: 'Shabash! Task complete ✨', ms: 3600 });
          setTimeout(function () { refreshProgress(true); }, 900);
        } else if (/\/api\/v1219\/tickets\/[^/]+\/(resolve|close)/.test(url)) {
          moment('asura', { caption: 'Tough issue defeated! Sudarshan Chakra 🌀', ms: 4200 });
        }
      } catch (_e) {}
    }).catch(function () {});
    return p;
  };

  // ---------------------------------------------------------------- 3. Live 3D Kanha stage (dual-buffered)
  var stage = null, bufA = null, bufB = null, frontIsA = true, hideTimer = null, lastMomentAt = {};
  var kanhaCfg = { cmdTestToggle: false };
  function ensureStage() {
    if (window.__SMYK_SHELL_V2_ACTIVE) return null;
    if (stage) return stage;
    stage = document.createElement('div'); stage.id = 's137KanhaStage'; stage.setAttribute('aria-live', 'polite');
    stage.innerHTML = '<div class="s137-glow"></div><video muted playsinline loop preload="auto"></video><video muted playsinline loop preload="auto"></video><div class="s137-cap"></div>';
    document.body.appendChild(stage);
    var vids = stage.querySelectorAll('video'); bufA = vids[0]; bufB = vids[1];
    [bufA, bufB].forEach(function (v) { v.muted = true; v.setAttribute('muted', ''); v.setAttribute('disablepictureinpicture', ''); });
    stage.addEventListener('click', function () { hideStage(); });
    return stage;
  }
  function hideStage() { if (!stage) return; stage.classList.remove('show'); clearTimeout(hideTimer); setTimeout(function () { [bufA, bufB].forEach(function (v) { try { v.pause(); } catch (_e) {} }); }, 400); }
  function moment(kind, opts) {
    opts = opts || {};
    if (window.__SMYK_SHELL_V2_ACTIVE) {
      if (kind === 'gift' && opts.gift && window.SamyakKanhaV2 && typeof window.SamyakKanhaV2.awardGiftToast === 'function') {
        window.SamyakKanhaV2.awardGiftToast({
          id: opts.gift,
          name: opts.gift === 'bansuri' ? 'Golden Bansuri' : 'Mor Pankh',
          icon: '/assets/kanha/gifts/' + opts.gift + '.png',
          reason: opts.caption || 'Milestone unlocked!'
        });
        return;
      }
      if (window.SamyakKanhaV2 && typeof window.SamyakKanhaV2.playClip === 'function') {
        var mapped = kind === 'radhaDiya' ? 'diya' : kind;
        var nextOpts = Object.assign({}, opts);
        if (/^(celebrate|gift|asura)$/i.test(String(mapped))) nextOpts.state = 'celebrating';
        window.SamyakKanhaV2.playClip(mapped, nextOpts);
      }
      return;
    }
    var now = Date.now();
    var minGap = opts.minGapMs == null ? 2500 : opts.minGapMs;
    if (lastMomentAt[kind] && now - lastMomentAt[kind] < minGap) return;
    lastMomentAt[kind] = now;
    if (document.getElementById('s137CurfewScreen') || document.getElementById('s137SessionReplaced')) return;
    ensureStage();
    var back = frontIsA ? bufB : bufA, front = frontIsA ? bufA : bufB;
    var url = clipUrl(kind);
    var cap = stage.querySelector('.s137-cap');
    var swapped = false;
    var swap = function () {
      if (swapped) return; swapped = true;
      try { back.currentTime = 0; } catch (_e) {}
      var pp = back.play(); if (pp && pp.catch) pp.catch(function () {});
      back.classList.add('on'); front.classList.remove('on'); frontIsA = !frontIsA;
      setTimeout(function () { try { front.pause(); } catch (_e2) {} }, 300);
      cap.textContent = opts.caption || '';
      var oldGift = stage.querySelector('img.s137-gift'); if (oldGift) oldGift.remove();
      if (opts.gift) { var g = document.createElement('img'); g.className = 's137-gift'; g.alt = ''; g.src = '/assets/kanha/gifts/' + opts.gift + '.png?v=' + VER; stage.appendChild(g); }
      stage.classList.add('show');
      clearTimeout(hideTimer); hideTimer = setTimeout(hideStage, Math.max(2500, opts.ms || 4500));
    };
    if (back.getAttribute('data-src') !== url) { back.src = url; back.setAttribute('data-src', url); back.load(); }
    if (back.readyState >= 3) swap();
    else {
      back.addEventListener('canplay', swap, { once: true });
      setTimeout(function () { if (!swapped && back.readyState >= 2) swap(); }, 1200);
    }
  }
  window.kanhaMomentV12137 = moment;

  function prewarmClips() {
    try {
      var isMobile = /Mobi|Android|iPhone/i.test(navigator.userAgent);
      var list = isMobile ? ['radha', 'celebrate'] : ['radha', 'sarathi', 'celebrate', 'makkhan'];
      if ('caches' in window) {
        caches.open('smyk-kanha-v' + VER).then(function (c) { list.forEach(function (k) { c.match(clipUrl(k)).then(function (m) { if (!m) c.add(clipUrl(k)).catch(function () {}); }); }); }).catch(function () {});
      }
      ensureStage();
      bufB.src = clipUrl('radha'); bufB.setAttribute('data-src', clipUrl('radha')); bufB.preload = 'auto'; bufB.load();
    } catch (_e) {}
  }

  function dailyRadhaGreeting() {
    var em = myEmail(); if (!em) return;
    var key = 's137RadhaGreet:' + em + ':' + new Date(Date.now() + 19800000).toISOString().slice(0, 10);
    try { if (localStorage.getItem(key)) return; localStorage.setItem(key, '1'); } catch (_e) { return; }
    var fn = firstName();
    moment('radha', { caption: 'Radhe Radhe ' + (fn ? fn + ' Ji' : 'Ji') + '! Aaj apna best do — Bansuri par 50% complete karo, main phir aashirwad dene lautungi! 🪷', ms: 6200, minGapMs: 0 });
  }

  var lastActivity = Date.now();
  ['pointerdown', 'keydown', 'scroll'].forEach(function (ev) { window.addEventListener(ev, function () { lastActivity = Date.now(); }, { passive: true }); });
  if (!window.__SMYK_SHELL_V2_ACTIVE) setInterval(function () {
    if (document.hidden) return;
    if (Date.now() - lastActivity > 12 * 60 * 1000 && progressCache && progressCache.today && progressCache.today.total > progressCache.today.done) {
      moment('makkhan', { caption: 'Psst… ' + (firstName() || '') + ' Ji, ek pending task makkhan jaisa wait kar raha hai 🧈', ms: 4200, minGapMs: 60 * 60 * 1000 });
      lastActivity = Date.now();
    }
  }, 60 * 1000);

  // Ask Kanha / Help -> wise Sarathi Kanha live (and replace legacy backstage hub for staff)
  document.addEventListener('click', function (ev) {
    var t = ev.target && ev.target.closest && ev.target.closest('#smykMuse1080Pod, [data-ask-kanha], [data-open-help]');
    if (t && ev.isTrusted) moment('sarathi', { caption: 'Bolo ' + (firstName() || '') + ' Ji — main aapka Sarathi hoon 🦚', ms: 3800, minGapMs: 8000 });
  }, true);
  function patchSarathiHub() {
    if (typeof window.openKanhaSarathiHubV12135 === 'function' && !window.openKanhaSarathiHubV12135.__s137) {
      var orig = window.openKanhaSarathiHubV12135;
      var patched = function () {
        var v = viewer();
        if (myEmail() === 'mmittal2000@gmail.com' && kanhaCfg.cmdTestToggle) return orig.apply(this, arguments);
        moment('sarathi', { caption: 'Bolo ' + (firstName() || '') + ' Ji — main aapka Sarathi hoon 🦚', ms: 3800, minGapMs: 0 });
        var pod = document.getElementById('smykMuse1080Pod'); if (pod) pod.click();
        return v;
      };
      patched.__s137 = true; window.openKanhaSarathiHubV12135 = patched;
    }
  }

  // ---------------------------------------------------------------- 4. Bansuri bar + progress drawer
  var progressCache = null, progressAt = 0, barRef = null;
  function refreshProgress(force) {
    if (!force && progressCache && Date.now() - progressAt < 60000) return Promise.resolve(progressCache);
    return api('/api/v12137/progress/me').then(function (j) {
      if (!j || !j.ok) return progressCache;
      var prevPct = progressCache ? progressCache.today.pct : Number(sessionStorage.getItem('s137LastPct') || -1);
      var prevOverdue = progressCache ? (progressCache.today.pending || []).filter(function (x) { return x.overdue; }).length : -1;
      progressCache = j; progressAt = Date.now();
      var pct = j.today.pct, overdue = (j.today.pending || []).filter(function (x) { return x.overdue; }).length;
      try { sessionStorage.setItem('s137LastPct', String(pct)); } catch (_e) {}
      if (prevPct >= 0 && prevPct < 50 && pct >= 50) moment('radhaDiya', { caption: 'Waah! 50% poora — Radha Ji ka aashirwad aapke saath 🪔', ms: 5200, minGapMs: 0 });
      if (prevPct >= 0 && prevPct < 100 && pct >= 100 && j.today.total > 0) moment('gift', { caption: '100%! Sacred Gift + Streak aapka hua 🎁', ms: 5600, gift: 'bansuri', minGapMs: 0 });
      if (prevOverdue > 0 && overdue === 0) moment('asura', { caption: 'Overdue backlog saaf! Sudarshan Chakra 🌀', ms: 4600, minGapMs: 0 });
      if (barRef) renderBar(barRef);
      return j;
    }).catch(function () { return progressCache; });
  }
  function renderBar(bar) {
    var j = progressCache || { today: { total: 0, done: 0, pct: 0 } };
    var pct = Math.max(0, Math.min(100, Number(j.today.pct || 0)));
    bar.setAttribute('data-v12137-bansuri', '1');
    bar.setAttribute('title', 'My Tasks ' + j.today.done + '/' + j.today.total + ' · ' + pct + '% — click for Progress details');
    bar.innerHTML = '<div class="s137-bansuri">' +
      '<span class="s137-pill" data-s137-tasks="1">🧾 My Tasks · ' + j.today.done + '/' + j.today.total + '</span>' +
      '<span class="s137-track"><span class="s137-fill" style="width:' + pct + '%"></span><span class="s137-mid">50% Radha Ji ✨</span>' +
      '<img class="s137-handi" alt="" src="/assets/kanha/gifts/makkhan.png?v=' + VER + '" style="left:' + Math.max(3, Math.min(97, pct)) + '%"></span>' +
      '<span class="s137-pill" data-s137-progress="1">' + pct + '% · Progress ▾</span></div>';
    bar.onclick = function () { openProgressDrawer(); };
  }
  window.paintBansuriV12137 = function (bar) {
    if (window.__SMYK_SHELL_V2_ACTIVE && window.SamyakShellV2 && typeof window.SamyakShellV2.renderBansuri === 'function') {
      if (bar && bar.nodeType === 1 && bar.id !== 'smyk1110BansuriBar' && bar.parentNode) {
        bar.parentNode.removeChild(bar);
      }
      return window.SamyakShellV2.renderBansuri(false);
    }
    barRef = bar; renderBar(bar); refreshProgress(false);
  };
  function openProgressDrawer() {
    var old = document.getElementById('s137ProgressDrawer'); if (old) { old.remove(); return; }
    var d = document.createElement('div'); d.className = 's137-drawer'; d.id = 's137ProgressDrawer';
    d.innerHTML = '<div style="display:flex;justify-content:space-between;align-items:center"><h3>🪈 My Progress & Accountability</h3><button class="s137-btn ghost" id="s137PdClose">✕</button></div><div id="s137PdBody" style="font-size:13px;color:#64748b">Loading live numbers…</div>';
    document.body.appendChild(d);
    d.querySelector('#s137PdClose').onclick = function () { d.remove(); };
    refreshProgress(true).then(function (j) {
      var b = d.querySelector('#s137PdBody'); if (!j) { b.textContent = 'Could not load progress right now.'; return; }
      var t = j.today;
      var pend = (t.pending || []).map(function (p) { return '<div class="s137-row"><span>' + (p.overdue ? '🔴 ' : '🟡 ') + esc(p.title) + '</span><span>' + esc(p.due || '') + '</span></div>'; }).join('') || '<div class="s137-row"><span>No pending tasks 🎉</span></div>';
      var log = (j.log7 || []).map(function (r) { return '<div class="s137-row"><span>' + esc(r.date) + '</span><span>✅ ' + r.tasksDone + ' tasks · 📝 ' + r.formsSubmitted + ' forms</span></div>'; }).join('') || '<div class="s137-row"><span>No verified actions in the last 7 days yet.</span></div>';
      var pr = j.peers || {};
      var peerHtml = pr.yourRank ? ('<div class="s137-row"><span>Rank among ' + pr.peerCount + ' ' + esc(pr.role) + ' peers</span><b>#' + pr.yourRank + '</b></div><div class="s137-row"><span>Percentile</span><b>' + pr.percentile + 'th</b></div><div class="s137-row"><span>Peer median (7d task completion)</span><b>' + pr.medianPct + '%</b></div>') : ('<div class="s137-row"><span>' + esc(pr.note || 'Not enough same-role peers yet.') + '</span></div>');
      var ms = (j.milestones || []).map(function (m) { return '<span class="' + (m.reached ? 'on' : '') + '">' + m.pct + '% ' + esc(m.label) + '</span>'; }).join('');
      b.innerHTML =
        '<div class="s137-sec"><h4>1 · Why you are at ' + t.pct + '%</h4><div class="s137-row"><span>Completed today</span><b>' + t.done + ' / ' + t.total + '</b></div><div class="s137-row"><span>Each task is worth</span><b>' + (t.perTaskContributionPct || 0) + '%</b></div>' + pend + '</div>' +
        '<div class="s137-sec"><h4>2 · 7-Day verified work log</h4>' + log + '<div class="s137-row"><span>30-day verified actions</span><b>' + (j.log30Total || 0) + '</b></div></div>' +
        '<div class="s137-sec"><h4>3 · Fair same-role comparison</h4>' + peerHtml + '<div style="font-size:11px;color:#64748b;margin-top:6px">Compared only with ' + esc(pr.role || 'same-role') + ' peers. No names or financials shown.</div></div>' +
        '<div class="s137-sec"><h4>4 · Milestones</h4><div class="s137-ms">' + ms + '</div></div>';
    });
  }
  window.openBansuriProgressDrawerV12137 = openProgressDrawer;

  // ---------------------------------------------------------------- 5. Pay: Razorpay Standard Checkout (primary) + Other Mode
  function loadRzp() {
    if (window.Razorpay) return Promise.resolve(true);
    return new Promise(function (res) {
      var s = document.createElement('script'); s.src = 'https://checkout.razorpay.com/v1/checkout.js'; s.async = true;
      s.onload = function () { res(true); }; s.onerror = function () { res(false); }; document.head.appendChild(s);
    });
  }
  function fileToDataUrl(f) { return new Promise(function (res, rej) { var r = new FileReader(); r.onload = function () { res(r.result); }; r.onerror = rej; r.readAsDataURL(f); }); }
  window.openPayCheckoutV12137 = function () {
    var v = viewer();
    var isPartner = Boolean(v.isPartner);
    var m = document.createElement('div'); m.className = 's137-modal'; m.id = 's137PayModal';
    var purposeOpts = isPartner
      ? '<option value="PARTNER_ROYALTY">Royalty</option><option value="PARTNER_BOOKS">Books</option><option value="PARTNER_CERTIFICATES">Certificates</option>'
      : '<option value="BRAND_FEE">Student Fee (Brand-Owned)</option>';
    m.innerHTML = '<div class="s137-card"><div style="display:flex;justify-content:space-between;align-items:center"><b style="font-size:16px">💳 Pay</b><button class="s137-btn ghost" data-x="1">✕</button></div>' +
      '<div class="s137-tabs"><button class="on" data-tab="rzp">Razorpay</button><button data-tab="other">Other Mode</button></div>' +
      '<label>Purpose</label><select id="s137PayPurpose">' + purposeOpts + '</select>' +
      (isPartner ? '' : '<label>Student ID</label><input id="s137PayEid" placeholder="e.g. 2612-22532"><div id="s137PayStu" style="font-size:12px;color:#475569;margin-top:4px"></div>') +
      '<label id="s137AmtLbl">' + (isPartner ? 'Taxable amount (Rs.)' : 'Amount (Rs.)') + '</label><input id="s137PayAmt" type="number" min="1" step="1">' +
      '<div class="s137-bd" id="s137PayBd">Enter an amount to see the breakdown.</div>' +
      '<div id="s137OtherBox" style="display:none"><label>Mode</label><select id="s137PayMode"><option>UPI</option><option>NEFT</option><option>IMPS</option><option>Cash</option><option>Cheque</option></select>' +
      '<label>UTR / Cheque / Reference No.</label><input id="s137PayUtr"><label>Payment screenshot / slip (mandatory, min 8 KB)</label><input id="s137PayFile" type="file" accept="image/*,application/pdf" capture="environment"></div>' +
      '<div style="display:flex;gap:8px;margin-top:12px"><button class="s137-btn pri" id="s137PayGo" style="flex:1">Pay with Razorpay</button><button type="button" class="s137-btn ghost" id="s137PayCopyModal" onclick="if(window.copyRazorpayPayLinkV12130)window.copyRazorpayPayLinkV12130(event);else if(navigator.clipboard)navigator.clipboard.writeText(\'https://rzp.io/l/Samyak\');">📋 Copy Link</button></div>' +
      '<div style="font-size:11px;color:#64748b;margin-top:8px">Samyak IT Solutions Pvt Ltd · Secure Razorpay checkout. Digital Fee Receipt Generator remains paused.</div></div>';
    document.body.appendChild(m);
    var tab = 'rzp', stu = null;
    var $ = function (id) { return m.querySelector('#' + id); };
    m.querySelector('[data-x]').onclick = function () { m.remove(); };
    m.querySelectorAll('[data-tab]').forEach(function (b) {
      b.onclick = function () {
        tab = b.getAttribute('data-tab');
        m.querySelectorAll('[data-tab]').forEach(function (x) { x.classList.toggle('on', x === b); });
        $('s137OtherBox').style.display = tab === 'other' ? 'block' : 'none';
        $('s137PayGo').textContent = tab === 'other' ? 'Submit for Accounts verification' : 'Pay with Razorpay';
      };
    });
    function bd() {
      var amt = Math.max(0, Number($('s137PayAmt').value || 0)); var p = $('s137PayPurpose').value;
      if (!amt) { $('s137PayBd').textContent = 'Enter an amount to see the breakdown.'; return; }
      if (p.indexOf('PARTNER_') === 0) {
        var gst = Math.round(amt * 18) / 100;
        $('s137PayBd').innerHTML = 'Taxable: <b>Rs.' + amt.toLocaleString('en-IN') + '</b> · GST 18%: <b>Rs.' + gst.toLocaleString('en-IN') + '</b> · Grand total: <b>Rs.' + (amt + gst).toLocaleString('en-IN') + '</b>';
      } else {
        $('s137PayBd').innerHTML = 'Amount: <b>Rs.' + amt.toLocaleString('en-IN') + '</b>' + (stu && stu.due != null ? ' · Pending due: Rs.' + Number(stu.due).toLocaleString('en-IN') : '');
      }
    }
    $('s137PayAmt').oninput = bd; $('s137PayPurpose').onchange = bd;
    if ($('s137PayEid')) {
      $('s137PayEid').onchange = function () {
        var id = $('s137PayEid').value.trim(); if (!id) return;
        api('/api/v12119/student-fee-ledger/' + encodeURIComponent(id)).then(function (j) {
          var L = (j && (j.ledger || j)) || {};
          stu = { id: id, name: L.studentName || L.student_name || '', branch: L.branch || L.branchLabel || L.branch_label || '', course: L.course || L.courseName || L.course_name || '', due: L.balanceDueRs != null ? L.balanceDueRs : L.balance_due };
          $('s137PayStu').textContent = stu.name ? (stu.name + ' · ' + stu.branch + (stu.course ? ' · ' + stu.course : '')) : ((j && j.error) || 'Student not found');
          bd();
        });
      };
    }
    $('s137PayGo').onclick = function () {
      var purpose = $('s137PayPurpose').value, amt = Number($('s137PayAmt').value || 0);
      if (!amt) { toast('Enter an amount'); return; }
      if (purpose === 'BRAND_FEE' && !(stu && stu.name)) { toast('Enter a valid Student ID first'); return; }
      var common = { purpose: purpose, amountRs: amt, branch: stu ? stu.branch : ((v.allowedBranches || [])[0] || ''), enrolmentId: stu ? stu.id : '', studentName: stu ? stu.name : '' };
      if (tab === 'other') {
        var f = $('s137PayFile').files[0]; if (!f) { toast('Attach the payment screenshot / slip'); return; }
        if (f.size < 8192) { toast('File looks blank or corrupt (min 8 KB)'); return; }
        fileToDataUrl(f).then(function (du) {
          return api('/api/v12137/pay/other-mode', { method: 'POST', body: JSON.stringify(Object.assign({}, common, { mode: $('s137PayMode').value, utr: $('s137PayUtr').value.trim(), screenshotDataUrl: du })) });
        }).then(function (j) { if (j && j.ok) { toast('✅ Recorded — Accounts will verify'); m.remove(); } else toast((j && j.error) || 'Could not record payment'); });
        return;
      }
      api('/api/v12137/pay/order', { method: 'POST', body: JSON.stringify(common) }).then(function (o) {
        if (!o || !o.ok) { toast((o && o.error) || 'Could not start Razorpay — try Other Mode'); return; }
        loadRzp().then(function (ok) {
          if (!ok || !window.Razorpay) { toast('Razorpay could not load — use Other Mode'); return; }
          var rz = new window.Razorpay({
            key: o.keyId, order_id: o.orderId, amount: o.amountPaise, currency: 'INR', name: o.merchantName || 'Samyak IT Solutions Pvt Ltd',
            description: purpose.replace(/_/g, ' '), prefill: { email: myEmail() }, theme: { color: '#0f766e' },
            handler: function (resp) {
              api('/api/v12137/pay/verify', { method: 'POST', body: JSON.stringify(resp) }).then(function (vr) {
                if (!vr || !vr.ok) { toast((vr && vr.error) || 'Verification failed — contact Accounts'); return; }
                if (purpose === 'BRAND_FEE' && stu) {
                  api('/api/v735/forms/submit', { method: 'POST', body: JSON.stringify({ formType: 'DUE_RECEIPT', payload: {
                    enrolmentId: stu.id, studentId: stu.id, studentName: stu.name, branch: stu.branch, course: stu.course, feeType: 'Due Fees',
                    paidNowRs: amt, amountRs: amt, mode: 'Razorpay', paymentMode: 'Razorpay', utrNo: resp.razorpay_payment_id, utrOrReceiptNo: resp.razorpay_payment_id,
                    receiptNo: resp.razorpay_payment_id, submittedByEmail: myEmail(), idempotencyKey: 'RZP-' + resp.razorpay_payment_id } }) })
                    .then(function (fj) { toast(fj && fj.ok !== false ? '✅ Paid & posted to student ledger' : ('Paid ✅ — posting note: ' + ((fj && fj.error) || 'retry from Forms'))); });
                } else toast('✅ Payment successful');
                m.remove();
              });
            }
          });
          rz.open();
        });
      });
    };
  };

  // ---------------------------------------------------------------- 6. Admin Hub: Curfew & Device Sessions (inside Rules, Curfews & Hardening tab)
  window.renderPlatformControlsV12137 = function (host) {
    host.innerHTML = '<div class="card700" style="padding:16px;margin-bottom:12px">Loading Night Curfew & Device controls…</div>';
    Promise.all([api('/api/v12137/platform/config'), api('/api/v12137/platform/sessions')]).then(function (rs) {
      var c = rs[0], s = rs[1];
      if (!c || !c.ok) { host.innerHTML = ''; return; }
      var cf = c.config.curfew, dc = c.config.deviceCap, kz = c.config.kanha || {};
      var rows = ((s && s.sessions) || []).slice(0, 60).map(function (x) {
        return '<tr><td>' + esc(x.email) + '</td><td>' + esc(x.device_class) + '</td><td>' + esc(x.status) + '</td><td>' + esc(String(x.last_seen || '').slice(0, 16).replace('T', ' ')) + '</td><td>' +
          (x.status === 'ACTIVE' ? '<button class="s137-btn ghost" data-revoke="' + esc(x.session_ref) + '" style="padding:3px 9px">Revoke</button>' : '') + '</td></tr>';
      }).join('');
      host.innerHTML = '<div class="card700" style="padding:16px;margin-bottom:12px" data-v12137-admin-controls="1">' +
        '<h3 style="margin:0 0 4px;font-size:15px">🌙 Night Curfew & 📱 Device Sessions</h3><div style="font-size:11.5px;color:#475569;margin-bottom:10px">All changes save to PostgreSQL and apply to every Cloud Run instance instantly.</div>' +
        '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:10px">' +
        '<div style="border:1px solid #e2e8f0;border-radius:12px;padding:10px"><b>Night Curfew</b>' +
        '<label style="display:flex;gap:6px;align-items:center;margin-top:6px"><input type="checkbox" id="s137CfOn" ' + (cf.enabled ? 'checked' : '') + '> Enabled</label>' +
        '<div style="display:flex;gap:6px;margin-top:6px"><label style="flex:1">From (IST hr)<input id="s137CfS" type="number" min="0" max="23" value="' + cf.startHourIst + '" style="width:100%"></label><label style="flex:1">To (IST hr)<input id="s137CfE" type="number" min="0" max="23" value="' + cf.endHourIst + '" style="width:100%"></label></div>' +
        '<label style="display:flex;gap:6px;align-items:center;margin-top:6px"><input type="checkbox" id="s137CfP" ' + (cf.exemptPartners !== false ? 'checked' : '') + '> Exempt Partner logins</label>' +
        '<label style="display:flex;gap:6px;align-items:center"><input type="checkbox" id="s137CfL" ' + (cf.exemptMultiBranchLeaders !== false ? 'checked' : '') + '> Exempt senior / multi-role leaders</label>' +
        '<label style="margin-top:6px;display:block">Exempt emails (one per line)<textarea id="s137CfX" rows="4" style="width:100%">' + esc((cf.exemptEmails || []).join('\n')) + '</textarea></label>' +
        '<button class="s137-btn pri" id="s137CfSave" style="margin-top:6px">Save curfew</button></div>' +
        '<div style="border:1px solid #e2e8f0;border-radius:12px;padding:10px"><b>Device cap</b>' +
        '<label style="display:flex;gap:6px;align-items:center;margin-top:6px"><input type="checkbox" id="s137DcOn" ' + (dc.enabled ? 'checked' : '') + '> Enabled</label>' +
        '<div style="display:flex;gap:6px;margin-top:6px"><label style="flex:1">PCs<input id="s137DcD" type="number" min="1" max="5" value="' + dc.maxDesktop + '" style="width:100%"></label><label style="flex:1">Mobiles<input id="s137DcM" type="number" min="1" max="5" value="' + dc.maxMobile + '" style="width:100%"></label></div>' +
        '<button class="s137-btn pri" id="s137DcSave" style="margin-top:8px">Save device cap</button>' +
        '<div style="margin-top:10px;font-size:12px">Active now: <b>' + ((s && s.activeCount) || 0) + '</b> (💻 ' + ((s && s.desktopActive) || 0) + ' · 📱 ' + ((s && s.mobileActive) || 0) + ')</div>' +
        (c.canEditKanhaTest ? '<label style="display:flex;gap:6px;align-items:center;margin-top:10px"><input type="checkbox" id="s137KzT" ' + (kz.cmdTestToggle ? 'checked' : '') + '> CMD-only Kanha test mode</label>' : '') +
        '</div></div>' +
        '<div style="overflow:auto;margin-top:10px;max-height:260px"><table style="width:100%;font-size:12px;border-collapse:collapse"><thead><tr style="text-align:left"><th>User</th><th>Device</th><th>Status</th><th>Last seen</th><th></th></tr></thead><tbody>' + rows + '</tbody></table></div>' +
        '<div id="s137BolnaCardHost" style="margin-top:12px"></div></div>';
      var save = function (key, value) { return api('/api/v12137/platform/config', { method: 'POST', body: JSON.stringify({ key: key, value: value }) }).then(function (j) { toast(j && j.ok ? '✅ Saved' : ((j && j.error) || 'Save failed')); }); };
      host.querySelector('#s137CfSave').onclick = function () {
        save('curfew', { enabled: host.querySelector('#s137CfOn').checked, startHourIst: Number(host.querySelector('#s137CfS').value), endHourIst: Number(host.querySelector('#s137CfE').value),
          exemptPartners: host.querySelector('#s137CfP').checked, exemptMultiBranchLeaders: host.querySelector('#s137CfL').checked,
          exemptEmails: host.querySelector('#s137CfX').value.split(/\s+/).filter(Boolean) });
      };
      host.querySelector('#s137DcSave').onclick = function () { save('deviceCap', { enabled: host.querySelector('#s137DcOn').checked, maxDesktop: Number(host.querySelector('#s137DcD').value), maxMobile: Number(host.querySelector('#s137DcM').value) }); };
      var kt = host.querySelector('#s137KzT'); if (kt) kt.onchange = function () { save('kanha', { cmdTestToggle: kt.checked }); kanhaCfg.cmdTestToggle = kt.checked; };
      host.querySelectorAll('[data-revoke]').forEach(function (b) {
        b.onclick = function () { api('/api/v12137/platform/sessions/revoke', { method: 'POST', body: JSON.stringify({ sessionRef: b.getAttribute('data-revoke') }) }).then(function (j) { toast(j && j.ok ? '✅ Session revoked' : 'Revoke failed'); window.renderPlatformControlsV12137(host); }); };
      });
      var bHost = host.querySelector('#s137BolnaCardHost');
      if (bHost) {
        api('/api/v12138/bolna/config').then(function (bj) {
          if (!bj || !bj.ok || !bj.config) return;
          var bc = bj.config;
          bHost.innerHTML = '<div style="border:1px solid #c7d2fe;background:#eef2ff22;border-radius:12px;padding:12px" data-v12138-bolna-config="1">' +
            '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;margin-bottom:8px">' +
              '<b>🤖 Bolna AI Franchise Calling (74138.10777)</b>' +
              '<span style="font-size:11px;font-weight:800;padding:2px 8px;border-radius:999px;background:' + (bc.bolnaApiKeyConfigured ? '#dcfce7;color:#166534' : '#fef3c7;color:#92400e') + '">' +
                (bc.bolnaApiKeyConfigured ? '✅ BOLNA_API_KEY Active' : '⚠️ Set BOLNA_API_KEY in Cloud Run env for live calls') + '</span>' +
            '</div>' +
            '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:8px;align-items:end;font-size:12px">' +
              '<label style="display:flex;gap:6px;align-items:center;padding:6px 0"><input type="checkbox" id="s138BolnaOn" ' + (bc.enabled ? 'checked' : '') + '> AI Auto-Dialer Enabled</label>' +
              '<label>Bolna Agent ID<input id="s138BolnaAgent" value="' + esc(bc.agentId || '') + '" placeholder="agent_xxx" style="width:100%"></label>' +
              '<label>Caller SIM<input id="s138BolnaCaller" value="' + esc(bc.callerId || '7413810777') + '" style="width:100%"></label>' +
              '<label>Hours IST (Start)<input id="s138BolnaStart" value="' + esc(bc.workingStartIst || '10:00') + '" style="width:100%"></label>' +
              '<label>Hours IST (End)<input id="s138BolnaEnd" value="' + esc(bc.workingEndIst || '19:30') + '" style="width:100%"></label>' +
              '<label>Webhook Secret<input id="s138BolnaSec" type="password" placeholder="' + (bc.hasWebhookSecret ? '•••• Configured (leave blank to keep)' : 'Set webhook secret') + '" style="width:100%"></label>' +
              '<button type="button" class="s137-btn pri" id="s138BolnaSave">Save Bolna Config</button>' +
            '</div>' +
          '</div>';
          bHost.querySelector('#s138BolnaSave').onclick = function () {
            api('/api/v12138/bolna/config', {
              method: 'POST',
              body: JSON.stringify({
                enabled: bHost.querySelector('#s138BolnaOn').checked,
                agentId: bHost.querySelector('#s138BolnaAgent').value.trim(),
                callerId: bHost.querySelector('#s138BolnaCaller').value.trim() || '7413810777',
                workingStartIst: bHost.querySelector('#s138BolnaStart').value.trim() || '10:00',
                workingEndIst: bHost.querySelector('#s138BolnaEnd').value.trim() || '19:30',
                webhookSecret: bHost.querySelector('#s138BolnaSec').value.trim()
              })
            }).then(function (r) { toast(r && r.ok ? '✅ Bolna AI config saved' : ((r && r.error) || 'Save failed')); });
          };
        });
      }
    });
  };

  // ---------------------------------------------------------------- 7. Canonical course datalist for course inputs (UI side of the hard lock)
  var courseListReady = false;
  document.addEventListener('focusin', function (ev) {
    var el = ev.target;
    if (!el || el.tagName !== 'INPUT') return;
    var key = ((el.name || '') + ' ' + (el.id || '') + ' ' + (el.getAttribute('placeholder') || '')).toLowerCase();
    if (!/course/.test(key) || /fee|id|batch/.test(key)) return;
    if (!document.getElementById('s137CourseList')) {
      var dl = document.createElement('datalist'); dl.id = 's137CourseList'; document.body.appendChild(dl);
    }
    el.setAttribute('list', 's137CourseList'); el.setAttribute('autocomplete', 'off');
    if (courseListReady) return; courseListReady = true;
    api('/api/v12137/courses/canonical').then(function (j) {
      var dl2 = document.getElementById('s137CourseList');
      if (dl2 && j && Array.isArray(j.courses)) dl2.innerHTML = j.courses.map(function (c) { return '<option value="' + esc(c) + '"></option>'; }).join('');
    });
  });

  // ---------------------------------------------------------------- boot
  function boot() {
    patchSarathiHub();
    var idle = window.requestIdleCallback || function (fn) { return setTimeout(fn, 1500); };
    idle(function () {
      prewarmClips();
      var tries = 0;
      (function waitAuth() {
        if (window.__SMYK_SHELL_V2_ACTIVE) return;
        if (myEmail()) { dailyRadhaGreeting(); refreshProgress(false); patchSarathiHub(); return; }
        if (++tries < 40) setTimeout(waitAuth, 750);
      })();
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})(window, document);
