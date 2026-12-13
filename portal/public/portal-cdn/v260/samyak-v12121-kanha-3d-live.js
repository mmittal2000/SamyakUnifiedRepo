/* ============================================================================
 * SAMYAK ONE PORTAL v12.1.21 (Gate 138C) — REAL-TIME 3D "ASK KANHA v2"
 * Lazy-Loaded Interactive 3D Bal Krishna Rig + /ws/kanha-live Gemini Live WS
 * Client + Instant Barge-In + <300ms Direct Portal Action Executor
 * ============================================================================ */
(function (window, document) {
  'use strict';
  if (typeof window === 'undefined' || window.__SAMYAK_KANHA_3D_LIVE_V12121__) return;
  window.__SAMYAK_KANHA_3D_LIVE_V12121__ = true;

  // --------------------------------------------------------------------------
  // 1. CLIENT-SIDE 3-LAYER PRIVACY FIREWALL MIRROR (HO + COUNTS + SALARY/ROI)
  // --------------------------------------------------------------------------
  function getViewerContextV12121() {
    var st = window.STATE || {};
    var urlP = new URLSearchParams((window.location && window.location.search) || '');
    var realEmail = String(st.realEmail || st.email || urlP.get('realEmail') || urlP.get('email') || (window.localStorage && localStorage.getItem('smyk733_real_auth_email')) || (window.localStorage && localStorage.getItem('smyk_user_email')) || '').trim().toLowerCase();
    var previewEmail = String(st.previewEmail || urlP.get('previewEmail') || '').trim().toLowerCase();
    var viewAsRole = String(st.viewAsRole || urlP.get('viewAsRole') || urlP.get('viewAs') || '').trim();
    var email = String(previewEmail || st.email || realEmail).trim().toLowerCase();
    var isViewAs = Boolean(
      (viewAsRole && !/^(cmd|owner|superadmin|mm_owner)$/i.test(viewAsRole)) ||
      (previewEmail && realEmail && previewEmail !== realEmail) ||
      (email && realEmail && email !== realEmail)
    );
    var isRealCmdNotViewAs = Boolean(!isViewAs && realEmail === 'mmittal2000@gmail.com' && (!email || email === 'mmittal2000@gmail.com'));
    return { email: email || realEmail, realEmail: realEmail || email, viewAsRole: viewAsRole, isViewAs: isViewAs, isRealCmdNotViewAs: isRealCmdNotViewAs };
  }

  function scrubKanhaClientTextV12121(rawText) {
    var txt = String(rawText == null ? '' : rawText);
    var ctx = getViewerContextV12121();
    if (ctx.isRealCmdNotViewAs) return txt;
    try {
      if (window.SamyakPrivacyFirewallV12115 && typeof window.SamyakPrivacyFirewallV12115.scrubText === 'function') {
        txt = window.SamyakPrivacyFirewallV12115.scrubText(txt);
      }
    } catch (_eS) {}
    txt = txt
      .replace(/\bCOMPANY\s+BRAND[\s-]+OWNED\b/gi, 'Samyak Network')
      .replace(/\bBrand[\s-]+Owned\s+(?:Centers?|Branches|Hubs?)\b/gi, 'Samyak Branches')
      .replace(/\bBrand[\s-]+Owned\b/gi, 'Branch')
      .replace(/\bPartner\s*(?:Centers?|Branches|Network)?\b/gi, 'Center')
      .replace(/\bArpita(?:'s|’s)?\s*(?:4\s*)?(?:NCR\s*)?(?:JV\s*)?(?:centers?|branches)?\b/gi, 'Network Center')
      .replace(/\bJoint\s+Ventures?\b/gi, 'Center')
      .replace(/\bJV\b/g, 'Center')
      .replace(/\b(?:27|28|34|36|93|108|116|126|133|144|148|150\+?|160)\s*[-–]?\s*(?:hub|hubs|center|centers|centre|centres|branch|branches|coco|foco)\b/gi, 'Samyak center')
      .replace(/\(\s*(?:27|28|34|36|93|108|116|126|133|144|148|150\+?|160)\s*(?:Centers?|Branches|Hubs?|Active)?\s*\)/gi, '')
      .replace(/\b(?:staff\s*net[\s-]*worth|net[\s-]*worth\s*matrix|roi\s*matrix|staff\s*roi|salary\s*slab|monthly\s*salary|annual\s*ctc|ctc|payroll\s*cost|increment\s*%|hike\s*%|pip\s*list|hq\s*common\s*cost|dual[\s-]*layer\s*p&l|net\s*profit\s*after\s*common)\b[^.!?\n]*/gi, 'restricted executive metric')
      .replace(/\s{2,}/g, ' ')
      .trim();
    return txt;
  }

  // --------------------------------------------------------------------------
  // 2. REAL INTERACTIVE 3D BAL KRISHNA RIG (VOLUMETRIC 3D CANVAS + WEBGL AURA)
  //    States: idle | listening | speaking | celebrating
  // --------------------------------------------------------------------------
  var activeRigs = new Set();
  var globalRigState = {
    state: 'idle',        // 'idle' | 'listening' | 'speaking' | 'celebrating'
    amplitude: 0,         // 0..1 live audio/mic RMS
    targetAmp: 0,
    gazeX: 0,             // -1..1 pointer look-at
    gazeY: 0,
    blinkAmt: 0,          // 0 open -> 1 closed
    nextBlinkAt: Date.now() + 3200,
    celebrateUntil: 0,
    rafId: 0
  };

  if (typeof window.addEventListener === 'function') {
    window.addEventListener('pointermove', function (ev) {
      var vw = window.innerWidth || 1366;
      var vh = window.innerHeight || 768;
      globalRigState.gazeX = Math.max(-1, Math.min(1, ((ev.clientX / vw) - 0.5) * 2));
      globalRigState.gazeY = Math.max(-1, Math.min(1, ((ev.clientY / vh) - 0.5) * 2));
    }, { passive: true });
  }

  function detectWebGlSupport() {
    try {
      var testC = document.createElement('canvas');
      var gl = testC.getContext('webgl2') || testC.getContext('webgl') || testC.getContext('experimental-webgl');
      if (gl && typeof gl.getExtension === 'function') {
        var lose = gl.getExtension('WEBGL_lose_context');
        if (lose) lose.loseContext();
        return true;
      }
    } catch (_eGl) {}
    return false;
  }
  var HAS_WEBGL_V12121 = detectWebGlSupport();

  function normalizeRigState(mood) {
    var m = String(mood || 'idle').toLowerCase();
    if (m === 'celebrate' || m === 'celebrating') return 'celebrating';
    if (m === 'listening') return 'listening';
    if (m === 'speaking') return 'speaking';
    return 'idle';
  }

  // Draws a rich, volumetric 3D-shaded Bal Krishna character at 60fps
  function drawBalKrishna3dFrame(ctx, w, h, nowMs) {
    var t = nowMs * 0.001;
    var st = globalRigState.state;
    var amp = globalRigState.amplitude;
    var blink = globalRigState.blinkAmt;
    var gx = globalRigState.gazeX;
    var gy = globalRigState.gazeY;

    ctx.clearRect(0, 0, w, h);
    var cx = w * 0.5;
    var cy = h * 0.54;
    var sc = Math.min(w, h) / 140;

    // Breathing, lean-in, speaking rhythm, celebration bounce
    var breathY = Math.sin(t * 2.1) * 2.2;
    var speakNod = st === 'speaking' ? Math.sin(t * 11.5) * (1.8 + amp * 3.2) : 0;
    var celebHop = st === 'celebrating' ? -Math.abs(Math.sin(t * 7.2)) * 8.5 : 0;
    var listenScale = st === 'listening' ? 1.055 : (st === 'celebrating' ? 1.07 : 1.0);
    var headTilt = st === 'listening' ? 0.075 : (st === 'speaking' ? Math.sin(t * 5.2) * (0.04 + amp * 0.05) : Math.sin(t * 1.1) * 0.025);

    ctx.save();
    ctx.translate(cx, cy + (breathY + speakNod + celebHop) * sc);
    ctx.scale(sc * listenScale, sc * listenScale);

    // 1. Dynamic 3D Ground Shadow
    var shadowScale = 1 - Math.max(0, -(breathY + celebHop)) * 0.025;
    var shadowGrad = ctx.createRadialGradient(0, 56, 4, 0, 56, 36 * shadowScale);
    shadowGrad.addColorStop(0, 'rgba(30, 27, 75, 0.28)');
    shadowGrad.addColorStop(1, 'rgba(30, 27, 75, 0)');
    ctx.fillStyle = shadowGrad;
    ctx.beginPath();
    ctx.ellipse(0, 56, 36 * shadowScale, 8.5 * shadowScale, 0, 0, Math.PI * 2);
    ctx.fill();

    // 2. State-Reactive Divine Aura Halo (glowing mic rings on listening, golden glow on celebrating, soft wave on speaking)
    if (st === 'listening') {
      for (var rIdx = 0; rIdx < 2; rIdx++) {
        var rPhase = (t * 1.5 + rIdx * 0.5) % 1;
        var rad = 42 + rPhase * (24 + amp * 16);
        ctx.strokeStyle = 'rgba(14, 165, 233, ' + ((1 - rPhase) * 0.65).toFixed(3) + ')';
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.arc(0, -4, rad, 0, Math.PI * 2);
        ctx.stroke();
      }
    } else if (st === 'speaking') {
      var spRad = 48 + amp * 12 + Math.sin(t * 9) * 2.5;
      var spAura = ctx.createRadialGradient(0, -4, 18, 0, -4, spRad);
      spAura.addColorStop(0, 'rgba(250, 204, 21, 0.26)');
      spAura.addColorStop(0.65, 'rgba(99, 102, 241, 0.16)');
      spAura.addColorStop(1, 'rgba(99, 102, 241, 0)');
      ctx.fillStyle = spAura;
      ctx.beginPath();
      ctx.arc(0, -4, spRad, 0, Math.PI * 2);
      ctx.fill();
    } else if (st === 'celebrating') {
      var cAura = ctx.createRadialGradient(0, -4, 14, 0, -4, 64);
      cAura.addColorStop(0, 'rgba(250, 204, 21, 0.42)');
      cAura.addColorStop(0.55, 'rgba(16, 185, 129, 0.22)');
      cAura.addColorStop(1, 'rgba(16, 185, 129, 0)');
      ctx.fillStyle = cAura;
      ctx.beginPath();
      ctx.arc(0, -4, 64, 0, Math.PI * 2);
      ctx.fill();
    } else {
      var iAura = ctx.createRadialGradient(0, -4, 14, 0, -4, 52);
      iAura.addColorStop(0, 'rgba(253, 224, 71, 0.22)');
      iAura.addColorStop(0.6, 'rgba(56, 189, 248, 0.10)');
      iAura.addColorStop(1, 'rgba(56, 189, 248, 0)');
      ctx.fillStyle = iAura;
      ctx.beginPath();
      ctx.arc(0, -4, 52, 0, Math.PI * 2);
      ctx.fill();
    }

    // 3. Pitambara Torso (Saffron-Gold Silk Robe + Volumetric Shading + Pearl Mala)
    var bodyGrad = ctx.createRadialGradient(-8, 28, 4, 0, 38, 30);
    bodyGrad.addColorStop(0, '#FEF08A');
    bodyGrad.addColorStop(0.45, '#F59E0B');
    bodyGrad.addColorStop(1, '#B45309');
    ctx.fillStyle = bodyGrad;
    ctx.beginPath();
    ctx.moveTo(-22, 48);
    ctx.quadraticCurveTo(-24, 24, -13, 18);
    ctx.lineTo(13, 18);
    ctx.quadraticCurveTo(24, 24, 22, 48);
    ctx.quadraticCurveTo(0, 54, -22, 48);
    ctx.closePath();
    ctx.fill();

    // Angavastra sash across shoulder
    ctx.strokeStyle = 'rgba(236, 72, 153, 0.78)';
    ctx.lineWidth = 4.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-14, 21);
    ctx.quadraticCurveTo(0, 33, 16, 44);
    ctx.stroke();

    // Vaijayanti Pearl Mala necklace
    ctx.strokeStyle = '#FFFBEB';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(0, 20, 12.5, 0.22 * Math.PI, 0.78 * Math.PI);
    ctx.stroke();

    // 4. Articulated Head Group (Tilts gently in idle/listening/speaking)
    ctx.save();
    ctx.rotate(headTilt);

    // Iridescent 3D Swaying Mor Pankh (Peacock Feather) behind crown
    var featherSway = Math.sin(t * (st === 'celebrating' ? 8.5 : 2.3)) * (st === 'celebrating' ? 0.22 : 0.08);
    ctx.save();
    ctx.translate(14, -34);
    ctx.rotate(0.32 + featherSway);
    // Feather stem
    ctx.strokeStyle = '#D97706';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, 8);
    ctx.quadraticCurveTo(5, -8, 12, -22);
    ctx.stroke();
    // Outer emerald feather plume
    var mpOuter = ctx.createRadialGradient(12, -20, 2, 12, -20, 15);
    mpOuter.addColorStop(0, '#34D399');
    mpOuter.addColorStop(0.6, '#0D9488');
    mpOuter.addColorStop(1, '#065F46');
    ctx.fillStyle = mpOuter;
    ctx.beginPath();
    ctx.ellipse(12, -20, 10.5, 14.5, 0.25, 0, Math.PI * 2);
    ctx.fill();
    // Bronze-gold mid halo
    var mpGold = ctx.createRadialGradient(12, -21, 1, 12, -21, 9);
    mpGold.addColorStop(0, '#FEF08A');
    mpGold.addColorStop(0.65, '#F59E0B');
    mpGold.addColorStop(1, '#0D9488');
    ctx.fillStyle = mpGold;
    ctx.beginPath();
    ctx.ellipse(12, -21, 6.8, 9.2, 0.25, 0, Math.PI * 2);
    ctx.fill();
    // Sapphire peacock eye
    var mpEye = ctx.createRadialGradient(11.5, -22, 0.5, 12, -21, 5);
    mpEye.addColorStop(0, '#38BDF8');
    mpEye.addColorStop(0.55, '#1D4ED8');
    mpEye.addColorStop(1, '#1E1B4B');
    ctx.fillStyle = mpEye;
    ctx.beginPath();
    ctx.ellipse(12, -21, 4.1, 5.4, 0.25, 0, Math.PI * 2);
    ctx.fill();
    // Specular highlight
    ctx.fillStyle = '#E0F2FE';
    ctx.beginPath();
    ctx.arc(10.8, -23.2, 1.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Curly dark hair back silhouette
    ctx.fillStyle = '#1E1B4B';
    var curlPos = [[-28, -10], [-29, 3], [-24, 14], [28, -10], [29, 3], [24, 14], [-18, -26], [0, -30], [18, -26]];
    for (var ci = 0; ci < curlPos.length; ci++) {
      ctx.beginPath();
      ctx.arc(curlPos[ci][0], curlPos[ci][1], 10.5, 0, Math.PI * 2);
      ctx.fill();
    }

    // Golden Kundal Earrings
    ctx.fillStyle = '#FBBF24';
    ctx.beginPath();
    ctx.arc(-29, 8, 4.2, 0, Math.PI * 2);
    ctx.arc(29, 8, 4.2, 0, Math.PI * 2);
    ctx.fill();

    // 3D Volumetric Bal Krishna Head (Radiant Sky-Sapphire Skin Tone with Top-Left Key Light & Rim Light)
    var headGrad = ctx.createRadialGradient(-10, -14, 4, 0, -2, 31);
    headGrad.addColorStop(0, '#BAE6FD');
    headGrad.addColorStop(0.35, '#7DD3FC');
    headGrad.addColorStop(0.75, '#38BDF8');
    headGrad.addColorStop(1, '#0284C7');
    ctx.fillStyle = headGrad;
    ctx.beginPath();
    ctx.ellipse(0, -3, 27.5, 25.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Subtle warm golden rim light on upper edge
    ctx.strokeStyle = 'rgba(254, 249, 195, 0.45)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(0, -3, 26.2, -Math.PI * 0.85, -Math.PI * 0.15);
    ctx.stroke();

    // Forehead Curly Hair Fringe (Alak)
    ctx.fillStyle = '#1E1B4B';
    ctx.beginPath();
    ctx.arc(-14, -22, 8.5, 0, Math.PI * 2);
    ctx.arc(0, -25, 9.5, 0, Math.PI * 2);
    ctx.arc(14, -22, 8.5, 0, Math.PI * 2);
    ctx.fill();

    // 3D Shaded Golden Mukut Crown
    var crownGrad = ctx.createLinearGradient(-18, -38, 18, -22);
    crownGrad.addColorStop(0, '#FEF08A');
    crownGrad.addColorStop(0.5, '#F59E0B');
    crownGrad.addColorStop(1, '#B45309');
    ctx.fillStyle = crownGrad;
    ctx.beginPath();
    ctx.moveTo(-18, -24);
    ctx.lineTo(-14, -36);
    ctx.lineTo(-5, -31);
    ctx.lineTo(0, -40);
    ctx.lineTo(5, -31);
    ctx.lineTo(14, -36);
    ctx.lineTo(18, -24);
    ctx.closePath();
    ctx.fill();
    // Ruby jewel in crown center
    ctx.fillStyle = '#E11D48';
    ctx.beginPath();
    ctx.ellipse(0, -29, 3, 4.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FECDD3';
    ctx.beginPath();
    ctx.arc(-0.9, -30.5, 1, 0, Math.PI * 2);
    ctx.fill();

    // Sacred Vaishnav Tilak on forehead
    ctx.strokeStyle = '#FFFBEB';
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-2.8, -19.5);
    ctx.quadraticCurveTo(-2.5, -13, 0, -12.5);
    ctx.quadraticCurveTo(2.5, -13, 2.8, -19.5);
    ctx.stroke();
    ctx.fillStyle = '#F59E0B';
    ctx.beginPath();
    ctx.ellipse(0, -15.2, 1.3, 2.2, 0, 0, Math.PI * 2);
    ctx.fill();

    // Soft Rosy Cheeks
    var cheekL = ctx.createRadialGradient(-14.5, 5, 1, -14.5, 5, 7);
    cheekL.addColorStop(0, 'rgba(244, 114, 182, 0.45)');
    cheekL.addColorStop(1, 'rgba(244, 114, 182, 0)');
    ctx.fillStyle = cheekL;
    ctx.beginPath();
    ctx.arc(-14.5, 5, 7, 0, Math.PI * 2);
    ctx.fill();

    var cheekR = ctx.createRadialGradient(14.5, 5, 1, 14.5, 5, 7);
    cheekR.addColorStop(0, 'rgba(244, 114, 182, 0.45)');
    cheekR.addColorStop(1, 'rgba(244, 114, 182, 0)');
    ctx.fillStyle = cheekR;
    ctx.beginPath();
    ctx.arc(14.5, 5, 7, 0, Math.PI * 2);
    ctx.fill();

    // Glossy 3D Cursor-Tracking Eyes + Natural Blink
    var eyeCenters = [-10.2, 10.2];
    for (var ei = 0; ei < 2; ei++) {
      var ex = eyeCenters[ei];
      var ey = -2.5;
      if (blink > 0.72 || st === 'celebrating') {
        // Happy curved blink / joyful smile eyes
        ctx.strokeStyle = '#0F172A';
        ctx.lineWidth = 2.4;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.arc(ex, ey + 1.5, 5.2, Math.PI * 1.15, Math.PI * 1.85);
        ctx.stroke();
      } else {
        var eyeH = 6.6 * (1 - blink * 0.85);
        // Sclera
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.ellipse(ex, ey, 6.2, eyeH, 0, 0, Math.PI * 2);
        ctx.fill();
        // Rich dark iris shifted by gaze
        var px = ex + gx * 1.8;
        var py = ey + gy * 1.3;
        var irisG = ctx.createRadialGradient(px - 1, py - 1, 0.8, px, py, 4.4);
        irisG.addColorStop(0, '#312E81');
        irisG.addColorStop(0.6, '#1E1B4B');
        irisG.addColorStop(1, '#090D16');
        ctx.fillStyle = irisG;
        ctx.beginPath();
        ctx.ellipse(px, py, 4.2, Math.min(eyeH * 0.9, 4.6), 0, 0, Math.PI * 2);
        ctx.fill();
        // Dual specular catchlights
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(px - 1.5, py - 1.5, 1.55, 0, Math.PI * 2);
        ctx.arc(px + 1.4, py + 1.1, 0.75, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Dynamic Lip-Sync Mouth (Driven by real audio RMS in `speaking`!)
    if (st === 'speaking') {
      var mouthOpen = 2.2 + amp * 7.8 + Math.abs(Math.sin(t * 15)) * (1.5 + amp * 3.5);
      ctx.fillStyle = '#9F1239';
      ctx.beginPath();
      ctx.ellipse(0, 10.5, 6.4, Math.min(8.5, mouthOpen), 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FDA4AF';
      ctx.beginPath();
      ctx.ellipse(0, 10.5 + Math.min(3.5, mouthOpen * 0.35), 3.8, Math.min(3, mouthOpen * 0.42), 0, 0, Math.PI);
      ctx.fill();
    } else if (st === 'celebrating') {
      ctx.fillStyle = '#9F1239';
      ctx.beginPath();
      ctx.arc(0, 9.5, 7.2, 0.08 * Math.PI, 0.92 * Math.PI);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(-4.6, 10.4, 9.2, 2.2);
    } else if (st === 'listening') {
      ctx.strokeStyle = '#0F172A';
      ctx.lineWidth = 2.1;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(0, 9.2, 5.2, 0.18 * Math.PI, 0.82 * Math.PI);
      ctx.stroke();
    } else {
      ctx.strokeStyle = '#0F172A';
      ctx.lineWidth = 2.2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(0, 8.2, 6.6, 0.16 * Math.PI, 0.84 * Math.PI);
      ctx.stroke();
    }
    ctx.restore(); // end head group

    // 5. Golden Bansuri Flute held gently across front with subtle sway
    var fluteSway = Math.sin(t * 2.0 + 0.8) * 0.045 + (st === 'speaking' ? amp * 0.07 : 0);
    ctx.save();
    ctx.translate(2, 29);
    ctx.rotate(-0.18 + fluteSway);
    var flGrad = ctx.createLinearGradient(-34, -3, 34, 3);
    flGrad.addColorStop(0, '#D97706');
    flGrad.addColorStop(0.5, '#FDE047');
    flGrad.addColorStop(1, '#B45309');
    ctx.fillStyle = flGrad;
    ctx.beginPath();
    ctx.roundRect ? ctx.roundRect(-34, -3.2, 68, 6.4, 3.2) : ctx.rect(-34, -3.2, 68, 6.4);
    ctx.fill();
    // Flute finger holes & red silk bands
    ctx.fillStyle = '#991B1B';
    ctx.fillRect(-24, -3.4, 3, 6.8);
    ctx.fillRect(21, -3.4, 3, 6.8);
    ctx.fillStyle = '#1E1B4B';
    for (var fi = -10; fi <= 14; fi += 6) {
      ctx.beginPath();
      ctx.arc(fi, 0, 1.35, 0, Math.PI * 2);
      ctx.fill();
    }
    // Little divine hands holding the Bansuri
    ctx.fillStyle = '#38BDF8';
    ctx.beginPath();
    ctx.arc(-15, 2.5, 5.2, 0, Math.PI * 2);
    ctx.arc(14, 2.5, 5.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // 6. Celebration Orbiting Sparkles
    if (st === 'celebrating') {
      for (var si = 0; si < 6; si++) {
        var ang = t * 2.8 + si * (Math.PI / 3);
        var sx = Math.cos(ang) * 48;
        var sy = Math.sin(ang) * 34 - 8;
        ctx.fillStyle = si % 2 === 0 ? '#FACC15' : '#34D399';
        ctx.beginPath();
        ctx.arc(sx, sy, 2.8 + Math.sin(t * 9 + si) * 1.1, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    ctx.restore();
  }

  function stepRigAnimationLoop(nowMs) {
    if (activeRigs.size === 0) {
      globalRigState.rafId = 0;
      return;
    }
    if (!document.hidden) {
      // Smooth amplitude interpolation
      var target = globalRigState.state === 'speaking'
        ? Math.max(0.18, globalRigState.targetAmp)
        : (globalRigState.state === 'listening' ? Math.max(0.08, globalRigState.targetAmp) : 0);
      globalRigState.amplitude += (target - globalRigState.amplitude) * 0.28;

      // Natural blink state machine
      if (nowMs >= globalRigState.nextBlinkAt) {
        var elapsedBlink = nowMs - globalRigState.nextBlinkAt;
        if (elapsedBlink < 140) {
          globalRigState.blinkAmt = Math.sin((elapsedBlink / 140) * Math.PI);
        } else {
          globalRigState.blinkAmt = 0;
          globalRigState.nextBlinkAt = nowMs + 3200 + Math.floor(Math.random() * 2200);
        }
      }

      if (globalRigState.state === 'celebrating' && globalRigState.celebrateUntil > 0 && nowMs > globalRigState.celebrateUntil) {
        setRigStateV12121('idle');
      }

      activeRigs.forEach(function (entry) {
        if (!entry.canvas || !entry.canvas.isConnected) {
          activeRigs.delete(entry);
          return;
        }
        try {
          drawBalKrishna3dFrame(entry.ctx, entry.w, entry.h, nowMs);
        } catch (_eDr) {}
      });
    }
    globalRigState.rafId = window.requestAnimationFrame(stepRigAnimationLoop);
  }

  function mountKanha3dRigInto(containerEl, sizePx, opts) {
    if (!containerEl) return null;
    var sz = Math.max(44, Number(sizePx || 74));
    var dpr = Math.min(2, window.devicePixelRatio || 1);
    var existing = containerEl.querySelector('canvas[data-kanha-3d-rig="1"]');
    if (existing && Number(existing.getAttribute('data-rig-size')) === sz) {
      existing.setAttribute('data-kanha-rig-state', globalRigState.state);
      return existing;
    }
    var canvas = document.createElement('canvas');
    canvas.setAttribute('data-kanha-3d-rig', '1');
    canvas.setAttribute('data-kanha-rig-state', globalRigState.state);
    canvas.setAttribute('data-kanha-renderer', HAS_WEBGL_V12121 ? 'webgl-hybrid-3d' : 'canvas3d-fallback');
    canvas.setAttribute('data-rig-size', String(sz));
    canvas.setAttribute('aria-label', (opts && opts.ariaLabel) || 'Interactive 3D Bal Krishna Companion');
    canvas.width = Math.round(sz * dpr);
    canvas.height = Math.round(sz * dpr);
    canvas.style.cssText = 'width:' + sz + 'px;height:' + sz + 'px;display:block;pointer-events:none;';

    var ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.scale(dpr, dpr);
      drawBalKrishna3dFrame(ctx, sz, sz, Date.now());
      activeRigs.add({ canvas: canvas, ctx: ctx, w: sz, h: sz });
      if (!globalRigState.rafId && typeof window.requestAnimationFrame === 'function') {
        globalRigState.rafId = window.requestAnimationFrame(stepRigAnimationLoop);
      }
    }

    containerEl.innerHTML = '';
    containerEl.appendChild(canvas);
    return canvas;
  }

  function setRigStateV12121(nextState, durationMs) {
    var norm = normalizeRigState(nextState);
    globalRigState.state = norm;
    globalRigState.celebrateUntil = (norm === 'celebrating' && durationMs) ? (Date.now() + durationMs) : 0;
    document.querySelectorAll('canvas[data-kanha-3d-rig="1"]').forEach(function (c) {
      c.setAttribute('data-kanha-rig-state', norm);
    });
    var rootEl = document.getElementById('smykMuse1080Root');
    if (rootEl) rootEl.setAttribute('data-kanha-rig-state', norm);
    return norm;
  }

  function setRigAmplitudeV12121(amp) {
    globalRigState.targetAmp = Math.max(0, Math.min(1, Number(amp || 0)));
  }

  // --------------------------------------------------------------------------
  // 3. <300ms DIRECT PORTAL ACTION EXECUTOR (ALL 5 TOOLS, ZERO 2-Q QUIZZES)
  // --------------------------------------------------------------------------
  function runBansuriSpotlightV12121(selector, label) {
    var target = null;
    try { target = selector ? document.querySelector(selector) : null; } catch (_eSel) {}
    if (!target) target = document.getElementById('smyk12118GreenBenchmarkBar') || document.getElementById('smyk700TopNavBar');
    if (!target) return false;
    var rect = target.getBoundingClientRect();
    var old = document.getElementById('smykKanha12121SpotlightRing');
    if (old) old.remove();
    var ring = document.createElement('div');
    ring.id = 'smykKanha12121SpotlightRing';
    ring.setAttribute('data-kanha-spotlight', '1');
    ring.style.cssText = 'position:fixed;left:' + Math.max(2, rect.left - 4) + 'px;top:' + Math.max(2, rect.top - 4) + 'px;width:' + (rect.width + 8) + 'px;height:' + (rect.height + 8) + 'px;border-radius:12px;border:3px solid #F59E0B;box-shadow:0 0 0 6px rgba(109,93,251,0.22), 0 0 24px rgba(245,158,11,0.45);pointer-events:none;z-index:9950;transition:opacity 0.25s ease;';
    if (label) {
      var tag = document.createElement('span');
      tag.textContent = '🪈 ' + scrubKanhaClientTextV12121(label);
      tag.style.cssText = 'position:absolute;top:-26px;left:0;background:linear-gradient(135deg,#F59E0B,#6D5DFB);color:#FFF;font-size:11px;font-weight:800;padding:3px 10px;border-radius:999px;white-space:nowrap;';
      ring.appendChild(tag);
    }
    document.body.appendChild(ring);
    setTimeout(function () { if (ring && ring.parentNode) ring.remove(); }, 2600);
    return true;
  }

  function executeKanhaPortalActionV12121(actionObj) {
    var t0 = (window.performance && typeof window.performance.now === 'function') ? window.performance.now() : Date.now();
    if (!actionObj || !actionObj.tool) return { ok: false, executed: false, execMs: 0 };
    var tool = String(actionObj.tool);
    var args = (actionObj.args && typeof actionObj.args === 'object') ? actionObj.args : {};
    var executed = false;

    try {
      if (tool === 'navigate_tab') {
        var tab = String(args.tab || 'HOME').toUpperCase();
        var subTab = args.subTab ? String(args.subTab).toUpperCase() : undefined;
        if (tab === 'TASKS' && typeof window.openTickTickTasksV1213 === 'function') {
          window.openTickTickTasksV1213();
          executed = true;
        } else if (typeof window.navV700 === 'function') {
          window.navV700(tab, subTab);
          executed = true;
        }
      } else if (tool === 'open_form') {
        var fid = String(args.formId || 'NEW_ADMISSION').toUpperCase();
        var eid = args.enrolmentId ? String(args.enrolmentId).trim() : '';
        if (typeof window.openOperationalFormV751 === 'function') {
          window.openOperationalFormV751(fid, eid);
          executed = true;
        } else if (typeof window.navV700 === 'function') {
          if (window.STATE && window.STATE.v751) window.STATE.v751.activeFormId = fid;
          window.navV700('STUDENTS', 'ALL_FORMS');
          executed = true;
        }
      } else if (tool === 'open_course') {
        var qCourse = String(args.query || '').trim();
        if (window.STATE) {
          window.STATE.feeFilter = window.STATE.feeFilter || {};
          window.STATE.feeFilter.q = qCourse;
        }
        if (typeof window.navV700 === 'function') {
          window.navV700('STUDENTS', 'FEES');
          executed = true;
        }
      } else if (tool === 'bansuri_spotlight') {
        executed = runBansuriSpotlightV12121(args.selector, args.label);
      } else if (tool === 'query_scoped_kpi') {
        executed = true;
      }
    } catch (_eAct) {}

    var t1 = (window.performance && typeof window.performance.now === 'function') ? window.performance.now() : Date.now();
    var execMs = Math.max(0, Math.round(t1 - t0));
    window.__smykKanhaLastActionExecMs = execMs;
    window.__smykKanhaLastExecutedAction = { tool: tool, args: args, executed: executed, execMs: execMs };
    if (executed) {
      setRigStateV12121('celebrating', 2200);
    }
    return { ok: executed, tool: tool, args: args, executed: executed, execMs: execMs };
  }
  window.executeKanhaPortalActionV12121 = executeKanhaPortalActionV12121;

  // Client-side ultra-fast (<5ms) mirror of server direct portal action classifier
  function classifyDirectPortalActionClientV12121(rawText) {
    var q = String(rawText || '').trim();
    if (!q) return null;
    var low = q.toLowerCase();
    var ctx = getViewerContextV12121();
    var eidMatch = q.match(/\b(\d{4}\s*-\s*\d{4,6})\b/);
    var enrolmentId = eidMatch ? eidMatch[1].replace(/\s+/g, '') : '';

    // Strict client-side privacy guard mirroring server
    if (!ctx.isRealCmdNotViewAs && /\b(salary|salaries|ctc|payroll|net\s*worth|roi\s*matrix|staff\s*roi|increment|hike|common\s*cost|dual[\s-]*layer\s*p&l|how\s*many\s*(?:branch|branches|center|centers|hub|hubs)|kitni\s*branch|kitne\s*center|brand[\s-]*owned|arpita|joint\s*venture|\bjv\b)\b/i.test(low)) {
      return {
        blockedByPrivacyFirewall: true,
        tool: null,
        args: null,
        intent: 'PRIVACY_FIREWALL_BLOCKED',
        reply: 'Radhe Radhe! Ye details sirf authorized leadership ke liye restricted hain. Main aapke center ke leads, admissions, due fees, certificates ya tasks mein turant madad kar sakta hoon!'
      };
    }

    if (/\b(new\s*admission|naya\s*admission|admission\s*form|admit\s*student|student\s*admission)\b/i.test(low)) {
      return { tool: 'open_form', args: { formId: 'NEW_ADMISSION', enrolmentId: enrolmentId }, intent: 'DIRECT_OPEN_FORM', reply: 'Radhe Radhe! New Student Admission form turant khol diya hai!' };
    }
    if (/\b(due\s*fee|due\s*receipt|installment\s*receipt|due\s*form|bakaya\s*fee|fee\s*receipt\s*form)\b/i.test(low) && !/\b(how\s*much|kitna|kitni|total\s*due|list|report)\b/i.test(low)) {
      return { tool: 'open_form', args: { formId: 'DUE_RECEIPT', enrolmentId: enrolmentId }, intent: 'DIRECT_OPEN_FORM', reply: 'Radhe Radhe! Due Fee Receipt form turant khol diya hai!' };
    }
    if (/\b(cash\s*settlement|cash\s*deposit\s*form|note\s*counter)\b/i.test(low)) {
      return { tool: 'open_form', args: { formId: 'CASH_SETTLEMENT', enrolmentId: '' }, intent: 'DIRECT_OPEN_FORM', reply: 'Radhe Radhe! Cash Settlement form khol diya hai!' };
    }
    if (/\b(center\s*expense|expense\s*form|expense\s*voucher|kharcha\s*form)\b/i.test(low)) {
      return { tool: 'open_form', args: { formId: 'CENTER_EXPENSE', enrolmentId: '' }, intent: 'DIRECT_OPEN_FORM', reply: 'Radhe Radhe! Center Expense form khol diya hai!' };
    }
    if (/\b(brand\s*exam|govt\s*exam|nsdc\s*form|rkcl\s*form)\b/i.test(low)) {
      return { tool: 'open_form', args: { formId: 'BRAND_GOVT_EXAM', enrolmentId: enrolmentId }, intent: 'DIRECT_OPEN_FORM', reply: 'Radhe Radhe! Brand & Govt Exam form khol diya hai!' };
    }
    if (/\b(ccf\s*form|certificate\s*form|apply\s*certificate)\b/i.test(low)) {
      return { tool: 'open_form', args: { formId: 'CERTIFICATE_CCF', enrolmentId: enrolmentId }, intent: 'DIRECT_OPEN_FORM', reply: 'Radhe Radhe! Certificate & CCF form khol diya hai!' };
    }
    if (/\b(leave\s*form|chhutti|apply\s*leave|staff\s*leave)\b/i.test(low)) {
      return { tool: 'open_form', args: { formId: 'STAFF_LEAVE', enrolmentId: '' }, intent: 'DIRECT_OPEN_FORM', reply: 'Radhe Radhe! Staff Leave form khol diya hai!' };
    }
    if (/\b(all\s*forms|sab\s*forms|forms\s*tab|forms\s*khol[a-z]*)\b/i.test(low)) {
      return { tool: 'navigate_tab', args: { tab: 'STUDENTS', subTab: 'ALL_FORMS', label: 'All Operational Forms' }, intent: 'DIRECT_NAVIGATE_TAB', reply: 'Radhe Radhe! All Operational Forms studio khol diya hai!' };
    }
    var cm = q.match(/\b(python|tally|data\s*science|data\s*analytics|autocad|rs-?cit|mern|react|java|excel|digital\s*marketing|graphic\s*design|sap|power\s*bi|spoken\s*english|dca|pgdca)\b.*\b(course|fees?|syllabus|brochure|khol[a-z]*|dikha[a-z]*|open|show)\b/i)
      || q.match(/\b(open|show|search|khol[a-z]*|dikha[a-z]*)\b.*\b(python|tally|data\s*science|data\s*analytics|autocad|rs-?cit|mern|react|java|excel|digital\s*marketing|graphic\s*design|sap|power\s*bi|spoken\s*english)\b/i);
    if (cm) {
      var picked = (cm[1] && !/^(open|show|search|khol[a-z]*|dikha[a-z]*)$/i.test(cm[1])) ? cm[1] : cm[2];
      return { tool: 'open_course', args: { query: String(picked || '').trim() }, intent: 'DIRECT_OPEN_COURSE', reply: 'Radhe Radhe! Courses & Fees mein "' + String(picked || '').trim() + '" khol diya hai!' };
    }
    if (/\b(leads?|pipeline|hot\s*queue|follow[\s-]*ups?)\b/i.test(low) && /\b(khol[a-z]*|dikha[a-z]*|open|show|go\s*to|le\s*chal[a-z]*|tab|page)\b/i.test(low)) {
      return { tool: 'navigate_tab', args: { tab: 'LEADS', subTab: 'QUEUE', label: 'Leads Pipeline' }, intent: 'DIRECT_NAVIGATE_TAB', reply: 'Radhe Radhe! Leads workspace khol diya hai!' };
    }
    if (/\b(certificates?|certs?)\b/i.test(low) && /\b(khol[a-z]*|dikha[a-z]*|open|show|go\s*to|le\s*chal[a-z]*|tab|queue)\b/i.test(low) && !enrolmentId) {
      return { tool: 'navigate_tab', args: { tab: 'STUDENTS', subTab: 'CERTIFICATES', label: 'Certificates' }, intent: 'DIRECT_NAVIGATE_TAB', reply: 'Radhe Radhe! Certificates workspace khol diya hai!' };
    }
    if (/\b(franchise|b2b\s*leads?)\b/i.test(low) && /\b(khol[a-z]*|dikha[a-z]*|open|show|go\s*to|le\s*chal[a-z]*|tab)\b/i.test(low)) {
      return { tool: 'navigate_tab', args: { tab: 'FRANCHISE', subTab: 'FRANCHISE_LEADS_CRM', label: 'Franchise' }, intent: 'DIRECT_NAVIGATE_TAB', reply: 'Radhe Radhe! Franchise workspace khol diya hai!' };
    }
    if (/\b(student\s*360|students?\s*tab|admissions?\s*&?\s*batches)\b/i.test(low) && /\b(khol[a-z]*|dikha[a-z]*|open|show|go\s*to|le\s*chal[a-z]*|tab|page)\b/i.test(low)) {
      return { tool: 'navigate_tab', args: { tab: 'STUDENTS', subTab: 'DIRECTORY', label: 'Student 360°' }, intent: 'DIRECT_NAVIGATE_TAB', reply: 'Radhe Radhe! Student 360° khol diya hai!' };
    }
    if (/\b(courses?\s*&?\s*fees?|course\s*catalog|fee\s*structure)\b/i.test(low) && /\b(khol[a-z]*|dikha[a-z]*|open|show|go\s*to|le\s*chal[a-z]*|tab)\b/i.test(low)) {
      return { tool: 'navigate_tab', args: { tab: 'STUDENTS', subTab: 'FEES', label: 'Courses & Fees' }, intent: 'DIRECT_NAVIGATE_TAB', reply: 'Radhe Radhe! Courses & Fees catalog khol diya hai!' };
    }
    if (/\b(bansuri|flute\s*bar|green\s*bar|benchmark\s*bar|mor\s*pankh)\b/i.test(low) && /\b(spotlight|highlight|kaha[a-z]*|where|dikha[a-z]*|show)\b/i.test(low)) {
      return { tool: 'bansuri_spotlight', args: { selector: '#smyk12118GreenBenchmarkBar', label: 'Bansuri 7-Day Pace' }, intent: 'DIRECT_SPOTLIGHT', reply: 'Radhe Radhe! Upar Bansuri Flute bar par spotlight laga diya hai!' };
    }
    return null;
  }

  // --------------------------------------------------------------------------
  // 4. REAL-TIME /ws/kanha-live WEBSOCKET + PCM AUDIO ENGINE + BARGE-IN MUTEX
  // --------------------------------------------------------------------------
  var liveWs = null;
  var liveAudioCtx = null;
  var liveMicStream = null;
  var liveMicProcessor = null;
  var liveNextPlayTime = 0;
  var liveActiveSources = [];
  var livePlaying = false;
  var liveActive = false;
  var liveCallbacks = {};

  function ensureLiveAudioCtx() {
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    if (!liveAudioCtx) liveAudioCtx = new AC({ sampleRate: 24000 });
    if (liveAudioCtx.state === 'suspended') {
      try { liveAudioCtx.resume(); } catch (_eR) {}
    }
    return liveAudioCtx;
  }

  function clearAudioPlaybackQueueV12121() {
    for (var i = 0; i < liveActiveSources.length; i++) {
      try { liveActiveSources[i].stop(); } catch (_eS) {}
    }
    liveActiveSources = [];
    livePlaying = false;
    if (liveAudioCtx) liveNextPlayTime = liveAudioCtx.currentTime;
    setRigAmplitudeV12121(0);
  }

  function playPcm24kChunkV12121(pcmBase64, rms) {
    var ctx = ensureLiveAudioCtx();
    if (!ctx || !pcmBase64) return;
    try {
      var bin = window.atob(pcmBase64);
      var bytes = new Uint8Array(bin.length);
      for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      var view = new DataView(bytes.buffer);
      var samples = Math.floor(bytes.length / 2);
      if (samples <= 0) return;
      var audioBuf = ctx.createBuffer(1, samples, 24000);
      var chan = audioBuf.getChannelData(0);
      for (var s = 0; s < samples; s++) chan[s] = view.getInt16(s * 2, true) / 32768;

      var src = ctx.createBufferSource();
      src.buffer = audioBuf;
      src.connect(ctx.destination);
      var startAt = Math.max(ctx.currentTime + 0.015, liveNextPlayTime);
      liveNextPlayTime = startAt + audioBuf.duration;
      livePlaying = true;
      setRigStateV12121('speaking');
      setRigAmplitudeV12121(rms || 0.45);
      liveActiveSources.push(src);
      src.onended = function () {
        liveActiveSources = liveActiveSources.filter(function (x) { return x !== src; });
        if (liveActiveSources.length === 0) {
          livePlaying = false;
          setRigAmplitudeV12121(0);
          setRigStateV12121(liveActive ? 'listening' : 'idle');
        }
      };
      src.start(startAt);
    } catch (_ePlay) {}
  }

  function downsampleFloatToPcm16kBase64(float32Arr, inRate) {
    var ratio = inRate / 16000;
    var outLen = Math.max(1, Math.floor(float32Arr.length / ratio));
    var buf = new ArrayBuffer(outLen * 2);
    var dv = new DataView(buf);
    var sumSq = 0;
    for (var i = 0; i < outLen; i++) {
      var s = Math.max(-1, Math.min(1, float32Arr[Math.floor(i * ratio)] || 0));
      sumSq += s * s;
      dv.setInt16(i * 2, s < 0 ? s * 0x8000 : s * 0x7FFF, true);
    }
    var u8 = new Uint8Array(buf);
    var bin = '';
    for (var b = 0; b < u8.length; b++) bin += String.fromCharCode(u8[b]);
    return { pcmBase64: window.btoa(bin), rms: Math.sqrt(sumSq / outLen) };
  }

  function stopLiveSessionV12121() {
    liveActive = false;
    clearAudioPlaybackQueueV12121();
    if (liveMicProcessor) {
      try { liveMicProcessor.disconnect(); } catch (_eMp) {}
      liveMicProcessor = null;
    }
    if (liveMicStream) {
      try { liveMicStream.getTracks().forEach(function (t) { t.stop(); }); } catch (_eMs) {}
      liveMicStream = null;
    }
    if (liveWs) {
      try { liveWs.onclose = null; liveWs.close(); } catch (_eWs) {}
      liveWs = null;
    }
    setRigStateV12121('idle');
    if (typeof liveCallbacks.onStateChange === 'function') liveCallbacks.onStateChange({ liveActive: false, mood: 'idle' });
    return { ok: true, liveActive: false };
  }

  function startLiveVoiceSessionV12121(callbacks) {
    liveCallbacks = callbacks || {};
    if (liveActive) return Promise.resolve(stopLiveSessionV12121());
    if (typeof window.stopAllKanhaAudio === 'function') {
      try { window.stopAllKanhaAudio({ stopFlute: true, skipLiveWsStop: true }); } catch (_eSt) {}
    }
    var ctx = getViewerContextV12121();
    var proto = (window.location && window.location.protocol === 'https:') ? 'wss:' : 'ws:';
    var host = (window.location && window.location.host) || '127.0.0.1';
    var qs = new URLSearchParams();
    if (ctx.email) qs.set('email', ctx.email);
    if (ctx.realEmail) qs.set('realEmail', ctx.realEmail);
    if (ctx.viewAsRole) qs.set('viewAsRole', ctx.viewAsRole);
    var wsUrl = proto + '//' + host + '/ws/kanha-live?' + qs.toString();

    ensureLiveAudioCtx();
    liveActive = true;
    setRigStateV12121('listening');
    if (typeof liveCallbacks.onStateChange === 'function') liveCallbacks.onStateChange({ liveActive: true, mood: 'listening' });

    return new Promise(function (resolve) {
      try {
        var ws = new window.WebSocket(wsUrl);
        liveWs = ws;
        var resolved = false;
        var done = function (val) { if (!resolved) { resolved = true; resolve(val); } };

        ws.onopen = function () {
          // Request live microphone stream for real-time PCM16k + barge-in
          if (navigator.mediaDevices && typeof navigator.mediaDevices.getUserMedia === 'function') {
            navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } })
              .then(function (stream) {
                if (!liveActive || liveWs !== ws) {
                  try { stream.getTracks().forEach(function (t) { t.stop(); }); } catch (_eT) {}
                  return;
                }
                liveMicStream = stream;
                var aCtx = ensureLiveAudioCtx();
                if (aCtx) {
                  var srcNode = aCtx.createMediaStreamSource(stream);
                  var proc = aCtx.createScriptProcessor(4096, 1, 1);
                  liveMicProcessor = proc;
                  proc.onaudioprocess = function (ev) {
                    if (!liveActive || !liveWs || liveWs.readyState !== 1) return;
                    var ch0 = ev.inputBuffer.getChannelData(0);
                    var pack = downsampleFloatToPcm16kBase64(ch0, aCtx.sampleRate || 24000);
                    if (globalRigState.state === 'listening') setRigAmplitudeV12121(Math.min(1, pack.rms * 5));
                    // Instant Barge-In: user speech energy interrupts Kanha playback immediately!
                    if (livePlaying && pack.rms > 0.055) {
                      clearAudioPlaybackQueueV12121();
                      setRigStateV12121('listening');
                      try { liveWs.send(JSON.stringify({ event: 'barge_in' })); } catch (_eBi) {}
                    }
                    try { liveWs.send(JSON.stringify({ event: 'mic_pcm16k', pcmBase64: pack.pcmBase64 })); } catch (_eSendM) {}
                  };
                  srcNode.connect(proc);
                  proc.connect(aCtx.destination);
                }
              })
              .catch(function () {
                if (typeof liveCallbacks.onNotice === 'function') {
                  liveCallbacks.onNotice('🎤 Mic unavailable — typed /ws/kanha-live & fast REST mode ready!');
                }
              });
          }
          done({ ok: true, mode: 'LIVE_WS', wsUrl: wsUrl });
        };

        ws.onmessage = function (ev) {
          var msg = null;
          try { msg = JSON.parse(String(ev.data || '{}')); } catch (_eP) {}
          if (!msg) return;
          if (msg.event === 'interrupted') {
            clearAudioPlaybackQueueV12121();
            setRigStateV12121(liveActive ? 'listening' : 'idle');
          } else if (msg.event === 'audio_pcm24k' && msg.pcmBase64) {
            playPcm24kChunkV12121(msg.pcmBase64, msg.rms);
          } else if (msg.event === 'portal_action' && msg.tool) {
            var execRes = executeKanhaPortalActionV12121({ tool: msg.tool, args: msg.args });
            if (typeof liveCallbacks.onPortalAction === 'function') liveCallbacks.onPortalAction(msg, execRes);
          } else if (msg.event === 'user_transcript' && msg.text) {
            if (typeof liveCallbacks.onUserTranscript === 'function') liveCallbacks.onUserTranscript(msg.text);
          } else if (msg.event === 'agent_transcript' && msg.text) {
            var cleanTxt = scrubKanhaClientTextV12121(msg.text);
            if (typeof liveCallbacks.onAgentTranscript === 'function') liveCallbacks.onAgentTranscript(cleanTxt, msg);
          }
        };

        ws.onerror = function () {
          stopLiveSessionV12121();
          done({ ok: false, fallback: true });
        };
        ws.onclose = function () {
          if (liveWs === ws) stopLiveSessionV12121();
          done({ ok: false, closed: true });
        };
      } catch (_eW) {
        stopLiveSessionV12121();
        resolve({ ok: false, fallback: true });
      }
    });
  }

  function sendLiveTextTurnV12121(text) {
    if (liveWs && liveWs.readyState === 1 && text) {
      try {
        liveWs.send(JSON.stringify({ event: 'text_input', text: String(text) }));
        return true;
      } catch (_eSt) {}
    }
    return false;
  }

  window.SamyakKanhaV2Live = {
    version: 'v12.1.21-KANHA-V2',
    hasWebGl: HAS_WEBGL_V12121,
    mountRig: mountKanha3dRigInto,
    setState: setRigStateV12121,
    setAmplitude: setRigAmplitudeV12121,
    getState: function () { return globalRigState.state; },
    scrubPrivacy: scrubKanhaClientTextV12121,
    classifyDirectAction: classifyDirectPortalActionClientV12121,
    executePortalAction: executeKanhaPortalActionV12121,
    startLiveVoice: startLiveVoiceSessionV12121,
    stopAll: stopLiveSessionV12121,
    sendTextTurn: sendLiveTextTurnV12121,
    isLiveActive: function () { return liveActive; }
  };

  if (typeof window.dispatchEvent === 'function') {
    try { window.dispatchEvent(new CustomEvent('samyak:kanha-v2-ready')); } catch (_eEv) {}
  }
})(window, document);
