(function() {
  'use strict';
  if (window.__SMYK_VOICE_AI_CONSOLE_V520__) return;
  window.__SMYK_VOICE_AI_CONSOLE_V520__ = true;
  window.__SMYK_VOICE_AI_CONSOLE_V510__ = true;

  // STRICT RULE: Zero browser OS robot TTS allowed anywhere!
  var V520 = {
    tab: 'sim',
    snap: null,
    loading: false,
    simDept: 'COURSE_B2C',
    simVoice: 'RUCHITA_STAR',
    simState: 'RJ',
    simCity: 'Jaipur',
    simBranch: '',
    simName: 'Rahul',
    simPhone: '9829012345',
    simEnrolId: '',
    simHistory: [],
    lastTurnMeta: null,
    statusBanner: '',
    currentAudio: null,
    // Live Full-Duplex Phone Call State (WebAudio + Mic + Vertex Gemini Live API)
    liveCallActive: false,
    liveWs: null,
    micStream: null,
    audioCtx: null,
    micProcessor: null,
    nextPlayTime: 0,
    activeSources: []
  };

  function escHtml(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function resolveUniversalSamyakCreds() {
    try {
      var tok = localStorage.getItem('smyk_session_token') || '';
      if (window.state && window.state.user && window.state.user.email) {
        return {
          email: window.state.user.email,
          sessionToken: window.state.sessionToken || tok || (window.state.creds && window.state.creds.sessionToken) || '',
          impersonateEmail: window.state.impersonateEmail || window.state.viewAsEmail || ''
        };
      }
      if (window.state && window.state.creds && window.state.creds.email) {
        return {
          email: window.state.creds.email,
          sessionToken: window.state.creds.sessionToken || tok || '',
          impersonateEmail: window.state.creds.impersonateEmail || ''
        };
      }
      var keys = ['samyak_portal_creds_v1', 'smyk_fast_user_v44', 'samyak_portal_user', 'smyk_portal_creds_v7', 'smyk_creds'];
      for (var i = 0; i < keys.length; i++) {
        var raw = localStorage.getItem(keys[i]);
        if (raw) {
          var parsed = JSON.parse(raw);
          var em = parsed && (parsed.email || (parsed.user && parsed.user.email));
          if (em) {
            return {
              email: em,
              sessionToken: parsed.sessionToken || tok || '',
              impersonateEmail: parsed.impersonateEmail || parsed.viewAsEmail || ''
            };
          }
        }
      }
    } catch (_e) {}
    return {};
  }
  function getPortalCredsV520() { return resolveUniversalSamyakCreds(); }

  function callVoiceRpcV520(fnName, payload, cb) {
    var creds = getPortalCredsV520();
    var args = payload !== undefined ? [creds, payload] : [creds];
    fetch('/api/v34/rpc/' + encodeURIComponent(fnName), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ args: args })
    })
      .then(function(r) { return r.json(); })
      .then(function(j) { if (cb) cb(j && j.ok ? j.rpcResult : { ok: false, error: (j && j.rpcError) || 'RPC error' }); })
      .catch(function(e) { if (cb) cb({ ok: false, error: e.message || 'Network error' }); });
  }

  function stopCurrentPlaybackV520() {
    if (V520.currentAudio) {
      try { V520.currentAudio.pause(); V520.currentAudio.src = ''; } catch (_e) {}
      V520.currentAudio = null;
    }
    if (V520.activeSources && V520.activeSources.length) {
      for (var i = 0; i < V520.activeSources.length; i++) {
        try { V520.activeSources[i].stop(); } catch (_e2) {}
      }
      V520.activeSources = [];
    }
    if (V520.audioCtx) {
      V520.nextPlayTime = V520.audioCtx.currentTime;
    }
  }

  function playServerNeuralWavBase64V520(b64, mimeType) {
    if (!b64) return;
    stopCurrentPlaybackV520();
    try {
      var bin = atob(b64);
      var bytes = new Uint8Array(bin.length);
      for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      var blob = new Blob([bytes], { type: mimeType || 'audio/wav' });
      var url = URL.createObjectURL(blob);
      var aud = new Audio(url);
      V520.currentAudio = aud;
      aud.onended = function() { URL.revokeObjectURL(url); };
      aud.play().catch(function() {});
    } catch (_eAud) {}
  }

  // Gapless 24kHz PCM streamer for Full-Duplex Gemini Live Phone Call
  function enqueuePcm24kChunkV520(pcmB64) {
    try {
      if (!V520.audioCtx) {
        var AC = window.AudioContext || window.webkitAudioContext;
        V520.audioCtx = new AC({ sampleRate: 24000 });
      }
      if (V520.audioCtx.state === 'suspended') V520.audioCtx.resume();

      var bin = atob(pcmB64);
      var sampleCount = Math.floor(bin.length / 2);
      if (sampleCount <= 0) return;

      var float32 = new Float32Array(sampleCount);
      for (var i = 0; i < sampleCount; i++) {
        var lo = bin.charCodeAt(i * 2);
        var hi = bin.charCodeAt(i * 2 + 1);
        var val = (hi << 8) | lo;
        if (val >= 0x8000) val -= 0x10000;
        float32[i] = val / 32768.0;
      }

      var audioBuf = V520.audioCtx.createBuffer(1, sampleCount, 24000);
      audioBuf.getChannelData(0).set(float32);

      var src = V520.audioCtx.createBufferSource();
      src.buffer = audioBuf;
      src.connect(V520.audioCtx.destination);

      var now = V520.audioCtx.currentTime;
      if (V520.nextPlayTime < now + 0.02) V520.nextPlayTime = now + 0.02;
      src.start(V520.nextPlayTime);
      V520.nextPlayTime += audioBuf.duration;
      V520.activeSources.push(src);
      src.onended = function() {
        var idx = V520.activeSources.indexOf(src);
        if (idx >= 0) V520.activeSources.splice(idx, 1);
      };
    } catch (_ePcm) {}
  }

  function hangupLivePhoneCallV520() {
    V520.liveCallActive = false;
    stopCurrentPlaybackV520();
    if (V520.micProcessor) {
      try { V520.micProcessor.disconnect(); } catch (_e) {}
      V520.micProcessor = null;
    }
    if (V520.micStream) {
      try { V520.micStream.getTracks().forEach(function(t) { t.stop(); }); } catch (_e2) {}
      V520.micStream = null;
    }
    if (V520.liveWs) {
      try { V520.liveWs.close(); } catch (_e3) {}
      V520.liveWs = null;
    }
    V520.statusBanner = 'Live phone call ended.';
    renderVoiceModalV520();
  }

  function startLiveFullDuplexPhoneCallV520() {
    syncSimInputsFromDom();
    if (V520.liveCallActive) {
      hangupLivePhoneCallV520();
      return;
    }

    V520.simHistory = [];
    V520.statusBanner = 'Dialing live Samyak Counselor (connecting mic + Vertex Native Audio 24kHz)…';
    V520.liveCallActive = true;
    renderVoiceModalV520();

    var proto = location.protocol === 'https:' ? 'wss:' : 'ws:';
    var qs = '?dept=' + encodeURIComponent(V520.simDept) +
             '&state=' + encodeURIComponent(V520.simState) +
             '&city=' + encodeURIComponent(V520.simCity) +
             '&branch=' + encodeURIComponent(V520.simBranch) +
             '&name=' + encodeURIComponent(V520.simName) +
             '&voice=' + encodeURIComponent(V520.simVoice);

    var ws = new WebSocket(proto + '//' + location.host + '/ws/browser-live-call' + qs);
    V520.liveWs = ws;

    ws.onopen = function() {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        V520.statusBanner = 'Connected! (Mic unavailable on this browser—type below to talk live).';
        renderVoiceModalV520();
        return;
      }
      navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true, channelCount: 1 }
      }).then(function(stream) {
        if (!V520.liveCallActive) {
          stream.getTracks().forEach(function(t) { t.stop(); });
          return;
        }
        V520.micStream = stream;
        var AC = window.AudioContext || window.webkitAudioContext;
        if (!V520.audioCtx) V520.audioCtx = new AC({ sampleRate: 24000 });
        var micCtx = new AC({ sampleRate: 16000 });
        var source = micCtx.createMediaStreamSource(stream);
        var proc = micCtx.createScriptProcessor(4096, 1, 1);
        V520.micProcessor = proc;

        proc.onaudioprocess = function(e) {
          if (!V520.liveCallActive || !V520.liveWs || V520.liveWs.readyState !== 1) return;
          var input = e.inputBuffer.getChannelData(0);
          var pcm16 = new Int16Array(input.length);
          for (var i = 0; i < input.length; i++) {
            var s = Math.max(-1, Math.min(1, input[i]));
            pcm16[i] = s < 0 ? s * 0x8000 : s * 0x7FFF;
          }
          var bytes = new Uint8Array(pcm16.buffer);
          var bin = '';
          for (var j = 0; j < bytes.length; j++) bin += String.fromCharCode(bytes[j]);
          V520.liveWs.send(JSON.stringify({ event: 'mic_pcm16k', pcmBase64: btoa(bin) }));
        };

        source.connect(proc);
        proc.connect(micCtx.destination);
      }).catch(function(err) {
        V520.statusBanner = 'Mic permission declined (' + err.message + ') — you can still type below to hear HD voice.';
        renderVoiceModalV520();
      });
    };

    ws.onmessage = function(ev) {
      try {
        var msg = JSON.parse(ev.data);
        if (msg.event === 'live_ready') {
          V520.statusBanner = 'LIVE CALL CONNECTED (' + msg.voice + ' • 24kHz Native Human Audio) — Speak naturally into your mic, or interrupt anytime!';
          renderVoiceModalV520();
        } else if (msg.event === 'interrupted') {
          stopCurrentPlaybackV520();
        } else if (msg.event === 'cloned_audio_mp3' && msg.audioBase64) {
          try {
            var binStr = atob(msg.audioBase64);
            var bytes = new Uint8Array(binStr.length);
            for (var bi = 0; bi < binStr.length; bi++) bytes[bi] = binStr.charCodeAt(bi);
            var blob = new Blob([bytes], { type: msg.mimeType || 'audio/mpeg' });
            var url = URL.createObjectURL(blob);
            if (window.SamyakAudioBusV950 && typeof window.SamyakAudioBusV950.playUrl === 'function') {
              window.SamyakAudioBusV950.playUrl(url);
            } else {
              var au = new Audio(url);
              au.play().catch(function(){});
            }
          } catch (_eCl) {}
        } else if (msg.event === 'audio_pcm24k' && msg.pcmBase64) {
          enqueuePcm24kChunkV520(msg.pcmBase64);
        } else if (msg.event === 'caller_transcript' && msg.text) {
          appendStreamingTranscriptV520('caller', msg.text);
        } else if (msg.event === 'agent_transcript' && msg.text) {
          appendStreamingTranscriptV520('agent', msg.text);
        } else if (msg.event === 'hd_turn_fallback' && msg.turn) {
          V520.simHistory.push({ role: 'agent', text: msg.turn.replyText, lang: msg.turn.activeLang });
          V520.lastTurnMeta = msg.turn;
          if (msg.turn.audioBase64) playServerNeuralWavBase64V520(msg.turn.audioBase64, msg.turn.audioMimeType);
          renderVoiceModalV520();
        } else if (msg.event === 'live_fallback_notice') {
          V520.statusBanner = msg.message;
          renderVoiceModalV520();
        }
      } catch (_eWs) {}
    };

    ws.onclose = function() {
      if (V520.liveCallActive) hangupLivePhoneCallV520();
    };
  }

  function appendStreamingTranscriptV520(role, chunkText) {
    var clean = String(chunkText || '').trim();
    if (!clean) return;
    var last = V520.simHistory.length ? V520.simHistory[V520.simHistory.length - 1] : null;
    if (last && last.role === role) {
      last.text = (last.text + ' ' + clean).replace(/\s+/g, ' ').trim();
    } else {
      V520.simHistory.push({ role: role, text: clean, lang: V520.simState === 'GJ' || V520.simState === 'MH' ? 'EN' : 'HI' });
    }
    var box = document.getElementById('smyk510ChatScroll');
    if (box) {
      box.innerHTML = renderTranscriptBubblesHtmlV520();
      box.scrollTop = box.scrollHeight;
    }
  }

  function renderTranscriptBubblesHtmlV520() {
    if (V520.simHistory.length === 0) {
      return '<div style="color:#475569;font-size:13px;text-align:center;margin:auto;max-width:440px;line-height:1.5;">' +
        'Click <b style="color:#15803d;">"Start Live Mic Phone Call"</b> to talk hands-free with real 24kHz Native Human Audio, or click any quick-test button below to hear Google <b>Chirp 3 HD</b> Indian counselor voices (zero browser robot TTS).' +
      '</div>';
    }
    return V520.simHistory.map(function(m) {
      return '<div class="smyk510-msg ' + (m.role === 'agent' ? 'agent' : 'caller') + '">' +
        '<div style="font-size:10.5px;font-weight:800;opacity:0.75;margin-bottom:3px;">' +
        (m.role === 'agent' ? ('Samyak Counselor (' + escHtml(m.lang || 'HD') + ')') : 'Caller') + '</div>' +
        escHtml(m.text) + '</div>';
    }).join('');
  }

  function refreshVoiceWorkspaceV520(cb) {
    V520.loading = true;
    renderVoiceModalV520();
    callVoiceRpcV520('getVoiceAiWorkspaceV510', undefined, function(res) {
      V520.loading = false;
      if (res && res.ok) {
        V520.snap = res;
        if (!V520.simBranch && res.branches && res.branches.length > 0) {
          V520.simBranch = res.branches[0];
        }
      } else {
        V520.statusBanner = (res && res.error) || 'Could not load Voice AI console.';
      }
      renderVoiceModalV520();
      if (cb) cb(res);
    });
  }

  window.openSamyakVoiceAiConsoleV510 = function(optTab) {
    if (optTab) V520.tab = optTab;
    var md = document.getElementById('smyk510VoiceModal');
    if (!md) {
      md = document.createElement('div');
      md.id = 'smyk510VoiceModal';
      md.addEventListener('click', function(ev) {
        if (ev.target === md) {
          if (V520.liveCallActive) hangupLivePhoneCallV520();
          md.classList.remove('open');
        }
      });
      document.body.appendChild(md);
    }
    md.classList.add('open');
    refreshVoiceWorkspaceV520();
  };

  function sendSimTurnV520(utteranceText) {
    var msg = String(utteranceText || '').trim();
    if (V520.liveCallActive && V520.liveWs && V520.liveWs.readyState === 1 && msg && msg !== '__START__') {
      V520.simHistory.push({ role: 'caller', text: msg, lang: 'HI' });
      V520.liveWs.send(JSON.stringify({ event: 'text_input', text: msg }));
      renderVoiceModalV520();
      return;
    }

    stopCurrentPlaybackV520();
    V520.statusBanner = 'Synthesizing 24kHz studio human counselor audio…';
    renderVoiceModalV520();

    callVoiceRpcV520('simulateOrRunVoiceTurnV510', {
      department: V520.simDept,
      voicePersona: V520.simVoice,
      utterance: msg || '__START__',
      history: V520.simHistory,
      callerPhone: V520.simPhone,
      callerName: V520.simName,
      state: V520.simState,
      city: V520.simCity,
      branch: V520.simBranch,
      enrolId: V520.simEnrolId,
      synthesizeAudio: true,
      persistLog: true
    }, function(res) {
      V520.statusBanner = '';
      if (res && res.ok) {
        if (msg && msg !== '__START__') {
          V520.simHistory.push({ role: 'caller', text: msg, lang: res.activeLang });
        }
        V520.simHistory.push({ role: 'agent', text: res.replyText, lang: res.activeLang });
        V520.lastTurnMeta = res;
        if (res.audioBase64) {
          playServerNeuralWavBase64V520(res.audioBase64, res.audioMimeType);
        } else if (res.audioError) {
          V520.statusBanner = 'Audio note: ' + res.audioError;
        }
      } else {
        V520.statusBanner = (res && res.error) || 'Turn failed.';
      }
      renderVoiceModalV520();
      var box = document.getElementById('smyk510ChatScroll');
      if (box) box.scrollTop = box.scrollHeight;
    });
  }

  function renderSimTabHtml(snap) {
    var allowedDepts = (snap && snap.viewerScope && snap.viewerScope.allowedDepartments) || ['COURSE_B2C', 'STUDENT_SUPPORT'];
    var rawPersonas = (snap && snap.voicePersonas) || [
      { key: 'RUCHITA_STAR', label: '⭐ Ruchita — Star Counselor (Natural Hinglish)' },
      { key: 'PRIYA_WARM', label: 'Priya — Warm Career Counselor (Female)' },
      { key: 'ANANYA_BRIGHT', label: 'Ananya — Energetic Student Advisor (Female)' },
      { key: 'NEHA_CALM', label: 'Neha — Polite Student Care & Dues (Female)' },
      { key: 'RAGHAV_EXEC', label: 'Raghav — Senior Franchise Head (Male)' }
    ];
    var personas = [{ key: 'RUCHITA_STAR', label: '⭐ Ruchita — Star Counselor (Natural Hinglish)' }].concat(
      rawPersonas.filter(function(p) { return p && p.key !== 'RUCHITA_STAR' && !/ruchita/i.test(String(p.label || '')); })
    );
    var branches = (snap && snap.branches) || [];
    var deptLabels = {
      COURSE_B2C: '1. Course Leads (Retail B2C — BO & Partner)',
      FRANCHISE: '2. Franchise Leads (74138.50777 / 10777)',
      STUDENT_SUPPORT: '3. Support for Existing Students (Dues / Certs)'
    };

    var metaHtml = '';
    if (V520.lastTurnMeta) {
      var m = V520.lastTurnMeta;
      metaHtml = '<div style="margin-top:10px;padding:10px 12px;background:#f0fdf4;border:1px solid #bbf7d0;border-radius:10px;font-size:12px;color:#14532d;">' +
        '<b>HD Voice Engine:</b> <code>' + escHtml(m.voiceEngine) + '</code> | ' +
        '<b>LLM:</b> <code>' + escHtml(m.engineUsed) + '</code> | ' +
        '<b>Spoken Branch:</b> ' + escHtml(m.spokenBranch) + ' | ' +
        '<b>Handoff:</b> ' + escHtml(m.handoff && m.handoff.action) +
      '</div>';
    }

    return '<div class="smyk510-grid2">' +
      '<div class="smyk510-card">' +
        '<div style="font-weight:800;font-size:13.5px;margin-bottom:10px;">Department & Human Voice Persona</div>' +
        '<div class="smyk510-field"><label>Department</label><select id="smyk510DeptSel">' +
          allowedDepts.map(function(d) {
            return '<option value="' + d + '"' + (V520.simDept === d ? ' selected' : '') + '>' + escHtml(deptLabels[d] || d) + '</option>';
          }).join('') +
        '</select></div>' +
        '<div class="smyk510-field"><label>Studio Counselor Voice (24kHz Neural HD)</label><select id="smyk510VoiceSel">' +
          personas.map(function(vp) {
            return '<option value="' + escHtml(vp.key) + '"' + (V520.simVoice === vp.key ? ' selected' : '') + '>' + escHtml(vp.label) + '</option>';
          }).join('') +
        '</select></div>' +
        '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">' +
          '<div class="smyk510-field"><label>Caller State / STD</label><select id="smyk510StateSel">' +
            ['RJ', 'DL', 'MP', 'UP', 'HR', 'UK', 'GJ', 'MH', 'KA', 'OVERSEAS'].map(function(st) {
              return '<option value="' + st + '"' + (V520.simState === st ? ' selected' : '') + '>' + st + '</option>';
            }).join('') +
          '</select></div>' +
          '<div class="smyk510-field"><label>Caller City</label><input id="smyk510CityInp" value="' + escHtml(V520.simCity) + '"></div>' +
        '</div>' +
        '<div class="smyk510-field"><label>Nearest Center</label><select id="smyk510BranchSel">' +
          branches.slice(0, 165).map(function(b) {
            return '<option value="' + escHtml(b) + '"' + (V520.simBranch === b ? ' selected' : '') + '>' + escHtml(b) + '</option>';
          }).join('') +
        '</select></div>' +
        '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">' +
          '<div class="smyk510-field"><label>Caller First Name</label><input id="smyk510NameInp" value="' + escHtml(V520.simName) + '"></div>' +
          '<div class="smyk510-field"><label>Enrollment ID (Dept 3)</label><input id="smyk510EnrolInp" placeholder="e.g. 2604-21015" value="' + escHtml(V520.simEnrolId) + '"></div>' +
        '</div>' +
        '<div style="display:flex;flex-direction:column;gap:8px;margin-top:10px;">' +
          '<button type="button" class="smyk510-btn ' + (V520.liveCallActive ? '' : 'ok') + '" id="smyk510LiveMicBtn" style="padding:10px 14px;font-size:13px;' + (V520.liveCallActive ? 'background:#dc2626;' : '') + '">' +
            (V520.liveCallActive ? '&#128222; End Live Mic Phone Call' : '&#128222; Start Live Mic Phone Call (Real-Time 2-Way)') +
          '</button>' +
          '<div style="display:flex;gap:8px;">' +
            '<button type="button" class="smyk510-btn" id="smyk510StartBtn" style="flex:1;">Ring-1 HD Greeting</button>' +
            '<button type="button" class="smyk510-btn sec" id="smyk510ResetBtn">Reset</button>' +
          '</div>' +
        '</div>' +
      '</div>' +
      '<div class="smyk510-card">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">' +
          '<span style="font-weight:800;font-size:13.5px;">Live Human-Realism Phone Testbench (24kHz HD + Cabin Room-Tone)</span>' +
          '<span class="smyk510-badge" style="background:#dcfce7;color:#166534;">0% Browser Robot TTS</span>' +
        '</div>' +
        '<div class="smyk510-chat-box" id="smyk510ChatScroll">' + renderTranscriptBubblesHtmlV520() + '</div>' +
        '<div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:8px;">' +
          '<button type="button" class="smyk510-btn sec" data-smyk510-quick="डेमो क्लास मिलेगी क्या?">"डेमो क्लास मिलेगी?"</button>' +
          '<button type="button" class="smyk510-btn sec" data-smyk510-quick="पास वाले कोचिंग में ₹2000 कम बोल रहे हैं">"दूसरा कोचिंग सस्ता है"</button>' +
          '<button type="button" class="smyk510-btn sec" data-smyk510-quick="कोर्स के बाद पक्की जॉब लग जाएगी?">"पक्की जॉब लगेगी?"</button>' +
          '<button type="button" class="smyk510-btn sec" data-smyk510-quick="Please speak in English, can I get a scholarship discount?">Switch English + Discount</button>' +
        '</div>' +
        '<div style="display:flex;gap:8px;">' +
          '<input id="smyk510SayInp" style="flex:1;border:1px solid #cbd5e1;border-radius:8px;padding:8px 12px;font-size:13px;" placeholder="Or type any Hindi / English caller line to hear 24kHz Chirp 3 HD reply…">' +
          '<button type="button" class="smyk510-btn" id="smyk510SendBtn">Speak HD &rarr;</button>' +
        '</div>' +
        metaHtml +
      '</div>' +
    '</div>';
  }

  function renderCampaignsTabHtml(snap) {
    var camps = (snap && snap.campaigns) || [];
    var branches = (snap && snap.branches) || [];
    var canAll = snap && snap.viewerScope && snap.viewerScope.canSeeAll;
    return '<div class="smyk510-grid2">' +
      '<div class="smyk510-card">' +
        '<div style="font-weight:800;font-size:13.5px;margin-bottom:10px;">Launch Phase-1 Outbound Batch</div>' +
        '<div class="smyk510-field"><label>Workflow</label><select id="smyk510CampWf">' +
          '<option value="STUDENT_FEE_WALKIN">Dept 3: Existing Students — Walk-In + Fee Instalment Nudges</option>' +
          '<option value="MERITTO_DORMANT_B2C">Dept 1: Dormant Meritto Leads — Qualification Campaign</option>' +
          (canAll || (snap && snap.viewerScope && snap.viewerScope.isFranchiseAcl) ? '<option value="FRANCHISE_FOLLOWUP">Dept 2: Franchise 74138.50777 Investor Follow-Up</option>' : '') +
        '</select></div>' +
        '<div class="smyk510-field"><label>Target Branch</label><select id="smyk510CampBr">' +
          (canAll ? '<option value="ALL">All Unified Centers (State-Smart Language)</option>' : '') +
          branches.map(function(b) { return '<option value="' + escHtml(b) + '">' + escHtml(b) + '</option>'; }).join('') +
        '</select></div>' +
        '<div class="smyk510-field"><label>Daily Call Cap (10:00 AM – 7:30 PM IST)</label><input type="number" id="smyk510CampCap" value="500" min="25" max="10000"></div>' +
        '<div class="smyk510-field"><label>Batch Label</label><input id="smyk510CampTitle" placeholder="e.g. Dec Week-1 Rajasthan + Gujarat Reactivation"></div>' +
        '<button type="button" class="smyk510-btn ok" id="smyk510LaunchCampBtn" style="width:100%;">Stage / Launch TRAI-Safe Batch</button>' +
      '</div>' +
      '<div class="smyk510-card">' +
        '<div style="font-weight:800;font-size:13.5px;margin-bottom:10px;">Recent Outbound Campaigns</div>' +
        (camps.length === 0 ? '<div style="color:#64748b;font-size:13px;">No batch campaigns launched yet.</div>' :
          '<table class="smyk510-tbl"><thead><tr><th>Campaign</th><th>Dept</th><th>Targets</th><th>Status</th></tr></thead><tbody>' +
          camps.map(function(c) {
            return '<tr><td><b>' + escHtml(c.title) + '</b><div style="font-size:11px;color:#64748b;">' + escHtml(c.target_branch) + '</div></td>' +
              '<td><span class="smyk510-badge">' + escHtml(c.department) + '</span></td>' +
              '<td>' + Number(c.total_targets || 0) + '</td>' +
              '<td><b>' + escHtml(c.status) + '</b></td></tr>';
          }).join('') + '</tbody></table>') +
      '</div>' +
    '</div>';
  }

  function renderLogsTabHtml(snap) {
    var calls = (snap && snap.calls) || [];
    if (calls.length === 0) {
      return '<div class="smyk510-card" style="color:#64748b;">No calls logged in your branch scope yet.</div>';
    }
    return '<div class="smyk510-card"><table class="smyk510-tbl"><thead><tr><th>Time (IST)</th><th>Dept & Lang</th><th>Caller & Branch</th><th>Summary & Outcome</th><th>Action</th></tr></thead><tbody>' +
      calls.map(function(c) {
        return '<tr>' +
          '<td style="white-space:nowrap;font-size:11.5px;">' + escHtml(c.created_at_ist || '') + '</td>' +
          '<td><span class="smyk510-badge">' + escHtml(c.department) + '</span><div style="font-size:11px;margin-top:3px;">Lang: <b>' + escHtml(c.active_lang) + '</b> (' + escHtml(c.state_circle) + ')</div></td>' +
          '<td><b>' + escHtml(c.caller_name || 'Caller') + '</b> (' + escHtml(c.caller_phone_masked) + ')<div style="font-size:11.5px;color:#475569;">' + escHtml(c.branch_canon) + '</div></td>' +
          '<td><b>' + escHtml(c.outcome) + '</b><div style="font-size:12px;color:#334155;margin-top:2px;">' + escHtml(c.summary_bullets || '') + '</div></td>' +
          '<td>' + (c.depends_on_me_status === 'OPEN'
            ? '<button type="button" class="smyk510-btn ok" data-smyk510-resolve="' + escHtml(c.call_id) + '">Resolve Callback</button>'
            : '<span style="color:#16a34a;font-size:11.5px;font-weight:700;">Synced</span>') + '</td>' +
        '</tr>';
      }).join('') + '</tbody></table></div>';
  }

  function renderGoldAndExotelTabHtml(snap) {
    var golds = (snap && snap.goldPatterns) || [];
    var exo = snap && snap.exotelWiring;
    var canAll = snap && snap.viewerScope && snap.viewerScope.canSeeAll;
    var isCmdOwnerV982 = (getPortalCredsV520().email || '').toLowerCase() === 'mmittal2000@gmail.com';
    var cmdVaultCardHtmlV982 = isCmdOwnerV982 ? (
      '<div style="margin-bottom:14px;padding:12px;border:1px solid #bfdbfe;background:#f8fafc;border-radius:10px;">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px;flex-wrap:wrap;">' +
          '<div style="font-weight:800;font-size:13.5px;color:#0f172a;">&#128274; CMD Persistent Cloud Vault (Voice Clone, WATI &amp; SIP Keys)</div>' +
          '<button type="button" class="smyk510-btn sec" id="smyk982SyncQaSheetBtn" style="font-size:11.5px;padding:5px 10px;">&#128260; Sync 36-Row Master Q&amp;A Sheet Now</button>' +
        '</div>' +
        '<div style="font-size:11.5px;color:#475569;margin-bottom:8px;">Keys saved here persist in PostgreSQL across all Cloud Run deployments and hydrate live into Voice AI, WATI WhatsApp push, and Exotel/MyOperator/MCube SIP trunks.</div>' +
        '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:8px;">' +
          '<div class="smyk510-field"><label>Key Name</label><select id="smyk982VaultKeySel">' +
            '<option value="ELEVENLABS_API_KEY">ELEVENLABS_API_KEY (75ms Voice Clone)</option>' +
            '<option value="ELEVENLABS_B2C_VOICE_ID">ELEVENLABS_B2C_VOICE_ID (Ruchita Voice ID)</option>' +
            '<option value="SARVAM_API_KEY">SARVAM_API_KEY (Sarvam Bulbul v3 INR)</option>' +
            '<option value="WATI_API_ENDPOINT">WATI_API_ENDPOINT (Live Mid-Call WhatsApp)</option>' +
            '<option value="WATI_ACCESS_TOKEN">WATI_ACCESS_TOKEN (WATI Bearer Token)</option>' +
            '<option value="WHATSAPP_CLOUD_TOKEN">WHATSAPP_CLOUD_TOKEN (Meta Cloud API)</option>' +
            '<option value="WHATSAPP_PHONE_NUMBER_ID">WHATSAPP_PHONE_NUMBER_ID (Meta Phone ID)</option>' +
            '<option value="EXOTEL_SID">EXOTEL_SID (30-Line Virtual PRI)</option>' +
            '<option value="EXOTEL_API_KEY">EXOTEL_API_KEY</option>' +
            '<option value="EXOTEL_API_TOKEN">EXOTEL_API_TOKEN</option>' +
            '<option value="MYOPERATOR_API_KEY">MYOPERATOR_API_KEY</option>' +
            '<option value="MCUBE_API_KEY">MCUBE_API_KEY</option>' +
            '<option value="MERITTO_ACCESS_KEY">MERITTO_ACCESS_KEY</option>' +
            '<option value="MERITTO_SECRET_KEY">MERITTO_SECRET_KEY</option>' +
          '</select></div>' +
          '<div class="smyk510-field"><label>Secret Value (Encrypted/Masked in DB)</label><input type="password" id="smyk982VaultKeyVal" placeholder="Paste API key or token…"></div>' +
        '</div>' +
        '<button type="button" class="smyk510-btn ok" id="smyk982SaveVaultKeyBtn" style="width:100%;">Save Persistently to PostgreSQL &amp; Activate Live</button>' +
      '</div>'
    ) : '';
    var cloneCardHtml = canAll ? (cmdVaultCardHtmlV982 +
      '<div style="margin-bottom:14px;padding-bottom:14px;border-bottom:1px solid #e2e8f0;">' +
        '<div style="font-weight:800;font-size:13.5px;margin-bottom:6px;color:#0f172a;">1-Click Clone Star Counselor Voice (3-Min Sample)</div>' +
        '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">' +
          '<div class="smyk510-field"><label>Cloning Engine</label><select id="smyk510CloneProv"><option value="ELEVENLABS">ElevenLabs IVC (75ms Flash v2.5)</option><option value="SARVAM">Sarvam Instant Clone (INR)</option></select></div>' +
          '<div class="smyk510-field"><label>Assign Default To</label><select id="smyk510CloneDept"><option value="COURSE_B2C">1. Course Leads (B2C)</option><option value="FRANCHISE">2. Franchise (74138.50777)</option><option value="STUDENT_SUPPORT">3. Student Support</option></select></div>' +
        '</div>' +
        '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">' +
          '<div class="smyk510-field"><label>Counselor Voice Label</label><input id="smyk510CloneName" placeholder="e.g. Priya Jaipur Star Voice"></div>' +
          '<div class="smyk510-field"><label>Provider API Key</label><input type="password" id="smyk510CloneKey" placeholder="xi-api-key or sarvam-key"></div>' +
        '</div>' +
        '<div class="smyk510-field"><label>Upload 1–3 Min Clean Voice Memo (.m4a / .mp3 / .wav)</label><input type="file" id="smyk510CloneFile" accept="audio/*,.m4a,.mp3,.wav" multiple></div>' +
        '<button type="button" class="smyk510-btn ok" id="smyk510CloneBtn" style="width:100%;">Clone &amp; Activate Real Counselor Voice</button>' +
      '</div>' +
      '<div style="margin-bottom:14px;padding-bottom:14px;border-bottom:1px solid #e2e8f0;">' +
        '<div style="font-weight:800;font-size:13.5px;margin-bottom:6px;color:#0f172a;">1-Click Listen &amp; Learn from Meritto Call Audio (.mp3 / .m4a / .wav)</div>' +
        '<div style="font-size:11.5px;color:#475569;margin-bottom:6px;">Drop up to 5 counselor call recordings from Meritto Mobile Call Logs — Gemini 2.5 listens to the real audio &amp; extracts winning spoken rebuttals!</div>' +
        '<div class="smyk510-field"><input type="file" id="smyk510MerittoAudioFiles" accept="audio/*,.mp3,.m4a,.wav,.ogg" multiple></div>' +
        '<button type="button" class="smyk510-btn ok" id="smyk510ListenAudioBtn" style="width:100%;">Listen to Call Audio &amp; Train Voice Brain</button>' +
      '</div>' +
      '<div style="margin-bottom:14px;padding-bottom:14px;border-bottom:1px solid #e2e8f0;">' +
        '<div style="font-weight:800;font-size:13.5px;margin-bottom:6px;color:#0f172a;">Direct Mumbai &rarr; Meritto API Pull + Call-Log CSV Miner</div>' +
        '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:6px;">' +
          '<div class="smyk510-field"><label>Meritto Access Key (Optional)</label><input id="smyk510NpfAk" placeholder="From View JSON in Meritto"></div>' +
          '<div class="smyk510-field"><label>Meritto Secret Key</label><input type="password" id="smyk510NpfSk" placeholder="Meritto secret-key"></div>' +
        '</div>' +
        '<button type="button" class="smyk510-btn sec" id="smyk510PullNpfBtn" style="width:100%;margin-bottom:8px;">Pull Live Notes &amp; Recording URLs from Meritto (Mumbai IP)</button>' +
        '<div class="smyk510-field"><label>Or Upload Meritto In-App Call Logs CSV (auto-fetches .mp3 links too!)</label><input type="file" id="smyk510MerittoCsvFile" accept=".csv,.txt,.json"></div>' +
        '<div class="smyk510-field"><textarea id="smyk510MerittoBulkTxt" rows="3" placeholder="Or paste Meritto call-log CSV rows / recording URLs / counselor notes here…"></textarea></div>' +
        '<button type="button" class="smyk510-btn" id="smyk510MineMerittoBtn" style="width:100%;">Auto-Extract Rebuttals + Recording URLs</button>' +
      '</div>'
    ) : '';
    return '<div class="smyk510-grid2">' +
      '<div class="smyk510-card">' +
        cloneCardHtml +
        '<div style="font-weight:800;font-size:13.5px;margin-bottom:8px;">Add Single Winning Rebuttal Manually</div>' +
        (canAll ? (
          '<div class="smyk510-field"><label>Department</label><select id="smyk510GoldDept">' +
            '<option value="COURSE_B2C">1. Course Leads (Retail B2C)</option>' +
            '<option value="FRANCHISE">2. Franchise Desk (74138.50777)</option>' +
            '<option value="STUDENT_SUPPORT">3. Existing Student Support</option>' +
          '</select></div>' +
          '<div class="smyk510-field"><label>Caller Question / Objection</label><input id="smyk510GoldTrig" placeholder="e.g. Sir evening 6 PM batch available hai kya?"></div>' +
          '<div class="smyk510-field"><label>Exact Natural Counselor Reply (15-25 spoken words)</label><textarea id="smyk510GoldResp" rows="3" placeholder="Paste how your best counselor naturally answers this on phone…"></textarea></div>' +
          '<button type="button" class="smyk510-btn" id="smyk510SaveGoldBtn">Save to Live Voice Brain</button>'
        ) : '<div style="font-size:12.5px;color:#64748b;">Network-wide Gold Call training is managed by Corporate HQ.</div>') +
        (exo ? (
          '<div style="margin-top:16px;padding-top:12px;border-top:1px solid #e2e8f0;font-size:12px;">' +
            '<div style="font-weight:800;margin-bottom:6px;">Exotel AgentStream & 74138.50777 Endpoints</div>' +
            '<div style="margin-bottom:4px;"><b>Exotel WS:</b> <code>' + escHtml(exo.streamWsUrl) + '</code></div>' +
            '<div style="margin-bottom:4px;"><b>Inbound URL:</b> <code>' + escHtml(exo.inboundWebhookUrl) + '</code></div>' +
            '<div><b>74138.50777 SIM Forward:</b> <code>' + escHtml(exo.franchiseSim50777ForwardHint) + '</code></div>' +
          '</div>'
        ) : '') +
      '</div>' +
      '<div class="smyk510-card">' +
        '<div style="font-weight:800;font-size:13.5px;margin-bottom:8px;">Loaded Winning Counselor Rebuttals (' + golds.length + ')</div>' +
        '<table class="smyk510-tbl"><thead><tr><th>Dept</th><th>Objection / Trigger</th><th>Natural Spoken Reply</th></tr></thead><tbody>' +
        golds.map(function(g) {
          return '<tr><td><span class="smyk510-badge">' + escHtml(g.department) + '</span></td>' +
            '<td><b>' + escHtml(g.trigger_phrase) + '</b></td>' +
            '<td>' + escHtml(g.winning_response) + '</td></tr>';
        }).join('') + '</tbody></table>' +
      '</div>' +
    '</div>';
  }

  function renderVoiceModalV520() {
    var md = document.getElementById('smyk510VoiceModal');
    if (!md) return;
    var snap = V520.snap;
    var k = (snap && snap.kpis) || { totalCallsScoped: 0, openDependsOnMeCallbacks: 0, totalSpendRs: 0, dueCandidatesCount: 0 };

    md.innerHTML = '<div class="smyk510-dialog">' +
      '<div class="smyk510-hdr">' +
        '<div>' +
          '<div class="smyk510-hdr-title">&#127897; Samyak 3-Department True-Human Voice AI Studio (v5.2.2 Meritto-Trained HD)</div>' +
          '<div class="smyk510-hdr-sub">Vertex Gemini Live 24kHz Native Audio + Google Chirp 3 HD Indian Voices • Cabin Room-Tone • 38 Mined Meritto 132K Vault Rebuttals + Mumbai Audio Harvester</div>' +
        '</div>' +
        '<button type="button" class="smyk510-btn sec" id="smyk510CloseBtn">&#10005; Close</button>' +
      '</div>' +
      '<div class="smyk510-tabs">' +
        '<button type="button" class="smyk510-tab' + (V520.tab === 'sim' ? ' active' : '') + '" data-smyk510-tab="sim">1. Live Phone Call & HD Voice Studio</button>' +
        '<button type="button" class="smyk510-tab' + (V520.tab === 'campaigns' ? ' active' : '') + '" data-smyk510-tab="campaigns">2. Outbound Batches (Dues & Meritto)</button>' +
        '<button type="button" class="smyk510-tab' + (V520.tab === 'logs' ? ' active' : '') + '" data-smyk510-tab="logs">3. Call Logs & Callbacks (' + k.totalCallsScoped + ')</button>' +
        '<button type="button" class="smyk510-tab' + (V520.tab === 'gold' ? ' active' : '') + '" data-smyk510-tab="gold">4. Meritto Audio, Cloner & Gold Brain (38+)</button>' +
      '</div>' +
      '<div class="smyk510-body">' +
        (V520.statusBanner ? '<div style="margin-bottom:12px;padding:9px 14px;background:' + (V520.liveCallActive ? '#dcfce7;border:1px solid #86efac;color:#14532d;' : '#eff6ff;border:1px solid #93c5fd;color:#1e40af;') + 'border-radius:10px;font-size:12.5px;font-weight:700;">' + escHtml(V520.statusBanner) + '</div>' : '') +
        '<div class="smyk510-kpis">' +
          '<div class="smyk510-kpi"><div class="smyk510-kpi-lbl">Scoped Calls</div><div class="smyk510-kpi-val">' + k.totalCallsScoped + '</div></div>' +
          '<div class="smyk510-kpi"><div class="smyk510-kpi-lbl">Open Callbacks</div><div class="smyk510-kpi-val">' + k.openDependsOnMeCallbacks + '</div></div>' +
          '<div class="smyk510-kpi"><div class="smyk510-kpi-lbl">Due Rows Ready</div><div class="smyk510-kpi-val">' + Number(k.dueCandidatesCount || 0).toLocaleString('en-IN') + '</div></div>' +
          '<div class="smyk510-kpi"><div class="smyk510-kpi-lbl">Connected Spend</div><div class="smyk510-kpi-val">&#8377;' + Number(k.totalSpendRs || 0).toFixed(2) + '</div></div>' +
        '</div>' +
        (V520.tab === 'sim' ? renderSimTabHtml(snap)
          : (V520.tab === 'campaigns' ? renderCampaignsTabHtml(snap)
            : (V520.tab === 'logs' ? renderLogsTabHtml(snap) : renderGoldAndExotelTabHtml(snap)))) +
      '</div>' +
    '</div>';

    wireModalEventsV520(md);
  }

  function syncSimInputsFromDom() {
    var d = document.getElementById('smyk510DeptSel');
    if (d) {
      if (d.value !== V520.simDept) {
        V520.simDept = d.value;
        V520.simVoice = d.value === 'FRANCHISE' ? 'RAGHAV_EXEC' : (d.value === 'STUDENT_SUPPORT' ? 'NEHA_CALM' : 'PRIYA_WARM');
      }
    }
    var v = document.getElementById('smyk510VoiceSel'); if (v) V520.simVoice = v.value;
    var s = document.getElementById('smyk510StateSel'); if (s) V520.simState = s.value;
    var c = document.getElementById('smyk510CityInp'); if (c) V520.simCity = c.value;
    var b = document.getElementById('smyk510BranchSel'); if (b) V520.simBranch = b.value;
    var n = document.getElementById('smyk510NameInp'); if (n) V520.simName = n.value;
    var e = document.getElementById('smyk510EnrolInp'); if (e) V520.simEnrolId = e.value;
  }

  function wireModalEventsV520(md) {
    var cls = document.getElementById('smyk510CloseBtn');
    if (cls) cls.onclick = function() {
      if (V520.liveCallActive) hangupLivePhoneCallV520();
      md.classList.remove('open');
    };

    var deptSel = document.getElementById('smyk510DeptSel');
    if (deptSel) deptSel.onchange = function() {
      syncSimInputsFromDom();
      renderVoiceModalV520();
    };

    var tabs = md.querySelectorAll('[data-smyk510-tab]');
    for (var i = 0; i < tabs.length; i++) {
      tabs[i].onclick = function() {
        syncSimInputsFromDom();
        V520.tab = this.getAttribute('data-smyk510-tab');
        renderVoiceModalV520();
      };
    }

    var liveBtn = document.getElementById('smyk510LiveMicBtn');
    if (liveBtn) liveBtn.onclick = startLiveFullDuplexPhoneCallV520;

    var startBtn = document.getElementById('smyk510StartBtn');
    if (startBtn) startBtn.onclick = function() {
      syncSimInputsFromDom();
      V520.simHistory = [];
      sendSimTurnV520('__START__');
    };

    var rstBtn = document.getElementById('smyk510ResetBtn');
    if (rstBtn) rstBtn.onclick = function() {
      if (V520.liveCallActive) hangupLivePhoneCallV520();
      stopCurrentPlaybackV520();
      V520.simHistory = [];
      V520.lastTurnMeta = null;
      V520.statusBanner = '';
      renderVoiceModalV520();
    };

    var sendBtn = document.getElementById('smyk510SendBtn');
    var sayInp = document.getElementById('smyk510SayInp');
    if (sendBtn && sayInp) {
      sendBtn.onclick = function() {
        syncSimInputsFromDom();
        if (sayInp.value.trim()) sendSimTurnV520(sayInp.value.trim());
      };
      sayInp.onkeydown = function(ev) {
        if (ev.key === 'Enter' && sayInp.value.trim()) {
          syncSimInputsFromDom();
          sendSimTurnV520(sayInp.value.trim());
        }
      };
    }

    var quicks = md.querySelectorAll('[data-smyk510-quick]');
    for (var qi = 0; qi < quicks.length; qi++) {
      quicks[qi].onclick = function() {
        syncSimInputsFromDom();
        sendSimTurnV520(this.getAttribute('data-smyk510-quick'));
      };
    }

    var campBtn = document.getElementById('smyk510LaunchCampBtn');
    if (campBtn) campBtn.onclick = function() {
      callVoiceRpcV520('createVoiceAiBatchCampaignV510', {
        workflowType: document.getElementById('smyk510CampWf').value,
        targetBranch: document.getElementById('smyk510CampBr').value,
        dailyCap: document.getElementById('smyk510CampCap').value,
        title: document.getElementById('smyk510CampTitle').value
      }, function(res) {
        V520.statusBanner = (res && res.message) || (res && res.error) || 'Campaign updated.';
        refreshVoiceWorkspaceV520();
      });
    };

    var cloneBtn = document.getElementById('smyk510CloneBtn');
    if (cloneBtn) cloneBtn.onclick = function() {
      var fl = document.getElementById('smyk510CloneFile');
      if (!fl || !fl.files || !fl.files[0]) {
        V520.statusBanner = 'Please select your 1-3 minute counselor audio file (.m4a, .mp3, or .wav) first.';
        renderVoiceModalV520();
        return;
      }
      var filesArr = Array.prototype.slice.call(fl.files || [], 0, 5);
      var fObj = filesArr[0];
      V520.statusBanner = 'Uploading & merging ' + filesArr.length + ' counselor voice clip(s)…';
      renderVoiceModalV520();
      Promise.all(filesArr.map(function(fItem) {
        return new Promise(function(resolve) {
          var rdr = new FileReader();
          rdr.onload = function() {
            resolve({ fileName: fItem.name, mimeType: fItem.type || 'audio/mpeg', audioBase64: String(rdr.result || '') });
          };
          rdr.onerror = function() { resolve(null); };
          rdr.readAsDataURL(fItem);
        });
      })).then(function(loadedClips) {
        var validClips = loadedClips.filter(Boolean);
        callVoiceRpcV520('cloneCounselorVoiceV510', {
          provider: document.getElementById('smyk510CloneProv').value,
          department: document.getElementById('smyk510CloneDept').value,
          voiceName: document.getElementById('smyk510CloneName').value || fObj.name,
          apiKey: document.getElementById('smyk510CloneKey').value,
          fileName: fObj.name,
          mimeType: fObj.type || 'audio/mpeg',
          audioBase64: validClips[0] ? validClips[0].audioBase64 : '',
          audioFiles: validClips,
          makeDefault: true
        }, function(res) {
          V520.statusBanner = (res && res.message) || (res && res.error) || 'Clone completed.';
          refreshVoiceWorkspaceV520();
        });
      });
    };

    var csvInp = document.getElementById('smyk510MerittoCsvFile');
    if (csvInp) csvInp.onchange = function() {
      if (!csvInp.files || !csvInp.files[0]) return;
      var rdr = new FileReader();
      rdr.onload = function() {
        var box = document.getElementById('smyk510MerittoBulkTxt');
        if (box) box.value = String(rdr.result || '').slice(0, 30000);
      };
      rdr.readAsText(csvInp.files[0]);
    };

    var listenBtn = document.getElementById('smyk510ListenAudioBtn');
    if (listenBtn) listenBtn.onclick = function() {
      var af = document.getElementById('smyk510MerittoAudioFiles');
      if (!af || !af.files || !af.files.length) {
        V520.statusBanner = 'Select 1 to 5 Meritto .mp3 / .m4a / .wav call recordings first.';
        renderVoiceModalV520();
        return;
      }
      var dept = (document.getElementById('smyk510GoldDept') || {}).value || 'COURSE_B2C';
      var list = Array.prototype.slice.call(af.files, 0, 5);
      var payloadFiles = [];
      var idx = 0;
      V520.statusBanner = 'Uploading ' + list.length + ' Meritto call recording(s) to Gemini 2.5 Audio Analyzer…';
      renderVoiceModalV520();
      function nextFile() {
        if (idx >= list.length) {
          callVoiceRpcV520('analyzeCounselorAudioBatchV510', { department: dept, files: payloadFiles }, function(res) {
            V520.statusBanner = (res && res.message) || (res && res.error) || 'Audio analysis complete.';
            refreshVoiceWorkspaceV520();
          });
          return;
        }
        var f = list[idx++];
        var rd = new FileReader();
        rd.onload = function() {
          payloadFiles.push({ fileName: f.name, mimeType: f.type || 'audio/mpeg', audioBase64: String(rd.result || '') });
          nextFile();
        };
        rd.readAsDataURL(f);
      }
      nextFile();
    };

    var syncQaBtn982 = document.getElementById('smyk982SyncQaSheetBtn');
    if (syncQaBtn982) syncQaBtn982.onclick = function() {
      V520.statusBanner = 'Syncing 36-scenario Master Q&A Google Sheet (Column G overrides)…';
      renderVoiceModalV520();
      fetch('/api/v982/voice-ai/sync-master-qa-now', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' })
        .then(function(r) { return r.json(); })
        .then(function(d) {
          V520.statusBanner = 'Master Q&A Sheet synced: ' + (d.approvedCount || 0) + '/' + (d.totalScenarios || 36) + ' CMD-Approved scenarios active (' + (d.syncSource || 'LIVE') + ')!';
          renderVoiceModalV520();
        })
        .catch(function(e) { V520.statusBanner = 'Sync failed: ' + e.message; renderVoiceModalV520(); });
    };

    var saveVaultBtn982 = document.getElementById('smyk982SaveVaultKeyBtn');
    if (saveVaultBtn982) saveVaultBtn982.onclick = function() {
      var kSel = (document.getElementById('smyk982VaultKeySel') || {}).value || '';
      var kVal = (document.getElementById('smyk982VaultKeyVal') || {}).value || '';
      var creds = getPortalCredsV520();
      if (!kSel || !kVal) { V520.statusBanner = 'Select a key name and paste its secret value first.'; renderVoiceModalV520(); return; }
      var payload = { email: creds.email, realEmail: creds.email, keys: {} };
      payload.keys[kSel] = kVal;
      fetch('/api/v982/admin/integration-keys', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) })
        .then(function(r) { return r.json(); })
        .then(function(d) {
          V520.statusBanner = d && d.ok ? ('Saved ' + kSel + ' persistently to PostgreSQL Vault & activated live in runtime!') : ((d && d.error) || 'Failed');
          renderVoiceModalV520();
        })
        .catch(function(e) { V520.statusBanner = 'Vault save error: ' + e.message; renderVoiceModalV520(); });
    };

    var pullNpfBtn = document.getElementById('smyk510PullNpfBtn');
    if (pullNpfBtn) pullNpfBtn.onclick = function() {
      var ak = (document.getElementById('smyk510NpfAk') || {}).value || '';
      var sk = (document.getElementById('smyk510NpfSk') || {}).value || '';
      var dept = (document.getElementById('smyk510GoldDept') || {}).value || 'COURSE_B2C';
      V520.statusBanner = 'Connecting directly from Mumbai (asia-south1) to api.nopaperforms.io…';
      renderVoiceModalV520();
      callVoiceRpcV520('pullMerittoAudioAndIntelV510', { accessKey: ak, secretKey: sk, department: dept }, function(res) {
        V520.statusBanner = (res && res.message) || (res && res.error) || 'Meritto sync finished.';
        refreshVoiceWorkspaceV520();
      });
    };

    var mineBtn = document.getElementById('smyk510MineMerittoBtn');
    if (mineBtn) mineBtn.onclick = function() {
      var raw = (document.getElementById('smyk510MerittoBulkTxt') || {}).value || '';
      var dept = (document.getElementById('smyk510GoldDept') || {}).value || 'COURSE_B2C';
      V520.statusBanner = 'Mining Meritto enrolled calls with Gemini 2.5 (masking phones & enforcing No-Demo)…';
      renderVoiceModalV520();
      callVoiceRpcV520('bulkMineMerittoGoldV510', { department: dept, rawCsvOrNotes: raw }, function(res) {
        V520.statusBanner = (res && res.message) || (res && res.error) || 'Mining finished.';
        refreshVoiceWorkspaceV520();
      });
    };

    var goldBtn = document.getElementById('smyk510SaveGoldBtn');
    if (goldBtn) goldBtn.onclick = function() {
      callVoiceRpcV520('ingestMerittoGoldPatternV510', {
        department: document.getElementById('smyk510GoldDept').value,
        triggerPhrase: document.getElementById('smyk510GoldTrig').value,
        winningResponse: document.getElementById('smyk510GoldResp').value
      }, function(res) {
        V520.statusBanner = res && res.ok ? 'Saved new winning counselor pattern to live Voice AI Brain!' : ((res && res.error) || 'Failed');
        refreshVoiceWorkspaceV520();
      });
    };

    var resolves = md.querySelectorAll('[data-smyk510-resolve]');
    for (var ri = 0; ri < resolves.length; ri++) {
      resolves[ri].onclick = function() {
        var cid = this.getAttribute('data-smyk510-resolve');
        callVoiceRpcV520('resolveVoiceAiCallbackV510', { callId: cid }, function() {
          refreshVoiceWorkspaceV520();
        });
      };
    }
  }

  function mountHeaderVoiceAiChipV520() {
    if (document.getElementById('smyk510VoiceChip')) return;
    var creds = getPortalCredsV520();
    if (!creds.email) return;

    var anchor = document.getElementById('smyk600QuickFindBtn') || document.getElementById('smyk531GreenTiePill') || document.getElementById('smyk490ControlChip') ||
                 document.querySelector('#smyk490AccountBtn') ||
                 document.querySelector('#topRightUserGroup, .top-bar-right, .header-actions, #smyk510AppleDock, .top-bar');
    if (!anchor || !anchor.parentNode) return;

    var btn = document.createElement('button');
    btn.type = 'button';
    btn.id = 'smyk510VoiceChip';
    btn.title = 'Open Samyak True-Human 24kHz HD Voice AI Studio';
    btn.innerHTML = '<span class="smyk510-pulse"></span><span>&#127897; Voice AI</span>';
    btn.onclick = function() { window.openSamyakVoiceAiConsoleV510('sim'); };
    anchor.parentNode.insertBefore(btn, anchor);
  }

  setInterval(mountHeaderVoiceAiChipV520, 1200);
  setTimeout(mountHeaderVoiceAiChipV520, 450);
})();
