/* ============================================================================
 * SAMYAK ALL-IN-ONE UNIFIED MASTER v10.4.5 + GAS v32.7 — FRONTEND UPGRADE
 * ----------------------------------------------------------------------------
 * 1. Students!Row 92 & Row 94:
 *    - Removes external floating `#smyk1010FabStrip` (`🧭 How To / Where` &
 *      `🎙️ Voice Issue`) sitting behind the Ask Buddy animated companion.
 *    - Embeds `🧭 How & Where (64)` directly inside `#smyk970MusePanel`
 *      (Ask Buddy Animated Companion) with live search, 10 category filter
 *      pills, exact breadcrumb path (`Top Tab -> Sub-Tab -> Button`), 3-step
 *      instructions, and 1-click `Open Screen Now ->` teleport buttons.
 * 2. Students!Row 93:
 *    - Integrates `🎙️ Speak Issue (Hindi / Hinglish / English Mic)` directly
 *      inside the `Log Issue / Idea` modal (`#wishTxtIn`) with language toggle
 *      (`hi-IN` / `en-IN`) and live listening status.
 * 3. Students!Row 91 + WISH-891965 (Monika Sain):
 *    - Dedicated `🏛️ Brand & Govt Exams` separate details banner & 12-field
 *      Student Documents/Details breakdown (`NIOS`, `Distance`, `APAAR ID`,
 *      `Category`, `Parent PAN`, `Total Fees Received ₹`, 6 Doc badges) inside
 *      `Submitted Forms`.
 * 4. WISH-900174 (Avantika Jhalani):
 *    - Ensures every Hiring Status dropdown displays both `Closed` and
 *      `No More Needed` and saves cleanly.
 * 5. WISH-750928 (Dev Rathore):
 *    - Defines `window.smyk930ShareLeadCollateral` globally so clicking
 *      `📘 Booklet` or `🎬 Video` always shares the Official 24-Page Franchise
 *      Information Booklet URL (+ Partner Video URL) on WhatsApp.
 * ============================================================================ */
(function () {
  'use strict';
  if (window.__SAMYAK_V1045_UNIFIED_ISSUES_LOADED__) return;
  window.__SAMYAK_V1045_UNIFIED_ISSUES_LOADED__ = true;

  var ST1045 = {
    guides: [],
    categories: [],
    guidesLoaded: false,
    searchQ: '',
    selectedCat: 'ALL',
    wishMicLang: 'hi-IN',
    wishRecog: null,
    wishListening: false,
    brandExamsCache: null
  };

  function esc45(v) {
    return String(v == null ? '' : v)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function getAuthEmail45() {
    var S = window.STATE || {};
    var v = (S.bootstrap && S.bootstrap.viewer) || {};
    return String(S.email || v.email || window.CURRENT_USER_EMAIL || localStorage.getItem('samyak_user_email') || '').trim();
  }

  function toast45(msg, kind) {
    if (typeof window.toast === 'function') return window.toast(msg, kind);
    if (typeof window.showToastV700 === 'function') return window.showToastV700(msg);
    var t = document.createElement('div');
    t.style.cssText = 'position:fixed;bottom:22px;left:50%;transform:translateX(-50%);z-index:220000;background:#0f172a;color:#fff;padding:10px 16px;border-radius:12px;font-size:12.5px;font-weight:800;box-shadow:0 12px 28px rgba(0,0,0,0.28);';
    t.textContent = msg;
    document.body.appendChild(t);
    setTimeout(function () { if (t.parentNode) t.remove(); }, 3400);
  }

  // 0. Inject CSS hiding external #smyk1010FabStrip permanently (Students!Rows 92 & 93)
  (function injectCleanBuddyCssV1045() {
    if (document.getElementById('smyk1045CleanBuddyCss')) return;
    var st = document.createElement('style');
    st.id = 'smyk1045CleanBuddyCss';
    st.textContent =
      '#smyk1010FabStrip, .smyk1010-fab-strip { display: none !important; visibility: hidden !important; pointer-events: none !important; }' +
      '.smyk1045-hw-cat { padding:3.5px 9px;border-radius:999px;border:1px solid #cbd5e1;background:#fff;color:#334155;font-size:10.6px;font-weight:800;cursor:pointer;white-space:nowrap; }' +
      '.smyk1045-hw-cat.active { background:#0284c7;color:#fff;border-color:#0284c7; }' +
      '.smyk1045-hw-card { padding:9px 11px;border-radius:12px;border:1px solid #e2e8f0;background:#f8fafc;margin-bottom:7px; }' +
      '.smyk1045-hw-card:hover { border-color:#7dd3fc;background:#f0f9ff; }';
    (document.head || document.documentElement).appendChild(st);
    var oldFab = document.getElementById('smyk1010FabStrip');
    if (oldFab) oldFab.remove();
  })();

  // 1. Load 64 How & Where Guides into Ask Buddy Animated Companion (Students!Rows 92 & 94)
  window.loadHowAndWhereGuidesV1045 = async function (forceReload) {
    if (ST1045.guidesLoaded && !forceReload && ST1045.guides.length > 0) return ST1045;
    try {
      var em = getAuthEmail45();
      var r = await fetch('/api/v1045/ask-buddy/how-and-where?email=' + encodeURIComponent(em));
      var d = await r.json();
      if (d && d.ok && Array.isArray(d.items)) {
        ST1045.guides = d.items;
        ST1045.categories = Array.isArray(d.categories) ? d.categories : [];
        ST1045.guidesLoaded = true;
      }
    } catch (_eHw) {}
    return ST1045;
  };

  window.openBuddyHowAndWhereV1045 = async function (initialQuery) {
    if (typeof initialQuery === 'string') ST1045.searchQ = initialQuery;
    await window.loadHowAndWhereGuidesV1045(false);
    if (typeof window.toggleMuse3dStudioPanelV970 === 'function') {
      await window.toggleMuse3dStudioPanelV970('HOW_WHERE');
    }
    if (typeof window.switchBuddyPanelTabV982 === 'function') {
      window.switchBuddyPanelTabV982('HOW_WHERE');
    }
  };

  // Redirect legacy floating helpers cleanly into Ask Buddy & Integrated Log Issue Mic
  window.smyk1010OpenHowToFinder = function (q) {
    window.openBuddyHowAndWhereV1045(q || '');
  };

  window.smyk1010OpenVoiceIssueLogger = function () {
    if (typeof window.openPortalWishModalV710 === 'function') {
      window.openPortalWishModalV710();
    } else if (typeof window.navV700 === 'function') {
      var btn = document.querySelector('[onclick*="Wish"],[onclick*="wish"]');
      if (btn) btn.click();
    }
    setTimeout(function () {
      window.ensureIntegratedWishMicMountedV1045();
      window.toggleIntegratedWishVoiceMicV1045();
    }, 260);
  };

  window.filterBuddyHowWhereV1045 = function (qVal, catVal) {
    if (typeof qVal === 'string') ST1045.searchQ = qVal;
    if (typeof catVal === 'string') ST1045.selectedCat = catVal;
    var listHost = document.getElementById('smyk1045BuddyHwListHost');
    var pillsHost = document.getElementById('smyk1045BuddyHwCatsHost');
    if (pillsHost) pillsHost.innerHTML = buildHowWhereCategoryPillsHtmlV1045();
    if (listHost) listHost.innerHTML = buildHowWhereCardsListHtmlV1045();
  };

  window.jumpFromBuddyGuideV1045 = function (tab, subTab) {
    var panel = document.getElementById('smyk970MusePanel');
    if (panel) panel.remove();
    if (tab === 'STUDENTS' && subTab === 'SUBMITTED_FORMS_BRAND_EXAM') {
      if (window.STATE && window.STATE.v760) window.STATE.v760.subFormsSubTag = 'BRAND_GOVT_EXAM';
      if (typeof window.navV700 === 'function') window.navV700('STUDENTS', 'SUBMITTED_FORMS');
      return;
    }
    if (typeof window.navV700 === 'function') {
      window.navV700(tab, subTab || undefined);
    }
  };

  function getFilteredGuidesV1045() {
    var q = String(ST1045.searchQ || '').trim().toLowerCase();
    var cat = String(ST1045.selectedCat || 'ALL');
    return (ST1045.guides || []).filter(function (item) {
      if (cat !== 'ALL' && String(item.category || '') !== cat) return false;
      if (!q) return true;
      var hay = [
        item.title,
        item.category,
        item.whereLabel,
        item.steps,
        (item.roles || []).join(' '),
        (item.keywords || []).join(' ')
      ].join(' ').toLowerCase();
      var tokens = q.split(/\s+/).filter(Boolean);
      for (var i = 0; i < tokens.length; i++) {
        if (hay.indexOf(tokens[i]) === -1) return false;
      }
      return true;
    });
  }

  function buildHowWhereCategoryPillsHtmlV1045() {
    var total = (ST1045.guides || []).length || 64;
    var cats = ST1045.categories && ST1045.categories.length ? ST1045.categories : [
      'Admissions & Fees', 'Certs & Brand Exams', 'Students & Ops', 'Cash & HISAB',
      'Leads & Voice AI', 'Franchise B2B', 'Hiring & TalentOS', 'HR & Payroll',
      'DM #1 Rank', 'Buddy, Issues & Admin'
    ];
    var html = '<button type="button" class="smyk1045-hw-cat ' + (ST1045.selectedCat === 'ALL' ? 'active' : '') + '" onclick="window.filterBuddyHowWhereV1045(null,\'ALL\')">All (' + total + ')</button>';
    for (var i = 0; i < cats.length; i++) {
      var c = cats[i];
      var cnt = (ST1045.guides || []).filter(function (g) { return g.category === c; }).length;
      html += '<button type="button" class="smyk1045-hw-cat ' + (ST1045.selectedCat === c ? 'active' : '') + '" onclick="window.filterBuddyHowWhereV1045(null,' + JSON.stringify(c).replace(/"/g, '&quot;') + ')">' + esc45(c) + (cnt ? ' (' + cnt + ')' : '') + '</button>';
    }
    return html;
  }

  function buildHowWhereCardsListHtmlV1045() {
    if (!ST1045.guidesLoaded) {
      window.loadHowAndWhereGuidesV1045(false).then(function () {
        window.filterBuddyHowWhereV1045(null, null);
      });
      return '<div style="padding:14px;text-align:center;font-size:12px;color:#475569;font-weight:700;">Loading 64 step-by-step How &amp; Where guides...</div>';
    }
    var list = getFilteredGuidesV1045();
    if (!list.length) {
      return '<div style="padding:14px;text-align:center;font-size:12px;color:#64748b;">No matching workflow found. Try keywords like <b>NIOS</b>, <b>Booklet</b>, <b>Cash</b>, <b>Transfer</b>, <b>Book NA</b>, <b>Closed</b>, or <b>Certificate</b>.</div>';
    }
    return list.map(function (g) {
      var stepsArr = Array.isArray(g.stepByStep) && g.stepByStep.length ? g.stepByStep : [g.steps || ''];
      return (
        '<div class="smyk1045-hw-card">' +
          '<div style="display:flex;justify-content:space-between;align-items:flex-start;gap:6px;margin-bottom:4px;">' +
            '<span style="font-size:10px;font-weight:900;padding:2px 7px;border-radius:999px;background:#e0f2fe;color:#0369a1;">' + esc45(g.category) + '</span>' +
            '<span style="font-size:9.8px;font-weight:700;color:#64748b;">' + esc45((g.roles || []).slice(0, 3).join(' · ')) + '</span>' +
          '</div>' +
          '<div style="font-size:12.2px;font-weight:900;color:#0f172a;margin-bottom:5px;line-height:1.35;">' + esc45(g.title) + '</div>' +
          '<div style="font-size:11px;font-weight:800;color:#1e40af;background:#eff6ff;border:1px solid #bfdbfe;border-radius:8px;padding:4px 8px;margin-bottom:6px;">📍 Exact Where: ' + esc45(g.whereLabel) + '</div>' +
          '<div style="font-size:11.1px;color:#334155;line-height:1.42;margin-bottom:7px;">' +
            stepsArr.map(function (st, idx) {
              return '<div style="margin-bottom:2px;"><b>Step ' + (idx + 1) + ':</b> ' + esc45(st) + '</div>';
            }).join('') +
          '</div>' +
          '<div style="display:flex;justify-content:flex-end;">' +
            '<button type="button" onclick="window.jumpFromBuddyGuideV1045(\'' + esc45(g.jumpTab) + '\',\'' + esc45(g.jumpSubTab || '') + '\')" ' +
              'style="padding:4.5px 10px;border-radius:8px;border:none;background:#059669;color:#fff;font-size:11px;font-weight:900;cursor:pointer;">Open Screen Now →</button>' +
          '</div>' +
        '</div>'
      );
    }).join('');
  }

  window.renderAskBuddyHowAndWhereTabV1045 = function () {
    if (!ST1045.guidesLoaded) {
      window.loadHowAndWhereGuidesV1045(false).then(function () {
        var lh = document.getElementById('smyk1045BuddyHwListHost');
        var ch = document.getElementById('smyk1045BuddyHwCatsHost');
        if (ch) ch.innerHTML = buildHowWhereCategoryPillsHtmlV1045();
        if (lh) lh.innerHTML = buildHowWhereCardsListHtmlV1045();
      });
    }
    return (
      '<div>' +
        '<div style="display:flex;gap:6px;margin-bottom:7px;">' +
          '<input id="smyk1045BuddyHwSearchIn" value="' + esc45(ST1045.searchQ) + '" ' +
            'placeholder="🔍 Search 64 How-To &amp; Exact Where guides (e.g. NIOS, Booklet, Cash, Hiring Closed, Book NA)..." ' +
            'oninput="window.filterBuddyHowWhereV1045(this.value, null)" ' +
            'style="flex:1;padding:7px 10px;border-radius:10px;border:1.5px solid #7dd3fc;font-size:11.6px;background:#fff;" />' +
          (ST1045.searchQ || ST1045.selectedCat !== 'ALL'
            ? '<button type="button" onclick="document.getElementById(\'smyk1045BuddyHwSearchIn\').value=\'\';window.filterBuddyHowWhereV1045(\'\',\'ALL\')" style="padding:6px 9px;border-radius:9px;border:1px solid #cbd5e1;background:#f8fafc;font-size:11px;font-weight:800;cursor:pointer;">Reset</button>'
            : '') +
        '</div>' +
        '<div id="smyk1045BuddyHwCatsHost" style="display:flex;gap:4px;overflow-x:auto;padding-bottom:6px;margin-bottom:7px;">' +
          buildHowWhereCategoryPillsHtmlV1045() +
        '</div>' +
        '<div id="smyk1045BuddyHwListHost" style="max-height:275px;overflow-y:auto;padding-right:2px;">' +
          buildHowWhereCardsListHtmlV1045() +
        '</div>' +
      '</div>'
    );
  };

  // 2. Integrated Voice Issue Mic Inside `Log Issue / Idea` Modal (`#wishTxtIn`) — Always Hinglish (en-IN) Continuous Dictation
  window.setWishVoiceLangV1045 = function () {
    ST1045.wishMicLang = 'en-IN';
    return 'en-IN';
  };

  function joinSpeechPartsV1045() {
    var out = [];
    for (var i = 0; i < arguments.length; i++) {
      var s = String(arguments[i] || '').trim();
      if (s) out.push(s);
    }
    return out.join(' ').replace(/\s{2,}/g, ' ').trim();
  }

  window.stopIntegratedWishVoiceMicV1045 = function (statusText) {
    ST1045.wishUserStopped = true;
    ST1045.wishListening = false;
    if (ST1045.wishRestartTimer) {
      clearTimeout(ST1045.wishRestartTimer);
      ST1045.wishRestartTimer = null;
    }
    if (ST1045.wishSessionFinal) {
      ST1045.wishCommittedBase = joinSpeechPartsV1045(ST1045.wishCommittedBase, ST1045.wishSessionFinal);
      ST1045.wishSessionFinal = '';
    }
    var recToStop = ST1045.wishRecog;
    ST1045.wishRecog = null;
    if (recToStop) {
      try { recToStop.onresult = null; recToStop.onerror = null; recToStop.onend = null; } catch (_eClr) {}
      try { recToStop.stop(); } catch (_eSt) {}
    }
    var ta = document.getElementById('wishTxtIn');
    if (ta && ST1045.wishCommittedBase && !String(ta.value || '').trim()) {
      ta.value = ST1045.wishCommittedBase;
      ta.dispatchEvent(new Event('input', { bubbles: true }));
    }
    var btn = document.getElementById('smyk1045WishMicBtn') || document.getElementById('smyk1040WishMicBtn');
    var stEl = document.getElementById('smyk1045WishMicStatus');
    if (btn) {
      btn.innerHTML = '🎤 Speak Issue';
      btn.style.background = '#0284c7';
    }
    if (stEl) {
      stEl.textContent = statusText !== undefined ? statusText : 'Voice captured into box below ✓';
    }
  };

  function scheduleWishMicRestartV1045() {
    if (!ST1045.wishListening || ST1045.wishUserStopped) return;
    var ta = document.getElementById('wishTxtIn');
    if (!ta || !ta.isConnected) {
      window.stopIntegratedWishVoiceMicV1045();
      return;
    }
    if (ST1045.wishRestartTimer) return;
    ST1045.wishRestartTimer = setTimeout(function () {
      ST1045.wishRestartTimer = null;
      if (!ST1045.wishListening || ST1045.wishUserStopped) return;
      var curTa = document.getElementById('wishTxtIn');
      if (!curTa || !curTa.isConnected) {
        window.stopIntegratedWishVoiceMicV1045();
        return;
      }
      startWishMicSessionV1045();
    }, 150);
  }

  function startWishMicSessionV1045() {
    var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR || !ST1045.wishListening || ST1045.wishUserStopped) return;
    var ta = document.getElementById('wishTxtIn');
    if (!ta || !ta.isConnected) {
      window.stopIntegratedWishVoiceMicV1045();
      return;
    }
    if (ST1045.wishRecog) {
      try { ST1045.wishRecog.onresult = null; ST1045.wishRecog.onerror = null; ST1045.wishRecog.onend = null; ST1045.wishRecog.stop(); } catch (_eP) {}
      ST1045.wishRecog = null;
    }
    var rec = new SR();
    rec.lang = 'en-IN';
    rec.interimResults = true;
    rec.continuous = true;
    ST1045.wishRecog = rec;
    ST1045.wishSessionFinal = '';

    rec.onresult = function (ev) {
      if (ST1045.wishRecog !== rec || !ST1045.wishListening || ST1045.wishUserStopped) return;
      var sessionFinal = '';
      var sessionInterim = '';
      for (var i = 0; i < (ev.results || []).length; i++) {
        var r = ev.results[i];
        var piece = String((r && r[0] && r[0].transcript) || '').trim();
        if (!piece) continue;
        if (r.isFinal) sessionFinal = joinSpeechPartsV1045(sessionFinal, piece);
        else sessionInterim = joinSpeechPartsV1045(sessionInterim, piece);
      }
      ST1045.wishSessionFinal = sessionFinal;
      var combined = joinSpeechPartsV1045(ST1045.wishCommittedBase, sessionFinal, sessionInterim);
      var liveTa = document.getElementById('wishTxtIn');
      var stEl = document.getElementById('smyk1045WishMicStatus');
      if (liveTa && combined) {
        liveTa.value = combined;
        liveTa.dispatchEvent(new Event('input', { bubbles: true }));
        window.__SMYK_LAST_WISH_VOICE_TRANSCRIPT_V1045 = combined;
        if (stEl) stEl.textContent = 'Listening in Hinglish... tap ⏹ Stop Recording when done.';
      }
    };
    rec.onerror = function (ev) {
      if (ST1045.wishRecog !== rec) return;
      var code = String((ev && ev.error) || '').toLowerCase();
      if (code === 'not-allowed' || code === 'service-not-allowed' || code === 'audio-capture') {
        window.stopIntegratedWishVoiceMicV1045('Mic permission blocked — allow microphone access and try again.');
        return;
      }
      if (ST1045.wishSessionFinal) {
        ST1045.wishCommittedBase = joinSpeechPartsV1045(ST1045.wishCommittedBase, ST1045.wishSessionFinal);
        ST1045.wishSessionFinal = '';
      }
      ST1045.wishRecog = null;
      if (ST1045.wishListening && !ST1045.wishUserStopped) {
        scheduleWishMicRestartV1045();
      }
    };
    rec.onend = function () {
      if (ST1045.wishRecog && ST1045.wishRecog !== rec) return;
      if (ST1045.wishSessionFinal) {
        ST1045.wishCommittedBase = joinSpeechPartsV1045(ST1045.wishCommittedBase, ST1045.wishSessionFinal);
        ST1045.wishSessionFinal = '';
      }
      var liveTa = document.getElementById('wishTxtIn');
      if (liveTa && ST1045.wishCommittedBase) {
        liveTa.value = ST1045.wishCommittedBase;
        liveTa.dispatchEvent(new Event('input', { bubbles: true }));
      }
      ST1045.wishRecog = null;
      if (ST1045.wishListening && !ST1045.wishUserStopped && liveTa && liveTa.isConnected) {
        scheduleWishMicRestartV1045();
        return;
      }
      window.stopIntegratedWishVoiceMicV1045('Voice captured into box below ✓');
    };
    try {
      rec.start();
    } catch (_eStart) {
      ST1045.wishRecog = null;
      if (ST1045.wishListening && !ST1045.wishUserStopped) {
        scheduleWishMicRestartV1045();
      } else {
        window.stopIntegratedWishVoiceMicV1045('Could not start microphone — tap 🎤 Speak Issue to retry.');
      }
    }
  }

  window.toggleIntegratedWishVoiceMicV1045 = function () {
    var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    var btn = document.getElementById('smyk1045WishMicBtn') || document.getElementById('smyk1040WishMicBtn');
    var stEl = document.getElementById('smyk1045WishMicStatus');
    var ta = document.getElementById('wishTxtIn');
    if (!SR) {
      toast45('Voice dictation needs Chrome / Edge microphone support. Please allow mic access or type directly.', 'warn');
      if (ta) ta.focus();
      return;
    }
    if (ST1045.wishListening) {
      window.stopIntegratedWishVoiceMicV1045('Voice captured into box below ✓');
      return;
    }
    ST1045.wishMicLang = 'en-IN';
    ST1045.wishUserStopped = false;
    ST1045.wishListening = true;
    ST1045.wishCommittedBase = String((ta && ta.value) || '').trim();
    ST1045.wishSessionFinal = '';
    if (btn) {
      btn.innerHTML = '⏹ Stop Recording';
      btn.style.background = '#dc2626';
    }
    if (stEl) stEl.textContent = 'Listening continuously in Hinglish — tap ⏹ Stop Recording when done.';
    startWishMicSessionV1045();
  };

  window.ensureIntegratedWishMicMountedV1045 = function () {
    var ta = document.getElementById('wishTxtIn');
    if (!ta || document.getElementById('smyk1045WishVoiceBar')) return;
    var bar = document.createElement('div');
    bar.id = 'smyk1045WishVoiceBar';
    bar.style.cssText = 'display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;padding:7px 10px;margin-bottom:7px;border-radius:11px;background:#f0f9ff;border:1.5px solid #bae6fd;';
    bar.innerHTML =
      '<div style="display:flex;align-items:center;gap:7px;flex-wrap:wrap;">' +
        '<button type="button" id="smyk1045WishMicBtn" onclick="window.toggleIntegratedWishVoiceMicV1045()" ' +
          'style="padding:6px 12px;border-radius:999px;border:none;background:#0284c7;color:#fff;font-size:11.8px;font-weight:900;cursor:pointer;box-shadow:0 2px 8px rgba(2,132,199,0.25);">' +
          '🎤 Speak Issue' +
        '</button>' +
      '</div>' +
      '<span id="smyk1045WishMicStatus" style="font-size:11px;font-weight:700;color:#0369a1;">Tap 🎤 Speak Issue to dictate continuously in Hinglish</span>';
    ta.parentNode.insertBefore(bar, ta);
  };

  // 3. Franchise Booklet & Video 1-Click Share — Always Sends Official 24-Page Booklet (WISH-750928, Dev Rathore)
  window.smyk930ShareLeadCollateral = async function (leadId, collateralType, optVideoId) {
    try {
      var em = getAuthEmail45();
      var kind = String(collateralType || 'BOOKLET').toUpperCase();
      var resp = await fetch('/api/v93/franchise/share-collateral', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: em,
          leadId: leadId || '',
          collateralType: kind,
          videoId: optVideoId || '',
          alwaysIncludeBooklet: true
        })
      });
      var d = await resp.json();
      if (!d || !d.ok) {
        toast45((d && d.error) || 'Could not generate Franchise Booklet share link.', 'warn');
        return;
      }
      if (d.waUrl) {
        window.open(d.waUrl, '_blank', 'noopener,noreferrer');
      }
      if (d.message && navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(d.message).catch(function () {});
      }
      toast45('📘 Official 24-Page Franchise Booklet' + (kind === 'PARTNER_VIDEO' || kind === 'BOOKLET_AND_VIDEO' ? ' + Partner Video' : '') + ' ready on WhatsApp!');
    } catch (eShr) {
      toast45('Share error: ' + eShr.message, 'warn');
    }
  };

  // 4. Separate `BRAND_GOVT_EXAM` 12-Document/Detail Table Banner in `Submitted Forms` (Students!Row 91 + WISH-891965)
  async function enhanceBrandGovtExamSeparateViewV1045() {
    var S = window.STATE || {};
    var subTag = S.v760 && S.v760.subFormsSubTag;
    var existingBox = document.getElementById('smyk1045BrandGovtSeparatePanel');
    if (subTag !== 'BRAND_GOVT_EXAM') {
      if (existingBox) existingBox.remove();
      return;
    }
    var tblWrap = document.querySelector('#smyk700AppleOsStage .tbl700-wrap');
    if (!tblWrap || document.getElementById('smyk1045BrandGovtSeparatePanel')) return;

    var panel = document.createElement('div');
    panel.id = 'smyk1045BrandGovtSeparatePanel';
    panel.className = 'card700';
    panel.style.cssText = 'margin-bottom:12px;border-top:4px solid #7c3aed;background:#faf5ff;';
    panel.innerHTML = '<div style="font-size:12.5px;font-weight:800;color:#6d28d9;">🏛️ Loading Dedicated Brand &amp; Govt Exam Registry (NIOS · Distance · NSDC · Tally · RKCL · NIELIT + 12 Student Documents)...</div>';
    tblWrap.parentNode.insertBefore(panel, tblWrap);

    try {
      var em = getAuthEmail45();
      var sf = (S.v751 && S.v751.subFormsFilter) || {};
      var r = await fetch('/api/v1045/submitted-forms/brand-govt-exams?email=' + encodeURIComponent(em) + '&branch=' + encodeURIComponent(sf.branch || 'ALL') + '&q=' + encodeURIComponent(sf.q || ''));
      var d = await r.json();
      if (!d || !d.ok) return;
      var rows = d.items || [];
      panel.innerHTML =
        '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px;">' +
          '<div>' +
            '<div style="font-size:11px;font-weight:900;color:#7c3aed;">🏛️ DEDICATED BRAND &amp; GOVT CERTIFICATION EXAM VIEW (NIOS · DISTANCE · GLOBAL BODIES)</div>' +
            '<h3 style="margin:2px 0 0;font-size:16px;font-weight:900;color:#0f172a;">Separate Student Exam Details &amp; 12-Document Checklist (' + rows.length + ' Submissions)</h3>' +
          '</div>' +
          '<button type="button" class="btn700 btn700-violet" style="font-size:12px;" onclick="window.openOperationalFormV751(\'BRAND_GOVT_EXAM\')">➕ New NIOS / Distance / Brand Exam</button>' +
        '</div>' +
        (rows.length === 0
          ? '<div style="padding:12px;background:#fff;border-radius:10px;border:1px solid #e9d5ff;font-size:12.2px;color:#475569;">No Brand &amp; Govt Exam rows matched current filter. Click <b>➕ New NIOS / Distance / Brand Exam</b> to submit with all 12 Student Documents &amp; Details.</div>'
          : '<div class="tbl700-wrap"><table class="tbl700" style="background:#fff;">' +
              '<thead><tr>' +
                '<th>Date &amp; ID</th><th>Candidate &amp; Enrolment</th><th>Branch &amp; Course</th>' +
                '<th>Certification Body</th><th>Category, APAAR &amp; Parent PAN</th>' +
                '<th>Mobile &amp; Email</th><th>Total Fees Recd</th><th>6-Document Checklist</th>' +
              '</tr></thead><tbody>' +
              rows.slice(0, 50).map(function (x) {
                var c12 = x.commonStudentDetails12 || {};
                var badge = function (ok, lbl) {
                  return '<span style="display:inline-block;margin:1px 2px;padding:1.5px 6px;border-radius:999px;font-size:10px;font-weight:800;background:' + (ok ? '#dcfce7;color:#166534;' : '#f1f5f9;color:#64748b;') + '">' + (ok ? '✓ ' : '○ ') + lbl + '</span>';
                };
                return '<tr>' +
                  '<td><b>' + esc45(x.submittedDate) + '</b><div style="font-size:10.5px;color:#64748b;"><code>' + esc45(x.formId) + '</code></div></td>' +
                  '<td><b>' + esc45(x.studentName) + '</b>' + (x.enrolmentId ? '<div style="font-size:11px;color:#475569;"><code>' + esc45(x.enrolmentId) + '</code></div>' : '') + '</td>' +
                  '<td>' + esc45(x.branch) + '<div style="font-size:11px;color:#64748b;">' + esc45(x.course) + '</div></td>' +
                  '<td><span style="padding:3px 8px;border-radius:999px;background:#ede9fe;color:#5b21b6;font-size:11px;font-weight:900;">' + esc45(x.examBody) + '</span></td>' +
                  '<td style="font-size:11.2px;"><b>Cat:</b> ' + esc45(c12.category || 'General') + '<br/><b>APAAR:</b> ' + esc45(c12.apaarId || '—') + '<br/><b>PAN:</b> ' + esc45(c12.parentPanNumber || '—') + '</td>' +
                  '<td style="font-size:11.2px;">' + esc45(c12.mobile || '—') + '<br/><span style="color:#64748b;">' + esc45(c12.studentEmail || '—') + '</span></td>' +
                  '<td style="font-weight:900;color:#059669;">₹' + Number(c12.totalFeesReceivedRs || 0).toLocaleString('en-IN') + '</td>' +
                  '<td>' +
                    badge(c12.educationalMarksheet, 'Marksheet') +
                    badge(c12.aadhaarPhotocopy, 'Aadhaar') +
                    badge(c12.studentPhoto, 'Photo') +
                    badge(c12.studentSignature, 'Sign') +
                    badge(c12.leftHandThumbImpression, 'L-Thumb') +
                    badge(c12.paymentScreenshotOrReceipt, 'Payment SS') +
                  '</td>' +
                '</tr>';
              }).join('') +
              '</tbody></table></div>');
    } catch (_eBgUi) {}
  }

  // 5. Hiring Dropdown Enhancer: Guarantees Both `Closed` & `No More Needed` in Every Hiring Select (WISH-900174)
  function ensureHiringSelectsHaveClosedAndNoMoreNeededV1045() {
    var selects = document.querySelectorAll('select[onchange*="updateHiringStatusV873"], select#e997Hir');
    for (var i = 0; i < selects.length; i++) {
      var sel = selects[i];
      if (sel.__v1045HiringEnhanced) continue;
      sel.__v1045HiringEnhanced = true;
      var vals = Array.from(sel.options).map(function (o) { return o.value; });
      if (vals.indexOf('Closed') === -1) {
        var optC = document.createElement('option');
        optC.value = 'Closed';
        optC.textContent = 'Closed';
        sel.appendChild(optC);
      }
      if (vals.indexOf('No More Needed') === -1) {
        var optN = document.createElement('option');
        optN.value = 'No More Needed';
        optN.textContent = 'No More Needed';
        var closedIdx = Array.from(sel.options).findIndex(function (o) { return o.value === 'Closed'; });
        if (closedIdx >= 0 && sel.options[closedIdx + 1]) {
          sel.insertBefore(optN, sel.options[closedIdx + 1]);
        } else {
          sel.appendChild(optN);
        }
      }
    }
  }

  // Live DOM Observer keeping Log Issue Mic, Hiring Dropdowns, Separate Brand Exam View & Zero-FAB Strip active
  // v10.5.3: Re-entrancy guarded + throttled + stage-event driven (zero MutationObserver feedback loop!)
  var __obsTimer1045 = null;
  var __applying1045 = false;
  function runDomEnhancementsV1045() {
    if (__applying1045 || (typeof document !== 'undefined' && document.hidden)) return;
    __applying1045 = true;
    try {
      var oldFab = document.getElementById('smyk1010FabStrip');
      if (oldFab) oldFab.remove();
      window.ensureIntegratedWishMicMountedV1045();
      ensureHiringSelectsHaveClosedAndNoMoreNeededV1045();
      enhanceBrandGovtExamSeparateViewV1045();
    } finally {
      setTimeout(function () { __applying1045 = false; }, 60);
    }
  }

  if (typeof MutationObserver !== 'undefined') {
    var mo = new MutationObserver(function () {
      if (__applying1045 || (typeof document !== 'undefined' && document.hidden)) return;
      clearTimeout(__obsTimer1045);
      __obsTimer1045 = setTimeout(runDomEnhancementsV1045, 350);
    });
    var startObs = function () {
      runDomEnhancementsV1045();
      window.loadHowAndWhereGuidesV1045(false);
      var stageRoot = document.getElementById('smyk700AppleOsStage') || document.body;
      if (stageRoot) mo.observe(stageRoot, { childList: true, subtree: false });
      window.addEventListener('samyak:stage-rendered', function () {
        clearTimeout(__obsTimer1045);
        __obsTimer1045 = setTimeout(runDomEnhancementsV1045, 80);
      });
    };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', startObs);
    else startObs();
  }
})();

/* v10.4.6 UI Zero-Negative Balance/Settlement DOM Guard */
(function smyk1046ZeroNegativeDomGuard() {
  if (typeof window === 'undefined' || window.__SMYK_1046_ZERO_NEG_ARMED) return;
  window.__SMYK_1046_ZERO_NEG_ARMED = true;
  function scrubNegativeCurrencyCells() {
    if (typeof document !== 'undefined' && document.hidden) return;
    try {
      var cells = document.querySelectorAll('.passbook-net-cell, .hisab-bal-cell, [data-cash-balance]');
      for (var i = 0; i < cells.length; i++) {
        var txt = (cells[i].textContent || '').trim();
        if (/^-\s*₹|^₹\s*-/.test(txt) && txt !== '₹0') {
          cells[i].textContent = '₹0';
        }
      }
    } catch (_e) {}
  }
  window.addEventListener('samyak:stage-rendered', function () { setTimeout(scrubNegativeCurrencyCells, 120); });
  if (typeof setInterval === 'function') setInterval(scrubNegativeCurrencyCells, 10000);
})();
