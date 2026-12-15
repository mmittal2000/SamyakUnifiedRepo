(function () {
  'use strict';
  if (window.__SMYK_V12135_NIGHT_OS_LOADED) return;
  window.__SMYK_V12135_NIGHT_OS_LOADED = true;

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function getAuthHeaders() {
    var st = window.STATE || {};
    var h = { 'Content-Type': 'application/json' };
    if (st.sessionToken) h['x-samyak-session-token'] = st.sessionToken;
    if (st.realEmail) h['x-samyak-real-user'] = st.realEmail;
    if (st.email) h['x-samyak-user'] = st.email;
    return h;
  }

  async function apiJson(url, opts) {
    var o = Object.assign({ credentials: 'include', headers: getAuthHeaders() }, opts || {});
    if (o.body && typeof o.body !== 'string') o.body = JSON.stringify(o.body);
    var r = await fetch(url, o);
    var j = await r.json().catch(function () { return { ok: false, error: 'HTTP ' + r.status }; });
    return { status: r.status, ok: r.ok, data: j };
  }

  function showToast(msg) {
    if (typeof window.toast === 'function') return window.toast(msg);
    var t = document.getElementById('smyk12135Toast');
    if (!t) {
      t = document.createElement('div');
      t.id = 'smyk12135Toast';
      t.style.cssText = 'position:fixed;bottom:22px;right:22px;z-index:100500;background:#0f172a;color:#fff;padding:11px 16px;border-radius:14px;font-size:12.5px;font-weight:800;box-shadow:0 16px 40px rgba(15,23,42,0.28);max-width:420px;';
      document.body.appendChild(t);
    }
    t.textContent = msg;
    t.style.display = 'block';
    clearTimeout(t._tm);
    t._tm = setTimeout(function () { t.style.display = 'none'; }, 4200);
  }

  function injectV12135Styles() {
    if (document.getElementById('smyk12135Styles')) return;
    var st = document.createElement('style');
    st.id = 'smyk12135Styles';
    st.textContent = [
      '.smyk12135-glass-sitemap{margin:28px auto 76px;max-width:1360px;padding:20px 22px;border-radius:24px;background:linear-gradient(135deg,rgba(255,255,255,0.72),rgba(238,242,255,0.62));backdrop-filter:blur(22px) saturate(180%);-webkit-backdrop-filter:blur(22px) saturate(180%);border:1px solid rgba(255,255,255,0.82);box-shadow:0 20px 56px rgba(15,23,42,0.08),inset 0 1px 0 rgba(255,255,255,0.9);font-family:-apple-system,BlinkMacSystemFont,"SF Pro Display","Segoe UI",sans-serif;}',
      '.smyk12135-sm-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(270px,1fr));gap:14px;margin-top:16px;}',
      '.smyk12135-sm-card{background:rgba(255,255,255,0.66);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);border:1px solid rgba(148,163,184,0.24);border-radius:18px;padding:14px 15px;transition:transform .18s ease,box-shadow .18s ease,border-color .18s ease;}',
      '.smyk12135-sm-card:hover{transform:translateY(-2px);box-shadow:0 14px 30px rgba(37,99,235,0.09);border-color:rgba(99,102,241,0.38);}',
      '.smyk12135-sm-link{display:flex;align-items:center;gap:10px;padding:7px 9px;border-radius:12px;text-decoration:none;color:#0f172a;transition:background .15s ease,transform .15s ease;}',
      '.smyk12135-sm-link:hover{background:rgba(37,99,235,0.08);transform:translateX(2px);}',
      '.smyk12135-sm-ico{width:28px;height:28px;border-radius:9px;display:inline-flex;align-items:center;justify-content:center;font-size:14px;flex:0 0 28px;}',
      '.smyk12135-help-pop{position:fixed;top:62px;right:18px;width:360px;max-width:calc(100vw - 24px);z-index:100400;background:rgba(255,255,255,0.88);backdrop-filter:blur(22px) saturate(180%);-webkit-backdrop-filter:blur(22px) saturate(180%);border:1px solid rgba(255,255,255,0.9);border-radius:20px;box-shadow:0 24px 60px rgba(15,23,42,0.18);padding:16px;color:#0f172a;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;}',
      '.smyk12135-modal-bg{position:fixed;inset:0;z-index:100450;background:rgba(15,23,42,0.48);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);display:flex;align-items:center;justify-content:center;padding:16px;}',
      '.smyk12135-modal-card{width:100%;max-width:860px;max-height:90vh;overflow-y:auto;background:rgba(255,255,255,0.94);backdrop-filter:blur(20px);border:1px solid rgba(255,255,255,0.92);border-radius:24px;padding:22px 24px;box-shadow:0 30px 80px rgba(15,23,42,0.22);color:#0f172a;}',
      '.smyk12135-kanha-blend{mix-blend-mode:multiply;border-radius:16px;object-fit:contain;max-width:100%;}',
      '.smyk12135-radha-aura{background:radial-gradient(circle at 50% 45%,rgba(253,224,71,0.34),rgba(244,114,182,0.16),rgba(255,255,255,0.82));border:1.5px solid rgba(245,158,11,0.55)!important;box-shadow:0 0 36px rgba(245,158,11,0.24)!important;}',
      '@keyframes smykPetalFloat{0%{transform:translateY(0) rotate(0deg);opacity:.9}100%{transform:translateY(-28px) rotate(18deg);opacity:0}}',
      '.smyk12135-petal{display:inline-block;animation:smykPetalFloat 3.4s ease-in-out infinite;}'
    ].join('');
    document.head.appendChild(st);
  }

  // =========================================================================
  // 1. SINGLE COMMON HELP POPUP ICON (AUTO-CLOSES ON OUTSIDE CLICK!)
  // =========================================================================
  function closeUnifiedHelpPopover() {
    var pop = document.getElementById('smyk12135UnifiedHelpPopover');
    if (pop) pop.remove();
  }

  function ensureSingleCommonHelpButton() {
    var st = window.STATE || {};
    if (!st.authenticated) return;
    var hdr = document.getElementById('smyk700AppleHeader');
    if (!hdr) return;
    if (document.getElementById('smyk12135UnifiedHelpBtn')) return;
    var rightCluster = hdr.querySelector('.smyk700-hdr-right') || hdr;
    var btn = document.createElement('button');
    btn.id = 'smyk12135UnifiedHelpBtn';
    btn.type = 'button';
    btn.title = 'Samyak Unified Help, 24-Day Training, Role Cheat-Sheet & Ask Kanha Guide';
    btn.style.cssText = 'display:inline-flex;align-items:center;gap:5px;padding:6px 11px;border-radius:999px;border:1px solid rgba(99,102,241,0.32);background:rgba(255,255,255,0.82);backdrop-filter:blur(10px);color:#1e293b;font-size:12px;font-weight:800;cursor:pointer;box-shadow:0 2px 8px rgba(15,23,42,0.06);';
    btn.innerHTML = '<span>❓</span><span>Help</span>';
    btn.onclick = function (ev) {
      ev.stopPropagation();
      var existing = document.getElementById('smyk12135UnifiedHelpPopover');
      if (existing) { existing.remove(); return; }
      openUnifiedHelpPopover();
    };
    rightCluster.insertBefore(btn, rightCluster.firstChild);
  }

  function openUnifiedHelpPopover() {
    closeUnifiedHelpPopover();
    injectV12135Styles();
    var v = (window.STATE && window.STATE.bootstrap && window.STATE.bootstrap.viewer) || {};
    var pop = document.createElement('div');
    pop.id = 'smyk12135UnifiedHelpPopover';
    pop.className = 'smyk12135-help-pop';
    pop.setAttribute('data-v12135-help-popup', '1');
    pop.onclick = function (e) { e.stopPropagation(); };
    pop.innerHTML =
      '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">' +
        '<div><div style="font-size:14px;font-weight:900;">✨ Samyak Unified Help &amp; Sarathi</div>' +
        '<div style="font-size:11px;color:#64748b;">Role: ' + esc(v.role || 'Staff') + ' · Click outside anywhere to close</div></div>' +
        '<button type="button" id="smyk12135HelpCloseBtn" style="border:none;background:#f1f5f9;border-radius:999px;width:26px;height:26px;cursor:pointer;font-weight:900;">✕</button>' +
      '</div>' +
      '<div style="display:grid;gap:7px;">' +
        '<button type="button" onclick="window.openKanhaSarathiHubV12135()" style="text-align:left;padding:10px 12px;border-radius:13px;border:1px solid #fde68a;background:linear-gradient(135deg,#fffbeb,#fef3c7);cursor:pointer;display:flex;align-items:center;gap:10px;">' +
          '<img src="/assets/kanha/gifts/morpankh.png" style="width:28px;height:28px;object-fit:contain;" alt="Kanha" />' +
          '<div><div style="font-size:12.5px;font-weight:900;color:#78350f;">Ask Kanha + Radha Ji 3D Sarathi</div><div style="font-size:11px;color:#92400e;">Voice Co-Pilot, Trophies, Asura-Vadh &amp; 15s Shanti Reset</div></div>' +
        '</button>' +
        '<button type="button" onclick="window.openUnifiedHelpQuickTabV12135(\'TRAINING_24D\')" style="text-align:left;padding:9px 12px;border-radius:12px;border:1px solid #e2e8f0;background:#fff;cursor:pointer;">' +
          '<div style="font-size:12.5px;font-weight:800;">🎓 24-Day Mastery &amp; Induction Training</div><div style="font-size:11px;color:#64748b;">Role-wise daily curriculum, quizzes &amp; SOP walkthroughs</div>' +
        '</button>' +
        '<button type="button" onclick="window.openUnifiedHelpQuickTabV12135(\'CHEATSHEET\')" style="text-align:left;padding:9px 12px;border-radius:12px;border:1px solid #e2e8f0;background:#fff;cursor:pointer;">' +
          '<div style="font-size:12.5px;font-weight:800;">📋 Role Cheat-Sheet &amp; Daily Checklist</div><div style="font-size:11px;color:#64748b;">No-Demo Policy, Expert Tech Consultation &amp; Hisab SLA</div>' +
        '</button>' +
        '<button type="button" onclick="window.openUnifiedHelpQuickTabV12135(\'SHANTI_RESET\')" style="text-align:left;padding:9px 12px;border-radius:12px;border:1px solid #d1fae5;background:#ecfdf5;cursor:pointer;">' +
          '<div style="font-size:12.5px;font-weight:800;color:#065f46;">🪷 1-Tap "Shanti &amp; Sankalp" 15s Reset</div><div style="font-size:11px;color:#047857;">Calm 4-4-4 breath + 1-line Gita focus spark</div>' +
        '</button>' +
      '</div>';
    document.body.appendChild(pop);
    var cBtn = document.getElementById('smyk12135HelpCloseBtn');
    if (cBtn) cBtn.onclick = closeUnifiedHelpPopover;
  }

  document.addEventListener('click', function (ev) {
    var pop = document.getElementById('smyk12135UnifiedHelpPopover');
    if (!pop) return;
    var btn = document.getElementById('smyk12135UnifiedHelpBtn');
    if (pop.contains(ev.target) || (btn && btn.contains(ev.target))) return;
    pop.remove();
  });

  window.openUnifiedHelpQuickTabV12135 = function (mode) {
    closeUnifiedHelpPopover();
    if (mode === 'TRAINING_24D') {
      if (typeof window.navV700 === 'function') window.navV700('ACADEMY');
      else showToast('🎓 Opening 24-Day Training Academy...');
      return;
    }
    if (mode === 'SHANTI_RESET') {
      window.openKanhaSarathiHubV12135('SHANTI');
      return;
    }
    window.openKanhaSarathiHubV12135('CHEATSHEET');
  };

  // =========================================================================
  // 2. DIVINE ASK KANHA + RADHA JI 3D SARATHI HUB
  // =========================================================================
  window.openKanhaSarathiHubV12135 = async function (initialPanel) {
    closeUnifiedHelpPopover();
    injectV12135Styles();
    var r = await apiJson('/api/v12135/kanha/sarathi-state');
    var d = (r && r.data && r.data.ok) ? r.data : null;
    if (!d) { showToast('⚠️ Could not load Kanha Sarathi state'); return; }

    var old = document.getElementById('smyk12135KanhaModal');
    if (old) old.remove();
    var bg = document.createElement('div');
    bg.id = 'smyk12135KanhaModal';
    bg.className = 'smyk12135-modal-bg';
    bg.onclick = function (e) { if (e.target === bg) bg.remove(); };

    var scene = d.radhaUnlocked ? d.media.scenes.radhaBlessing : (d.media.scenes[d.timeMagic.recommendedClip] || d.media.scenes.guide);
    var unlockedSet = new Set(d.trophiesUnlocked || []);

    bg.innerHTML =
      '<div class="smyk12135-modal-card ' + (d.radhaUnlocked ? 'smyk12135-radha-aura' : '') + '" id="smyk12135KanhaCard">' +
        '<div style="display:flex;justify-content:space-between;align-items:flex-start;gap:12px;margin-bottom:14px;">' +
          '<div>' +
            '<div style="font-size:19px;font-weight:900;">' + esc(d.timeMagic.greeting) + (d.radhaUnlocked ? ' <span class="smyk12135-petal">🪷</span>' : '') + '</div>' +
            '<div style="font-size:12px;color:#475569;margin-top:2px;">' + esc(d.timeMagic.gitaSpark) + '</div>' +
          '</div>' +
          '<button type="button" onclick="document.getElementById(\'smyk12135KanhaModal\').remove()" style="border:1px solid #cbd5e1;background:#fff;border-radius:999px;padding:5px 12px;font-weight:800;cursor:pointer;">✕ Close</button>' +
        '</div>' +

        '<div style="display:grid;grid-template-columns:230px 1fr;gap:16px;align-items:start;">' +
          '<div style="background:#fff;border-radius:18px;padding:12px;border:1px solid #e2e8f0;text-align:center;">' +
            '<div id="smyk12135KanhaStageMedia">' +
              '<img src="' + esc(scene.poster) + '" alt="' + esc(scene.label) + '" class="smyk12135-kanha-blend" style="width:196px;height:196px;" />' +
            '</div>' +
            '<div style="margin-top:8px;font-size:11.5px;font-weight:900;color:' + (d.radhaUnlocked ? '#b45309' : '#2563eb') + ';">' + esc(d.divineModeLabel) + '</div>' +
            '<div style="height:8px;background:#e2e8f0;border-radius:999px;overflow:hidden;margin:6px 0;"><div style="width:' + d.workDonePct + '%;height:100%;background:linear-gradient(90deg,#3b82f6,#f59e0b);"></div></div>' +
            '<div style="font-size:11px;color:#475569;font-weight:700;">Work Done: ' + d.workDonePct + '% · Karma XP: ' + d.karmaXp + ' · Streak: ' + d.streakDays + 'd ' + (d.makkhanShieldActive ? '🛡️' : '') + '</div>' +
            '<button type="button" id="smyk12135PlayClipBtn" style="margin-top:8px;width:100%;padding:6px 10px;border-radius:10px;border:1px solid #bfdbfe;background:#eff6ff;color:#1d4ed8;font-size:11.5px;font-weight:800;cursor:pointer;">▶ Play 3D Motion Clip</button>' +
          '</div>' +

          '<div style="display:grid;gap:12px;">' +
            '<div style="background:rgba(255,255,255,0.85);border:1px solid #e2e8f0;border-radius:16px;padding:12px;">' +
              '<div style="font-size:12px;font-weight:900;margin-bottom:8px;">🏆 Sacred Trophy Shelf (Persisted in PG)</div>' +
              '<div style="display:grid;grid-template-columns:repeat(5,1fr);gap:8px;">' +
                d.media.gifts.map(function (g) {
                  var has = unlockedSet.has(g.id);
                  return '<button type="button" data-award-gift="' + g.id + '" title="' + esc(g.name + ' — ' + g.subtitle) + '" style="padding:8px 4px;border-radius:12px;border:1px solid ' + (has ? '#f59e0b' : '#e2e8f0') + ';background:' + (has ? '#fffbeb' : '#f8fafc') + ';opacity:' + (has ? '1' : '0.58') + ';cursor:pointer;text-align:center;">' +
                    '<img src="' + esc(g.icon) + '" style="width:42px;height:42px;object-fit:contain;display:block;margin:0 auto 4px;" alt="' + esc(g.name) + '" />' +
                    '<div style="font-size:10px;font-weight:900;color:#0f172a;">' + esc(g.name) + '</div>' +
                  '</button>';
                }).join('') +
              '</div>' +
            '</div>' +

            '<div style="background:rgba(255,255,255,0.85);border:1px solid #fee2e2;border-radius:16px;padding:12px;">' +
              '<div style="font-size:12px;font-weight:900;margin-bottom:8px;color:#991b1b;">⚡ Asura-Vadh Bad-Habit Slayer (Click to Zap!)</div>' +
              '<div style="display:grid;grid-template-columns:repeat(2,1fr);gap:8px;">' +
                d.media.asuras.map(function (a) {
                  return '<button type="button" data-slay-asura="' + a.id + '" style="text-align:left;padding:8px 10px;border-radius:12px;border:1px solid #fecaca;background:#fff1f2;cursor:pointer;">' +
                    '<div style="font-size:12px;font-weight:900;color:#be123c;">🔱 ' + esc(a.name) + ' <span style="font-weight:600;color:#64748b;">' + esc(a.tagline) + '</span></div>' +
                    '<div style="font-size:10.5px;color:#475569;">' + esc(a.trigger) + ' (+' + a.xp + ' XP)</div>' +
                  '</button>';
                }).join('') +
              '</div>' +
            '</div>' +

            '<div style="background:rgba(255,255,255,0.85);border:1px solid #e2e8f0;border-radius:16px;padding:12px;">' +
              '<div style="font-size:12px;font-weight:900;margin-bottom:6px;">🎯 Sarathi Top-3 Priorities &amp; Voice Actions (Chirp 3 HD Hinglish)</div>' +
              d.top3Priorities.map(function (p, i) {
                return '<div style="font-size:11.5px;padding:4px 0;font-weight:700;color:#1e293b;">' + (i + 1) + '. ' + esc(p.title) + '</div>';
              }).join('') +
              '<div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:8px;">' +
                '<button type="button" id="smyk12135VoiceFormBtn" style="padding:6px 10px;border-radius:10px;border:1px solid #cbd5e1;background:#fff;font-size:11px;font-weight:800;cursor:pointer;">🎙️ Bol Kar Form Bharo</button>' +
                '<button type="button" id="smyk12135CoachBtn" style="padding:6px 10px;border-radius:10px;border:1px solid #cbd5e1;background:#fff;font-size:11px;font-weight:800;cursor:pointer;">🗣️ 60s Practice Coach</button>' +
                '<button type="button" id="smyk12135ShantiBtn" style="padding:6px 10px;border-radius:10px;border:1px solid #a7f3d0;background:#ecfdf5;color:#065f46;font-size:11px;font-weight:800;cursor:pointer;">🪷 15s Shanti &amp; Sankalp</button>' +
              '</div>' +
              '<div id="smyk12135KanhaActionOut" style="margin-top:8px;font-size:11.5px;color:#334155;"></div>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</div>';

    document.body.appendChild(bg);

    function playClipInStage(clipObj) {
      var host = document.getElementById('smyk12135KanhaStageMedia');
      if (!host || !clipObj) return;
      host.innerHTML = '<video src="' + esc(clipObj.video) + '" poster="' + esc(clipObj.poster) + '" autoplay playsinline muted loop class="smyk12135-kanha-blend" style="width:196px;height:196px;"></video>';
    }

    var playBtn = document.getElementById('smyk12135PlayClipBtn');
    if (playBtn) playBtn.onclick = function () { playClipInStage(scene); };

    bg.querySelectorAll('[data-slay-asura]').forEach(function (el) {
      el.onclick = async function () {
        var rSl = await apiJson('/api/v12135/kanha/slay-asura', { method: 'POST', body: { asuraId: el.getAttribute('data-slay-asura') } });
        if (rSl.ok && rSl.data && rSl.data.ok) {
          playClipInStage(rSl.data.clip);
          showToast(rSl.data.karmaVictoryToast);
        }
      };
    });

    bg.querySelectorAll('[data-award-gift]').forEach(function (el) {
      el.onclick = async function () {
        var rGf = await apiJson('/api/v12135/kanha/award-gift', { method: 'POST', body: { giftId: el.getAttribute('data-award-gift') } });
        if (rGf.ok && rGf.data && rGf.data.ok) {
          playClipInStage(rGf.data.clip);
          showToast(rGf.data.toast);
        }
      };
    });

    var shantiBtn = document.getElementById('smyk12135ShantiBtn');
    if (shantiBtn) shantiBtn.onclick = function () {
      var out = document.getElementById('smyk12135KanhaActionOut');
      if (out) out.innerHTML = '<div style="padding:8px 10px;border-radius:10px;background:#ecfdf5;color:#065f46;font-weight:800;">🪷 15s Shanti &amp; Sankalp: Inhale 4s · Hold 4s · Exhale 4s — "' + esc(d.timeMagic.gitaSpark) + '"</div>';
    };
    if (initialPanel === 'SHANTI' && shantiBtn) shantiBtn.click();

    var coachBtn = document.getElementById('smyk12135CoachBtn');
    if (coachBtn) coachBtn.onclick = async function () {
      var rc = await apiJson('/api/v12135/kanha/practice-coach', { method: 'POST', body: { objection: 'Parent requesting free demo class', userPitch: 'We offer 1-on-1 Expert Technical Consultation instead of free demo.' } });
      var out = document.getElementById('smyk12135KanhaActionOut');
      if (out && rc.data && rc.data.ok) {
        out.innerHTML = '<div style="padding:8px 10px;border-radius:10px;background:#eff6ff;color:#1e3a8a;"><strong>Coach Score: ' + rc.data.score + '/100</strong><br/>' + esc(rc.data.idealHinglishScript) + '</div>';
      }
    };

    var vfBtn = document.getElementById('smyk12135VoiceFormBtn');
    if (vfBtn) vfBtn.onclick = async function () {
      var rv = await apiJson('/api/v12135/kanha/voice-to-form', { method: 'POST', body: { transcript: 'Expense utility items Rs 960 for branch' } });
      var out = document.getElementById('smyk12135KanhaActionOut');
      if (out && rv.data && rv.data.ok) {
        out.innerHTML = '<div style="padding:8px 10px;border-radius:10px;background:#f8fafc;border:1px solid #cbd5e1;"><strong>' + esc(rv.data.inferredFormType) + ':</strong> ' + esc(rv.data.sarathiReply) + '</div>';
      }
    };
  };

  // =========================================================================
  // 3. GLASSMORPHIC APPLE OS SITEMAP QUICK-JUMP REDESIGN (4 BALANCED CARDS!)
  // =========================================================================
  window.renderGlassmorphicSitemapV12135 = function (v) {
    injectV12135Styles();
    var st = window.STATE || {};
    if (!st.authenticated) return;
    var viewer = v || (st.bootstrap && st.bootstrap.viewer) || {};
    var isPartner = Boolean(viewer.isPartner || viewer.isFranchisePartnerScoped);
    var isCmd = Boolean(viewer.isCmd || viewer.isEffectiveCmd);
    var em = String(viewer.realEmail || viewer.email || '').toLowerCase();
    var canSeeMm = ['mmittal2000@gmail.com', 'slsharma365@gmail.com', 'rklodi95@gmail.com', 'khanmdzahid@gmail.com'].includes(em);
    var canSeeWaiver = ['mmittal2000@gmail.com', 'ggoyal75top@gmail.com', 'girish.goyal@samyakinfotech.com'].includes(em);

    var categories = [
      {
        title: 'Core Operations',
        accent: '#dbeafe',
        color: '#1d4ed8',
        items: [
          { ico: '🔥', title: 'Student Leads CRM', sub: 'Live follow-ups & No-Demo consults', act: "window.navV700('LEADS')" },
          { ico: '🎓', title: 'Students & Submitted Forms', sub: 'Admissions, Due Fees & Sheet Outbox', act: "window.navV700('STUDENTS')" },
          { ico: '📚', title: 'LMS & Courses', sub: '150+ Branches certified curriculum', act: "window.navV700('LMS')" }
        ]
      },
      {
        title: 'Growth & Partners',
        accent: '#fce7f3',
        color: '#be185d',
        items: [
          { ico: '🏢', title: 'Franchise Leads (PG SSOT)', sub: 'Newest-first & Today-Assigned BDMs', act: "window.navV700('FRANCHISE')" },
          { ico: '🤝', title: 'Partner Royalty & +18% GST Pay', sub: '15%/11% cutoff, Book & Cert Charges', act: "window.openPartnerRoyaltyDeskV12135()" },
          { ico: '🔍', title: 'Know Your Prospect AI', sub: 'Grounded web + Samyak PG history', act: "window.openKnowYourProspectV12135('FRANCHISE_LEAD')" }
        ].concat(canSeeWaiver ? [{ ico: '⚖️', title: 'Waiver Governance (Girish → CMD)', sub: 'Exclusive deviation approvals', act: "window.openPartnerRoyaltyDeskV12135('WAIVERS')" }] : [])
      },
      {
        title: 'Finance & Governance',
        accent: '#dcfce7',
        color: '#15803d',
        items: [
          { ico: '🏦', title: 'Accounts & Hisab Kitab', sub: 'Zero-drift ledger & bank recon', act: "window.navV700('ACCOUNTS')" }
        ].concat(!isPartner ? [{ ico: '💳', title: 'Payment Request to Accounts', sub: 'Staff → Shankar → CMD → Paid flow', act: "window.openPaymentRequestsDeskV12135()" }] : [])
          .concat(canSeeMm ? [{ ico: '👑', title: 'MM Properties & Vacate Alerts', sub: '90d/60d/30d Agreement countdowns', act: "window.openMmPropertiesDeskV12135()" }] : [])
      },
      {
        title: 'Team, AI & Admin',
        accent: '#fef3c7',
        color: '#b45309',
        items: [
          { ico: '🦚', title: 'Ask Kanha + Radha Ji Sarathi', sub: 'Trophies, Asura-Vadh & Voice Co-Pilot', act: "window.openKanhaSarathiHubV12135()" },
          { ico: '💼', title: 'Hiring 2026 Master (PG SSOT)', sub: '4,054+ candidates & 15% Active gate', act: "window.openHiringMaster2026DeskV12135()" }
        ].concat(isCmd ? [{ ico: '🛡️', title: 'Unified 5-Tab Admin Hub', sub: 'Partner SSOT, Rules & Access Controls', act: "window.navV700('ADMIN')" }] : [])
      }
    ];

    var footer = document.getElementById('smyk12128SitemapFooter');
    if (!footer) {
      footer = document.createElement('footer');
      footer.id = 'smyk12128SitemapFooter';
      document.body.appendChild(footer);
    }
    footer.className = 'smyk12135-glass-sitemap smyk-portal-sitemap-footer';
    footer.setAttribute('data-v12135-glass-sitemap', '1');
    footer.style.cssText = '';
    // v12.1.40: sitemap footer collapsed by default unless the user explicitly expanded ('0' = expanded)
    var collapsed = (typeof window.__SMYK_SITEMAP_COLLAPSED_V12128 === 'boolean') ? window.__SMYK_SITEMAP_COLLAPSED_V12128 : (function(){ try { return localStorage.getItem('smyk_sitemap_collapsed_v12128') !== '0'; } catch(_e){ return true; } })();
    footer.innerHTML =
      '<div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;">' +
        '<div>' +
          '<div style="font-size:15px;font-weight:900;color:#0f172a;letter-spacing:-0.01em;">🗺️ Samyak One Portal Sitemap — Quick Jump to All Role-Accessible Modules</div>' +
          '<div style="font-size:11.5px;color:#475569;margin-top:2px;">Glassmorphic Apple OS Navigation · Role-Scoped (' + esc(viewer.role || 'Staff') + ')</div>' +
        '</div>' +
        '<button type="button" id="smyk12128SitemapToggleBtn" style="padding:6px 13px;border-radius:999px;border:1px solid rgba(148,163,184,0.45);background:rgba(255,255,255,0.85);color:#0f172a;font-size:11.5px;font-weight:800;cursor:pointer;">' + (collapsed ? '▾ Expand Sitemap' : '▴ Collapse') + '</button>' +
      '</div>' +
      (collapsed ? '' : (
        '<div class="smyk12135-sm-grid">' +
          categories.map(function (cat) {
            return '<div class="smyk12135-sm-card" data-sitemap-card="' + esc(cat.title) + '">' +
              '<div style="font-size:11px;font-weight:900;text-transform:uppercase;letter-spacing:0.06em;color:' + cat.color + ';margin-bottom:8px;">' + esc(cat.title) + '</div>' +
              '<div style="display:flex;flex-direction:column;gap:4px;">' +
                cat.items.map(function (it) {
                  return '<a href="#" class="smyk12135-sm-link" onclick="event.preventDefault();' + it.act + ';">' +
                    '<span class="smyk12135-sm-ico" style="background:' + cat.accent + ';">' + it.ico + '</span>' +
                    '<span style="min-width:0;"><div style="font-size:12.5px;font-weight:800;color:#0f172a;">' + esc(it.title) + '</div><div style="font-size:10.5px;color:#64748b;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">' + esc(it.sub) + '</div></span>' +
                  '</a>';
                }).join('') +
              '</div>' +
            '</div>';
          }).join('') +
        '</div>'
      ));
    var tBtn = footer.querySelector('#smyk12128SitemapToggleBtn');
    if (tBtn) tBtn.onclick = function () {
      // v12.1.40: toggle from the resolved local state + persist choice
      window.__SMYK_SITEMAP_COLLAPSED_V12128 = !collapsed;
      try{localStorage.setItem('smyk_sitemap_collapsed_v12128', collapsed ? '0' : '1')}catch(_e){}
      window.renderGlassmorphicSitemapV12135(viewer);
    };
  };

  // =========================================================================
  // 4. QUICK MODALS FOR TRACKS 4, 5, 6, 7 (LAZY ON-DEMAND)
  // =========================================================================
  function openSimpleDrawer(id, title, bodyHtml) {
    injectV12135Styles();
    var old = document.getElementById(id);
    if (old) old.remove();
    var bg = document.createElement('div');
    bg.id = id;
    bg.className = 'smyk12135-modal-bg';
    bg.onclick = function (e) { if (e.target === bg) bg.remove(); };
    bg.innerHTML = '<div class="smyk12135-modal-card"><div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;"><h3 style="margin:0;font-size:17px;font-weight:900;">' + esc(title) + '</h3><button type="button" onclick="document.getElementById(\'' + id + '\').remove()" style="border:1px solid #cbd5e1;background:#fff;border-radius:999px;padding:4px 12px;font-weight:800;cursor:pointer;">✕</button></div>' + bodyHtml + '</div>';
    document.body.appendChild(bg);
    return bg;
  }

  window.openPaymentRequestsDeskV12135 = async function () {
    var r = await apiJson('/api/v12135/payment-requests');
    if (!r.ok) { showToast('⛔ ' + ((r.data && r.data.error) || 'Access denied')); return; }
    var items = r.data.items || [];
    var html = '<div style="margin-bottom:12px;padding:12px;border-radius:14px;background:#f8fafc;border:1px solid #e2e8f0;font-size:12px;">' +
      '<strong>Workflow:</strong> Brand-Owned Staff → Shankar (Accounts Review / Discrepancy) → CMD Manish Approval → Shankar Marks Paid (+ Screenshot)' +
      '</div>' +
      '<div style="display:grid;gap:8px;">' +
      (items.length ? items.slice(0, 20).map(function (it) {
        return '<div style="padding:10px 12px;border-radius:12px;border:1px solid #e2e8f0;background:#fff;display:flex;justify-content:space-between;align-items:center;">' +
          '<div><strong>' + esc(it.request_id) + ' · ₹' + esc(it.amount_rs) + '</strong> — ' + esc(it.purpose) + '<div style="font-size:11px;color:#64748b;">' + esc(it.submitter_name || it.submitter_email) + ' · Payee: ' + esc(it.payee_details) + '</div></div>' +
          '<span style="padding:3px 9px;border-radius:999px;background:#eff6ff;color:#1d4ed8;font-size:11px;font-weight:800;">' + esc(it.status) + '</span>' +
        '</div>';
      }).join('') : '<div style="color:#64748b;font-size:12px;">No payment requests submitted yet.</div>') +
      '</div>';
    openSimpleDrawer('smyk12135PayReqModal', '💳 Brand-Owned Payment Request to Accounts', html);
  };

  window.openPartnerRoyaltyDeskV12135 = async function () {
    var [rm, rc] = await Promise.all([
      apiJson('/api/v12135/partners/masterdata'),
      apiJson('/api/v12135/partners/royalty-calc?slabPct=15&grossFeeCollectionRs=100000&state=Rajasthan')
    ]);
    var c = (rc.data && rc.data.calc) || {};
    var html = '<div style="padding:12px;border-radius:14px;background:#fffbeb;border:1px solid #fde68a;margin-bottom:12px;font-size:12px;">' +
      '<strong>Partner SSOT:</strong> ' + ((rm.data && rm.data.count) || 0) + ' master rows in PG' + ((rm.data && rm.data.centersSsotV12140) ? (' = ' + rm.data.centersSsotV12140.partnersTotal + ' Partners (' + rm.data.centersSsotV12140.pills.ACTIVE + ' Active / ' + rm.data.centersSsotV12140.pills.HOLD + ' Hold / ' + rm.data.centersSsotV12140.pills.CLOSED + ' Closed) + ' + rm.data.centersSsotV12140.brandOwnedRowsInMaster + ' Brand-Owned row · Live Centers ' + rm.data.centersSsotV12140.liveCenters) : '') + ' (Sheet read sunset · 1-way backup only) · ' +
      '<strong>Mandatory +18% GST</strong> on Royalty, Book Charges, Certificate Charges &amp; Misc Demands · ' +
      '<strong>Countdown to 3rd:</strong> ' + ((c.countdownTo3rd && c.countdownTo3rd.daysLeft) || 0) + 'd ' + ((c.countdownTo3rd && c.countdownTo3rd.hoursLeft) || 0) + 'h left.' +
      '</div>' +
      '<div style="font-size:12px;color:#334155;">Sample ₹1,00,000 (15% Slab on/before 3rd → 11%): Base ₹' + esc(c.baseAmountRs) + ' + GST 18% (₹' + esc(c.gstTotalRs) + ') = <strong>₹' + esc(c.totalPayableRs) + '</strong></div>';
    openSimpleDrawer('smyk12135PartnerRoyaltyModal', '🤝 Partner SSOT, Royalty Engine & +18% GST Payments', html);
  };

  window.openMmPropertiesDeskV12135 = async function () {
    var r = await apiJson('/api/v12135/mm/properties');
    if (!r.ok) { showToast('⛔ ' + ((r.data && r.data.error) || 'Access denied')); return; }
    var items = r.data.items || [];
    var html = '<div style="margin-bottom:10px;font-size:12px;color:#475569;">Access Tier: <strong>' + esc(r.data.tier) + '</strong> · Rent Financial Visibility: <strong>' + (r.data.canViewRent ? 'ENABLED (CMD/Shankar)' : 'HIDDEN (Ops Photos/Bills/Dates Only)') + '</strong> · Active Vacate Alerts: <strong>' + r.data.vacateAlertCount + '</strong></div>' +
      '<div style="display:grid;gap:8px;">' +
      items.map(function (p) {
        return '<div style="padding:10px 12px;border-radius:12px;border:1px solid #e2e8f0;background:#fff;">' +
          '<div style="display:flex;justify-content:space-between;align-items:center;"><strong>' + esc(p.propertyName) + '</strong><span style="font-size:11px;font-weight:800;color:#b45309;">' + esc(p.vacateAlertLabel) + '</span></div>' +
          '<div style="font-size:11.5px;color:#475569;margin-top:3px;">Tenant: ' + esc(p.tenantName) + ' · Agreement: ' + esc(p.agreementStartDate || '—') + ' → ' + esc(p.agreementEndDate || '—') +
          (r.data.canViewRent ? (' · Rent: <strong>₹' + esc(p.rentAmountRs) + '</strong> (Expected: ₹' + esc(p.expectedRentRs) + ')') : '') + '</div>' +
        '</div>';
      }).join('') + '</div>';
    openSimpleDrawer('smyk12135MmPropsModal', '👑 MM Properties & Vacate Countdown Alerts', html);
  };

  window.openHiringMaster2026DeskV12135 = async function () {
    var r = await apiJson('/api/v12135/hiring/master-2026?page=1&pageSize=20');
    if (!r.ok) { showToast('⛔ ' + ((r.data && r.data.error) || 'Hiring restricted to 15% Active centers')); return; }
    var items = r.data.items || [];
    var html = '<div style="margin-bottom:10px;font-size:12px;color:#475569;">PG SSOT Total Candidates: <strong>' + esc(r.data.totalMasterCount) + '</strong> (2026 Master Sheet · 1-way Sheet backup)</div>' +
      '<div style="display:grid;gap:6px;">' +
      items.slice(0, 15).map(function (c) {
        return '<div style="padding:8px 10px;border-radius:10px;border:1px solid #e2e8f0;background:#fff;display:flex;justify-content:space-between;align-items:center;gap:8px;">' +
          '<div style="font-size:12px;"><strong>' + esc(c.candidate_name || c.candidateName) + '</strong> · ' + esc(c.profile) + ' (' + esc(c.location) + ')<div style="font-size:11px;color:#64748b;">' + esc(c.status) + ' · Called By: ' + esc(c.called_by || c.calledBy) + '</div></div>' +
          '<button type="button" onclick="window.openKnowYourProspectV12135(\'HIRING_CANDIDATE\',\'' + esc(c.candidate_name || c.candidateName) + '\',\'' + esc(c.mobile) + '\',\'' + esc(c.location) + '\',\'' + esc(c.profile) + '\')" style="padding:4px 9px;border-radius:8px;border:1px solid #bfdbfe;background:#eff6ff;color:#1d4ed8;font-size:11px;font-weight:800;cursor:pointer;white-space:nowrap;">🔍 Know Prospect</button>' +
        '</div>';
      }).join('') + '</div>';
    openSimpleDrawer('smyk12135HiringModal', '💼 Hiring 2026 Master Sheet (PG SSOT)', html);
  };

  window.openKnowYourProspectV12135 = async function (entityType, name, mobile, city, profile) {
    var r = await apiJson('/api/v12135/ai/know-your-prospect', {
      method: 'POST',
      body: { entityType: entityType || 'FRANCHISE_LEAD', name: name || 'Prospect', mobile: mobile || '', city: city || '', profile: profile || '' }
    });
    if (!r.ok || !r.data || !r.data.ok) { showToast('⚠️ Could not load prospect intelligence'); return; }
    var d = r.data;
    var html = '<div style="padding:12px;border-radius:14px;background:#f8fafc;border:1px solid #cbd5e1;margin-bottom:10px;font-size:12.5px;">' + esc(d.webSummary) + '</div>' +
      '<div style="font-size:12px;font-weight:900;margin-bottom:6px;">🎯 Tailored Conversation Hooks</div>' +
      '<ul style="margin:0 0 12px 18px;font-size:12px;color:#1e293b;">' + (d.conversationHooks || []).map(function (h) { return '<li>' + esc(h) + '</li>'; }).join('') + '</ul>' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap;">' + (d.verifiedQuickSearchLinks || []).map(function (l) {
        return '<a href="' + esc(l.url) + '" target="_blank" rel="noopener noreferrer" style="padding:6px 11px;border-radius:10px;background:#eff6ff;color:#1d4ed8;font-size:11.5px;font-weight:800;text-decoration:none;">🔗 ' + esc(l.label) + ' ↗</a>';
      }).join('') + '</div>';
    openSimpleDrawer('smyk12135ProspectModal', '🔍 Know Your Prospect — ' + (name || 'Intelligence'), html);
  };

  // Auto-attach Unified Help button & Glassmorphic Sitemap whenever authenticated UI renders!
  function syncV12135UiHooks() {
    var st = window.STATE || {};
    if (!st.authenticated || !st.bootstrap || !st.bootstrap.viewer) return;
    ensureSingleCommonHelpButton();
    if (typeof window.renderPortalSitemapFooterV12128 === 'function' && !window.renderPortalSitemapFooterV12128.__v12135Wrapped) {
      var wrapped = function (v) { return window.renderGlassmorphicSitemapV12135(v); };
      wrapped.__v12135Wrapped = true;
      window.renderPortalSitemapFooterV12128 = wrapped;
    }
    var ft = document.getElementById('smyk12128SitemapFooter');
    if (!ft || ft.getAttribute('data-v12135-glass-sitemap') !== '1') {
      window.renderGlassmorphicSitemapV12135(st.bootstrap.viewer);
    }
  }

  if (!window.__SMYK_SHELL_V2_ACTIVE) setInterval(syncV12135UiHooks, 5000);
  window.addEventListener('hashchange', function () { setTimeout(syncV12135UiHooks, 200); });
  setTimeout(syncV12135UiHooks, 800);
})();
