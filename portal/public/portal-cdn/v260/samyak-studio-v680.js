(function () {
  'use strict';
  if (window.__smykStudioV680Loaded) return;
  window.__smykStudioV680Loaded = true;

  var S68 = {
    prefs: null,
    themes: [],
    shortcuts: [],
    quote: '',
    posts: [],
    registry: [],
    tab: 'CUSTOMIZE',
    loaded: false
  };

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function getAuthCreds() {
    try {
      var raw = localStorage.getItem('samyak_one_session_v59') || localStorage.getItem('samyakPortalSessionV102') || '';
      if (raw) {
        var o = JSON.parse(raw);
        if (o && o.email && o.sessionToken) return { email: o.email, sessionToken: o.sessionToken };
      }
    } catch (_e) {}
    var u = window.__smykLastLoginUser || (window.state && window.state.user) || null;
    if (u && u.email && (u.sessionToken || window.__smykSessionToken)) {
      return { email: u.email, sessionToken: u.sessionToken || window.__smykSessionToken };
    }
    return null;
  }

  function callV68Rpc(fnName, args, cb) {
    fetch('/api/v34/rpc/' + encodeURIComponent(fnName), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ fnName: fnName, args: args || [] })
    })
      .then(function (r) { return r.json(); })
      .then(function (d) { if (cb) cb(d && d.rpcResult !== undefined ? d.rpcResult : d); })
      .catch(function () { if (cb) cb({ ok: false }); });
  }

  function applyStudioPrefsToDom(prefs) {
    if (!prefs) return;
    var root = document.documentElement;
    root.setAttribute('data-smyk-theme', prefs.themeKey || 'classic-blue');
    root.setAttribute('data-smyk-density', prefs.densityMode || 'balanced');
    root.setAttribute('data-smyk-reduce-motion', prefs.reduceMotion ? '1' : '0');
    root.style.setProperty('--smyk68-font-scale', (Number(prefs.fontScale || 100)) + '%');
    try { localStorage.setItem('smyk_v680_prefs_cache', JSON.stringify(prefs)); } catch (_e) {}
    renderPersonalEnergyStrip(prefs);
  }

  function renderPersonalEnergyStrip(prefs) {
    var hasPersonal = Boolean(
      (prefs && prefs.personalMotto) ||
      (prefs && prefs.dailyGoalText) ||
      (prefs && Array.isArray(prefs.pinnedShortcuts) && prefs.pinnedShortcuts.length > 0)
    );
    var strip = document.getElementById('smyk680PersonalStrip');
    if (!hasPersonal) {
      if (strip) strip.remove();
      return;
    }
    if (!strip) {
      var topBar = document.querySelector('.top-bar');
      if (!topBar || !topBar.parentNode) return;
      strip = document.createElement('div');
      strip.id = 'smyk680PersonalStrip';
      topBar.parentNode.insertBefore(strip, topBar.nextSibling);
    }
    var pins = (prefs.pinnedShortcuts || []).map(function (k) {
      var found = S68.shortcuts.filter(function (x) { return x.key === k; })[0];
      var lbl = found ? (found.icon + ' ' + found.label) : k;
      return '<button type="button" class="smyk510-seg-btn active" onclick="if(window.runDockShortcutV510)window.runDockShortcutV510(\'' + esc(k) + '\')">' + esc(lbl) + '</button>';
    }).join('');
    strip.innerHTML =
      '<div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">' +
        (prefs.nickname ? '<span style="font-weight:700;color:#0f172a;">✨ ' + esc(prefs.nickname) + '</span>' : '') +
        (prefs.personalMotto ? '<span style="color:#475569;font-style:italic;">"' + esc(prefs.personalMotto) + '"</span>' : '') +
        (prefs.dailyGoalText ? '<span style="padding:2px 9px;border-radius:999px;background:#ecfdf5;color:#065f46;font-weight:700;">🎯 ' + esc(prefs.dailyGoalText) + '</span>' : '') +
      '</div>' +
      '<div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">' +
        pins +
        '<button type="button" class="smyk510-seg-btn" onclick="window.openSamyakStudioV680(\'CUSTOMIZE\')">🎨 Customize</button>' +
      '</div>';
  }

  window.closeSamyakStudioV680 = function () {
    var bd = document.getElementById('smyk680StudioBackdrop');
    if (bd) bd.classList.remove('open');
  };

  window.switchStudioTabV680 = function (t) {
    S68.tab = t || 'CUSTOMIZE';
    renderStudioModalV680();
    if (S68.tab === 'HAPPINESS') loadHappinessWallV680();
    if (S68.tab === 'FORTRESS' && !S68.registry.length) {
      fetch('/api/v68/known-issues-registry').then(function (r) { return r.json(); }).then(function (d) {
        if (d && d.ok) { S68.registry = d.registry || []; renderStudioModalV680(); }
      }).catch(function () {});
    }
  };

  window.selectStudioThemeV680 = function (key) {
    if (!S68.prefs) S68.prefs = {};
    S68.prefs.themeKey = key;
    applyStudioPrefsToDom(S68.prefs);
    renderStudioModalV680();
  };

  window.toggleStudioPinV680 = function (key) {
    if (!S68.prefs) S68.prefs = {};
    var arr = Array.isArray(S68.prefs.pinnedShortcuts) ? S68.prefs.pinnedShortcuts.slice() : [];
    var idx = arr.indexOf(key);
    if (idx !== -1) arr.splice(idx, 1);
    else if (arr.length < 4) arr.push(key);
    S68.prefs.pinnedShortcuts = arr;
    renderStudioModalV680();
  };

  window.saveSamyakStudioPrefsV680 = function () {
    var creds = getAuthCreds();
    if (!creds || !S68.prefs) return;
    var p = Object.assign({}, S68.prefs, {
      densityMode: (document.getElementById('s68DensitySel') || {}).value || S68.prefs.densityMode || 'balanced',
      fontScale: Number((document.getElementById('s68FontSel') || {}).value || S68.prefs.fontScale || 100),
      landingView: (document.getElementById('s68LandingSel') || {}).value || S68.prefs.landingView || 'DASHBOARD',
      celebrationMode: (document.getElementById('s68CelebSel') || {}).value || S68.prefs.celebrationMode || 'festive',
      nickname: ((document.getElementById('s68NickInp') || {}).value || '').trim(),
      personalMotto: ((document.getElementById('s68MottoInp') || {}).value || '').trim(),
      dailyGoalText: ((document.getElementById('s68GoalInp') || {}).value || '').trim(),
      reduceMotion: Boolean((document.getElementById('s68MotionChk') || {}).checked)
    });
    S68.prefs = p;
    applyStudioPrefsToDom(p);
    var btn = document.getElementById('s68SaveBtn');
    if (btn) { btn.disabled = true; btn.textContent = 'Saving...'; }
    callV68Rpc('saveMyCustomizationStudioV680', [creds, p], function (res) {
      if (btn) { btn.disabled = false; btn.textContent = res && res.ok ? '✓ Saved Across Devices!' : 'Save My Studio'; }
    });
  };

  window.postHappinessWinV680 = function () {
    var creds = getAuthCreds();
    var msgEl = document.getElementById('s68WinMsg');
    var typEl = document.getElementById('s68WinType');
    if (!creds || !msgEl || msgEl.value.trim().length < 4) return;
    callV68Rpc('postHappinessWallV680', [creds, { postType: typEl ? typEl.value : 'WIN', message: msgEl.value.trim() }], function (res) {
      if (res && res.ok) {
        msgEl.value = '';
        loadHappinessWallV680();
      }
    });
  };

  window.reactHappinessV680 = function (postId, emojiKey) {
    var creds = getAuthCreds();
    if (!creds) return;
    callV68Rpc('reactHappinessWallV680', [creds, { postId: postId, emojiKey: emojiKey }], function () {
      loadHappinessWallV680();
    });
  };

  function loadHappinessWallV680() {
    var creds = getAuthCreds();
    if (!creds) return;
    callV68Rpc('getHappinessWallV680', [creds], function (res) {
      if (res && res.ok) {
        S68.posts = res.posts || [];
        renderStudioModalV680();
      }
    });
  }

  window.openSamyakStudioV680 = function (tab) {
    if (tab) S68.tab = tab;
    var bd = document.getElementById('smyk680StudioBackdrop');
    if (!bd) {
      bd = document.createElement('div');
      bd.id = 'smyk680StudioBackdrop';
      bd.onclick = function (ev) { if (ev.target === bd) window.closeSamyakStudioV680(); };
      document.body.appendChild(bd);
    }
    bd.classList.add('open');
    renderStudioModalV680();
    loadStudioBootV680(true);
    if (S68.tab === 'HAPPINESS') loadHappinessWallV680();
  };

  function renderStudioModalV680() {
    var bd = document.getElementById('smyk680StudioBackdrop');
    if (!bd || !bd.classList.contains('open')) return;
    var p = S68.prefs || { themeKey: 'classic-blue', densityMode: 'balanced', fontScale: 100, landingView: 'DASHBOARD', pinnedShortcuts: [], celebrationMode: 'festive' };
    var body = '';

    if (S68.tab === 'CUSTOMIZE') {
      body =
        '<div style="font-size:12px;font-weight:700;text-transform:uppercase;color:#64748b;letter-spacing:0.04em;">1. Choose Your Apple Workspace Theme (8 Palettes)</div>' +
        '<div class="smyk680-theme-grid">' +
          S68.themes.map(function (t) {
            return '<button type="button" class="smyk680-theme-card' + (p.themeKey === t.key ? ' active' : '') + '" onclick="window.selectStudioThemeV680(\'' + esc(t.key) + '\')">' +
              '<span class="smyk680-swatch" style="background:' + esc(t.swatch) + ';"></span><span>' + esc(t.label) + '</span></button>';
          }).join('') +
        '</div>' +
        '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:12px;margin-top:16px;">' +
          '<div><label style="font-size:12px;font-weight:700;color:#475569;display:block;margin-bottom:4px;">Display Density</label>' +
            '<select id="s68DensitySel" style="width:100%;padding:8px 10px;border-radius:10px;border:1px solid #cbd5e1;">' +
              '<option value="compact"' + (p.densityMode === 'compact' ? ' selected' : '') + '>Compact (More Data)</option>' +
              '<option value="balanced"' + (p.densityMode === 'balanced' ? ' selected' : '') + '>Balanced (Apple Default)</option>' +
              '<option value="comfort"' + (p.densityMode === 'comfort' ? ' selected' : '') + '>Comfort+ (Spacious)</option>' +
            '</select></div>' +
          '<div><label style="font-size:12px;font-weight:700;color:#475569;display:block;margin-bottom:4px;">Text Size</label>' +
            '<select id="s68FontSel" style="width:100%;padding:8px 10px;border-radius:10px;border:1px solid #cbd5e1;">' +
              '<option value="95"' + (Number(p.fontScale) === 95 ? ' selected' : '') + '>95% Crisp Small</option>' +
              '<option value="100"' + (Number(p.fontScale) === 100 ? ' selected' : '') + '>100% Standard</option>' +
              '<option value="108"' + (Number(p.fontScale) === 108 ? ' selected' : '') + '>108% Large Easy-Read</option>' +
            '</select></div>' +
          '<div><label style="font-size:12px;font-weight:700;color:#475569;display:block;margin-bottom:4px;">Morning Start Page</label>' +
            '<select id="s68LandingSel" style="width:100%;padding:8px 10px;border-radius:10px;border:1px solid #cbd5e1;">' +
              '<option value="DASHBOARD"' + (p.landingView === 'DASHBOARD' ? ' selected' : '') + '>Dashboard (Sales Pulse)</option>' +
              '<option value="MY_ACTIONS"' + (p.landingView === 'MY_ACTIONS' ? ' selected' : '') + '>My Actions</option>' +
              '<option value="STUDENTS"' + (p.landingView === 'STUDENTS' ? ' selected' : '') + '>Students 360°</option>' +
              '<option value="COURSES_132"' + (p.landingView === 'COURSES_132' ? ' selected' : '') + '>132 Courses & Brochures</option>' +
              '<option value="GREEN_TIE"' + (p.landingView === 'GREEN_TIE' ? ' selected' : '') + '>Green Tie Tracker</option>' +
            '</select></div>' +
          '<div><label style="font-size:12px;font-weight:700;color:#475569;display:block;margin-bottom:4px;">Celebration &amp; Chimes</label>' +
            '<select id="s68CelebSel" style="width:100%;padding:8px 10px;border-radius:10px;border:1px solid #cbd5e1;">' +
              '<option value="festive"' + (p.celebrationMode === 'festive' ? ' selected' : '') + '>Festive Confetti &amp; Chimes</option>' +
              '<option value="gentle"' + (p.celebrationMode === 'gentle' ? ' selected' : '') + '>Gentle Visual Glow</option>' +
              '<option value="silent"' + (p.celebrationMode === 'silent' ? ' selected' : '') + '>Silent Focus Mode</option>' +
            '</select></div>' +
        '</div>' +
        '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:12px;margin-top:14px;">' +
          '<div><label style="font-size:12px;font-weight:700;color:#475569;display:block;margin-bottom:4px;">My Greeting Nickname</label>' +
            '<input id="s68NickInp" type="text" value="' + esc(p.nickname || '') + '" placeholder="e.g., Good Morning, Priyanka!" style="width:100%;padding:8px 10px;border-radius:10px;border:1px solid #cbd5e1;" /></div>' +
          '<div><label style="font-size:12px;font-weight:700;color:#475569;display:block;margin-bottom:4px;">My Personal Motto</label>' +
            '<input id="s68MottoInp" type="text" value="' + esc(p.personalMotto || '') + '" placeholder="e.g., Every student leaves smiling" style="width:100%;padding:8px 10px;border-radius:10px;border:1px solid #cbd5e1;" /></div>' +
          '<div><label style="font-size:12px;font-weight:700;color:#475569;display:block;margin-bottom:4px;">Today\'s Personal Goal (Private)</label>' +
            '<input id="s68GoalInp" type="text" value="' + esc(p.dailyGoalText || '') + '" placeholder="e.g., 5 Admissions · 0 Pending Flags" style="width:100%;padding:8px 10px;border-radius:10px;border:1px solid #cbd5e1;" /></div>' +
        '</div>' +
        '<div style="margin-top:16px;"><div style="font-size:12px;font-weight:700;text-transform:uppercase;color:#64748b;margin-bottom:6px;">2. Pin Up to 4 Personal Quick-Launch Shortcuts</div>' +
          '<div style="display:flex;flex-wrap:wrap;gap:7px;">' +
            S68.shortcuts.map(function (s) {
              var on = (p.pinnedShortcuts || []).indexOf(s.key) !== -1;
              return '<button type="button" class="smyk510-dept-pill' + (on ? ' active' : '') + '" onclick="window.toggleStudioPinV680(\'' + esc(s.key) + '\')">' + s.icon + ' ' + esc(s.label) + '</button>';
            }).join('') +
          '</div></div>' +
        '<div style="margin-top:16px;display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px;">' +
          '<label style="font-size:12.5px;color:#334155;display:inline-flex;align-items:center;gap:6px;cursor:pointer;"><input id="s68MotionChk" type="checkbox"' + (p.reduceMotion ? ' checked' : '') + ' /> Reduce Animations (Calm Eyes)</label>' +
          '<button id="s68SaveBtn" type="button" onclick="window.saveSamyakStudioPrefsV680()" style="border:none;background:var(--smyk68-accent,#0071e3);color:#fff;padding:10px 22px;border-radius:12px;font-weight:700;cursor:pointer;">Save My Studio</button>' +
        '</div>';
    } else if (S68.tab === 'HAPPINESS') {
      body =
        '<div style="padding:14px;border-radius:16px;background:#f0fdf4;border:1px solid #bbf7d0;margin-bottom:14px;">' +
          '<div style="font-size:13px;font-weight:700;color:#065f46;margin-bottom:8px;">🌈 Share a Win, Student Story, Gratitude or Portal Idea</div>' +
          '<div style="display:flex;gap:8px;flex-wrap:wrap;">' +
            '<select id="s68WinType" style="padding:8px 10px;border-radius:10px;border:1px solid #cbd5e1;font-weight:600;"><option value="WIN">🏆 Daily Win</option><option value="GRATITUDE">💚 Gratitude</option><option value="MILESTONE">🎉 Milestone</option><option value="IDEA">💡 Portal Idea</option></select>' +
            '<input id="s68WinMsg" type="text" placeholder="Share something that made today great..." style="flex:1;min-width:240px;padding:8px 12px;border-radius:10px;border:1px solid #cbd5e1;" />' +
            '<button type="button" onclick="window.postHappinessWinV680()" style="border:none;background:#059669;color:#fff;padding:8px 18px;border-radius:10px;font-weight:700;cursor:pointer;">Share ✨</button>' +
          '</div>' +
        '</div>' +
        '<div style="display:grid;gap:10px;">' +
          (S68.posts.length ? S68.posts.map(function (pt) {
            var rx = pt.reactions || {};
            return '<div style="padding:13px 15px;border-radius:15px;border:1px solid #e2e8f0;background:#ffffff;">' +
              '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">' +
                '<div style="font-weight:700;color:#0f172a;">' + esc(pt.authorName) + ' <span style="font-weight:500;color:#64748b;font-size:12px;">· ' + esc(pt.branchName) + '</span></div>' +
                '<span style="font-size:11px;padding:2px 8px;border-radius:999px;background:#eff6ff;color:#1d4ed8;font-weight:700;">' + esc(pt.postType) + '</span>' +
              '</div>' +
              '<div style="margin:7px 0;font-size:13.5px;color:#1e293b;">' + esc(pt.message) + '</div>' +
              '<div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:6px;">' +
                '<div style="display:flex;gap:6px;">' +
                  '<button type="button" class="smyk510-seg-btn" onclick="window.reactHappinessV680(' + pt.postId + ',\'heart\')">❤️ ' + (rx.heart || 0) + '</button>' +
                  '<button type="button" class="smyk510-seg-btn" onclick="window.reactHappinessV680(' + pt.postId + ',\'fire\')">🔥 ' + (rx.fire || 0) + '</button>' +
                  '<button type="button" class="smyk510-seg-btn" onclick="window.reactHappinessV680(' + pt.postId + ',\'clap\')">👏 ' + (rx.clap || 0) + '</button>' +
                  '<button type="button" class="smyk510-seg-btn" onclick="window.reactHappinessV680(' + pt.postId + ',\'party\')">🎉 ' + (rx.party || 0) + '</button>' +
                '</div>' +
                '<span style="font-size:11px;color:#94a3b8;">' + esc(pt.createdAtIst) + '</span>' +
              '</div>' +
            '</div>';
          }).join('') : '<div style="padding:20px;text-align:center;color:#64748b;">Loading Happiness Wall...</div>') +
        '</div>';
    } else {
      body =
        '<div style="margin-bottom:12px;font-size:13px;color:#334155;">All <b>' + S68.registry.length + ' historical error classes</b> are permanently locked in automated pre-deploy &amp; post-deploy sanity gates so the team never reworks the same bug twice.</div>' +
        '<div style="max-height:420px;overflow-y:auto;border:1px solid #e2e8f0;border-radius:14px;">' +
          '<table class="smyk510-clean-table"><thead><tr><th>Lock</th><th>Area</th><th>Prevented Error / Issue</th><th>Automated Guard</th></tr></thead><tbody>' +
            S68.registry.map(function (r) {
              return '<tr><td style="font-weight:700;color:#059669;">' + esc(r.id) + '</td><td>' + esc(r.area) + '</td><td>' + esc(r.issue) + '</td><td style="color:#475569;">' + esc(r.fix) + '</td></tr>';
            }).join('') +
          '</tbody></table>' +
        '</div>';
    }

    bd.innerHTML =
      '<div class="smyk680-dialog" role="dialog" aria-label="Samyak My Studio">' +
        '<div class="smyk680-hdr">' +
          '<div><div style="font-size:17px;font-weight:800;color:#0f172a;">✨ My Samyak Studio — Customize, Happiness &amp; Zero-Rework Shield</div>' +
            '<div style="font-size:12px;color:#64748b;margin-top:2px;">' + esc(S68.quote || 'Make your daily workspace yours.') + '</div></div>' +
          '<div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">' +
            '<div class="smyk510-seg-group">' +
              '<button type="button" class="smyk510-seg-btn' + (S68.tab === 'CUSTOMIZE' ? ' active' : '') + '" onclick="window.switchStudioTabV680(\'CUSTOMIZE\')">🎨 Customize</button>' +
              '<button type="button" class="smyk510-seg-btn' + (S68.tab === 'HAPPINESS' ? ' active' : '') + '" onclick="window.switchStudioTabV680(\'HAPPINESS\')">🌈 Happiness Wall</button>' +
              '<button type="button" class="smyk510-seg-btn' + (S68.tab === 'FORTRESS' ? ' active' : '') + '" onclick="window.switchStudioTabV680(\'FORTRESS\')">🛡️ 32 Error Locks</button>' +
            '</div>' +
            '<button type="button" onclick="window.closeSamyakStudioV680()" style="border:none;background:#f1f5f9;color:#334155;width:32px;height:32px;border-radius:999px;font-weight:700;cursor:pointer;">✕</button>' +
          '</div>' +
        '</div>' +
        '<div class="smyk680-body">' + body + '</div>' +
      '</div>';
  }

  function loadStudioBootV680(rerenderModal) {
    var creds = getAuthCreds();
    if (!creds) return;
    callV68Rpc('getMyCustomizationStudioV680', [creds], function (res) {
      if (res && res.ok) {
        S68.prefs = res.prefs;
        S68.themes = res.themes || [];
        S68.shortcuts = res.pinnableShortcuts || [];
        S68.quote = res.energyQuoteToday || '';
        S68.loaded = true;
        applyStudioPrefsToDom(S68.prefs);
        if (rerenderModal) renderStudioModalV680();
      }
    });
  }

  // Apply cached theme instantaneously (<1ms) before network completes
  try {
    var cached = JSON.parse(localStorage.getItem('smyk_v680_prefs_cache') || 'null');
    if (cached) applyStudioPrefsToDom(cached);
  } catch (_eC) {}

  setTimeout(function () { loadStudioBootV680(false); }, 650);
  setInterval(function () {
    if (!S68.loaded && getAuthCreds()) loadStudioBootV680(false);
    // Inject "✨ Customize & Happiness Studio" button inside Menu popover whenever open
    var pop = document.getElementById('smyk510MenuPopover');
    if (pop && !pop.querySelector('#smyk680MenuStudioBtn')) {
      var cols = pop.querySelectorAll('.smyk510-menu-grid > div');
      var targetCol = cols.length ? cols[cols.length - 1] : null;
      if (targetCol) {
        var b = document.createElement('button');
        b.id = 'smyk680MenuStudioBtn';
        b.type = 'button';
        b.className = 'smyk510-menu-item';
        b.innerHTML = '<span>🎨</span><span>My Studio (Customize &amp; Happiness)</span>';
        b.onclick = function () {
          if (window.closeMenu510And) window.closeMenu510And(function () { window.openSamyakStudioV680('CUSTOMIZE'); });
          else window.openSamyakStudioV680('CUSTOMIZE');
        };
        targetCol.insertBefore(b, targetCol.children[1] || null);
      }
    }
  }, 1100);
})();
