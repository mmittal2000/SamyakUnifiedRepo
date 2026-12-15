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
    if (m === 'greeting' || m === 'namaste') return 'greeting';
    if (m === 'playful') return 'playful';
    if (m === 'thinking') return 'thinking';
    if (m === 'listening') return 'listening';
    if (m === 'speaking') return 'speaking';
    return 'idle';
  }

  var PIXAR_KANHA_3D_ASSET_URL_V12123B = '/portal-cdn/v260/kanha-3d-floating-poster.png?v=12124d';
  var PIXAR_KANHA_LOOP_MOV_V12124C = '/portal-cdn/v260/kanha-3d-floating.mov?v=12124d';
  var PIXAR_KANHA_LOOP_WEBM_V12124C = '/portal-cdn/v260/kanha-3d-floating.webm?v=12124d';

  function applyPixarRigFrameV12123b(mediaEl) {
    if (!mediaEl || !mediaEl.style) return;
    var st = globalRigState.state;
    var amp = globalRigState.amplitude;
    var tiltY = (globalRigState.gazeX * 10).toFixed(2) + 'deg';
    var tiltX = (-globalRigState.gazeY * 7).toFixed(2) + 'deg';
    var targets = [mediaEl];
    if (mediaEl.parentElement && mediaEl.parentElement.classList && (mediaEl.parentElement.classList.contains('smyk-kanha-floating') || mediaEl.parentElement.classList.contains('smyk-kanha-medallion'))) {
      targets.push(mediaEl.parentElement);
    }
    for (var ti = 0; ti < targets.length; ti++) {
      var tEl = targets[ti];
      tEl.style.setProperty('--kanha-tilt-y', tiltY);
      tEl.style.setProperty('--kanha-tilt-x', tiltX);
      tEl.style.setProperty('--kanha-amp', amp.toFixed(3));
      if (tEl.getAttribute('data-kanha-rig-state') !== st) {
        tEl.setAttribute('data-kanha-rig-state', st);
      }
    }
  }

  function ensureVideoPlayingV12123c(videoEl) {
    if (!videoEl || videoEl.tagName !== 'VIDEO') return;
    try {
      videoEl.muted = true;
      videoEl.defaultMuted = true;
      videoEl.loop = true;
      videoEl.playsInline = true;
      if (videoEl.paused && typeof videoEl.play === 'function') {
        var p = videoEl.play();
        if (p && typeof p.catch === 'function') p.catch(function () {});
      }
    } catch (_ePl) {}
  }

  function stepRigAnimationLoop(nowMs) {
    if (activeRigs.size === 0) {
      globalRigState.rafId = 0;
      return;
    }
    if (!document.hidden) {
      var target = globalRigState.state === 'speaking'
        ? Math.max(0.18, globalRigState.targetAmp)
        : (globalRigState.state === 'listening' ? Math.max(0.08, globalRigState.targetAmp) : 0);
      globalRigState.amplitude += (target - globalRigState.amplitude) * 0.28;

      if (globalRigState.state === 'celebrating' && globalRigState.celebrateUntil > 0 && nowMs > globalRigState.celebrateUntil) {
        setRigStateV12121('idle');
      }

      var rootEl = document.getElementById('smykMuse1080Root');
      if (rootEl && rootEl.style) {
        rootEl.style.setProperty('--kanha-amp', globalRigState.amplitude.toFixed(3));
      }

      activeRigs.forEach(function (entry) {
        if (!entry.el || !entry.el.isConnected) {
          activeRigs.delete(entry);
          return;
        }
        try {
          applyPixarRigFrameV12123b(entry.el);
        } catch (_eDr) {}
      });
    }
    globalRigState.rafId = window.requestAnimationFrame(stepRigAnimationLoop);
  }

  function mountKanha3dRigInto(containerEl, sizePx, opts) {
    if (!containerEl) return null;
    var wPx = Math.max(54, Number(sizePx || 82));
    var hPx = Math.round(wPx * 4 / 3);
    if (containerEl.classList) {
      containerEl.classList.remove('smyk-kanha-medallion');
      containerEl.classList.add('smyk-kanha-floating');
      containerEl.style.borderRadius = '0';
      containerEl.style.overflow = 'visible';
      containerEl.style.background = 'transparent';
      containerEl.style.border = 'none';
    }
    var existing = containerEl.querySelector('video[data-kanha-3d-rig="1"]');
    if (!existing) {
      var vid = document.createElement('video');
      vid.className = 'smyk-kanha12115-img smyk-kanha-3d-pixar smyk-kanha-3d-video';
      vid.setAttribute('data-kanha-3d-rig', '1');
      vid.setAttribute('data-kanha-rig-state', globalRigState.state);
      vid.setAttribute('data-kanha-renderer', 'pixar-3d-floating-alpha');
      vid.setAttribute('data-rig-size', String(wPx));
      vid.setAttribute('autoplay', '');
      vid.setAttribute('loop', '');
      vid.setAttribute('muted', '');
      vid.setAttribute('playsinline', '');
      vid.setAttribute('preload', 'auto');
      vid.setAttribute('poster', PIXAR_KANHA_3D_ASSET_URL_V12123B);
      vid.setAttribute('aria-label', (opts && opts.ariaLabel) || 'Bal Kanha 3D Companion');
      vid.muted = true;
      vid.defaultMuted = true;
      vid.loop = true;
      vid.playsInline = true;
      vid.width = wPx;
      vid.height = hPx;
      var sMov = document.createElement('source');
      sMov.src = PIXAR_KANHA_LOOP_MOV_V12124C;
      sMov.type = 'video/mp4; codecs=hvc1';
      var sWebm = document.createElement('source');
      sWebm.src = PIXAR_KANHA_LOOP_WEBM_V12124C;
      sWebm.type = 'video/webm';
      vid.appendChild(sMov);
      vid.appendChild(sWebm);
      containerEl.innerHTML = '';
      containerEl.appendChild(vid);
      existing = vid;
    } else {
      existing.setAttribute('data-kanha-rig-state', globalRigState.state);
      existing.setAttribute('data-kanha-renderer', 'pixar-3d-floating-alpha');
    }
    ensureVideoPlayingV12123c(existing);
    var alreadyTracked = false;
    activeRigs.forEach(function (e) { if (e.el === existing) alreadyTracked = true; });
    if (!alreadyTracked) activeRigs.add({ el: existing, w: wPx, h: hPx });
    applyPixarRigFrameV12123b(existing);
    if (!globalRigState.rafId && typeof window.requestAnimationFrame === 'function') {
      globalRigState.rafId = window.requestAnimationFrame(stepRigAnimationLoop);
    }
    return existing;
  }

  function setRigStateV12121(nextState, durationMs) {
    var norm = normalizeRigState(nextState);
    globalRigState.state = norm;
    globalRigState.celebrateUntil = (norm === 'celebrating' && durationMs) ? (Date.now() + durationMs) : 0;
    document.querySelectorAll('[data-kanha-3d-rig="1"], .smyk-kanha-floating, .smyk-kanha-medallion').forEach(function (el) {
      el.setAttribute('data-kanha-rig-state', norm);
    });
    var rootEl = document.getElementById('smykMuse1080Root');
    if (rootEl) rootEl.setAttribute('data-kanha-rig-state', norm);
    return norm;
  }

  function setRigAmplitudeV12121(amp) {
    globalRigState.targetAmp = Math.max(0, Math.min(1, Number(amp || 0)));
    document.querySelectorAll('[data-kanha-3d-rig="1"], .smyk-kanha-floating, .smyk-kanha-medallion').forEach(function (el) {
      if (el && el.style) el.style.setProperty('--kanha-amp', globalRigState.targetAmp.toFixed(3));
    });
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
          window.STATE.feeFilter = Object.assign({}, window.STATE.feeFilter || {}, { q: qCourse, domain: 'ALL', batch: 'ALL' });
        }
        if (typeof window.navV700 === 'function') {
          window.navV700('STUDENTS', 'COURSES_FEES');
          executed = true;
          setTimeout(function () {
            try {
              var inp = document.querySelector('#smyk700StudentBody input[type="search"], #smyk700StudentBody input[placeholder*="course" i], #smyk700StudentBody input[placeholder*="Search" i]');
              if (inp && qCourse) {
                inp.value = qCourse;
                inp.dispatchEvent(new Event('input', { bubbles: true }));
              }
            } catch (_eCIn) {}
          }, 120);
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

    // Strict client-side privacy guard mirroring server (v12.1.27: zero repeated "Radhe Radhe" in Q&A replies!)
    if (!ctx.isRealCmdNotViewAs && /\b(salary|salaries|ctc|payroll|net\s*worth|roi\s*matrix|staff\s*roi|increment|hike|common\s*cost|dual[\s-]*layer\s*p&l|how\s*many\s*(?:branch|branches|center|centers|hub|hubs)|kitni\s*branch|kitne\s*center|brand[\s-]*owned|arpita|joint\s*venture|\bjv\b)\b/i.test(low)) {
      return {
        blockedByPrivacyFirewall: true,
        tool: null,
        args: null,
        intent: 'PRIVACY_FIREWALL_BLOCKED',
        reply: 'Ye details sirf authorized leadership ke liye restricted hain. Main aapke center ke leads, admissions, due fees, certificates ya tasks mein turant madad kar sakta hoon!'
      };
    }

    if (/\b(new\s*admission|naya\s*admission|admission\s*form|admit\s*student|student\s*admission)\b/i.test(low)) {
      return { tool: 'open_form', args: { formId: 'NEW_ADMISSION', enrolmentId: enrolmentId }, intent: 'DIRECT_OPEN_FORM', reply: 'New Student Admission form turant khol diya hai!' };
    }
    if (/\b(due\s*fee|due\s*receipt|installment\s*receipt|due\s*form|bakaya\s*fee|fee\s*receipt\s*form)\b/i.test(low) && !/\b(how\s*much|kitna|kitni|total\s*due|list|report)\b/i.test(low)) {
      return { tool: 'open_form', args: { formId: 'DUE_RECEIPT', enrolmentId: enrolmentId }, intent: 'DIRECT_OPEN_FORM', reply: 'Due Fee Receipt form turant khol diya hai!' };
    }
    if (/\b(cash\s*settlement|cash\s*deposit\s*form|note\s*counter)\b/i.test(low)) {
      return { tool: 'open_form', args: { formId: 'CASH_SETTLEMENT', enrolmentId: '' }, intent: 'DIRECT_OPEN_FORM', reply: 'Cash Settlement form khol diya hai!' };
    }
    if (/\b(center\s*expense|expense\s*form|expense\s*voucher|kharcha\s*form)\b/i.test(low)) {
      return { tool: 'open_form', args: { formId: 'CENTER_EXPENSE', enrolmentId: '' }, intent: 'DIRECT_OPEN_FORM', reply: 'Center Expense form khol diya hai!' };
    }
    if (/\b(brand\s*exam|govt\s*exam|nsdc\s*form|rkcl\s*form)\b/i.test(low)) {
      return { tool: 'open_form', args: { formId: 'BRAND_GOVT_EXAM', enrolmentId: enrolmentId }, intent: 'DIRECT_OPEN_FORM', reply: 'Brand & Govt Exam form khol diya hai!' };
    }
    if (/\b(ccf\s*form|certificate\s*form|apply\s*certificate)\b/i.test(low)) {
      return { tool: 'open_form', args: { formId: 'CERTIFICATE_CCF', enrolmentId: enrolmentId }, intent: 'DIRECT_OPEN_FORM', reply: 'Certificate & CCF form khol diya hai!' };
    }
    if (/\b(leave\s*form|chhutti|apply\s*leave|staff\s*leave)\b/i.test(low)) {
      return { tool: 'open_form', args: { formId: 'STAFF_LEAVE', enrolmentId: '' }, intent: 'DIRECT_OPEN_FORM', reply: 'Staff Leave form khol diya hai!' };
    }
    if (/\b(all\s*forms|sab\s*forms|forms\s*tab|forms\s*khol[a-z]*)\b/i.test(low)) {
      return { tool: 'navigate_tab', args: { tab: 'STUDENTS', subTab: 'ALL_FORMS', label: 'All Operational Forms' }, intent: 'DIRECT_NAVIGATE_TAB', reply: 'All Operational Forms studio khol diya hai!' };
    }
    // v12.1.27: Accurate course entity extraction (longest-first; "Digital Marketing course" -> "Digital Marketing", never Tally!)
    var priorityCourses = [
      'Digital Marketing', 'Data Science', 'Data Analytics', 'Full Stack', 'MERN Stack',
      'Graphic Design', 'Video Editing', 'Interior Design', 'Web Designing', 'Web Development',
      'Cyber Security', 'Ethical Hacking', 'Cloud Computing', 'Machine Learning', 'Artificial Intelligence',
      'Spoken English', 'Business Analytics', 'Software Testing', 'TallyPrime', 'Tally',
      'AutoCAD', 'SolidWorks', 'Revit', 'Power BI', 'Tableau', 'Python', 'Java', 'React',
      'SAP', 'AWS', 'Azure', 'DevOps', 'RS-CIT', 'PGDCA', 'DCA', 'CCC', 'O-Level', 'ADFA', 'ADCA',
      'UI/UX', 'Photoshop', 'Illustrator', 'CorelDraw', 'Excel', 'MS Office', 'C++'
    ];
    for (var pci = 0; pci < priorityCourses.length; pci++) {
      var pc = priorityCourses[pci];
      var pcRe = new RegExp('(^|[^a-z0-9])' + pc.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/\s+/g, '\\s+') + '([^a-z0-9]|$)', 'i');
      if (pcRe.test(q) && !enrolmentId) {
        return { tool: 'open_course', args: { query: pc, domain: 'ALL' }, intent: 'DIRECT_OPEN_COURSE', reply: 'Courses & Fees mein "' + pc + '" filter karke khol diya hai!' };
      }
    }
    if (/\b(leads?|pipeline|hot\s*queue|follow[\s-]*ups?)\b/i.test(low) && /\b(khol[a-z]*|dikha[a-z]*|open|show|go\s*to|le\s*chal[a-z]*|tab|page)\b/i.test(low)) {
      return { tool: 'navigate_tab', args: { tab: 'LEADS', subTab: 'QUEUE', label: 'Leads Pipeline' }, intent: 'DIRECT_NAVIGATE_TAB', reply: 'Leads workspace khol diya hai!' };
    }
    if (/\b(certificates?|certs?)\b/i.test(low) && /\b(khol[a-z]*|dikha[a-z]*|open|show|go\s*to|le\s*chal[a-z]*|tab|queue)\b/i.test(low) && !enrolmentId) {
      return { tool: 'navigate_tab', args: { tab: 'STUDENTS', subTab: 'CERTIFICATES', label: 'Certificates' }, intent: 'DIRECT_NAVIGATE_TAB', reply: 'Certificates workspace khol diya hai!' };
    }
    if (/\b(franchise|b2b\s*leads?)\b/i.test(low) && /\b(khol[a-z]*|dikha[a-z]*|open|show|go\s*to|le\s*chal[a-z]*|tab)\b/i.test(low)) {
      return { tool: 'navigate_tab', args: { tab: 'FRANCHISE', subTab: 'FRANCHISE_LEADS_CRM', label: 'Franchise' }, intent: 'DIRECT_NAVIGATE_TAB', reply: 'Franchise workspace khol diya hai!' };
    }
    if (/\b(student\s*360|students?\s*tab|admissions?\s*&?\s*batches)\b/i.test(low) && /\b(khol[a-z]*|dikha[a-z]*|open|show|go\s*to|le\s*chal[a-z]*|tab|page)\b/i.test(low)) {
      return { tool: 'navigate_tab', args: { tab: 'STUDENTS', subTab: 'DIRECTORY', label: 'Student 360°' }, intent: 'DIRECT_NAVIGATE_TAB', reply: 'Student 360° khol diya hai!' };
    }
    if (/\b(courses?\s*&?\s*fees?|course\s*catalog|fee\s*structure)\b/i.test(low) && /\b(khol[a-z]*|dikha[a-z]*|open|show|go\s*to|le\s*chal[a-z]*|tab)\b/i.test(low)) {
      return { tool: 'navigate_tab', args: { tab: 'STUDENTS', subTab: 'COURSES_FEES', label: 'Courses & Fees' }, intent: 'DIRECT_NAVIGATE_TAB', reply: 'Courses & Fees catalog khol diya hai!' };
    }
    if (/\b(bansuri|flute\s*bar|green\s*bar|benchmark\s*bar|mor\s*pankh)\b/i.test(low) && /\b(spotlight|highlight|kaha[a-z]*|where|dikha[a-z]*|show)\b/i.test(low)) {
      return { tool: 'bansuri_spotlight', args: { selector: '#smyk12118GreenBenchmarkBar', label: 'Bansuri 7-Day Pace' }, intent: 'DIRECT_SPOTLIGHT', reply: 'Upar Bansuri Flute bar par spotlight laga diya hai!' };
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
  var LIVE_IDLE_TIMEOUT_MS_V12124C = 60000;
  var liveIdleTimerV12124c = null;

  function clearLiveIdleWatchdogV12124c() {
    if (liveIdleTimerV12124c) {
      clearTimeout(liveIdleTimerV12124c);
      liveIdleTimerV12124c = null;
    }
  }

  function resetLiveIdleWatchdogV12124c() {
    clearLiveIdleWatchdogV12124c();
    if (!liveActive) return;
    liveIdleTimerV12124c = setTimeout(function () {
      if (!liveActive) return;
      var cbIdle = liveCallbacks.onIdleAutoStop;
      var cbNotice = liveCallbacks.onNotice;
      stopLiveSessionV12121({ reason: 'idle_timeout', silentStateCallback: typeof cbIdle === 'function' });
      var msg = 'Auto-paused after 1 min idle · Tap 🎤 Talk to resume';
      if (typeof cbIdle === 'function') cbIdle(msg);
      else if (typeof cbNotice === 'function') cbNotice(msg);
    }, LIVE_IDLE_TIMEOUT_MS_V12124C);
  }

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

  function stopLiveSessionV12121(opts) {
    clearLiveIdleWatchdogV12124c();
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
    if (!(opts && opts.silentStateCallback) && typeof liveCallbacks.onStateChange === 'function') {
      liveCallbacks.onStateChange({ liveActive: false, mood: 'idle', reason: (opts && opts.reason) || 'stopped' });
    }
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
    // v12.1.51: tell the server the Turn-1 "Radhe Radhe" was already spoken this session
    try { if (window.sessionStorage && sessionStorage.getItem('smyk_kanha_greeted_v12151') === '1') qs.set('greeted', '1'); } catch (_eGr) {}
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
          resetLiveIdleWatchdogV12124c();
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
                    if (pack.rms > 0.025) resetLiveIdleWatchdogV12124c();
                    if (globalRigState.state === 'listening') setRigAmplitudeV12121(Math.min(1, pack.rms * 5));
                    // Instant Barge-In: user speech energy interrupts Kanha playback immediately!
                    if (livePlaying && pack.rms > 0.055) {
                      clearAudioPlaybackQueueV12121();
                      setRigStateV12121('listening');
                      if (typeof liveCallbacks.onInterrupted === 'function') liveCallbacks.onInterrupted();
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
            resetLiveIdleWatchdogV12124c();
            clearAudioPlaybackQueueV12121();
            setRigStateV12121(liveActive ? 'listening' : 'idle');
            if (typeof liveCallbacks.onInterrupted === 'function') liveCallbacks.onInterrupted();
          } else if (msg.event === 'turn_complete' || msg.turnComplete) {
            resetLiveIdleWatchdogV12124c();
            if (typeof liveCallbacks.onTurnComplete === 'function') liveCallbacks.onTurnComplete();
          } else if (msg.event === 'audio_pcm24k' && msg.pcmBase64) {
            resetLiveIdleWatchdogV12124c();
            playPcm24kChunkV12121(msg.pcmBase64, msg.rms);
          } else if (msg.event === 'portal_action' && msg.tool) {
            resetLiveIdleWatchdogV12124c();
            var execRes = executeKanhaPortalActionV12121({ tool: msg.tool, args: msg.args });
            if (typeof liveCallbacks.onPortalAction === 'function') liveCallbacks.onPortalAction(msg, execRes);
          } else if (msg.event === 'user_transcript' && msg.text) {
            resetLiveIdleWatchdogV12124c();
            if (typeof liveCallbacks.onUserTranscript === 'function') liveCallbacks.onUserTranscript(msg.text);
          } else if (msg.event === 'agent_transcript' && msg.text) {
            resetLiveIdleWatchdogV12124c();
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
      resetLiveIdleWatchdogV12124c();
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
