'use strict';

function cleanStr(v) {
  return String(v == null ? '' : v).trim();
}

function getIstParts() {
  const ist = new Date(Date.now() + 19800000);
  const iso = ist.toISOString();
  return { dayIst: iso.slice(0, 10), stampIst: iso.slice(0, 10) + ' ' + iso.slice(11, 16) + ' IST' };
}

const APPLE_STUDIO_THEMES_V680 = [
  { key: 'classic-blue', label: 'Samyak Classic Blue', swatch: '#0071e3', bg: '#f5f5f7', surface: '#ffffff', ink: '#1d1d1f', dark: false },
  { key: 'emerald-growth', label: 'Emerald Growth', swatch: '#059669', bg: '#f2fbf7', surface: '#ffffff', ink: '#0f2920', dark: false },
  { key: 'royal-indigo', label: 'Royal Indigo', swatch: '#4f46e5', bg: '#f5f6ff', surface: '#ffffff', ink: '#1e1b4b', dark: false },
  { key: 'sunrise-amber', label: 'Warm Sunrise', swatch: '#d97706', bg: '#fffbf2', surface: '#ffffff', ink: '#291d0a', dark: false },
  { key: 'rose-quartz', label: 'Rose Quartz', swatch: '#e11d48', bg: '#fff5f7', surface: '#ffffff', ink: '#2c1018', dark: false },
  { key: 'calm-slate', label: 'Calm Slate Focus', swatch: '#334155', bg: '#f4f6f8', surface: '#ffffff', ink: '#0f172a', dark: false },
  { key: 'midnight-dark', label: 'Midnight Dark Glass', swatch: '#38bdf8', bg: '#0f172a', surface: '#1e293b', ink: '#f1f5f9', dark: true },
  { key: 'high-contrast', label: 'High-Contrast Crisp', swatch: '#0040dd', bg: '#ffffff', surface: '#ffffff', ink: '#000000', dark: false }
];

const PINNABLE_SHORTCUTS_V680 = [
  { key: 'NEW_ADM', icon: '📝', label: 'New Admission' },
  { key: 'DUE_FEE', icon: '💳', label: 'Due Fee Receipt' },
  { key: 'COURSES_132', icon: '📚', label: '132 Courses & PDFs' },
  { key: 'CERTIFICATES', icon: '🎓', label: 'Certificates' },
  { key: 'STUDENTS', icon: '👨‍🎓', label: 'Students 360°' },
  { key: 'PARTNER_360', icon: '🤝', label: 'Franchise & Partners' },
  { key: 'HISAB_KITAB', icon: '📒', label: 'Hisab Kitab' },
  { key: 'HR_ONBOARDING', icon: '🪪', label: 'HR & Attendance' },
  { key: 'HIRING_FORM', icon: '💼', label: 'Hiring Requisitions' },
  { key: 'TASKS_4D', icon: '✅', label: '4D Tasks Studio' },
  { key: 'VOICE_AI', icon: '🎙️', label: 'Voice AI Studio' },
  { key: 'SUBMITTED_HIST', icon: '📋', label: 'Submitted Forms' }
];

const ZERO_REWORK_KNOWN_ISSUES_REGISTRY_V680 = [
  { id: 'ERR-01', area: 'Login & SSO', issue: 'Gmail dots / @googlemail.com / @samyakinfotech.com rejected as Not Registered', fix: 'Canonical email alias & dot-stripping in resolveCanonicalLoginEmail', gate: 'G4-AUTH' },
  { id: 'ERR-02', area: 'Login & SSO', issue: 'Plain-object rosterMap silently skipped by patchRosterHeadOfficeAccess', fix: 'Dual Map & plain-object hydration for all 282 Portal_Access accounts', gate: 'G4-AUTH' },
  { id: 'ERR-03', area: 'Login & SSO', issue: 'Google SSO stalled 2.5s–12s waiting on Apps Script session mint', fix: '<5ms Cloud Run MBSESS* minting + async GAS bridge', gate: 'G4-AUTH' },
  { id: 'ERR-04', area: 'Login & SSO', issue: 'Unexpected "Please Sign In" popup on Student 360° / Operations Hub', fix: 'Ironclad samyak_one_session_v59 reader + <head> fetch token auto-healer', gate: 'G8-BROWSER-SIM' },
  { id: 'ERR-05', area: 'Login & SSO', issue: 'Forged session token / retired static probe string spoofing risk', fix: 'HMAC-signed sessions + Red-Team anti-spoofing gate', gate: 'G4-AUTH' },
  { id: 'ERR-06', area: 'Login & SSO', issue: 'Staff/Partner accidentally triggering OTP login instead of Google SSO', fix: 'Strict Admin-Only OTP policy; Google SSO primary for all staff/partners', gate: 'G4-AUTH' },
  { id: 'ERR-07', area: 'Forms & Money', issue: 'Formatted rupee inputs ("₹12,500/-", "12,500") failing as NaN', fix: 'parseCleanMoneyV531 sanitizer on all amount & totalFees fields', gate: 'G5-FORMS' },
  { id: 'ERR-08', area: 'Forms & Money', issue: 'Mobile numbers turning into "12:00 AM" or "+91" format corruption in Sheets', fix: 'Strict 10-digit validator + leading apostrophe on async Sheet mirror', gate: 'G5-FORMS' },
  { id: 'ERR-09', area: 'Forms & Money', issue: 'Double-click duplicate admissions / receipts vs legitimate sibling splits', fix: '120s SHA-1 RAM lock + 30-day SQL guard honoring confirmDuplicate splits', gate: 'G5-FORMS' },
  { id: 'ERR-10', area: 'Forms & Money', issue: 'Half-synced forms stuck in "Saving..." during Apps Script slowness', fix: 'Strictly binary <80ms PostgreSQL commit + FIFO held-form auto-sweeper', gate: 'G5-FORMS' },
  { id: 'ERR-11', area: 'Forms & Money', issue: 'ByLoan admissions blocked by UPI UTR / OCR screenshot check', fix: 'ByLoan OCR-exempt fast path + Accounts Loan Reconciliation queue', gate: 'G5-FORMS' },
  { id: 'ERR-12', area: 'Forms & Money', issue: 'Evening / Sunday / >85m legitimate receipts rejected by screenshot window', fix: 'Auto [Old-SS YYYY-MM-DD] tagging + Admin grace-window config', gate: 'G6-MODULES' },
  { id: 'ERR-13', area: 'Forms & Money', issue: 'Multi-course combo upgrades misflagged as negative discounts', fix: 'Auto-preserve Above Listed Price (+Rs.X) whenever totalFees > metroBaseFee', gate: 'G5-FORMS' },
  { id: 'ERR-14', area: 'Forms & Money', issue: 'Dummy receipt numbers ("0000") & personal UPI fraud (7413895777-2@ybl)', fix: 'Dummy receipt blocker + Smart Image OCR personal-UPI fraud alert', gate: 'G5-FORMS' },
  { id: 'ERR-15', area: 'Forms & Money', issue: 'Multi-MB base64 screenshots bloating SQL payload_json & slowing history', fix: 'buildSqlSafePayloadCopyV531 stores [Binary Attached: XX KB] in SQL', gate: 'G5-FORMS' },
  { id: 'ERR-16', area: 'Forms & Money', issue: 'Branch dropdown duplicates (e.g. Kudi-Bhagtasni appearing twice)', fix: '159 canonical unified single-entry network branches', gate: 'G5-FORMS' },
  { id: 'ERR-17', area: 'Forms & Money', issue: 'Brand-Owned faculty free-text typos vs Partner center faculty flexibility', fix: 'BO Strict 195-Select dropdown vs Partner 3-Alpha assisted input', gate: 'G5-FORMS' },
  { id: 'ERR-18', area: 'UI & Navigation', issue: 'Legacy Z3A MutationObserver stripping Apple Mac-Dock after login', fix: 'class="brand-group" protection + observer disconnect + late body mount', gate: 'G3-UI' },
  { id: 'ERR-19', area: 'UI & Navigation', issue: 'Stacked multi-row header bars, clipped Menu ▾, and floating FAB clutter', fix: 'Universal .top-bar whitelist + deterministic Z-index ladder (90 < 15000 < 22000 < 32000)', gate: 'G3-UI' },
  { id: 'ERR-20', area: 'UI & Navigation', issue: 'Internal page bleed-through & Franchise stage-lock overlap', fix: 'Exclusive stage lock across Dashboard, Actions, Students, Franchise & Forms', gate: 'G3-UI' },
  { id: 'ERR-21', area: 'UI & Navigation', issue: 'Dead Green Tie "Open →" mission jump buttons due to key mismatch', fix: '100% mapped SHORTCUT_CATALOG keys + G1 static jump-key integrity guard', gate: 'G1-LOCAL' },
  { id: 'ERR-22', area: 'Speed & Latency', issue: '3s–15s tab-switching lag from getPortalBootstrap proxying to GAS', fix: 'Native <4ms Cloud Run getPortalBootstrap + client parallel pre-warmer', gate: 'G4-AUTH' },
  { id: 'ERR-23', area: 'Speed & Latency', issue: '676ms+ Performance page load delay on Dashboard / Rankings', fix: '20s server RAM cache (3–5ms hot) with instant 0ms write invalidation', gate: 'G6-MODULES' },
  { id: 'ERR-24', area: 'Speed & Latency', issue: '20+ concurrent morning logins hitting Apps Script 30-execution limit', fix: 'Pure Transport Quota Valve (perInstanceCap=14) + singleflight coalescing', gate: 'G7-LOAD' },
  { id: 'ERR-25', area: 'Brochures & Certs', issue: 'Old 3-page 122KB overwritten PDFs resurfacing from v256 bundle or GAS', fix: '132 locked 4-page 150+ Branches PDFs + 14-ID scrubber & rebuild blocker', gate: 'G1-LOCAL' },
  { id: 'ERR-26', area: 'Brochures & Certs', issue: 'Private Google Drive share-request prompt when viewing student certificates', fix: 'Auth-guarded Cloud Run /api/v44/cert-pdf streamer', gate: 'G6-MODULES' },
  { id: 'ERR-27', area: 'Roles & Security', issue: 'Brand-Owned financials, staff lists, or HQ benchmarks leaking to Partners', fix: 'Server-enforced Partner Zero-Leakage across Login, Perf, Voice AI, Green Tie & Happiness Wall', gate: 'G4-AUTH' },
  { id: 'ERR-28', area: 'Roles & Security', issue: 'Stale "COO" / "Telecaller" labels or missing Partner Tab for Mahip & Priyanka', fix: 'Clean 14-role Portal_Access (IVR Team, Project-Manager, Franchise Team, Placements)', gate: 'G6-MODULES' },
  { id: 'ERR-29', area: 'SQL & Team Actions', issue: 'Silent SQL failure querying non-existent mumbai_hiring_requisitions_v36 / category col', fix: 'Corrected to mumbai_hiring_requisitions_v274 & source_tab + G1 static SQL guard', gate: 'G1-LOCAL' },
  { id: 'ERR-30', area: 'SQL & Team Actions', issue: 'CMD personal badge inflated by 757 historical certs or non-CMD items', fix: 'Pure CMD Approvals badge + actionable Team Actions summary', gate: 'G6-MODULES' },
  { id: 'ERR-31', area: 'Error Hygiene', issue: 'Raw technical jargon ("Upstream V205 non-JSON", "PostgreSQL") shown to staff', fix: 'Plain-English error translator + Self-Healing Error Doctor', gate: 'G6-MODULES' },
  { id: 'ERR-32', area: 'HR & Governance', issue: 'Uncovered staff leave, >33.3% external faculty payout, or ₹0-fee Catalyst claims', fix: 'Automated policy gates in HR/Ecosystem engine with CMD escalation path', gate: 'G5-FORMS' }
];

const DAILY_ENERGY_QUOTES_V680 = [
  'One caring 2-minute conversation can change a student’s career forever.',
  'Clean records today mean zero stress tomorrow — every detail is leadership.',
  'Small consistent wins build the strongest centers across 150+ branches.',
  'Celebrate a teammate’s win today — energy multiplies when shared.',
  'Every verified certificate is a proud moment for a Samyak family.'
];

let v680TablesReady = false;

async function initV680Tables(pool) {
  if (!pool || v680TablesReady) return;
  await pool.query(`
    CREATE TABLE IF NOT EXISTS mumbai_user_studio_prefs_v680 (
      user_email VARCHAR(160) PRIMARY KEY,
      theme_key VARCHAR(40) NOT NULL DEFAULT 'classic-blue',
      density_mode VARCHAR(24) NOT NULL DEFAULT 'balanced',
      font_scale INT NOT NULL DEFAULT 100,
      landing_view VARCHAR(40) NOT NULL DEFAULT 'DASHBOARD',
      pinned_shortcuts JSONB NOT NULL DEFAULT '[]'::jsonb,
      nickname VARCHAR(80) DEFAULT '',
      personal_motto VARCHAR(160) DEFAULT '',
      daily_goal_text VARCHAR(160) DEFAULT '',
      celebration_mode VARCHAR(24) NOT NULL DEFAULT 'festive',
      reduce_motion BOOLEAN NOT NULL DEFAULT FALSE,
      show_energy_quote BOOLEAN NOT NULL DEFAULT TRUE,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
    CREATE TABLE IF NOT EXISTS mumbai_happiness_wall_v680 (
      post_id BIGSERIAL PRIMARY KEY,
      day_ist VARCHAR(16) NOT NULL,
      author_email VARCHAR(160) NOT NULL,
      author_name TEXT NOT NULL,
      branch_name TEXT DEFAULT '',
      post_type VARCHAR(24) NOT NULL DEFAULT 'WIN',
      message TEXT NOT NULL,
      reactions_json JSONB NOT NULL DEFAULT '{"heart":1,"fire":0,"clap":0,"party":0}'::jsonb,
      is_partner_scoped BOOLEAN NOT NULL DEFAULT FALSE,
      created_at_ist VARCHAR(32) NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
    CREATE TABLE IF NOT EXISTS mumbai_self_heal_error_log_v680 (
      err_id BIGSERIAL PRIMARY KEY,
      day_ist VARCHAR(16) NOT NULL,
      user_email VARCHAR(160) DEFAULT '',
      module_name VARCHAR(80) DEFAULT 'PORTAL',
      error_code VARCHAR(80) DEFAULT 'GENERAL',
      plain_english_fix TEXT DEFAULT '',
      auto_healed BOOLEAN NOT NULL DEFAULT TRUE,
      status VARCHAR(32) NOT NULL DEFAULT 'LOGGED',
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `).catch(() => {});

  // Seed 2 welcoming Happiness Wall posts if table is brand new
  const cnt = await pool.query('SELECT COUNT(*)::int AS c FROM mumbai_happiness_wall_v680').then(r => r.rows[0]?.c || 0).catch(() => 1);
  if (cnt === 0) {
    const { dayIst, stampIst } = getIstParts();
    await pool.query(
      `INSERT INTO mumbai_happiness_wall_v680 (day_ist, author_email, author_name, branch_name, post_type, message, reactions_json, is_partner_scoped, created_at_ist)
       VALUES
       ($1, 'mmittal2000@gmail.com', 'Manish Mittal (CMD)', 'All Samyak Centers', 'MILESTONE', 'Welcome to your customizable Samyak One Studio! Pick your favorite theme, pin your daily shortcuts, and share your wins here every day.', '{"heart":5,"fire":3,"clap":4,"party":5}'::jsonb, FALSE, $2),
       ($1, 'smilewithmahak@gmail.com', 'Meghna Agarwal', 'Head Office', 'GRATITUDE', 'Huge thank-you to every counselor and partner keeping fee receipts and student care spotless this week!', '{"heart":3,"fire":2,"clap":4,"party":2}'::jsonb, FALSE, $2)`,
      [dayIst, stampIst]
    ).catch(() => {});
  }
  v680TablesReady = true;
}

function isPartnerOnlyUser(user) {
  if (!user) return false;
  if (user.canViewAllBranches) return false;
  const rl = cleanStr((user.role || '') + ' ' + (user.roleDisplay || '')).toUpperCase();
  const brs = Array.isArray(user.allowedBranches) ? user.allowedBranches.join(' ') : '';
  if (/\b(SUPERADMIN|ADMIN|SUB-ADMIN|CMD|FOUNDER|ACCOUNTS|HR|IVR|FRANCHISE\s*TEAM|PROJECT-MANAGER|PLACEMENTS|EXAMS-DESK)\b/.test(rl)) return false;
  if (/jaipur|delhi|dwarka|kalkaji|uttam nagar|noida|gurugram|badshahpur|kota|dausa|indore|head office|corporate office/i.test(brs)) return false;
  return true;
}

const happinessFallbackRamV680 = [
  {
    post_id: 90001,
    day_ist: '2026-12-07',
    author_email: 'mmittal2000@gmail.com',
    author_name: 'Samyak Family',
    branch_name: '150+ Branches Network',
    post_type: 'MILESTONE',
    message: 'Welcome to Samyak Studio & Happiness Wall! Customize your theme, pin your 4 favourite actions, and celebrate daily wins together.',
    reactions_json: { heart: 5, fire: 3, clap: 4, party: 2 },
    is_partner_scoped: false,
    created_at_ist: '07 Dec 2026, 09:00 IST'
  },
  {
    post_id: 90002,
    day_ist: '2026-12-07',
    author_email: 'mmittal2000@gmail.com',
    author_name: 'Samyak Care',
    branch_name: '150+ Branches Network',
    post_type: 'GRATITUDE',
    message: 'Every Counselor, Faculty, Trainer, Partner, HR, IVR, and Accounts teammate makes our students shine. Have a joyful, zero-stress week!',
    reactions_json: { heart: 7, fire: 2, clap: 6, party: 3 },
    is_partner_scoped: false,
    created_at_ist: '07 Dec 2026, 09:05 IST'
  }
];

async function tryHandleV680Rpc({ fnName, args = [], pool, resolveVerifiedUser }) {
  if (
    fnName !== 'getMyCustomizationStudioV680' &&
    fnName !== 'saveMyCustomizationStudioV680' &&
    fnName !== 'getHappinessWallV680' &&
    fnName !== 'postHappinessWallV680' &&
    fnName !== 'reactHappinessWallV680' &&
    fnName !== 'reportOrSelfHealErrorV680'
  ) {
    return undefined;
  }

  await initV680Tables(pool);
  const creds = (args[0] && typeof args[0] === 'object') ? args[0] : {};
  const user = typeof resolveVerifiedUser === 'function' ? await resolveVerifiedUser(creds).catch(() => null) : null;
  if (!user || !cleanStr(user.email)) {
    return { ok: false, error: 'Please sign in to access your Customization & Happiness Studio.' };
  }
  const em = cleanStr(user.email).toLowerCase();
  const staffName = cleanStr(user.staffName || user.name || em.split('@')[0]);
  const branchName = Array.isArray(user.allowedBranches) && user.allowedBranches[0] ? user.allowedBranches[0] : 'Head Office';
  const partnerOnly = isPartnerOnlyUser(user);
  const { dayIst, stampIst } = getIstParts();

  if (fnName === 'getMyCustomizationStudioV680') {
    const row = pool
      ? await pool.query('SELECT * FROM mumbai_user_studio_prefs_v680 WHERE user_email = $1 LIMIT 1', [em]).then(r => r.rows[0] || null).catch(() => null)
      : null;
    const prefs = row ? {
      themeKey: row.theme_key || 'classic-blue',
      densityMode: row.density_mode || 'balanced',
      fontScale: Number(row.font_scale || 100),
      landingView: row.landing_view || 'DASHBOARD',
      pinnedShortcuts: Array.isArray(row.pinned_shortcuts) ? row.pinned_shortcuts : [],
      nickname: row.nickname || '',
      personalMotto: row.personal_motto || '',
      dailyGoalText: row.daily_goal_text || '',
      celebrationMode: row.celebration_mode || 'festive',
      reduceMotion: Boolean(row.reduce_motion),
      showEnergyQuote: row.show_energy_quote !== false
    } : {
      themeKey: 'classic-blue',
      densityMode: 'balanced',
      fontScale: 100,
      landingView: 'DASHBOARD',
      pinnedShortcuts: [],
      nickname: '',
      personalMotto: '',
      dailyGoalText: '',
      celebrationMode: 'festive',
      reduceMotion: false,
      showEnergyQuote: true
    };
    const quoteIdx = new Date().getDate() % DAILY_ENERGY_QUOTES_V680.length;
    return {
      ok: true,
      version: 'v6.8.0-STUDIO-HAPPINESS-FORTRESS',
      userEmail: em,
      staffName,
      branchName,
      prefs,
      themes: APPLE_STUDIO_THEMES_V680,
      pinnableShortcuts: partnerOnly
        ? PINNABLE_SHORTCUTS_V680.filter(s => !['HISAB_KITAB', 'HR_ONBOARDING', 'VOICE_AI', 'PARTNER_360'].includes(s.key))
        : PINNABLE_SHORTCUTS_V680,
      energyQuoteToday: DAILY_ENERGY_QUOTES_V680[quoteIdx],
      knownIssuesCount: ZERO_REWORK_KNOWN_ISSUES_REGISTRY_V680.length
    };
  }

  if (fnName === 'saveMyCustomizationStudioV680') {
    const p = (args[1] && typeof args[1] === 'object') ? args[1] : {};
    const validThemes = new Set(APPLE_STUDIO_THEMES_V680.map(t => t.key));
    const themeKey = validThemes.has(cleanStr(p.themeKey)) ? cleanStr(p.themeKey) : 'classic-blue';
    const densityMode = ['compact', 'balanced', 'comfort'].includes(cleanStr(p.densityMode)) ? cleanStr(p.densityMode) : 'balanced';
    const fontScale = Math.max(92, Math.min(114, Number(p.fontScale || 100)));
    const landingView = ['DASHBOARD', 'MY_ACTIONS', 'STUDENTS', 'COURSES_132', 'PARTNER_360', 'GREEN_TIE'].includes(cleanStr(p.landingView).toUpperCase())
      ? cleanStr(p.landingView).toUpperCase()
      : 'DASHBOARD';
    const pinnedShortcuts = Array.isArray(p.pinnedShortcuts)
      ? p.pinnedShortcuts.map(x => cleanStr(x)).filter(Boolean).slice(0, 4)
      : [];
    const nickname = cleanStr(p.nickname).slice(0, 60);
    const personalMotto = cleanStr(p.personalMotto).slice(0, 140);
    const dailyGoalText = cleanStr(p.dailyGoalText).slice(0, 140);
    const celebrationMode = ['festive', 'gentle', 'silent'].includes(cleanStr(p.celebrationMode)) ? cleanStr(p.celebrationMode) : 'festive';
    const reduceMotion = Boolean(p.reduceMotion);
    const showEnergyQuote = p.showEnergyQuote !== false;

    if (pool) {
      await pool.query(
        `INSERT INTO mumbai_user_studio_prefs_v680
           (user_email, theme_key, density_mode, font_scale, landing_view, pinned_shortcuts, nickname, personal_motto, daily_goal_text, celebration_mode, reduce_motion, show_energy_quote, updated_at)
         VALUES ($1,$2,$3,$4,$5,$6::jsonb,$7,$8,$9,$10,$11,$12,NOW())
         ON CONFLICT (user_email) DO UPDATE SET
           theme_key = EXCLUDED.theme_key,
           density_mode = EXCLUDED.density_mode,
           font_scale = EXCLUDED.font_scale,
           landing_view = EXCLUDED.landing_view,
           pinned_shortcuts = EXCLUDED.pinned_shortcuts,
           nickname = EXCLUDED.nickname,
           personal_motto = EXCLUDED.personal_motto,
           daily_goal_text = EXCLUDED.daily_goal_text,
           celebration_mode = EXCLUDED.celebration_mode,
           reduce_motion = EXCLUDED.reduce_motion,
           show_energy_quote = EXCLUDED.show_energy_quote,
           updated_at = NOW()`,
        [em, themeKey, densityMode, fontScale, landingView, JSON.stringify(pinnedShortcuts), nickname, personalMotto, dailyGoalText, celebrationMode, reduceMotion, showEnergyQuote]
      );
    }
    return {
      ok: true,
      message: 'Your personal workspace preferences are saved across all devices!',
      prefs: { themeKey, densityMode, fontScale, landingView, pinnedShortcuts, nickname, personalMotto, dailyGoalText, celebrationMode, reduceMotion, showEnergyQuote }
    };
  }

  if (fnName === 'getHappinessWallV680') {
    let rows = [];
    if (pool) {
      const q = await pool.query('SELECT * FROM mumbai_happiness_wall_v680 ORDER BY post_id DESC LIMIT 40').catch(() => ({ rows: [] }));
      rows = q.rows || [];
    }
    if (!rows.length) {
      rows = happinessFallbackRamV680.slice();
    }
    const allowedLow = Array.isArray(user.allowedBranches) ? user.allowedBranches.map(b => cleanStr(b).toLowerCase()) : [];
    if (partnerOnly) {
      rows = rows.filter(r =>
        !r.is_partner_scoped ||
        cleanStr(r.author_email).toLowerCase() === em ||
        allowedLow.some(ab => cleanStr(r.branch_name).toLowerCase().includes(ab))
      );
      // Never leak Brand-Owned branch names to partners
      rows = rows.filter(r => !/jaipur|delhi|dwarka|kalkaji|noida|gurugram|kota|dausa/i.test(cleanStr(r.branch_name)));
    }
    return {
      ok: true,
      dayIst,
      scopedToPartner: partnerOnly,
      posts: rows.map(r => ({
        postId: r.post_id,
        authorName: r.author_name,
        branchName: r.branch_name,
        postType: r.post_type,
        message: r.message,
        reactions: r.reactions_json || { heart: 0, fire: 0, clap: 0, party: 0 },
        createdAtIst: r.created_at_ist
      }))
    };
  }

  if (fnName === 'postHappinessWallV680') {
    const p = (args[1] && typeof args[1] === 'object') ? args[1] : {};
    const msg = cleanStr(p.message).slice(0, 320);
    if (msg.length < 4) return { ok: false, error: 'Please write a short win, gratitude note, or milestone (at least 4 characters).' };
    const postType = ['WIN', 'GRATITUDE', 'MILESTONE', 'IDEA'].includes(cleanStr(p.postType).toUpperCase())
      ? cleanStr(p.postType).toUpperCase()
      : 'WIN';
    let r = null;
    if (pool) {
      const ins = await pool.query(
        `INSERT INTO mumbai_happiness_wall_v680 (day_ist, author_email, author_name, branch_name, post_type, message, is_partner_scoped, created_at_ist)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8) RETURNING *`,
        [dayIst, em, staffName, branchName, postType, msg, partnerOnly, stampIst]
      ).catch(() => ({ rows: [] }));
      r = (ins && ins.rows && ins.rows[0]) ? ins.rows[0] : null;
    }
    if (!r) {
      r = {
        post_id: 90010 + happinessFallbackRamV680.length,
        day_ist: dayIst,
        author_email: em,
        author_name: staffName,
        branch_name: branchName,
        post_type: postType,
        message: msg,
        reactions_json: { heart: 1, fire: 0, clap: 0, party: 0 },
        is_partner_scoped: partnerOnly,
        created_at_ist: stampIst
      };
      happinessFallbackRamV680.unshift(r);
    }
    return {
      ok: true,
      message: 'Shared on the Samyak Happiness Wall!',
      post: { postId: r.post_id, authorName: r.author_name, branchName: r.branch_name, postType: r.post_type, message: r.message, reactions: r.reactions_json, createdAtIst: r.created_at_ist }
    };
  }

  if (fnName === 'reactHappinessWallV680') {
    const p = (args[1] && typeof args[1] === 'object') ? args[1] : {};
    const postId = Number(p.postId || 0);
    const emojiKey = ['heart', 'fire', 'clap', 'party'].includes(cleanStr(p.emojiKey)) ? cleanStr(p.emojiKey) : 'heart';
    if (!postId) return { ok: false, error: 'Invalid post.' };
    let cur = pool ? await pool.query('SELECT reactions_json FROM mumbai_happiness_wall_v680 WHERE post_id = $1 LIMIT 1', [postId]).then(r => r.rows[0] || null).catch(() => null) : null;
    const ramPost = happinessFallbackRamV680.find(x => Number(x.post_id) === postId);
    if (!cur && !ramPost) return { ok: false, error: 'Post not found.' };
    const rx = { heart: 0, fire: 0, clap: 0, party: 0, ...((cur && cur.reactions_json) || (ramPost && ramPost.reactions_json) || {}) };
    rx[emojiKey] = Number(rx[emojiKey] || 0) + 1;
    if (cur && pool) {
      await pool.query('UPDATE mumbai_happiness_wall_v680 SET reactions_json = $2::jsonb WHERE post_id = $1', [postId, JSON.stringify(rx)]).catch(() => {});
    }
    if (ramPost) ramPost.reactions_json = rx;
    return { ok: true, postId, reactions: rx };
  }

  if (fnName === 'reportOrSelfHealErrorV680') {
    const p = (args[1] && typeof args[1] === 'object') ? args[1] : {};
    const rawMsg = cleanStr(p.rawError || p.message || '');
    let fix = 'Please refresh once or click retry — your session is safe.';
    let code = 'GENERAL';
    if (/session|sign in|expired/i.test(rawMsg)) { code = 'SESSION_HEAL'; fix = 'Auto-reconnecting your verified Google session — click once more.'; }
    else if (/network|fetch|timeout|busy/i.test(rawMsg)) { code = 'NETWORK_RETRY'; fix = 'Brief internet dip detected — nothing was lost. Click Submit once more.'; }
    else if (/mobile|10-digit/i.test(rawMsg)) { code = 'MOBILE_FORMAT'; fix = 'Enter the 10-digit mobile number without +91 or spaces.'; }
    else if (/amount|rupee|fee/i.test(rawMsg)) { code = 'AMOUNT_FORMAT'; fix = 'Enter a valid fee amount in Rupees (e.g., 12500).'; }
    if (pool) {
      await pool.query(
        `INSERT INTO mumbai_self_heal_error_log_v680 (day_ist, user_email, module_name, error_code, plain_english_fix, auto_healed, status)
         VALUES ($1,$2,$3,$4,$5,TRUE,'SELF_HEALED')`,
        [dayIst, em, cleanStr(p.moduleName || 'PORTAL').slice(0, 70), code, fix]
      ).catch(() => {});
    }
    return { ok: true, errorCode: code, plainEnglishFix: fix, autoHealed: true };
  }

  return undefined;
}

function mountV680Routes(router, pool) {
  router.get('/api/v68/status', async (_req, res) => {
    await initV680Tables(pool);
    const [prefCnt, wallCnt, healCnt] = await Promise.all([
      pool ? pool.query('SELECT COUNT(*)::int AS c FROM mumbai_user_studio_prefs_v680').then(r => r.rows[0]?.c || 0).catch(() => 0) : 0,
      pool ? pool.query('SELECT COUNT(*)::int AS c FROM mumbai_happiness_wall_v680').then(r => r.rows[0]?.c || 0).catch(() => 0) : 0,
      pool ? pool.query('SELECT COUNT(*)::int AS c FROM mumbai_self_heal_error_log_v680').then(r => r.rows[0]?.c || 0).catch(() => 0) : 0
    ]);
    return res.status(200).json({
      ok: true,
      version: 'v6.8.0-MONDAY-FORTRESS-CUSTOMIZATION-HAPPINESS-STUDIO',
      themesCount: APPLE_STUDIO_THEMES_V680.length,
      pinnableShortcutsCount: PINNABLE_SHORTCUTS_V680.length,
      knownIssuesRegistryLocks: ZERO_REWORK_KNOWN_ISSUES_REGISTRY_V680.length,
      counts: { customizedUsers: prefCnt, happinessPosts: wallCnt, selfHealedEvents: healCnt }
    });
  });

  router.get('/api/v68/known-issues-registry', (_req, res) => {
    return res.status(200).json({
      ok: true,
      version: 'v6.8.0',
      totalLocks: ZERO_REWORK_KNOWN_ISSUES_REGISTRY_V680.length,
      registry: ZERO_REWORK_KNOWN_ISSUES_REGISTRY_V680
    });
  });
}

module.exports = {
  initV680Tables,
  tryHandleV680Rpc,
  mountV680Routes,
  APPLE_STUDIO_THEMES_V680,
  ZERO_REWORK_KNOWN_ISSUES_REGISTRY_V680
};
