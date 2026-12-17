/* ==========================================================================
   SAMYAK JOBS & PLACEMENT LAUNCHPAD v10.5.0 — GEN-Z INTERACTIVE CLIENT ENGINE
   Brand Icon Filters · Salary & Skill Simulator · 45s Quiz · ATS X-Ray · Saved Roles
   ========================================================================== */
(function () {
  'use strict';

  const SAVED_KEY = 'smyk_genz_saved_jobs_v1050';
  let initialSaved = [];
  try { initialSaved = JSON.parse(localStorage.getItem(SAVED_KEY) || '[]') || []; } catch (_e) {}

  const state = {
    allJobs: [],
    filteredJobs: [],
    tracks: [],
    cities: [],
    saturdayCadence: [],
    hallOfFame: [],
    visibleCount: 24,
    selectedCity: 'ALL',
    selectedTrack: 'ALL',
    selectedType: 'ALL',
    selectedVibe: 'ALL',
    selectedBrandKw: '',
    savedJobIds: new Set(Array.isArray(initialSaved) ? initialSaved : []),
    activeJob: null,
    verifiedEnrolmentId: '',
    verifiedStudentFlag: false,
    arcadeTab: 'SALARY',
    simStream: 'DATA_AI',
    simCity: 'Jaipur',
    simPowerUps: new Set(['powerbi', 'internship']),
    quizTrack: 'DATA_AI',
    quizStep: 0,
    quizScore: 0,
    quizAnswered: null,
    atsSkillsText: 'SQL, Power BI, Advanced Excel, Python Pandas, Dashboarding'
  };

  const SIM_STREAMS = {
    DATA_AI: { label: 'Data Analytics, Python & GenAI', baseLpa: 3.0, kw: 'data python sql power bi' },
    FULLSTACK: { label: 'Full-Stack Web, React & App Dev', baseLpa: 3.2, kw: 'react node full stack web' },
    ACCOUNTS: { label: 'TallyPrime, GST & Corporate Finance', baseLpa: 2.3, kw: 'tally gst accountant finance' },
    UIUX_VIDEO: { label: 'UI/UX Figma, Graphic & Video Editing', baseLpa: 2.6, kw: 'figma graphic ui ux video' },
    DM_AI: { label: 'AI Digital Marketing & Performance Ads', baseLpa: 2.5, kw: 'digital marketing seo meta ads' },
    CAD_3D: { label: 'AutoCAD, Interior 3D & Jewellery CAD', baseLpa: 2.6, kw: 'autocad interior 3d cad' },
    CYBER_CLOUD: { label: 'Cyber Security, Cloud & QA Automation', baseLpa: 3.4, kw: 'cyber cloud aws network qa' }
  };

  const CITY_MULT = {
    'Jaipur': 1.0,
    'Gurugram / NCR': 1.24,
    'Pune': 1.22,
    'Ahmedabad': 1.08,
    'Remote / Pan-India': 1.18
  };

  const POWER_UPS = [
    { id: 'powerbi', label: '📊 Power BI / Live Dashboards (+22%)', boost: 0.22, kw: 'Power BI' },
    { id: 'pythonai', label: '🐍 Python + GenAI Workflows (+26%)', boost: 0.26, kw: 'Python' },
    { id: 'reactnode', label: '⚛️ React + REST APIs (+28%)', boost: 0.28, kw: 'React' },
    { id: 'figma', label: '🎨 Figma Design Systems (+22%)', boost: 0.22, kw: 'Figma' },
    { id: 'tallygst', label: '🧾 GSTR-2B + TDS Recon (+24%)', boost: 0.24, kw: 'GST' },
    { id: 'internship', label: '💼 4-Month Verified Internship (+20%)', boost: 0.20, kw: '' },
    { id: 'portfolio', label: '🚀 GitHub / Behance Live Projects (+18%)', boost: 0.18, kw: '' }
  ];

  const QUIZ_BANK = {
    DATA_AI: [
      { q: 'A Jaipur D2C brand sees ad clicks jump 40% but orders drop 18%. What do you check FIRST?', opts: ['Change logo colors', 'Funnel drop-off by landing page speed, stock & checkout step in SQL/GA4', 'Delete all ad campaigns', 'Export random PDF'], ans: 1, why: 'Recruiters love root-cause funnel segmentation before touching spend!' },
      { q: 'Which SQL clause filters aggregated groups AFTER `GROUP BY`?', opts: ['WHERE', 'HAVING', 'ORDER BY', 'DISTINCT'], ans: 1, why: '`HAVING` filters grouped aggregations — top #1 fresher data interview check!' },
      { q: 'In Power BI, why prefer a Star Schema over one giant flat Excel sheet?', opts: ['Faster DAX measures, cleaner relationships & zero duplicate sum inflation', 'Just looks colorful', 'Power BI blocks single tables', 'Reduces screen brightness'], ans: 0, why: 'Star Schema mastery instantly separates ₹5L+ analysts from basic operators.' }
    ],
    FULLSTACK: [
      { q: 'Why does React require a stable `key` prop when rendering dynamic lists?', opts: ['For CSS bold font', 'So Virtual DOM diffs & reorders elements cleanly without broken state', 'To encrypt localStorage', 'Only needed on mobile'], ans: 1, why: 'Clean reconciliation prevents subtle UI input bugs in production apps.' },
      { q: 'How do you stop SQL injection in a Node.js + PostgreSQL API?', opts: ['Parameterized queries (`$1, $2`)', 'Hiding URL bar', 'Using uppercase table names', 'Client-side regex only'], ans: 0, why: 'Parameterized queries separate SQL structure from user data 100%.' },
      { q: 'An API takes 3.4s on mobile. Best immediate backend win?', opts: ['Add bigger hero PNG', 'Index the filter column + paginate + enable Brotli/Gzip', 'Reload page twice', 'Switch font family'], ans: 1, why: 'Indexing + pagination routinely cuts query latency from 3,000ms to <35ms!' }
    ],
    ACCOUNTS: [
      { q: 'Before claiming Input Tax Credit (ITC) in GSTR-3B, which statement MUST match vendor invoices?', opts: ['GSTR-2B Auto-Drafted ITC Statement', ' Petty Cash Slip', 'Quotation Word Doc', 'Delivery Gate Pass only'], ans: 0, why: 'Rule 36(4) GSTR-2B reconciliation is every CA & CFO’s #1 hiring test!' },
      { q: 'In TallyPrime, which shortcut opens a Payment Voucher directly?', opts: ['F5', 'F8', 'Alt + F12', 'Ctrl + P'], ans: 0, why: 'Fast keyboard voucher speed (`F5` Payment, `F6` Receipt, `F8` Sales) wins practical rounds.' },
      { q: 'Contractor bill is ₹45,000 (single invoice) to an individual under Sec 194C. TDS rate?', opts: ['0% (below limit)', '1% Individual/HUF (since single bill exceeds ₹30,000)', '18% flat', '10% salary slab'], ans: 1, why: 'Single bill > ₹30,000 triggers 194C TDS (1% Individual/HUF, 2% Company).' }
    ],
    UIUX_VIDEO: [
      { q: 'In Figma, what makes a mobile card resize responsively across iPhone & Android screens?', opts: ['Auto Layout + Fill/Hug constraints', 'Rasterizing text to JPEG', 'Locking every layer pixel', 'Using 9 font families'], ans: 0, why: 'Auto Layout + Component Variants is mandatory at product studios.' },
      { q: 'For Instagram Reels / YouTube Shorts retention, what matters most in the first 2.5 seconds?', opts: ['10-second spinning 3D logo intro', 'Pattern-interrupt visual hook + crisp kinetic captions', 'Silent black fade-in', 'Tiny 8px watermark'], ans: 1, why: 'Gen-Z scroll speed demands an immediate visual + caption hook in <2.5s.' },
      { q: 'Minimum WCAG body text contrast ratio for crisp mobile readability?', opts: ['1.5 : 1', '4.5 : 1', '1.1 : 1', 'No rule exists'], ans: 1, why: '4.5:1 AA contrast keeps interfaces sharp in bright Indian daylight.' }
    ]
  };

  const TRACK_ICONS = {
    WEB_FULLSTACK_APP: '⚛️',
    DATA_AI_PYTHON: '📊',
    ACCOUNTS_FINANCE: '🧾',
    DESIGN_UIUX_VIDEO: '🎨',
    DIGITAL_MARKETING: '🚀',
    CAD_INTERIOR_JEWELLERY: '📐',
    CYBER_CLOUD_IT: '🛡️',
    OFFICE_MIS_ENGLISH: '💼'
  };

  const AVATAR_GRADIENTS = [
    'linear-gradient(135deg,#2563eb,#1d4ed8)',
    'linear-gradient(135deg,#7c3aed,#4f46e5)',
    'linear-gradient(135deg,#059669,#0d9488)',
    'linear-gradient(135deg,#ea580c,#d97706)',
    'linear-gradient(135deg,#e11d48,#be123c)',
    'linear-gradient(135deg,#0284c7,#2563eb)'
  ];

  function byId(id) { return document.getElementById(id); }
  function esc(v) {
    return String(v == null ? '' : v)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function companyMonogram(name) {
    const words = String(name || 'Samyak Partner').replace(/[^A-Za-z0-9\s]/g, ' ').trim().split(/\s+/).filter(Boolean);
    if (!words.length) return 'SP';
    if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
    return (words[0][0] + words[1][0]).toUpperCase();
  }

  function companyGradient(name) {
    let h = 0;
    const s = String(name || '');
    for (let i = 0; i < s.length; i++) h = ((h << 5) - h + s.charCodeAt(i)) | 0;
    return AVATAR_GRADIENTS[Math.abs(h) % AVATAR_GRADIENTS.length];
  }

  function parseMaxMonthlySalary(sal) {
    const s = String(sal || '');
    const nums = (s.match(/\d[\d,]*/g) || []).map(x => Number(x.replace(/,/g, ''))).filter(n => n > 0);
    if (!nums.length) return 22000;
    const mx = Math.max.apply(null, nums);
    if (/lpa|lakh/i.test(s) && mx <= 30) return Math.round((mx * 100000) / 12);
    return mx;
  }

  function badgeClass(j) {
    if (j.sourceType === 'MEGA_DRIVE_PARTNER') return 'sj-badge sj-badge-drive';
    if (j.sourceType === 'EXTERNAL_AI_CURATED') return 'sj-badge sj-badge-ext';
    return 'sj-badge sj-badge-partner';
  }

  function updateSavedCounterUi() {
    const n = state.savedJobIds.size;
    ['sjSavedCountTop', 'sjSavedCountDock'].forEach(id => {
      const el = byId(id);
      if (el) el.textContent = String(n);
    });
  }

  function toggleSaveJob(jobId) {
    if (!jobId) return;
    if (state.savedJobIds.has(jobId)) state.savedJobIds.delete(jobId);
    else state.savedJobIds.add(jobId);
    try { localStorage.setItem(SAVED_KEY, JSON.stringify(Array.from(state.savedJobIds))); } catch (_e) {}
    updateSavedCounterUi();
    renderJobsGrid();
  }

  function toggleSavedFilter() {
    state.selectedVibe = state.selectedVibe === 'SAVED_ONLY' ? 'ALL' : 'SAVED_ONLY';
    state.visibleCount = 24;
    syncVibeChipsUi();
    runFilter();
    const board = byId('jobsBoard');
    if (board) board.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function shareJobWhatsApp(jobId) {
    const job = state.allJobs.find(x => x.jobId === jobId);
    if (!job) return;
    const msg = '🔥 Verified Opening on Samyak Jobs Hub:\n*' + job.title + '* at *' + job.company + '* (' + job.city + ')\n💰 ' + (job.salaryBand || 'Competitive CTC') + '\n👉 Check & Apply: https://jobs.samyakinfotech.com/?q=' + encodeURIComponent(job.title);
    window.open('https://wa.me/?text=' + encodeURIComponent(msg), '_blank', 'noopener');
  }

  function filterByBrandIcon(kw, btnEl) {
    const cleanKw = String(kw || '').trim();
    if (state.selectedBrandKw === cleanKw) {
      state.selectedBrandKw = '';
      if (byId('sjSearchInput')) byId('sjSearchInput').value = '';
    } else {
      state.selectedBrandKw = cleanKw;
      if (byId('sjSearchInput')) byId('sjSearchInput').value = cleanKw;
    }
    document.querySelectorAll('.sj-tech-brand-btn').forEach(b => {
      b.classList.toggle('active', b.getAttribute('data-brand-kw') === state.selectedBrandKw && state.selectedBrandKw !== '');
    });
    state.visibleCount = 24;
    runFilter();
    const board = byId('jobsBoard');
    if (board && state.selectedBrandKw) board.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function setVibeFilter(vibe) {
    state.selectedVibe = state.selectedVibe === vibe ? 'ALL' : vibe;
    state.visibleCount = 24;
    syncVibeChipsUi();
    runFilter();
  }

  function syncVibeChipsUi() {
    document.querySelectorAll('.sj-vibe-chip').forEach(c => {
      c.classList.toggle('active', c.getAttribute('data-vibe') === state.selectedVibe);
    });
  }

  function updateSaturdayCountdown() {
    const el = byId('sjSatCountdownText');
    if (!el) return;
    const now = new Date();
    const day = now.getDay(); // 6 = Saturday
    let daysUntilSat = (6 - day + 7) % 7;
    const target = new Date(now);
    target.setDate(now.getDate() + daysUntilSat);
    target.setHours(10, 0, 0, 0);
    if (target <= now) target.setDate(target.getDate() + 7);
    const diffMs = Math.max(0, target - now);
    const d = Math.floor(diffMs / 86400000);
    const h = Math.floor((diffMs % 86400000) / 3600000);
    const m = Math.floor((diffMs % 3600000) / 60000);
    el.textContent = 'Next Saturday Drive Session in ' + d + 'd ' + h + 'h ' + m + 'm';
  }

  /* ========================================================================
     GEN-Z INTERACTIVE CAREER ARCADE (SALARY SIM + 45s QUIZ + ATS X-RAY)
     ======================================================================== */
  function switchArcadeTab(tab) {
    state.arcadeTab = tab;
    document.querySelectorAll('.sj-arcade-tab').forEach(b => {
      b.classList.toggle('active', b.getAttribute('data-arcade-tab') === tab);
    });
    renderArcadeStage();
  }

  function renderArcadeStage() {
    const box = byId('sjArcadeStage');
    if (!box) return;

    if (state.arcadeTab === 'QUIZ') {
      const qs = QUIZ_BANK[state.quizTrack] || QUIZ_BANK.DATA_AI;
      const done = state.quizStep >= qs.length;
      const trackBtns = Object.keys(QUIZ_BANK).map(k => {
        const labels = { DATA_AI: '📊 Data & AI', FULLSTACK: '⚛️ Full-Stack', ACCOUNTS: '🧾 Tally & GST', UIUX_VIDEO: '🎨 UI/UX & Video' };
        return '<button type="button" class="sj-power-chip' + (state.quizTrack === k ? ' on' : '') + '" onclick="window.SamyakJobsV990.setQuizTrack(\'' + k + '\')">' + labels[k] + '</button>';
      }).join('');

      if (done) {
        const pct = Math.round((state.quizScore / qs.length) * 100);
        const xp = 60 + state.quizScore * 45;
        const tier = pct >= 90 ? '🏆 Top 10% Campus-Drive Ready!' : (pct >= 60 ? '⚡ Strong Base — 1 Project Away From ₹4.8L+ Tier!' : '🎯 Fast-Track Skill Boost Recommended!');
        box.innerHTML =
          '<div style="text-align:center;padding:10px 6px;">' +
            '<div style="margin-bottom:12px;" class="sj-power-chips" style="justify-content:center;">' + trackBtns + '</div>' +
            '<div class="sj-arcade-kicker">Challenge Complete &bull; +' + xp + ' Career XP Unlocked</div>' +
            '<div class="sj-ctc-big">' + pct + '% Recruiter Vibe Score (' + state.quizScore + '/' + qs.length + ')</div>' +
            '<p style="color:#cbd5e1;max-width:560px;margin:8px auto 16px;">' + tier + ' Claim your 3rd-Saturday Mega Placement Drive Pass or book a 1-on-1 Technical Team Consultation to turn this into verified interview calls.</p>' +
            '<div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;">' +
              '<button type="button" class="sj-btn-emerald" onclick="window.SamyakJobsV990.openLeadModal(\'SATURDAY_MEGA_DRIVE_PASS\')">🎟️ Claim Free Saturday Mega Drive Pass &rarr;</button>' +
              '<button type="button" class="sj-btn-primary" onclick="window.SamyakJobsV990.openLeadModal(\'COURSE_SKILL_UPGRADE\')">🎯 Book 1-on-1 Tech Consultation (9.105.106.105)</button>' +
              '<button type="button" class="sj-btn-subtle" onclick="window.SamyakJobsV990.resetQuiz()">↻ Play Again</button>' +
            '</div>' +
          '</div>';
        return;
      }

      const cur = qs[state.quizStep];
      const progPct = Math.round(((state.quizStep) / qs.length) * 100);
      box.innerHTML =
        '<div>' +
          '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:12px;">' +
            '<div class="sj-power-chips" style="margin-top:0;">' + trackBtns + '</div>' +
            '<span style="font-size:0.8rem;font-weight:800;color:#93c5fd;">Question ' + (state.quizStep + 1) + ' of ' + qs.length + ' &bull; ⚡ +' + (state.quizScore * 45) + ' XP</span>' +
          '</div>' +
          '<div class="sj-meter-bar"><div class="sj-meter-fill" style="width:' + Math.max(12, progPct) + '%;"></div></div>' +
          '<h3 style="margin:12px 0 12px;font-size:1.08rem;color:#fff;">' + esc(cur.q) + '</h3>' +
          '<div>' +
            cur.opts.map((o, idx) => {
              let cls = 'sj-quiz-opt';
              if (state.quizAnswered !== null) {
                if (idx === cur.ans) cls += ' correct';
                else if (idx === state.quizAnswered) cls += ' wrong';
              }
              return '<button type="button" class="' + cls + '" onclick="window.SamyakJobsV990.answerQuiz(' + idx + ')">' + esc(String.fromCharCode(65 + idx) + '. ' + o) + '</button>';
            }).join('') +
          '</div>' +
          (state.quizAnswered !== null
            ? '<div style="margin-top:10px;padding:11px 14px;border-radius:12px;background:rgba(16,185,129,0.16);border:1px solid rgba(52,211,153,0.4);display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;">' +
                '<span style="font-size:0.83rem;color:#d1fae5;">💡 ' + esc(cur.why) + '</span>' +
                '<button type="button" class="sj-btn-emerald" onclick="window.SamyakJobsV990.nextQuizStep()">Next &rarr;</button>' +
              '</div>'
            : '') +
        '</div>';
      return;
    }

    if (state.arcadeTab === 'ATS') {
      const txt = state.atsSkillsText || '';
      const toks = txt.split(/[,|\n]+/).map(s => s.trim()).filter(Boolean);
      const hasQuant = /\d+%|\b(sql|power\s*bi|python|react|node|tally|gst|figma|autocad|aws)\b/i.test(txt);
      const score = Math.min(98, Math.max(38, 34 + toks.length * 10 + (hasQuant ? 14 : 0)));
      const headline = toks.length
        ? (toks.slice(0, 3).join(' & ') + ' Specialist | Hands-On Capstone Projects | Immediate Joiner')
        : 'Job-Ready Certified Analyst & Developer | Practical Projects | Immediate Joiner';
      const personas = [
        ['B.Com / Finance Fresher', 'TallyPrime, GSTR-2B Reconciliation, TDS, Advanced Excel MIS, Payroll'],
        ['BCA / B.Tech Dev', 'React.js, Node.js, PostgreSQL, REST APIs, GitHub, TypeScript'],
        ['Data & AI Enthusiast', 'SQL, Power BI, Python Pandas, Excel Dashboards, GenAI Prompting'],
        ['Creative UI/UX & Reels', 'Figma Auto-Layout, Design Systems, Adobe Premiere Pro, After Effects, Illustrator']
      ];
      box.innerHTML =
        '<div class="sj-sim-grid">' +
          '<div>' +
            '<div style="font-size:0.78rem;font-weight:800;color:#93c5fd;margin-bottom:6px;">TAP A GEN-Z PERSONA OR TYPE YOUR SKILLS:</div>' +
            '<div class="sj-power-chips" style="margin-top:0;margin-bottom:12px;">' +
              personas.map(p => '<button type="button" class="sj-power-chip" onclick="window.SamyakJobsV990.setAtsPersona(\'' + esc(p[1]) + '\')">⚡ ' + esc(p[0]) + '</button>').join('') +
            '</div>' +
            '<input id="sjAtsLiveInput" type="text" value="' + esc(txt) + '" oninput="window.SamyakJobsV990.onAtsInput(this.value)" placeholder="Type skills (e.g. Python, SQL, Power BI, React, TallyPrime, Figma)..." style="width:100%;padding:11px 14px;border-radius:12px;border:1.5px solid rgba(96,165,250,0.45);background:#0f172a;color:#fff;margin-bottom:10px;" />' +
            '<div style="background:rgba(30,41,59,0.75);padding:11px 13px;border-radius:12px;border:1px solid rgba(148,163,184,0.22);font-size:0.81rem;color:#e2e8f0;">' +
              '<strong style="color:#6ee7b7;">✨ AI Recruiter Headline:</strong> ' + esc(headline) +
            '</div>' +
          '</div>' +
          '<div class="sj-ctc-meter-box">' +
            '<div style="font-size:0.76rem;font-weight:800;color:#93c5fd;text-transform:uppercase;">Live Recruiter ATS Match Gauge</div>' +
            '<div class="sj-ctc-big">' + score + ' / 100</div>' +
            '<div class="sj-meter-bar"><div class="sj-meter-fill" style="width:' + score + '%;"></div></div>' +
            '<div style="font-size:0.8rem;color:#cbd5e1;margin-bottom:14px;">' + (score >= 82 ? '🔥 Shortlist-Ready! Apply to verified drives below or unlock full A4 CV export in the Placement Vault.' : '💡 Add 2 practical project tools + verified internship to cross 85+ ATS threshold!') + '</div>' +
            '<div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap;">' +
              '<button type="button" class="sj-btn-emerald" onclick="window.SamyakJobsV990.applyAtsToJobSearch()">🔍 Match Live Jobs</button>' +
              '<button type="button" class="sj-btn-primary" onclick="window.SamyakJobsV990.openLeadModal(\'COURSE_SKILL_UPGRADE\')">🎯 Boost My Score</button>' +
            '</div>' +
          '</div>' +
        '</div>';
      return;
    }

    // Default Arcade Tab: SALARY & SKILL MULTIPLIER SIMULATOR
    const stInfo = SIM_STREAMS[state.simStream] || SIM_STREAMS.DATA_AI;
    const cMult = CITY_MULT[state.simCity] || 1.0;
    let boostSum = 0;
    POWER_UPS.forEach(p => { if (state.simPowerUps.has(p.id)) boostSum += p.boost; });
    const lowLpa = (stInfo.baseLpa * cMult * (1 + boostSum * 0.65)).toFixed(1);
    const highLpa = (stInfo.baseLpa * cMult * (1.28 + boostSum)).toFixed(1);
    const monthlyInHand = Math.round(((Number(lowLpa) + Number(highLpa)) / 2 * 100000) / 12 * 0.92);
    const meterPct = Math.min(98, Math.round((Number(highLpa) / 8.5) * 100));

    const matchingCount = state.allJobs.filter(j => {
      const hay = (j.title + ' ' + j.trackLabel + ' ' + (j.skills || []).join(' ')).toLowerCase();
      return stInfo.kw.split(' ').some(k => hay.includes(k));
    }).length || 28;

    box.innerHTML =
      '<div class="sj-sim-grid">' +
        '<div>' +
          '<div class="sj-two-col" style="margin-bottom:10px;">' +
            '<div>' +
              '<label style="font-size:0.75rem;font-weight:800;color:#93c5fd;display:block;margin-bottom:4px;">1. PICK YOUR CAREER VIBE</label>' +
              '<select onchange="window.SamyakJobsV990.setSimStream(this.value)" style="width:100%;padding:10px 12px;border-radius:11px;background:#0f172a;color:#fff;border:1.5px solid rgba(96,165,250,0.4);">' +
                Object.keys(SIM_STREAMS).map(k => '<option value="' + k + '"' + (state.simStream === k ? ' selected' : '') + '>' + esc(SIM_STREAMS[k].label) + '</option>').join('') +
              '</select>' +
            '</div>' +
            '<div>' +
              '<label style="font-size:0.75rem;font-weight:800;color:#93c5fd;display:block;margin-bottom:4px;">2. TARGET WORK HUB</label>' +
              '<select onchange="window.SamyakJobsV990.setSimCity(this.value)" style="width:100%;padding:10px 12px;border-radius:11px;background:#0f172a;color:#fff;border:1.5px solid rgba(96,165,250,0.4);">' +
                Object.keys(CITY_MULT).map(c => '<option value="' + esc(c) + '"' + (state.simCity === c ? ' selected' : '') + '>' + esc(c) + '</option>').join('') +
              '</select>' +
            '</div>' +
          '</div>' +
          '<div style="font-size:0.75rem;font-weight:800;color:#93c5fd;">3. TAP SKILL POWER-UPS TO STACK YOUR CTC MULTIPLIER:</div>' +
          '<div class="sj-power-chips">' +
            POWER_UPS.map(p => '<button type="button" class="sj-power-chip' + (state.simPowerUps.has(p.id) ? ' on' : '') + '" onclick="window.SamyakJobsV990.togglePowerUp(\'' + p.id + '\')">' + esc(p.label) + '</button>').join('') +
          '</div>' +
        '</div>' +
        '<div class="sj-ctc-meter-box">' +
          '<div style="font-size:0.75rem;font-weight:800;color:#a7f3d0;text-transform:uppercase;letter-spacing:0.05em;">Projected 2026–27 Starting Band</div>' +
          '<div class="sj-ctc-big">₹' + lowLpa + 'L – ₹' + highLpa + 'L <span style="font-size:1rem;">LPA</span></div>' +
          '<div style="font-size:0.83rem;color:#e2e8f0;font-weight:700;">~₹' + monthlyInHand.toLocaleString('en-IN') + '/mo est. take-home &bull; ' + matchingCount + '+ Live Portal Roles</div>' +
          '<div class="sj-meter-bar"><div class="sj-meter-fill" style="width:' + meterPct + '%;"></div></div>' +
          '<div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin-top:12px;">' +
            '<button type="button" class="sj-btn-emerald" onclick="window.SamyakJobsV990.openSimRoadmapLead(\'' + esc(stInfo.label) + '\')">🎯 Lock This Roadmap (1-on-1 Consultation)</button>' +
            '<button type="button" class="sj-btn-primary" onclick="window.SamyakJobsV990.filterJobsFromSim()">🔍 Show ' + matchingCount + ' Matching Jobs</button>' +
          '</div>' +
        '</div>' +
      '</div>';
  }

  function setSimStream(v) { state.simStream = v; renderArcadeStage(); }
  function setSimCity(v) { state.simCity = v; renderArcadeStage(); }
  function togglePowerUp(id) {
    if (state.simPowerUps.has(id)) state.simPowerUps.delete(id);
    else state.simPowerUps.add(id);
    renderArcadeStage();
  }
  function openSimRoadmapLead(streamLabel) {
    openLeadModal('COURSE_SKILL_UPGRADE');
    if (byId('sjLeadTargetInput')) byId('sjLeadTargetInput').value = streamLabel;
    if (byId('sjLeadCityInput')) byId('sjLeadCityInput').value = state.simCity.split('/')[0].trim();
  }
  function filterJobsFromSim() {
    const stInfo = SIM_STREAMS[state.simStream] || SIM_STREAMS.DATA_AI;
    if (byId('sjSearchInput')) byId('sjSearchInput').value = stInfo.kw.split(' ')[0];
    state.visibleCount = 24;
    runFilter();
    const board = byId('jobsBoard');
    if (board) board.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  function setQuizTrack(t) { state.quizTrack = t; state.quizStep = 0; state.quizScore = 0; state.quizAnswered = null; renderArcadeStage(); }
  function answerQuiz(idx) {
    if (state.quizAnswered !== null) return;
    state.quizAnswered = idx;
    const cur = (QUIZ_BANK[state.quizTrack] || QUIZ_BANK.DATA_AI)[state.quizStep];
    if (cur && idx === cur.ans) state.quizScore++;
    renderArcadeStage();
  }
  function nextQuizStep() { state.quizStep++; state.quizAnswered = null; renderArcadeStage(); }
  function resetQuiz() { state.quizStep = 0; state.quizScore = 0; state.quizAnswered = null; renderArcadeStage(); }
  function setAtsPersona(skills) { state.atsSkillsText = skills; renderArcadeStage(); }
  function onAtsInput(val) {
    state.atsSkillsText = val;
    renderArcadeStage();
    const inp = byId('sjAtsLiveInput');
    if (inp) { inp.focus(); inp.setSelectionRange(val.length, val.length); }
  }
  function applyAtsToJobSearch() {
    const firstSkill = (state.atsSkillsText.split(',')[0] || '').trim();
    if (byId('sjSearchInput')) byId('sjSearchInput').value = firstSkill;
    runFilter();
    const board = byId('jobsBoard');
    if (board) board.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  async function init() {
    updateSavedCounterUi();
    updateSaturdayCountdown();
    setInterval(updateSaturdayCountdown, 60000);
    renderArcadeStage();

    try {
      const r = await fetch('/api/v990/jobs/catalog?limit=250');
      const data = await r.json();
      if (!data || !data.ok) throw new Error('Failed to load catalog');

      state.allJobs = data.items || [];
      state.tracks = data.tracks || [];
      state.cities = data.cities || [];
      state.saturdayCadence = data.saturdayCadence || [];
      state.hallOfFame = data.hallOfFame || [];

      populateFilterControls();
      renderSaturdayCadence();
      renderHallOfFame();
      renderArcadeStage();

      const params = new URLSearchParams(window.location.search);
      if (params.get('q') && byId('sjSearchInput')) byId('sjSearchInput').value = params.get('q');
      if (params.get('city')) state.selectedCity = params.get('city');
      if (params.get('track')) state.selectedTrack = params.get('track');

      const searchEl = byId('sjSearchInput');
      if (searchEl) {
        searchEl.addEventListener('input', function () {
          state.visibleCount = 24;
          runFilter();
        });
      }
      if (byId('sjCitySelect')) {
        byId('sjCitySelect').addEventListener('change', function (e) {
          state.selectedCity = e.target.value;
          state.visibleCount = 24;
          runFilter();
        });
      }
      if (byId('sjTrackSelect')) {
        byId('sjTrackSelect').addEventListener('change', function (e) {
          state.selectedTrack = e.target.value;
          state.visibleCount = 24;
          runFilter();
        });
      }
      if (byId('sjTypeSelect')) {
        byId('sjTypeSelect').addEventListener('change', function (e) {
          state.selectedType = e.target.value;
          state.visibleCount = 24;
          runFilter();
        });
      }

      runFilter();
    } catch (_err) {
      const g = byId('sjJobsGrid');
      if (g) g.innerHTML = '<div class="sj-loading">Unable to load job listings right now. Please refresh or call 9.105.106.105.</div>';
    }
  }

  function populateFilterControls() {
    const citySel = byId('sjCitySelect');
    if (citySel) {
      citySel.innerHTML = '<option value="ALL">📍 All 10 Hubs &amp; Remote (' + state.allJobs.length + ')</option>' +
        state.cities.filter(c => c.count > 0).map(c =>
          '<option value="' + esc(c.city) + '">' + esc(c.city) + ' (' + c.count + ')</option>'
        ).join('');
    }
    const trSel = byId('sjTrackSelect');
    if (trSel) {
      trSel.innerHTML = '<option value="ALL">All 8 Career Streams (' + state.allJobs.length + ' Roles)</option>' +
        state.tracks.map(t =>
          '<option value="' + esc(t.id) + '">' + esc(t.label) + ' (' + (t.count || 0) + ')</option>'
        ).join('');
    }
    renderCityPills();
    renderTrackCards();
  }

  function renderCityPills() {
    const wrap = byId('sjCityPills');
    if (!wrap) return;
    const pills = [{ city: 'ALL', count: state.allJobs.length }].concat(state.cities.filter(c => c.count > 0));
    wrap.innerHTML = pills.map(p => {
      const active = state.selectedCity === p.city ? ' active' : '';
      const label = p.city === 'ALL' ? '🌏 All Hubs (' + p.count + ')' : (p.city + ' · ' + p.count);
      return '<button type="button" class="sj-city-pill' + active + '" data-city="' + esc(p.city) + '">' + esc(label) + '</button>';
    }).join('');
    wrap.querySelectorAll('.sj-city-pill').forEach(btn => {
      btn.addEventListener('click', function () {
        state.selectedCity = btn.getAttribute('data-city') || 'ALL';
        if (byId('sjCitySelect')) byId('sjCitySelect').value = state.selectedCity;
        state.visibleCount = 24;
        runFilter();
      });
    });
  }

  function renderTrackCards() {
    const row = byId('sjTrackCardsRow');
    if (!row) return;
    row.innerHTML = state.tracks.map(t => {
      const active = state.selectedTrack === t.id ? ' active' : '';
      const ico = TRACK_ICONS[t.id] || '🚀';
      return '<button type="button" class="sj-track-card' + active + '" data-track="' + esc(t.id) + '">' +
        '<div class="sj-track-icon-box">' + ico + '</div>' +
        '<div>' +
          '<strong>' + esc(t.label) + '</strong>' +
          '<span>' + (t.count || 0) + ' open roles &bull; ' + esc(t.typicalSalary || '') + '</span>' +
        '</div>' +
      '</button>';
    }).join('');
    row.querySelectorAll('.sj-track-card').forEach(btn => {
      btn.addEventListener('click', function () {
        const tid = btn.getAttribute('data-track') || 'ALL';
        state.selectedTrack = (state.selectedTrack === tid) ? 'ALL' : tid;
        if (byId('sjTrackSelect')) byId('sjTrackSelect').value = state.selectedTrack;
        state.visibleCount = 24;
        runFilter();
      });
    });
  }

  function runFilter() {
    const q = ((byId('sjSearchInput') && byId('sjSearchInput').value) || '').trim().toLowerCase();
    const toks = q ? q.split(/[\s,]+/).filter(Boolean) : [];

    state.filteredJobs = state.allJobs.filter(j => {
      if (state.selectedCity !== 'ALL' && j.city !== state.selectedCity) return false;
      if (state.selectedTrack !== 'ALL' && j.trackId !== state.selectedTrack) return false;
      if (state.selectedType !== 'ALL') {
        if (state.selectedType === 'MEGA_DRIVE') {
          if (j.sourceType !== 'MEGA_DRIVE_PARTNER') return false;
        } else if (j.jobType !== state.selectedType) {
          return false;
        }
      }
      if (state.selectedVibe === 'SAVED_ONLY' && !state.savedJobIds.has(j.jobId)) return false;
      if (state.selectedVibe === 'HIGH_PAY' && parseMaxMonthlySalary(j.salaryBand) < 28000) return false;
      if (state.selectedVibe === 'REMOTE' && !/remote|hybrid/i.test(j.city + ' ' + j.jobType + ' ' + (j.workMode || ''))) return false;
      if (state.selectedVibe === 'FRESHER' && !/fresher|0-1|intern|graduate/i.test(String(j.experience || 'fresher'))) return false;
      if (state.selectedVibe === 'MEGA_DRIVE' && j.sourceType !== 'MEGA_DRIVE_PARTNER') return false;
      if (state.selectedVibe === 'INTERNSHIP' && !/intern/i.test(j.jobType + ' ' + j.title)) return false;

      if (toks.length) {
        const hay = [
          j.jobId, j.title, j.company, j.city, j.area, j.trackLabel,
          (j.skills || []).join(' '), (j.recommendedCourses || []).join(' '), j.sourceBadge
        ].join(' ').toLowerCase();
        if (!toks.some(t => hay.includes(t)) && !toks.every(t => hay.includes(t))) return false;
      }
      return true;
    });

    renderCityPills();
    renderTrackCards();
    renderJobsGrid();
  }

  function resetFilters() {
    state.selectedCity = 'ALL';
    state.selectedTrack = 'ALL';
    state.selectedType = 'ALL';
    state.selectedVibe = 'ALL';
    state.selectedBrandKw = '';
    state.visibleCount = 24;
    if (byId('sjSearchInput')) byId('sjSearchInput').value = '';
    if (byId('sjCitySelect')) byId('sjCitySelect').value = 'ALL';
    if (byId('sjTrackSelect')) byId('sjTrackSelect').value = 'ALL';
    if (byId('sjTypeSelect')) byId('sjTypeSelect').value = 'ALL';
    document.querySelectorAll('.sj-tech-brand-btn').forEach(b => b.classList.remove('active'));
    syncVibeChipsUi();
    runFilter();
  }

  function renderJobsGrid() {
    const grid = byId('sjJobsGrid');
    if (!grid) return;
    const total = state.filteredJobs.length;
    const totalSeats = state.filteredJobs.reduce((acc, j) => acc + Math.max(1, Number(j.openings || 1)), 0);
    if (byId('sjResultsHeading')) {
      byId('sjResultsHeading').textContent = total + ' Verified Career Roles (' + totalSeats.toLocaleString('en-IN') + ' Open Seats)';
    }

    if (!total) {
      grid.innerHTML = '<div class="sj-sat-card" style="grid-column:1/-1;text-align:center;padding:28px;"><h3>No exact filter match</h3><p>Reset active filters or drop your target role in 15 seconds so Samyak Placement Cell lines up matching interviews for you.</p><div style="margin-top:14px;display:flex;gap:10px;justify-content:center;flex-wrap:wrap;"><button type="button" class="sj-btn-primary" onclick="window.SamyakJobsV990.resetFilters()">Show All ' + state.allJobs.length + ' Openings</button><button type="button" class="sj-btn-emerald" onclick="window.SamyakJobsV990.openLeadModal(\'SATURDAY_MEGA_DRIVE_PASS\')">🎟️ Get Custom Placement Alerts</button></div></div>';
      if (byId('sjLoadMoreBtn')) byId('sjLoadMoreBtn').hidden = true;
      return;
    }

    const slice = state.filteredJobs.slice(0, state.visibleCount);
    grid.innerHTML = slice.map(j => {
      const courseTop = (j.recommendedCourses && j.recommendedCourses[0]) || 'Samyak Career Program';
      const isSaved = state.savedJobIds.has(j.jobId);
      const mono = companyMonogram(j.company);
      const grad = companyGradient(j.company);
      const trIco = TRACK_ICONS[j.trackId] || '⚡';
      return '<article class="sj-job-card">' +
        '<div>' +
          '<div class="sj-job-top">' +
            '<span class="' + badgeClass(j) + '">' + esc(j.sourceBadge) + '</span>' +
            '<div class="sj-job-top-right">' +
              '<span class="sj-job-seats">' + esc(j.openings) + ' ' + (Number(j.openings) === 1 ? 'Seat' : 'Seats') + '</span>' +
              '<button type="button" class="sj-icon-action' + (isSaved ? ' saved' : '') + '" title="Save Role" data-save="' + esc(j.jobId) + '">' + (isSaved ? '❤️' : '🤍') + '</button>' +
              '<button type="button" class="sj-icon-action" title="Share on WhatsApp" data-share="' + esc(j.jobId) + '">📲</button>' +
            '</div>' +
          '</div>' +
          '<div class="sj-company-row">' +
            '<div class="sj-comp-avatar" style="background:' + grad + ';">' + esc(mono) + '<span class="sj-comp-verified" title="Verified Employer">✓</span></div>' +
            '<div>' +
              '<h3 class="sj-job-title">' + esc(j.title) + '</h3>' +
              '<div class="sj-job-company">' + esc(j.company) + ' &bull; 📍 ' + esc(j.city) + '</div>' +
            '</div>' +
          '</div>' +
          '<div class="sj-job-meta">' +
            '<span class="sj-job-salary">💰 ' + esc(j.salaryBand) + '</span>' +
            '<span>' + trIco + ' ' + esc(j.jobType) + '</span>' +
            '<span>' + esc(j.experience || 'Fresher / Junior') + '</span>' +
          '</div>' +
          '<div class="sj-skills-row" style="margin-top:10px">' +
            (j.skills || []).slice(0, 5).map(s => '<span class="sj-skill-chip">' + esc(s) + '</span>').join('') +
          '</div>' +
          '<div class="sj-course-hint" style="margin-top:10px">🎓 <strong>Recommended Path:</strong> ' + esc(courseTop) + '</div>' +
        '</div>' +
        '<div class="sj-card-actions">' +
          '<button type="button" class="sj-btn-primary" data-apply="' + esc(j.jobId) + '">🚀 1-Tap Apply</button>' +
          '<button type="button" class="sj-btn-outline" data-mail="' + esc(j.jobId) + '">✨ AI Cover &amp; Mail</button>' +
          '<button type="button" class="sj-btn-ghost" title="Need skills for this job? Book 1-on-1 Tech Consultation" data-skill="' + esc(j.jobId) + '">🎯 Upskill</button>' +
        '</div>' +
      '</article>';
    }).join('');

    grid.querySelectorAll('[data-apply]').forEach(b => {
      b.addEventListener('click', () => openApplyModal(b.getAttribute('data-apply'), false));
    });
    grid.querySelectorAll('[data-mail]').forEach(b => {
      b.addEventListener('click', () => openApplyModal(b.getAttribute('data-mail'), true));
    });
    grid.querySelectorAll('[data-skill]').forEach(b => {
      b.addEventListener('click', () => openSkillGapLeadForJob(b.getAttribute('data-skill')));
    });
    grid.querySelectorAll('[data-save]').forEach(b => {
      b.addEventListener('click', () => toggleSaveJob(b.getAttribute('data-save')));
    });
    grid.querySelectorAll('[data-share]').forEach(b => {
      b.addEventListener('click', () => shareJobWhatsApp(b.getAttribute('data-share')));
    });

    const moreBtn = byId('sjLoadMoreBtn');
    if (moreBtn) {
      moreBtn.hidden = state.visibleCount >= total;
      moreBtn.textContent = 'Load More Verified Openings (' + (total - slice.length) + ' more)';
    }
  }

  function loadMore() {
    state.visibleCount += 24;
    renderJobsGrid();
  }

  function renderSaturdayCadence() {
    const g = byId('sjSaturdayGrid');
    if (!g) return;
    g.innerHTML = state.saturdayCadence.map(s =>
      '<div class="sj-sat-card">' +
        '<span class="sj-badge sj-badge-drive">' + esc(s.week) + ' &bull; ' + esc(s.badge) + '</span>' +
        '<h3>' + esc(s.title) + '</h3>' +
        '<p>' + esc(s.desc) + '</p>' +
      '</div>'
    ).join('');
  }

  function renderHallOfFame() {
    const g = byId('sjHofGrid');
    if (!g) return;
    g.innerHTML = state.hallOfFame.slice(0, 16).map(h => {
      const init = companyMonogram(h.studentDisplayName);
      return '<div class="sj-hof-card">' +
        '<span class="sj-hof-pkg">' + esc(h.package) + '</span>' +
        '<div class="sj-hof-avatar">' + esc(init) + '</div>' +
        '<div class="sj-hof-name">' + esc(h.studentDisplayName) + '</div>' +
        '<div class="sj-hof-role">' + esc(h.role) + '</div>' +
        '<div class="sj-hof-comp">🏢 ' + esc(h.company) + '</div>' +
        '<div class="sj-hof-br">📍 Samyak ' + esc(h.branch) + ' &bull; ✅ Offer Verified</div>' +
      '</div>';
    }).join('');
  }

  function openApplyModal(jobId, focusMailHint) {
    const job = state.allJobs.find(x => x.jobId === jobId);
    if (!job) return;
    state.activeJob = job;
    byId('sjApplyJobId').value = job.jobId;
    byId('sjModalJobBadge').textContent = job.sourceBadge + ' · ' + job.jobId;
    byId('sjModalJobTitle').textContent = job.title + ' — ' + job.company;
    byId('sjModalJobMeta').textContent = job.city + ' · ' + job.salaryBand + ' · ' + job.openings + ' Open Seat(s)';
    if (byId('sjAppSkills') && !byId('sjAppSkills').value) {
      byId('sjAppSkills').value = (job.skills || []).slice(0, 3).join(', ');
    }
    byId('sjAiMatchPanel').hidden = true;
    byId('sjApplyResult').hidden = true;
    byId('sjApplyModal').hidden = false;
    if (focusMailHint) {
      runAiMatch();
    }
  }

  async function verifyStudent() {
    const q = (byId('sjEnrolLookupInput').value || '').trim();
    const out = byId('sjVerifyBadgeOut');
    if (!q) return;
    out.hidden = false;
    out.textContent = 'Checking Samyak 46,000+ Student Master...';
    try {
      const r = await fetch('/api/v990/jobs/student-prefill?q=' + encodeURIComponent(q));
      const d = await r.json();
      if (d && d.verifiedSamyakStudent) {
        state.verifiedEnrolmentId = d.enrolmentId;
        state.verifiedStudentFlag = true;
        out.innerHTML = '✅ <strong>Verified Samyak Student:</strong> ' + esc(d.studentDisplayMasked) +
          ' (' + esc(d.enrolmentId) + ') &bull; <strong>' + esc(d.course) + '</strong> (' + esc(d.branch) + ') — Priority Campus Shortlist Unlocked!';
        if (byId('sjAppCourse')) byId('sjAppCourse').value = d.course;
        if (byId('sjAppSkills') && d.suggestedSkills) byId('sjAppSkills').value = d.suggestedSkills.join(', ');
        runAiMatch();
      } else {
        state.verifiedEnrolmentId = '';
        state.verifiedStudentFlag = false;
        out.innerHTML = 'ℹ️ ' + esc((d && d.message) || 'Not found in active enrolment ledger — you can still apply directly below!');
      }
    } catch (_e) {
      out.textContent = 'Could not verify right now — you can still submit your application normally.';
    }
  }

  async function runAiMatch() {
    if (!state.activeJob) return;
    const panel = byId('sjAiMatchPanel');
    panel.hidden = false;
    panel.textContent = '✨ Calculating AI Skill-Match & drafting cover note...';
    try {
      const payload = {
        jobId: state.activeJob.jobId,
        applicantName: (byId('sjAppName').value || 'Candidate').trim(),
        course: (byId('sjAppCourse').value || '').trim(),
        skills: (byId('sjAppSkills').value || '').trim(),
        experience: byId('sjAppExp').value,
        enrolmentId: state.verifiedEnrolmentId
      };
      const r = await fetch('/api/v990/jobs/ai-match-and-cover', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const d = await r.json();
      if (d && d.ok) {
        byId('sjAppCover').value = d.coverNote || '';
        const missHtml = (d.missingSkills && d.missingSkills.length)
          ? ' &bull; Add-on boost: <strong>' + esc(d.missingSkills.join(', ')) + '</strong>'
          : ' &bull; Core stack 100% aligned!';
        panel.innerHTML = '🎯 <strong>AI Role Match: ' + d.matchPct + '%</strong> (' + esc(d.readinessTier.replace(/_/g, ' ')) + ')' + missHtml;
      }
    } catch (_e) {
      panel.textContent = 'Cover note ready to edit below.';
    }
  }

  async function submitApplication(ev, channel) {
    if (ev && ev.preventDefault) ev.preventDefault();
    if (!state.activeJob) return false;
    const name = (byId('sjAppName').value || '').trim();
    const mobile = (byId('sjAppMobile').value || '').trim();
    const email = (byId('sjAppEmail').value || '').trim();
    const out = byId('sjApplyResult');

    if (!name || mobile.replace(/\D/g, '').length < 10) {
      out.hidden = false;
      out.textContent = 'Please enter your Full Name and 10-digit WhatsApp Mobile first.';
      return false;
    }

    out.hidden = false;
    out.textContent = 'Submitting application to Samyak Placement Cell...';
    try {
      const r = await fetch('/api/v990/jobs/apply', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          jobId: state.activeJob.jobId,
          applicantName: name,
          mobile,
          email,
          experience: byId('sjAppExp').value,
          course: byId('sjAppCourse').value,
          resumeUrl: byId('sjAppResume').value,
          skills: byId('sjAppSkills').value,
          coverNote: byId('sjAppCover').value,
          enrolmentId: state.verifiedEnrolmentId,
          verifiedSamyakStudent: state.verifiedStudentFlag,
          applyChannel: channel || 'FORM'
        })
      });
      const d = await r.json();
      if (!d || !d.ok) {
        out.textContent = (d && d.error) || 'Could not submit application.';
        return false;
      }
      out.innerHTML = '✅ ' + esc(d.message) +
        (d.externalApplyUrl ? (' <a href="' + esc(d.externalApplyUrl) + '" target="_blank" rel="noopener">Also open employer portal ↗</a>') : '');

      if (channel === 'EMAIL_DIRECT' && d.mailtoHref) {
        window.location.href = d.mailtoHref;
      } else if (channel === 'GMAIL_WEB' && d.gmailComposeUrl) {
        window.open(d.gmailComposeUrl, '_blank', 'noopener');
      }
    } catch (_e) {
      out.textContent = 'Network error — please retry or email placement@samyakinfotech.com.';
    }
    return false;
  }

  function openLeadModal(type) {
    byId('sjLeadModalType').value = type || 'COURSE_SKILL_UPGRADE';
    byId('sjLeadSourceJobId').value = '';
    byId('sjModalLeadResult').hidden = true;
    byId('sjLeadModalTitle').textContent = type === 'SATURDAY_MEGA_DRIVE_PASS'
      ? 'Reserve Your 3rd-Saturday Mega Placement Drive Pass'
      : 'Book 1-on-1 Expert Career Counselling & Tech Team Consultation';
    byId('sjLeadModal').hidden = false;
  }

  function openSkillGapLeadForJob(jobId) {
    const job = state.allJobs.find(x => x.jobId === jobId);
    openLeadModal('COURSE_SKILL_UPGRADE');
    if (job) {
      byId('sjLeadSourceJobId').value = job.jobId;
      byId('sjLeadCityInput').value = job.city === 'Remote / Pan-India' ? 'Jaipur' : job.city;
      byId('sjLeadTargetInput').value = job.title + ' (' + (job.recommendedCourses && job.recommendedCourses[0] ? job.recommendedCourses[0] : job.trackLabel) + ')';
    }
  }

  async function submitLeadCommon(formEl, outEl) {
    const fd = new FormData(formEl);
    const payload = Object.fromEntries(fd.entries());
    outEl.hidden = false;
    outEl.textContent = 'Generating your Placement Roadmap & Drive Pass...';
    try {
      const r = await fetch('/api/v990/jobs/lead', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const d = await r.json();
      if (!d || !d.ok) {
        outEl.textContent = (d && d.error) || 'Please check your 10-digit mobile number.';
        return false;
      }
      outEl.innerHTML = '🎉 <strong>' + esc(d.leadId) + ':</strong> Recommended Path: <strong>' + esc(d.recommendedCourse) +
        '</strong> (' + esc(d.typicalStartingSalary || '') + ') &bull; Nearest Center: ' + esc(d.nearestSamyakBranch) +
        ' &bull; Helpline: <a href="tel:+919105106105"><strong>9.105.106.105</strong></a>';
      formEl.reset();
    } catch (_e) {
      outEl.textContent = 'Could not save right now — call 9.105.106.105 directly.';
    }
    return false;
  }

  function submitQuickLead(ev) {
    if (ev && ev.preventDefault) ev.preventDefault();
    return submitLeadCommon(byId('sjHeroLeadForm'), byId('sjHeroLeadResult'));
  }

  function submitModalLead(ev) {
    if (ev && ev.preventDefault) ev.preventDefault();
    return submitLeadCommon(byId('sjModalLeadForm'), byId('sjModalLeadResult'));
  }

  function openEmployerModal() {
    byId('sjEmployerResult').hidden = true;
    byId('sjEmployerModal').hidden = false;
  }

  async function submitEmployerPost(ev) {
    if (ev && ev.preventDefault) ev.preventDefault();
    const formEl = byId('sjEmployerForm');
    const outEl = byId('sjEmployerResult');
    const payload = Object.fromEntries(new FormData(formEl).entries());
    outEl.hidden = false;
    outEl.textContent = 'Submitting vacancy to Samyak Placement Cell...';
    try {
      const r = await fetch('/api/v990/jobs/employer-post', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const d = await r.json();
      outEl.textContent = (d && d.ok) ? ('✅ ' + d.message) : ((d && d.error) || 'Submission error.');
      if (d && d.ok) formEl.reset();
    } catch (_e) {
      outEl.textContent = 'Could not submit right now — please call 74138.25777.';
    }
    return false;
  }

  function closeModals() {
    ['sjApplyModal', 'sjLeadModal', 'sjEmployerModal'].forEach(id => {
      const el = byId(id);
      if (el) el.hidden = true;
    });
  }

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closeModals();
  });

  // v12.1.69 (3-site UX Robot #1–#5): Job Apply / Detail, Hire Talent and Consultation windows close on an outside
  // (backdrop) click — only when the press both starts and ends on the backdrop itself, so clicks, taps, text selection
  // or a drag that starts inside the window never close it.
  var sjPressOnBackdropV12169 = null;
  function sjIsBackdropV12169(el) { return Boolean(el && el.classList && el.classList.contains('sj-modal-backdrop')); }
  document.addEventListener('pointerdown', function (e) { sjPressOnBackdropV12169 = sjIsBackdropV12169(e.target) ? e.target : null; }, true);
  document.addEventListener('click', function (e) {
    var t = e.target;
    if (sjIsBackdropV12169(t) && sjPressOnBackdropV12169 === t && !t.hidden) t.hidden = true;
    sjPressOnBackdropV12169 = null;
  });

  window.SamyakJobsV990 = {
    runFilter,
    resetFilters,
    loadMore,
    verifyStudent,
    runAiMatch,
    submitApplication,
    openLeadModal,
    submitQuickLead,
    submitModalLead,
    openEmployerModal,
    submitEmployerPost,
    closeModals,
    filterByBrandIcon,
    setVibeFilter,
    toggleSavedFilter,
    switchArcadeTab,
    setSimStream,
    setSimCity,
    togglePowerUp,
    openSimRoadmapLead,
    filterJobsFromSim,
    setQuizTrack,
    answerQuiz,
    nextQuizStep,
    resetQuiz,
    setAtsPersona,
    onAtsInput,
    applyAtsToJobSearch
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
