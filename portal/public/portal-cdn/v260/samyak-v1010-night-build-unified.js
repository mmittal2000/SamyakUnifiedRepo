(function () {
  'use strict';
  if (window.__SAMYAK_V1010_NIGHT_BUILD_ACTIVE__) return;
  window.__SAMYAK_V1010_NIGHT_BUILD_ACTIVE__ = true;

  function activeEmailV1010() {
    try {
      return String(
        (window.STATE_V700 && window.STATE_V700.email) ||
        window.localStorage.getItem('smyk_user_email') ||
        window.localStorage.getItem('samyak_portal_email') ||
        ''
      ).trim().toLowerCase();
    } catch (_e) {
      return '';
    }
  }

  function esc1010(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function showToastV1010(msg) {
    var old = document.getElementById('smyk1010Toast');
    if (old) old.remove();
    var el = document.createElement('div');
    el.id = 'smyk1010Toast';
    el.className = 'smyk1010-toast';
    el.textContent = msg;
    document.body.appendChild(el);
    setTimeout(function () { if (el.parentNode) el.remove(); }, 4200);
  }
  window.smyk1010ShowToast = showToastV1010;

  function closeModalV1010() {
    var m = document.getElementById('smyk1010ModalBackdrop');
    if (m) m.remove();
  }
  window.smyk1010CloseModal = closeModalV1010;

  function openModalHtmlV1010(title, innerHtml) {
    closeModalV1010();
    var wrap = document.createElement('div');
    wrap.id = 'smyk1010ModalBackdrop';
    wrap.className = 'smyk1010-modal-backdrop';
    wrap.onclick = function (ev) { if (ev.target === wrap) closeModalV1010(); };
    wrap.innerHTML =
      '<div class="smyk1010-modal-card">' +
      '<div style="display:flex;justify-content:space-between;align-items:center;gap:12px;margin-bottom:14px;border-bottom:1px solid #e2e8f0;padding-bottom:10px;">' +
      '<h3 style="margin:0;font-size:17px;font-weight:700;">' + esc1010(title) + '</h3>' +
      '<button type="button" onclick="window.smyk1010CloseModal()" style="border:none;background:#f1f5f9;border-radius:8px;padding:5px 10px;cursor:pointer;font-weight:700;">✕</button>' +
      '</div>' +
      '<div id="smyk1010ModalBody">' + innerHtml + '</div>' +
      '</div>';
    document.body.appendChild(wrap);
  }

  // 1. "How To & Where To" Interactive Searchable Guide (Students!R75)
  window.smyk1010OpenHowToFinder = function () {
    openModalHtmlV1010('🧭 How To & Where To — Samyak Action Finder', '<p style="font-size:13px;color:#475569;">Loading instant action guides...</p>');
    fetch('/api/v1010/how-to-where-to')
      .then(function (r) { return r.json(); })
      .then(function (d) {
        var items = (d && d.items) || [];
        var renderList = function (filterQ) {
          var q = String(filterQ || '').toLowerCase();
          var rows = items.filter(function (x) {
            return !q || (x.title + ' ' + x.category + ' ' + x.whereLabel + ' ' + x.steps).toLowerCase().indexOf(q) !== -1;
          });
          return rows.map(function (g) {
            return '<div style="padding:11px 13px;border:1px solid #e2e8f0;border-radius:12px;margin-bottom:9px;background:#f8fafc;">' +
              '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">' +
              '<strong style="font-size:13.5px;color:#0f172a;">' + esc1010(g.title) + '</strong>' +
              '<span class="smyk1010-pill-badge">' + esc1010(g.category) + '</span>' +
              '</div>' +
              '<div style="font-size:12px;color:#1d4ed8;font-weight:600;margin:4px 0;">📍 ' + esc1010(g.whereLabel) + '</div>' +
              '<div style="font-size:12.5px;color:#334155;">' + esc1010(g.steps) + '</div>' +
              '</div>';
          }).join('') || '<p style="font-size:13px;color:#64748b;">No matching workflow found.</p>';
        };
        var body = document.getElementById('smyk1010ModalBody');
        if (!body) return;
        body.innerHTML =
          '<input id="smyk1010HowToSearch" type="search" placeholder="Search: old screenshot, Book NA, Lead Added By, HISAB, HR onboarding, MM bills..." style="width:100%;padding:10px 13px;border:1px solid #cbd5e1;border-radius:10px;font-size:13.5px;margin-bottom:12px;" />' +
          '<div id="smyk1010HowToResults">' + renderList('') + '</div>';
        var inp = document.getElementById('smyk1010HowToSearch');
        if (inp) {
          inp.focus();
          inp.oninput = function () {
            var box = document.getElementById('smyk1010HowToResults');
            if (box) box.innerHTML = renderList(inp.value);
          };
        }
      })
      .catch(function () { showToastV1010('Unable to load How-To guide right now.'); });
  };

  // 2. Hindi / Hinglish Voice-Note Issue & Wish Logger (WISH-077634 + Students!R74)
  window.smyk1010OpenVoiceIssueLogger = function () {
    var html =
      '<div style="font-size:13px;color:#334155;margin-bottom:10px;">Speak in <strong>Hindi or Hinglish</strong> (or type below) — your report routes automatically to Accounts, Students, Franchise, HR, or Hiring.</div>' +
      '<div style="display:flex;gap:8px;margin-bottom:10px;flex-wrap:wrap;">' +
      '<button type="button" id="smyk1010StartSpeechBtn" style="padding:8px 14px;border-radius:10px;border:none;background:#2563eb;color:#fff;font-weight:600;cursor:pointer;">🎙️ Speak Hindi / Hinglish</button>' +
      '<select id="smyk1010VoiceDept" style="padding:8px 11px;border-radius:10px;border:1px solid #cbd5e1;font-size:13px;">' +
      '<option value="">Auto-Detect Department</option><option value="Students">Students</option><option value="Accounts">Accounts</option><option value="Franchise">Franchise</option><option value="HR">HR</option><option value="Hiring">Hiring</option>' +
      '</select></div>' +
      '<textarea id="smyk1010VoiceTranscript" rows="4" placeholder="Example: Pratap Nagar student ka Lead Added By update karna hai ya old screenshot CMD approval ke liye bhejna hai..." style="width:100%;padding:10px;border:1px solid #cbd5e1;border-radius:10px;font-size:13.5px;"></textarea>' +
      '<div style="display:flex;justify-content:flex-end;margin-top:12px;gap:8px;">' +
      '<button type="button" id="smyk1010SubmitVoiceIssueBtn" style="padding:9px 16px;border-radius:10px;border:none;background:#059669;color:#fff;font-weight:700;cursor:pointer;">Submit Issue ✓</button>' +
      '</div>';
    openModalHtmlV1010('🎙️ Hindi / Hinglish Voice-Note Issue Logger', html);

    var spBtn = document.getElementById('smyk1010StartSpeechBtn');
    var recV1010 = null;
    var isUserRecV1010 = false;
    var userStoppedV1010 = false;
    var restartTimerV1010 = null;
    var committedBaseV1010 = '';
    var sessionFinalV1010 = '';
    function stopSpeechV1010() {
      userStoppedV1010 = true;
      isUserRecV1010 = false;
      if (restartTimerV1010) { clearTimeout(restartTimerV1010); restartTimerV1010 = null; }
      if (sessionFinalV1010) {
        committedBaseV1010 = [committedBaseV1010, sessionFinalV1010].filter(Boolean).join(' ').trim();
        sessionFinalV1010 = '';
      }
      var r = recV1010;
      recV1010 = null;
      if (r) { try { r.onresult = null; r.onerror = null; r.onend = null; r.stop(); } catch (_e) {} }
      if (spBtn) spBtn.textContent = '🎤 Speak Issue';
    }
    function startSpeechSessionV1010() {
      var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
      var ta = document.getElementById('smyk1010VoiceTranscript');
      if (!SR || !isUserRecV1010 || userStoppedV1010 || !ta || !ta.isConnected) {
        stopSpeechV1010();
        return;
      }
      var rec = new SR();
      recV1010 = rec;
      sessionFinalV1010 = '';
      rec.lang = 'en-IN';
      rec.continuous = true;
      rec.interimResults = true;
      rec.onresult = function (ev) {
        if (recV1010 !== rec || !isUserRecV1010 || userStoppedV1010) return;
        var sf = '';
        var si = '';
        for (var i = 0; i < (ev.results || []).length; i++) {
          var res = ev.results[i];
          var piece = String((res && res[0] && res[0].transcript) || '').trim();
          if (!piece) continue;
          if (res.isFinal) sf = sf ? (sf + ' ' + piece) : piece;
          else si = si ? (si + ' ' + piece) : piece;
        }
        sessionFinalV1010 = sf;
        var liveTa = document.getElementById('smyk1010VoiceTranscript');
        var combined = [committedBaseV1010, sf, si].filter(Boolean).join(' ').trim();
        if (liveTa && combined) liveTa.value = combined;
      };
      rec.onerror = function (ev) {
        if (recV1010 !== rec) return;
        var code = String((ev && ev.error) || '').toLowerCase();
        if (code === 'not-allowed' || code === 'service-not-allowed' || code === 'audio-capture') {
          stopSpeechV1010();
          return;
        }
        if (sessionFinalV1010) {
          committedBaseV1010 = [committedBaseV1010, sessionFinalV1010].filter(Boolean).join(' ').trim();
          sessionFinalV1010 = '';
        }
        recV1010 = null;
        if (isUserRecV1010 && !userStoppedV1010 && !restartTimerV1010) {
          restartTimerV1010 = setTimeout(function () { restartTimerV1010 = null; startSpeechSessionV1010(); }, 150);
        }
      };
      rec.onend = function () {
        if (recV1010 && recV1010 !== rec) return;
        if (sessionFinalV1010) {
          committedBaseV1010 = [committedBaseV1010, sessionFinalV1010].filter(Boolean).join(' ').trim();
          sessionFinalV1010 = '';
        }
        var liveTa = document.getElementById('smyk1010VoiceTranscript');
        if (liveTa && committedBaseV1010) liveTa.value = committedBaseV1010;
        recV1010 = null;
        if (isUserRecV1010 && !userStoppedV1010 && liveTa && liveTa.isConnected) {
          if (!restartTimerV1010) {
            restartTimerV1010 = setTimeout(function () { restartTimerV1010 = null; startSpeechSessionV1010(); }, 150);
          }
          return;
        }
        stopSpeechV1010();
      };
      try { rec.start(); } catch (_e) { stopSpeechV1010(); }
    }
    if (spBtn) {
      spBtn.textContent = '🎤 Speak Issue';
      spBtn.onclick = function () {
        var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (!SR) {
          showToastV1010('Browser speech dictation unavailable — type your Hinglish note directly.');
          return;
        }
        if (isUserRecV1010) {
          stopSpeechV1010();
          return;
        }
        var ta = document.getElementById('smyk1010VoiceTranscript');
        userStoppedV1010 = false;
        isUserRecV1010 = true;
        committedBaseV1010 = String((ta && ta.value) || '').trim();
        sessionFinalV1010 = '';
        spBtn.textContent = '⏹ Stop Recording';
        startSpeechSessionV1010();
      };
    }

    var subBtn = document.getElementById('smyk1010SubmitVoiceIssueBtn');
    if (subBtn) {
      subBtn.onclick = function () {
        stopSpeechV1010();
        var ta = document.getElementById('smyk1010VoiceTranscript');
        var dp = document.getElementById('smyk1010VoiceDept');
        var txt = ta ? ta.value.trim() : '';
        if (txt.length < 4) { showToastV1010('Please speak or enter at least 4 characters.'); return; }
        fetch('/api/v1010/issues/voice-note', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: activeEmailV1010(), transcript: txt, department: dp ? dp.value : '', language: 'en-IN' })
        })
          .then(function (r) { return r.json(); })
          .then(function (d) {
            if (d && d.ok && d.issue) {
              closeModalV1010();
              showToastV1010('Logged ' + d.issue.issueId + ' -> ' + d.issue.department + ' Desk ✓');
            } else {
              showToastV1010((d && d.error) || 'Could not log voice issue.');
            }
          });
      };
    }
  };

  // 3. Audible Ruchita Hinglish Voice AI Speaker Helper (Students!R67)
  window.smyk1010PlayRuchitaTestCall = function (studentName, courseName) {
    fetch('/api/v1010/voice-ai/ruchita-live-check?studentName=' + encodeURIComponent(studentName || 'Priya') + '&course=' + encodeURIComponent(courseName || 'Data Science & AI (6 Months)'))
      .then(function (r) { return r.json(); })
      .then(function (d) {
        if (!d || !d.spokenGreetingHiEn) return;
        if (window.speechSynthesis) {
          window.speechSynthesis.cancel();
          var ut = new SpeechSynthesisUtterance(d.spokenGreetingHiEn);
          ut.lang = 'hi-IN';
          ut.rate = 0.98;
          window.speechSynthesis.speak(ut);
        }
        showToastV1010('🔊 Ruchita (hi-IN): ' + d.spokenGreetingHiEn.slice(0, 78) + '...');
      });
  };

  // 4. Intercept Form Submit Responses to Show Clear A3 CMD-Only Old-Screenshot Warning Banner!
  var _origFetch1010 = window.fetch;
  if (typeof _origFetch1010 === 'function') {
    window.fetch = function (input, init) {
      var urlStr = typeof input === 'string' ? input : (input && input.url) || '';
      return _origFetch1010.apply(this, arguments).then(function (resp) {
        if (urlStr.indexOf('/api/v735/forms/submit') !== -1 && resp && resp.clone) {
          resp.clone().json().then(function (data) {
            if (data && data.ok && data.flaggedOldScreenshot) {
              showToastV1010(data.warning || "Flagged: Saved on hold — will be considered only after CMD's approval.");
            }
          }).catch(function () {});
        }
        return resp;
      });
    };
  }

  function mountQuickFloatingHelpersV1010() {
    // Unified v10.4.5 (Students!Rows 92 & 93): How & Where now lives cleanly inside Ask Buddy Animated Panel (#smyk970MusePanel),
    // and Voice Issue Mic is integrated directly inside Log Issue (#wishTxtIn) — zero external floating button clutter behind Buddy!
    var staleFab = document.getElementById('smyk1010FabStrip');
    if (staleFab) staleFab.remove();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mountQuickFloatingHelpersV1010);
  } else {
    mountQuickFloatingHelpersV1010();
  }
})();
