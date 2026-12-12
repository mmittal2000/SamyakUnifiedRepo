/**
 * ============================================================================
 * SAMYAK ONE PORTAL v23.6.0 — MODULAR-ONLY "FEES" & "PDF" TABS + CMD PRIVATE PRINT BOOK
 * (132 PURE MODULAR 4-PAGE COURSE & DIPLOMA PDFS FOR STAFF/WEB + SILENT OWNER PRINT BOOK)
 * ----------------------------------------------------------------------------
 * HOW TO UPDATE IN SAMYAK ONE PORTAL (TAKES 20 SECONDS — ZERO RISK TO OTHER FILES):
 *   1. Open Samyak One Portal Apps Script -> click file "DynamicCourseBrochuresV234"
 *      (File #47; or click "+" -> "Script" -> name "DynamicCourseBrochuresV234" if new)
 *   2. Press Ctrl+A -> Paste this entire file -> Press Ctrl+S (Save)
 *   3. In the top toolbar dropdown, select:
 *        RUN_ONCE_ACTIVATE_DYNAMIC_BROCHURES_V234
 *      and click Run (activates in-place Google Drive PDF updates & hourly sync)
 *   4. Click Deploy (top-right) -> Manage deployments -> Edit (pencil) ->
 *      Version: New version -> Deploy
 * ----------------------------------------------------------------------------
 * VISIBILITY & ACCESS ARCHITECTURE (v23.6.0-MODULAR-CMD-PRIVATE):
 *   1. Modular-Only Across All Staff, Counselors, Sheets & Website:
 *      - Every regular course, PLUS combo, Govt/University program, and 1-Year
 *        Diploma resolves strictly to its own 4-page modular PDF in
 *        Modular_Course_Brochures_132 (1BO0puw6U63bGaiWOaIBFDlDgDmD7peDE).
 *      - Zero multi-course Stream Bunch links and zero All-Courses Master Book
 *        links appear anywhere on Counselor UI, Expanded Fees cards, or Website JSON.
 *   2. Silent in Google Drive + Strict Owner-Only Private Access:
 *      - The 130-Page All-Courses Print Folder Master Book stays silently in Drive
 *        and is server-gated exclusively to mmittal2000@gmail.com (when NOT in
 *        downward View As impersonation).
 * ============================================================================
 */

var SMYK_V234_BROCHURE_CONFIG_ = {
  VERSION: 'v23.6.0-MODULAR-CMD-PRIVATE',
  SMART_SHEET_ID: '1iekh2TzXK7b1MWh3PpyiuJjWcjNbaDN0J5pTI_2U6N4',
  LEGACY_FEES_SHEET_ID: '1Z7sTQTXL5eCweAXE1kEYQFBPxrplJDQ3B-h2zjRgI24',
  MODULAR_FOLDER_ID: '1BO0puw6U63bGaiWOaIBFDlDgDmD7peDE',
  OWNER_PRIVATE_MASTER_BOOK_ID: '1tkRstX4s3i-s6Iwz9A3t7TRs5qIB2PLQ',
  OWNER_CMD_EMAIL: 'mmittal2000@gmail.com',
  WEBSITE_BASE: 'https://samyak-web--samyak-2027-website.asia-east1.hosted.app',
  VERIFY_URL: 'https://samyakinfotech.com/verify-certificate/',
  STUDENT_HELPLINE: '9.105.106.105',
  CACHE_CAT_KEY: 'SMYK_SMART_CAT_V2360',
  CACHE_MANIFEST_KEY: 'SMYK_BROCHURE_MANIFEST_V2360',
  HASH_PROP_KEY: 'SMYK_BROCHURE_ROW_HASHES_V234'
};

var SMYK_V234_COURSE_DRIVE_IDS_ = {
  "ADCA": "14ATZ3SIsnqKyizlhzscCmxqSDRUW4mI3",
  "ADCE": "1dIjx_I05sknoUNIILAPtKeXrCfBiZypD",
  "ADCHN": "16lxv0fC9PyFytukEOqBhKe4oKQr8cDfv",
  "ADDA": "1QWq__hdqI6mHlbHthRE9pVUu0FqvHWcc",
  "ADDA-PLUS": "1YUo73IXGuawwqYYfd0buKLNDcvJYXDYx",
  "ADEH": "1NEa-s1jC3V7VnE416QyJvh1UvOyTG8Xb",
  "ADGD": "15evIu-cx0eR3Gvx7nxRppamUHd4Kpjk6",
  "ADHRM": "1qsHw1GBhBRT33P16-jUjyTHeEB5tEhiE",
  "ADID": "15dom-YjiZA1A_OAP891TvGlRGLdwjwhw",
  "ADJD": "1c06ONXbm9K7U56Lp8ZxHVhLobFhhTUot",
  "ADSMS": "1JH9-nLFbfPT1CbFqTzcKsB1UFovlDCrY",
  "ADWDD": "1bTni1W6o-8kbfbIGWAfbislMdPlshX3t",
  "APDS": "18YjJx4OLeUAr78x-WA3AQVSx4SCGAXWk",
  "DAFA": "1t7nhOWWI-eFOZkU2Wec4W9QceJ3DU2GC",
  "DAM 3D": "1Akz6ypdLda1_JAf3yVori58FGHx1NZCH",
  "MDGAI": "17nb8IR0-oZGDwZ99noav4fp-0mP3K6U6",
  "MPDM": "1R2nGCSXoACpnGD9X-4LW_aKtDkRrdMYz",
  "SMYK-020": "1WL9yUYQ2qdx33UV5MiONPBGwYfCwvPNL",
  "SMYK-021": "1hm6qSmwXv4EgFVikpXcWqZ41mJ5qYZWi",
  "SMYK-021-PLUS": "1eKvs7hgv7XW05xymZr_j78ZhGo9onW5l",
  "SMYK-022": "1RSPPmWk083rc9UbUwRwmdLJeAoTIu7c6",
  "SMYK-024": "1MXyN0eTx3TcldqhGPAQyTz9TEPojox__",
  "SMYK-025": "1azJjcXGpQpg2ulhlCp_DjBOo5qftIn6Z",
  "SMYK-026": "1jIRsop9n0ReoJ3XUGoLA_QlZbHNQxSiT",
  "SMYK-027": "1SL6MVT8jN-9oWMRoOyVrli_jOrcNSVBq",
  "SMYK-028": "14Te5XbmKSQbhgvfKKTFyuccIGqGNZkK4",
  "SMYK-028-PLUS": "19WStTTqD8-6yQVGsARICElL6aPEdKLhl",
  "SMYK-029": "1A4-zETj30JqN_n_48I67DYVOdGoYjseT",
  "SMYK-029-PLUS": "1p6lRbeMfr4SVqD4Qgn1WjgzPJlDyEI2Q",
  "SMYK-030": "1rrgVEYKHZEsutJGDH6hfy3hMo0O_wWEk",
  "SMYK-031": "1JbHj1LP1VLI7ca7fcXV-BMnudKkApw5l",
  "SMYK-034": "1LJIAMwMg-UPusNCkPZ-9GJZCq5HgNiSf",
  "SMYK-034-PLUS": "1O0v_U5_VU7DLYj70aYkFi61tHrgI3iOG",
  "SMYK-035": "1QFmFdr4_YIXLbYNyNJo2uwOmHSOa1fij",
  "SMYK-036": "16plF4VtkJjWakXJEftu83D-eBZ2arzwA",
  "SMYK-038": "1mYiFxgy_tTqWcYpanKtXX3NYQFIqVEE9",
  "SMYK-039": "14a2qZ4wbWimU3l6162OGHKpOxyDl_zWN",
  "SMYK-040": "1dWdDSNkCOFBOJgX-ixzGNH3L8PjSVlD5",
  "SMYK-042": "1Jx2Q3EVFJdi8fz5QNCe-rvhFcyh7zFc8",
  "SMYK-042-PLUS": "1hPETnbv2lUu6K2jn4MTmqQdS01Xh4KtI",
  "SMYK-043": "1Se8RCtAfk5d4QH6djPAC0ZFuTTqyk2PT",
  "SMYK-043-PLUS": "1AO9S8JTW1B4zOZkAI79VMZ9--JQCh9ZZ",
  "SMYK-044": "1IIJo0Q-oHYetC1jvnqBeKF8oArFGPuMl",
  "SMYK-044-PLUS": "1YaUAx8O41Z80nAkNE2h7euqY-ycaQkkn",
  "SMYK-045": "1W3Ckh7SuB4gSbTpOEKFaCHNYn_m6jGcp",
  "SMYK-047": "1i2_bwZfNZZCgyyuEsgdg5660DFmr0bT2",
  "SMYK-047-PLUS": "1lrQpkBRJqR64t8DFQlxnJP9wEv7PrBl0",
  "SMYK-048": "1hfMl4pEjmPBA-1ZMXZTnFELpSznsItvp",
  "SMYK-049": "1JShXeO0AuJlghDOqTQBb1oxWsKBGFG8i",
  "SMYK-050": "1YYmKr3pKkqfGN4xLLO8jDWpj3XyIqgBd",
  "SMYK-051": "16qn3j_PTbGNUZOc1dyh-rCp0Pa5WcPKl",
  "SMYK-053": "1hWgLcFiwhQ0osJOMgMaxGoulsMjGTpy1",
  "SMYK-057": "1YcaBjSjcL9FMasECQc55MIRZO8wSGXrH",
  "SMYK-058": "1A4k8z-Mma6JE1J9raduDbVun9ViNqTVg",
  "SMYK-062": "1PqMvFzzFnvfLCtR-POFIEABkqE0PkqiL",
  "SMYK-063": "134NusoB8snri2e88ggbOb0EpRLdjjL-w",
  "SMYK-064": "1kIYAOzy0ZvsdTKpRkcgJLvAF0MCskKCi",
  "SMYK-065": "1wUTcAdye1gJXB8dbbwFcrwci9p2EX1GK",
  "SMYK-066": "1Moroxz2iDP80vV96Emjc8Zda6dFgL-of",
  "SMYK-068": "1xaECA0z_m6uRNKc_dif7QSpfNOjcLqnx",
  "SMYK-068-PLUS": "13o_U6noYEsHQFnNsioP0I0GrQc4O3sqq",
  "SMYK-070": "1BH3-Vl76JzPC86lwgJ3NsEM-xaBM5-Js",
  "SMYK-072": "1cuRzzaVLJ3tIgop69S9VejXWJ9qwqFOq",
  "SMYK-073": "1CYEdqu7rKUJNV_ufIx3ChFJZuRbv78by",
  "SMYK-074": "1fDcuVzuJUz24sMc84466u1Ymhq5PZi2H",
  "SMYK-075": "1E2X-rqbZ9nwq4F46_EzTu2DRgJtYFCgB",
  "SMYK-076": "1z7RnIPSZUkODi4nUg5nvufFLdc2ofxVH",
  "SMYK-076-PLUS": "1A8oIRsfYKiuxl95ttB2V6aS410j8qhWT",
  "SMYK-078": "1ER0_TWzWa9N_5J1vgSnxY29m-0WeUXaQ",
  "SMYK-084": "1fju4yNumc_cq0YRBlSZ7SI1o-7hQgO8O",
  "SMYK-085": "1ci1SG8WN5SH-raFCuEGItqzubg4froEM",
  "SMYK-086": "14hspRclBGn_HaDiGoml6JMKxAcItqsdr",
  "SMYK-087": "1u3_9B6UmoGj6XnmrXrBNtU28_BxQIYCg",
  "SMYK-088": "1a_qvGFM9TBtg-k0v4MivfxFT87mFb7T_",
  "SMYK-089": "1S5NjwKcnnQqvsiOdnRNBmMsvd3RZelKv",
  "SMYK-090": "1-1S8k0tp9PdMziENYOAR7oNGqzu8MPPe",
  "SMYK-091": "1jawQ-hLhPK57871CbeSF12RutzYAEUhF",
  "SMYK-092": "126aKaVgu5L7DnK5X0HP8TO2iMk-Pr4C1",
  "SMYK-093": "1jpx4ET_FTFy2Ap5hnpo8tKNsY_rq95TU",
  "SMYK-094": "1PnHDmtdVSs12tANDXT1IMUIK8H-uB_Z0",
  "SMYK-095": "1EOxCA96xQYYtS0i6O2PxOiiFw8erM6Bm",
  "SMYK-096": "1d_9AL8YKkSzOkLrSolYTg8OjM3l2gY-g",
  "SMYK-097": "1Mv-PQhew-hS9NK23XPEzMbTbXcdcgh7o",
  "SMYK-098": "1VD59BXb8h8DOA5HWVx8EdWqXafunryks",
  "SMYK-099": "1keKUnZc7Gbv5XQffZELuIPBPmJehVtbl",
  "SMYK-100": "1mfcO5BK1VRh6Il0fypzMZXJm77rMA2Fs",
  "SMYK-101": "11w-xG_rP5ZfNYoc-p4dttXJxFny9ULF3",
  "SMYK-107": "1LCApy1MGy3LqE3Bp966FKfhOzGHo_y1w",
  "SMYK-107-PLUS": "1JCYhc59WElXB3rsw3W8JnF750h36FQLk",
  "SMYK-108": "1uhYTJobWrqa2gnms9bZfHdVTc8Ef6RO_",
  "SMYK-109": "1WRRd6DkIqsR6mXhAbBex2cELKN6AJWFg",
  "SMYK-110-PLUS": "1UNWs07PR6GvypskSgt9BreffAvcU7Csn",
  "SMYK-111": "17m5Kn09kjoio8tIT5FgNu4geEDxW_ZCo",
  "SMYK-112": "1H0MOD1tNGqNYweb36kAkMIpZmtfGG2UY",
  "SMYK-112-PLUS": "1-jUC6HF6Tfnn8keItFKEDPhbsFfuwRUH",
  "SMYK-116": "19OG99TKNa6p9CIu90K-a6xenOzS5rWD7",
  "SMYK-118": "1f0UoR2bI-eHys_SDp5Fmx_YZdJaszbR1",
  "SMYK-119": "1AhcLOvKHD425FQH2PmYL4H_4Q0OdIweB",
  "SMYK-124": "16zxtxkyNNSEZY_BdHAGJz6dseWC3Xngi",
  "SMYK-124-PLUS": "1UidrEmqta1sp79FF7tfcBRm_aD2RM9Vb",
  "SMYK-125": "1JqEUSsTEKvOMBmhA6nvF_bnLMXvMn13p",
  "SMYK-126": "1IvVP4ouxOEZclq0bTkuOrUO5hsEqervA",
  "SMYK-126-PLUS": "1Tp2e0JLcNTdEkJ0i_1yJecTYt7hi5jdZ",
  "SMYK-144": "1xnHlv0O0qxNHqdUUrVZiSgPQFF_uJZrH",
  "SMYK-151": "1WRh3WuUegKgxRjdVKbpS-oqdH3ZJdneT",
  "SMYK-152": "1jZoRE3TzSsdfVoNO4KCiU1_RjXA7-rrK",
  "SMYK-153": "1Eg5lDYZytRLKZkCgySr2TYMkB6eErNV1",
  "SMYK-154": "1P7AFvSBYARJ3OkNlWYgLzF0OsBefxTWz",
  "SMYK-156": "10UJSMNfy7qkuGc4-daAetJmQffO5p3-R",
  "SMYK-163": "1fdLtIBywI5if4C_eeCL5xABHDtPj-Ss4",
  "SMYK-171": "1sBKbDUIjTgUNnS3sU0mdpL-vmQuxpkUA",
  "SMYK-190": "1iK4gsWCdJp8OzodY21nqSwzw8zQ7KoZJ",
  "SMYK-221": "1bG6k4OPNplZa6cRVA2G9npF3IE6AcA-l",
  "SMYK-223": "1a1falGOMsmrrr0K2xxIglDuj5Kr8ZV33",
  "SMYK-231": "1Jf98V1eIJK5NMZVBq372_j7u-iebgapU",
  "SMYK-235": "1plQUd6FIRpjBlaOmxWAFDPfLXPREc8xp",
  "SMYK-236": "1LvD-FViM_dYKJHlAd83LzaOmXGSgJSoK",
  "SMYK-237": "1wSq5GYm3oOTjEW-nghU7rzgsdhTL6j1n",
  "SMYK-238": "1VSSFC71v1fvRZLbgpetS5lCN4bU69pYl",
  "SMYK-239": "14myXBMGlhmAV9ByLXitdzMw8If7pVOf6",
  "SMYK-240": "1Ty0Cxdxhz6HUds3SiIN9CZc1rzmGEHt9",
  "SMYK-241": "1RAMuVHa1k8y6KTxbhSFpXhRYjXc_nNBq",
  "SMYK-243": "1DjBKJoU4qTKUx26XJbElzpKWKBInrVi1",
  "SMYK-245": "11IqfTeJNqWmtH2l4S9orv0EyeQYkIMgJ",
  "SMYK-246": "1I3K0MqjDSh8yOF68_yl8SVvVEBsfhGeK",
  "SMYK-248": "1ERKbL7uaxFTmbHVGG4ErfAOlSYui8-ea",
  "SMYK-253": "1nTrhJAF7bZw8PDWvw4aBPQPMv9heImkQ",
  "UNI-V02": "1hjI4Jp7jaaATN1DulHShwDvNL0CLvEZU",
  "UNI-V03": "1mwWJOqW24vGOdbua7MOEQ449sd6Yolpl",
  "UNI-V04": "11K6q9TzmaImzr7x_7eLBoK3oRUOvmMwN",
  "UNI-V05": "1_EBNtjhm0zLu_9d2j_Sr8uYvls2sQ1Xs",
  "UNI-V06": "14YBLaJPydQTTaf-sptK8TuR9_Twepi-A"
};

function smyk234DriveViewUrl_(fid) {
  var id = String(fid || '').trim();
  return id ? ('https://drive.google.com/file/d/' + id + '/view') : '';
}

function smyk234DrivePreviewUrl_(fid) {
  var id = String(fid || '').trim();
  return id ? ('https://drive.google.com/file/d/' + id + '/preview') : '';
}

function smyk234DriveDownloadUrl_(fid) {
  var id = String(fid || '').trim();
  return id ? ('https://drive.google.com/uc?export=download&id=' + id) : '';
}

function smyk234ExtractDriveFileId_(rawUrlOrFormula) {
  var s = String(rawUrlOrFormula || '').trim();
  if (!s) return '';
  var m1 = s.match(/\/file\/d\/([A-Za-z0-9_-]{20,})/);
  if (m1 && m1[1]) return m1[1];
  var m2 = s.match(/[?&]id=([A-Za-z0-9_-]{20,})/);
  if (m2 && m2[1]) return m2[1];
  if (/^[A-Za-z0-9_-]{25,}$/.test(s)) return s;
  return '';
}

function smyk234CleanCourseName_(rawName) {
  var s = String(rawName || '').trim();
  if (typeof cleanPureCourseTitleV229_ === 'function') {
    s = cleanPureCourseTitleV229_(s);
  }
  s = s.replace(/\r?\n[\s\S]*$/, '').replace(/\s+/g, ' ').trim();
  return s;
}

function smyk234DynamicBrochureFileName_(courseName) {
  var clean = smyk234CleanCourseName_(courseName)
    .replace(/[\/:*?"<>|]+/g, ' - ')
    .replace(/\s+/g, ' ')
    .trim();
  return (clean || 'Samyak Course') + ' — Samyak Official Brochure.pdf';
}

function smyk234EscapeHtml_(val) {
  return String(val === null || val === undefined ? '' : val)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function smyk234StripRupeePerkText_(rawText) {
  var s = String(rawText || '').trim();
  if (!s) return 'Practical Workbooks + Resume Studio + Mock Interviews + Placement Readiness';
  s = s.replace(/FREE\s+Worth\s+Rs\.?\s*[0-9,]+\s+Bonus:\s*/gi, 'Complimentary Student Kit: ');
  s = s.replace(/Worth\s+Rs\.?\s*[0-9,]+\s*FREE\*?/gi, 'Complimentary');
  s = s.replace(/\(?\u20B9?[0-9,]+\s*AI\s*(?:Tool\s*)?Lab\s*Included\)?/gi, 'AI Lab Access Included');
  s = s.replace(/Rs\.?\s*[0-9,]+/gi, '').replace(/\u20B9\s*[0-9,]+/g, '');
  s = s.replace(/\bFree\s+(?:Classroom\s+)?Demo(?:\s+Class)?\b/gi, '1-on-1 Expert Tech Consultation');
  s = s.replace(/\bDemo\s+Class(?:es)?\b/gi, '1-on-1 Expert Tech Consultation');
  return s.replace(/\s{2,}/g, ' ').trim();
}

function smyk234DefaultGlobalSettings_() {
  return {
    Brand_Name: 'Samyak Computer Classes (ISO 9001:2015 Certified)',
    Student_Helpline: '9.105.106.105',
    Campuses_Count: '150+ Branches (India & Overseas)',
    Students_Trained: '2,75,000+ Learners Skilled',
    Consultation_CTA: 'Book 1-on-1 Expert Career & Technical Team Consultation',
    Students_Placed: '85,000+ Career Placements',
    Included_Student_Kit: 'Complimentary AI Productivity & Placement Readiness Kit',
    EMI_Facility: 'Easy 0% Monthly Bank / NBFC Installment Options',
    Samyak_QR_Credential: "Samyak's Internationally Valid & QR / Website Verifiable Certificate",
    NSDC_Credential: 'NSDC Certificate — Govt. of India (Ministry of Skill Development)',
    Certificate_Verify_URL: 'https://samyakinfotech.com/verify-certificate/',
    Website_Base_URL: 'https://samyak-web--samyak-2027-website.asia-east1.hosted.app',
    Modular_Brochures_Folder_URL: 'https://drive.google.com/drive/folders/1BO0puw6U63bGaiWOaIBFDlDgDmD7peDE',
    WhatsApp_Intro_Line: 'Greetings from Samyak Computer Classes! Here is the official course brochure & syllabus for'
  };
}

function smyk234LoadGlobalSettings_(optSmartSS) {
  var cfg = smyk234DefaultGlobalSettings_();
  try {
    var ss = optSmartSS || SpreadsheetApp.openById(
      (typeof PORTAL_CONFIG !== 'undefined' && PORTAL_CONFIG.SMART_FEES_SHEET_ID) || SMYK_V234_BROCHURE_CONFIG_.SMART_SHEET_ID
    );
    var gSh = ss.getSheetByName('Brochure_Global_Settings');
    if (gSh && gSh.getLastRow() >= 2) {
      var rows = gSh.getRange(2, 1, Math.min(40, gSh.getLastRow() - 1), 2).getDisplayValues();
      for (var i = 0; i < rows.length; i++) {
        var k = String(rows[i][0] || '').trim();
        var v = String(rows[i][1] || '').trim();
        if (!k || !v) continue;
        // Never load Master Book or Master Vault URLs into general staff/public settings
        if (/Master_Folder_Book|Master_Vault_Folder/i.test(k)) continue;
        cfg[k] = v.replace(/\b(?:Free\s+)?(?:Classroom\s+)?Demo(?:\s+Class)?\b/gi, '1-on-1 Expert Tech Consultation');
      }
    }
  } catch (eGs) {}
  cfg.Student_Helpline = '9.105.106.105';
  cfg.Modular_Brochures_Folder_URL = 'https://drive.google.com/drive/folders/1BO0puw6U63bGaiWOaIBFDlDgDmD7peDE';
  return cfg;
}

/* ----------------------------------------------------------------------------
 * 1. RESOLVE PORTAL USER ROLE & STRICT OWNER/CMD PRIVATE MASTER BOOK GATE
 * ---------------------------------------------------------------------------- */
function smyk234ResolveStaffUser_(creds) {
  var u = null;
  try {
    if (typeof resolvePortalUserFromCreds_ === 'function') u = resolvePortalUserFromCreds_(creds);
    else if (typeof authenticateUser_ === 'function') u = authenticateUser_(creds);
    else if (typeof verifyPortalSession_ === 'function') u = verifyPortalSession_(creds);
  } catch (eAuth) {}
  if (!u && creds && typeof creds === 'object' && creds.email) {
    u = {
      email: String(creds.email || '').toLowerCase(),
      role: String(creds.role || ''),
      viewAsEmail: String(creds.viewAsEmail || creds.impersonateEmail || '')
    };
  }
  if (!u) {
    try {
      var actEm = String(Session.getActiveUser().getEmail() || '').trim().toLowerCase();
      if (actEm) u = { email: actEm, role: actEm === 'mmittal2000@gmail.com' ? 'CMD' : 'ADMIN' };
    } catch (eSess) {}
  }
  return u;
}

function smyk234CanManageBrochures_(userObj) {
  if (!userObj) return false;
  var em = String(userObj.email || '').trim().toLowerCase();
  var rl = String(userObj.role || userObj.portalRole || '').trim().toUpperCase();
  if (em === 'mmittal2000@gmail.com' || /@samyakinfotech\.com$/.test(em)) return true;
  if (/^(ADMIN|SUPER_ADMIN|CMD|COO|CORPORATE|HQ|DIRECTOR|MANAGER|ACADEMIC_HEAD)/.test(rl)) return true;
  if (userObj.isAdmin || userObj.isSuperAdmin || userObj.canSeeSheetLink) return true;
  return false;
}

function smyk234IsStrictOwnerCmd_(userObj, rawCreds) {
  if (rawCreds && typeof rawCreds === 'object') {
    if (rawCreds.viewAsEmail || rawCreds.impersonateEmail || rawCreds.actAsEmail) return false;
  }
  if (!userObj) return false;
  if (userObj.isImpersonating || userObj.viewAsEmail || userObj.impersonateEmail) return false;
  var realEm = String(userObj.realEmail || userObj.email || '').trim().toLowerCase();
  if (realEm !== SMYK_V234_BROCHURE_CONFIG_.OWNER_CMD_EMAIL) return false;
  try {
    var ssoEm = String(Session.getActiveUser().getEmail() || '').trim().toLowerCase();
    if (ssoEm && ssoEm !== SMYK_V234_BROCHURE_CONFIG_.OWNER_CMD_EMAIL) return false;
  } catch (eSso) {}
  return true;
}

function smyk234BuildOwnerPrivateBookPayload_() {
  var fid = SMYK_V234_BROCHURE_CONFIG_.OWNER_PRIVATE_MASTER_BOOK_ID;
  return {
    fid: fid,
    title: 'Samyak Complete 130-Page Print Folder Master Book (Owner Private)',
    pages: 130,
    viewUrl: smyk234DriveViewUrl_(fid),
    previewUrl: smyk234DrivePreviewUrl_(fid),
    downloadUrl: smyk234DriveDownloadUrl_(fid)
  };
}

function portalGetOwnerPrivateMasterBookV234(creds) {
  var u = smyk234ResolveStaffUser_(creds);
  if (!smyk234IsStrictOwnerCmd_(u, creds)) {
    return { ok: false, ownerPrivateMasterBook: null };
  }
  return { ok: true, ownerPrivateMasterBook: smyk234BuildOwnerPrivateBookPayload_() };
}

/* ----------------------------------------------------------------------------
 * 2. RICH SAMYAK EVERGREEN BROCHURE HTML GENERATOR (ZERO FEES, NO DEMO)
 * ---------------------------------------------------------------------------- */
function smyk234Build3PageBrochureHtml_(courseObj, globalCfg) {
  var g = globalCfg || smyk234DefaultGlobalSettings_();
  var cid = String(courseObj.code || '').trim().toUpperCase();
  var cName = smyk234CleanCourseName_(courseObj.name || cid);
  var domain = String(courseObj.domain || 'Career & Skill Track').trim();
  var duration = String(courseObj.duration || 'Flexible Track').trim();
  var level = String(courseObj.courseLevel || 'Professional Track').trim();
  var modes = String(courseObj.teachingModes || 'Classroom + Live Online + 1-on-1').trim();
  var pitch = String(courseObj.pitch || '').trim();
  var usp = smyk234StripRupeePerkText_(courseObj.usp || 'Hands-on practical projects guided by industry mentors across 150+ branches.');
  var prereq = String(courseObj.prereq || 'Open to 10+2, College Students & Working Professionals (Zero-to-Basics foundation included).').trim();
  var certRaw = String(courseObj.cert || 'Samyak QR + NSDC').trim();
  var webUrl = String(courseObj.websiteUrl || (g.Website_Base_URL + '/courses/' + (courseObj.seoSlug || ''))).trim();
  var verifyUrl = String(g.Certificate_Verify_URL || SMYK_V234_BROCHURE_CONFIG_.VERIFY_URL).trim();

  var rawMods = String(courseObj.modulesHighlights || courseObj.topicDots || '').replace(/\s*\|\s*Capstone[\s\S]*$/i, '').trim();
  var modArr = rawMods.split(/\s*\u2022\s*|\s*;\s*|\r?\n+/).map(function(x) {
    return String(x || '').replace(/^\d+\.\s*/, '').trim();
  }).filter(Boolean);
  if (!modArr.length) {
    modArr = [
      'Core Foundations & Real-World Concepts',
      'Guided Practical Lab Sessions & Case Studies',
      'Industry Software Tools & Modern AI Workflows',
      'Capstone Portfolio Project & Assessment',
      'Resume Studio, Mock Interviews & Career Readiness'
    ];
  }

  var dmMap = (typeof SMYK_DOMAIN_CAREER_MATRIX_V187_ === 'object' && SMYK_DOMAIN_CAREER_MATRIX_V187_) ? SMYK_DOMAIN_CAREER_MATRIX_V187_ : {};
  var dm = dmMap[domain] || {};
  var stage1 = String(courseObj.stage1 || dm.stage1 || 'Entry Executive / Associate Specialist').trim();
  var stage2 = String(courseObj.stage2 || dm.stage2 || 'Mid-Level Specialist / Team Analyst (1-3 Yrs)').trim();
  var stage3 = String(courseObj.stage3 || dm.stage3 || 'Senior Lead / Independent Consultant (3+ Yrs)').trim();
  var employers = String(courseObj.employers || dm.employers || 'Leading IT MNCs, Banks, CA & Architecture Firms, Sitapura SEZ Exporters & Global Startups').trim();
  var wfh = String(courseObj.wfh || dm.wfh || 'Strong remote project, global freelance & hybrid corporate career opportunities across India and abroad.').trim();

  var hasNsdc = /nsdc/i.test(certRaw) || (!/only (rkcl|nielit|mkcl|ugc)/i.test(certRaw) && !/^UNI-/i.test(cid));
  var hasSamyakQr = !/only (rkcl|nielit|mkcl)/i.test(certRaw);

  var modsHtml = modArr.slice(0, 8).map(function(m, idx) {
    return '<div class="mod-row">' +
      '<span class="mod-num">0' + (idx + 1) + '</span>' +
      '<span class="mod-txt">' + smyk234EscapeHtml_(m) + '</span>' +
    '</div>';
  }).join('');

  var credCards = '';
  if (hasSamyakQr) {
    credCards += '<div class="cred-card">' +
      '<div class="cred-tag">GLOBAL VERIFIABLE CREDENTIAL</div>' +
      '<div class="cred-title">' + smyk234EscapeHtml_(g.Samyak_QR_Credential) + '</div>' +
      '<div class="cred-sub">Instant employer &amp; embassy QR/Web verification at <strong>samyakinfotech.com/verify-certificate/</strong></div>' +
    '</div>';
  }
  if (hasNsdc) {
    credCards += '<div class="cred-card nsdc">' +
      '<div class="cred-tag">GOVERNMENT OF INDIA SKILL ECOSYSTEM</div>' +
      '<div class="cred-title">' + smyk234EscapeHtml_(g.NSDC_Credential) + '</div>' +
      '<div class="cred-sub">Recognized across corporate HR desks, public-private skill missions &amp; international career evaluations.</div>' +
    '</div>';
  }
  if (!credCards) {
    credCards = '<div class="cred-card">' +
      '<div class="cred-tag">OFFICIAL AUTHORIZED CREDENTIAL</div>' +
      '<div class="cred-title">' + smyk234EscapeHtml_(certRaw) + '</div>' +
      '<div class="cred-sub">Official board / university / statutory assessment credential with guided practical lab support at Samyak.</div>' +
    '</div>';
  }

  return '<!DOCTYPE html><html><head><meta charset="utf-8"><title>' + smyk234EscapeHtml_(cName) + ' — Samyak Official Brochure</title>' +
    '<style>' +
    '@page { size: A4 portrait; margin: 11mm 12mm; }' +
    '* { box-sizing: border-box; margin: 0; padding: 0; }' +
    'body { font-family: Arial, Helvetica, sans-serif; color: #0f172a; font-size: 10pt; line-height: 1.42; background: #ffffff; }' +
    '.page { page-break-after: always; padding-bottom: 4px; }' +
    '.page:last-child { page-break-after: auto; }' +
    '.top-bar { background: #0b2545; color: #ffffff; padding: 12px 16px; border-radius: 10px; display: table; width: 100%; margin-bottom: 10px; }' +
    '.top-l { display: table-cell; vertical-align: middle; }' +
    '.top-r { display: table-cell; vertical-align: middle; text-align: right; font-size: 8.8pt; color: #fdba74; font-weight: bold; }' +
    '.brand-h { font-size: 14pt; font-weight: bold; letter-spacing: 0.3px; color: #ffffff; }' +
    '.brand-s { font-size: 8.2pt; color: #cbd5e1; margin-top: 2px; }' +
    '.hero { background: #f8fafc; border: 1.5px solid #cbd5e1; border-left: 6px solid #ea580c; border-radius: 10px; padding: 14px 16px; margin-bottom: 11px; }' +
    '.dom-pill { display: inline-block; background: #ffedd5; color: #9a3412; font-size: 8pt; font-weight: bold; padding: 3px 9px; border-radius: 12px; text-transform: uppercase; margin-bottom: 6px; }' +
    '.c-title { font-size: 17.5pt; font-weight: bold; color: #0b2545; line-height: 1.2; margin-bottom: 6px; }' +
    '.c-pitch { font-size: 10pt; color: #334155; margin-bottom: 9px; }' +
    '.meta-tbl { width: 100%; border-collapse: separate; border-spacing: 6px 0; margin-left: -6px; }' +
    '.meta-cell { background: #ffffff; border: 1px solid #e2e8f0; border-radius: 7px; padding: 6px 9px; width: 25%; vertical-align: top; }' +
    '.m-lbl { font-size: 7.5pt; color: #64748b; text-transform: uppercase; font-weight: bold; }' +
    '.m-val { font-size: 9.2pt; color: #0f172a; font-weight: bold; margin-top: 2px; }' +
    '.sec-h { font-size: 11.2pt; font-weight: bold; color: #0b2545; border-bottom: 2px solid #e2e8f0; padding-bottom: 4px; margin: 10px 0 7px; text-transform: uppercase; letter-spacing: 0.3px; }' +
    '.mod-row { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 7px; padding: 6px 10px; margin-bottom: 5px; }' +
    '.mod-num { display: inline-block; width: 24px; height: 20px; line-height: 20px; text-align: center; background: #0f766e; color: #ffffff; border-radius: 5px; font-size: 8pt; font-weight: bold; margin-right: 8px; }' +
    '.mod-txt { font-size: 9.6pt; font-weight: bold; color: #1e293b; }' +
    '.two-col { width: 100%; border-collapse: separate; border-spacing: 8px 0; margin-left: -8px; }' +
    '.col-box { width: 50%; background: #fffbeb; border: 1px solid #fde68a; border-radius: 8px; padding: 9px 11px; vertical-align: top; }' +
    '.col-box.alt { background: #f0fdf4; border-color: #bbf7d0; }' +
    '.box-t { font-size: 9pt; font-weight: bold; color: #92400e; margin-bottom: 4px; text-transform: uppercase; }' +
    '.col-box.alt .box-t { color: #166534; }' +
    '.flow-tbl { width: 100%; border-collapse: separate; border-spacing: 5px 0; margin-left: -5px; margin-bottom: 8px; }' +
    '.flow-step { width: 20%; background: #eff6ff; border: 1px solid #bfdbfe; border-radius: 8px; padding: 7px 6px; text-align: center; vertical-align: top; }' +
    '.flow-n { font-size: 8pt; font-weight: bold; color: #1d4ed8; }' +
    '.flow-b { font-size: 8.6pt; font-weight: bold; color: #0f172a; margin-top: 2px; }' +
    '.flow-s { font-size: 7.6pt; color: #475569; margin-top: 2px; }' +
    '.stage-row { background: #f8fafc; border-left: 4px solid #0f766e; border-top: 1px solid #e2e8f0; border-right: 1px solid #e2e8f0; border-bottom: 1px solid #e2e8f0; border-radius: 6px; padding: 7px 10px; margin-bottom: 6px; }' +
    '.cred-card { background: #f0fdfa; border: 1.5px solid #5eead4; border-radius: 9px; padding: 9px 12px; margin-bottom: 7px; }' +
    '.cred-card.nsdc { background: #fff7ed; border-color: #fdba74; }' +
    '.cred-tag { font-size: 7.5pt; font-weight: bold; color: #0f766e; letter-spacing: 0.4px; }' +
    '.cred-card.nsdc .cred-tag { color: #c2410c; }' +
    '.cred-title { font-size: 10.5pt; font-weight: bold; color: #0f172a; margin: 2px 0; }' +
    '.cred-sub { font-size: 8.5pt; color: #334155; }' +
    '.cta-box { background: #0b2545; color: #ffffff; border-radius: 10px; padding: 12px 15px; margin-top: 10px; }' +
    '.cta-h { font-size: 12pt; font-weight: bold; color: #fdba74; margin-bottom: 4px; }' +
    '.cta-p { font-size: 9.2pt; color: #e2e8f0; margin-bottom: 6px; }' +
    '.cta-link { color: #5eead4; font-weight: bold; text-decoration: none; }' +
    '.foot-strip { margin-top: 8px; padding-top: 5px; border-top: 1px solid #cbd5e1; font-size: 8pt; color: #475569; display: table; width: 100%; }' +
    '</style></head><body>' +

    // PAGE 1: COURSE OVERVIEW, MODULES, USP & ELIGIBILITY
    '<div class="page">' +
      '<div class="top-bar">' +
        '<div class="top-l"><div class="brand-h">' + smyk234EscapeHtml_(g.Brand_Name) + '</div>' +
        '<div class="brand-s">' + smyk234EscapeHtml_(g.Campuses_Count) + ' &bull; ' + smyk234EscapeHtml_(g.Students_Trained) + ' &bull; ' + smyk234EscapeHtml_(g.Students_Placed) + '</div></div>' +
        '<div class="top-r">Admissions Helpline<br><span style="font-size:12pt;color:#ffffff;">' + smyk234EscapeHtml_(g.Student_Helpline) + '</span></div>' +
      '</div>' +
      '<div class="hero">' +
        '<div class="dom-pill">' + smyk234EscapeHtml_(domain) + ' &bull; ' + smyk234EscapeHtml_(level) + '</div>' +
        '<div class="c-title">' + smyk234EscapeHtml_(cName) + '</div>' +
        (pitch ? ('<div class="c-pitch">' + smyk234EscapeHtml_(pitch) + '</div>') : '') +
        '<table class="meta-tbl"><tr>' +
          '<td class="meta-cell"><div class="m-lbl">Duration</div><div class="m-val">' + smyk234EscapeHtml_(duration) + '</div></td>' +
          '<td class="meta-cell"><div class="m-lbl">Learning Modes</div><div class="m-val">' + smyk234EscapeHtml_(modes) + '</div></td>' +
          '<td class="meta-cell"><div class="m-lbl">Student Kit</div><div class="m-val">Complimentary AI &amp; Career Kit</div></td>' +
          '<td class="meta-cell"><div class="m-lbl">Fee Flexibility</div><div class="m-val">Easy 0% Monthly EMI</div></td>' +
        '</tr></table>' +
      '</div>' +
      '<div class="sec-h">1. Industry-Aligned Practical Modules &amp; Hands-On Syllabus</div>' +
      modsHtml +
      '<div class="sec-h">2. Why This Course Makes You Stand Out &amp; Who Can Join</div>' +
      '<table class="two-col"><tr>' +
        '<td class="col-box"><div class="box-t">Key Samyak Advantage</div><div>' + smyk234EscapeHtml_(usp) + '</div></td>' +
        '<td class="col-box alt"><div class="box-t">Eligibility &amp; Beginner Support</div><div>' + smyk234EscapeHtml_(prereq) + '</div></td>' +
      '</tr></table>' +
      '<div class="foot-strip"><div style="display:table-cell;">Official Course Webpage: <a href="' + smyk234EscapeHtml_(webUrl) + '">' + smyk234EscapeHtml_(webUrl) + '</a></div><div style="display:table-cell;text-align:right;">Page 1 of 3</div></div>' +
    '</div>' +

    // PAGE 2: LAB-TO-PLACEMENT FLOWCHART, CAREER ESCALATOR, DEMAND & 150+ BRANCHES
    '<div class="page">' +
      '<div class="top-bar">' +
        '<div class="top-l"><div class="brand-h">' + smyk234EscapeHtml_(cName) + '</div><div class="brand-s">Practical Learning Architecture, Career Growth &amp; Global Hiring Demand</div></div>' +
        '<div class="top-r">Helpline: ' + smyk234EscapeHtml_(g.Student_Helpline) + '</div>' +
      '</div>' +
      '<div class="sec-h">3. Samyak 5-Step Zero-to-Job Practical Learning Flowchart</div>' +
      '<table class="flow-tbl"><tr>' +
        '<td class="flow-step"><div class="flow-n">STEP 01</div><div class="flow-b">1-on-1 Tech Consultation</div><div class="flow-s">Career mapping &amp; batch plan</div></td>' +
        '<td class="flow-step"><div class="flow-n">STEP 02</div><div class="flow-b">Zero-to-Basics Bridge</div><div class="flow-s">Step-by-step bilingual clarity</div></td>' +
        '<td class="flow-step"><div class="flow-n">STEP 03</div><div class="flow-b">80% Practical Labs</div><div class="flow-s">Daily live tool execution</div></td>' +
        '<td class="flow-step"><div class="flow-n">STEP 04</div><div class="flow-b">Live Capstone Portfolio</div><div class="flow-s">Industry-grade proof of work</div></td>' +
        '<td class="flow-step"><div class="flow-n">STEP 05</div><div class="flow-b">Placement &amp; Verification</div><div class="flow-s">Mock HR + QR Certificate</div></td>' +
      '</tr></table>' +
      '<div class="sec-h">4. Career Progression &amp; Hiring Demand (India + Global)</div>' +
      '<div class="stage-row"><strong>Stage 1 (Entry Role):</strong> ' + smyk234EscapeHtml_(stage1) + '</div>' +
      '<div class="stage-row"><strong>Stage 2 (Growth Role):</strong> ' + smyk234EscapeHtml_(stage2) + '</div>' +
      '<div class="stage-row"><strong>Stage 3 (Leadership / Global Freelance):</strong> ' + smyk234EscapeHtml_(stage3) + '</div>' +
      '<table class="two-col" style="margin-top:8px;"><tr>' +
        '<td class="col-box"><div class="box-t">Top Hiring Sectors &amp; Recruiters</div><div>' + smyk234EscapeHtml_(employers) + '</div></td>' +
        '<td class="col-box alt"><div class="box-t">Remote, Freelance &amp; Global Scope</div><div>' + smyk234EscapeHtml_(wfh) + '</div></td>' +
      '</tr></table>' +
      '<div class="sec-h">5. Why Learning at Samyak Is Effortless + 150+ Branches Network</div>' +
      '<div class="stage-row"><strong>Easy Step-by-Step Pedagogy:</strong> Small interactive batches, bilingual Hindi + English mentor explanation, dedicated lab practice hours, backup revision support, and 2nd-Saturday Placement Readiness sessions.</div>' +
      '<div class="stage-row"><strong>150+ Campuses Across India &amp; Overseas:</strong> Jaipur (28+ Centres including Gopalpura, Vaishali Nagar, Mansarovar, Malviya Nagar, Raja Park, Jhotwara, Pratap Nagar, Vidhyadhar Nagar), Delhi NCR (Gurugram, Dwarka, Noida, Faridabad), Mumbai, Pune, Ahmedabad, Indore, Kota, Udaipur, Jodhpur, Sikar, Alwar, Dehradun &amp; Overseas Centres — led by Founder &amp; CMD Mr. Manish Mittal and COO Mr. Girish Goyal.</div>' +
      '<div class="foot-strip"><div style="display:table-cell;">Verify Any Samyak Certificate Online: ' + smyk234EscapeHtml_(verifyUrl) + '</div><div style="display:table-cell;text-align:right;">Page 2 of 3</div></div>' +
    '</div>' +

    // PAGE 3: VERIFIABLE CREDENTIALS, STUDENT STORIES, SOCIAL PROOF & CONSULTATION CTA
    '<div class="page">' +
      '<div class="top-bar">' +
        '<div class="top-l"><div class="brand-h">Verifiable Credentials, Student Success &amp; Admissions</div><div class="brand-s">' + smyk234EscapeHtml_(cName) + '</div></div>' +
        '<div class="top-r">Helpline: ' + smyk234EscapeHtml_(g.Student_Helpline) + '</div>' +
      '</div>' +
      '<div class="sec-h">6. Globally Verifiable &amp; Govt.-Recognized Certifications</div>' +
      credCards +
      '<div class="stage-row" style="background:#f8fafc;"><strong>100% Tamper-Proof Online Verification:</strong> Every employer, embassy, and background-verification agency can scan the certificate QR code or verify the credential serial number live at <a href="' + smyk234EscapeHtml_(verifyUrl) + '">' + smyk234EscapeHtml_(verifyUrl) + '</a>.</div>' +
      '<div class="sec-h">7. Placed Student Voices &amp; Community Trust (4.9/5 Across 35,000+ Reviews)</div>' +
      '<table class="two-col"><tr>' +
        '<td class="col-box"><div class="box-t">Practical Lab Transformation</div><div>"Coming from a non-technical background, daily hands-on mentor labs at Samyak helped me build a real portfolio and clear my corporate interview on the first attempt." — <strong>Placed Samyak Alumni</strong></div></td>' +
        '<td class="col-box alt"><div class="box-t">Verified Employer Trust</div><div>"My Samyak QR-verifiable and NSDC skill certificates were verified smoothly during HR onboarding, giving me a clear edge over theory-only applicants." — <strong>Placed Samyak Alumni</strong></div></td>' +
      '</tr></table>' +
      '<div class="sec-h">8. Explore Samyak Online &amp; Connect With Us</div>' +
      '<div class="stage-row">' +
        '<strong>Course Syllabus &amp; Online Enquiry:</strong> <a href="' + smyk234EscapeHtml_(webUrl) + '">' + smyk234EscapeHtml_(webUrl) + '</a><br>' +
        '<strong>Official Channels:</strong> YouTube (@SamyakComputerClasses) &bull; Instagram (@samyakitsolutions) &bull; LinkedIn (Samyak IT Solutions Pvt Ltd) &bull; Website (<a href="https://samyakinfotech.com/">samyakinfotech.com</a>)' +
      '</div>' +
      '<div class="cta-box">' +
        '<div class="cta-h">' + smyk234EscapeHtml_(g.Consultation_CTA) + '</div>' +
        '<div class="cta-p">Visit your nearest Samyak campus or call/WhatsApp our Student Career Desk to map the right batch timing, ' + smyk234EscapeHtml_(g.Included_Student_Kit) + ', and ' + smyk234EscapeHtml_(g.EMI_Facility) + '.</div>' +
        '<div style="font-size:11pt;font-weight:bold;color:#ffffff;">Call / WhatsApp Student Helpline: ' + smyk234EscapeHtml_(g.Student_Helpline) + ' &nbsp;|&nbsp; <a class="cta-link" href="' + smyk234EscapeHtml_(webUrl) + '">Open Course Page Online &rarr;</a></div>' +
      '</div>' +
      '<div class="foot-strip"><div style="display:table-cell;">' + smyk234EscapeHtml_(g.Brand_Name) + ' &bull; All Credentials Verifiable at samyakinfotech.com/verify-certificate/</div><div style="display:table-cell;text-align:right;">Page 3 of 3</div></div>' +
    '</div>' +
    '</body></html>';
}

/* ----------------------------------------------------------------------------
 * 3. IN-PLACE GOOGLE DRIVE MULTIPART OVERWRITE (SAME FILE ID & URL FOREVER!)
 * ---------------------------------------------------------------------------- */
function smyk234OverwriteDrivePdfInPlace_(fileId, pdfBlob, newFileName) {
  var token = ScriptApp.getOAuthToken();
  var boundary = 'smykBrochureBoundary' + Utilities.getUuid().replace(/-/g, '');
  var metaJson = JSON.stringify({
    name: newFileName,
    mimeType: 'application/pdf'
  });
  var preamble = '--' + boundary + '\r\n' +
    'Content-Type: application/json; charset=UTF-8\r\n\r\n' +
    metaJson + '\r\n' +
    '--' + boundary + '\r\n' +
    'Content-Type: application/pdf\r\n\r\n';
  var epilogue = '\r\n--' + boundary + '--';

  var preBytes = Utilities.newBlob(preamble).getBytes();
  var pdfBytes = pdfBlob.getBytes();
  var epiBytes = Utilities.newBlob(epilogue).getBytes();
  var fullPayload = preBytes.concat(pdfBytes).concat(epiBytes);

  var url = 'https://www.googleapis.com/upload/drive/v3/files/' + encodeURIComponent(fileId) +
    '?uploadType=multipart&supportsAllDrives=true&fields=id,name,webViewLink';
  var resp = UrlFetchApp.fetch(url, {
    method: 'patch',
    contentType: 'multipart/related; boundary=' + boundary,
    payload: fullPayload,
    headers: { Authorization: 'Bearer ' + token },
    muteHttpExceptions: true
  });
  var code = resp.getResponseCode();
  var body = resp.getContentText();
  if (code < 200 || code >= 300) {
    throw new Error('Drive in-place PDF update returned HTTP ' + code + ': ' + body.slice(0, 240));
  }
  return JSON.parse(body || '{}');
}

function smyk234CreateNewDrivePdfInVault_(pdfBlob, newFileName) {
  var folder = DriveApp.getFolderById(SMYK_V234_BROCHURE_CONFIG_.MODULAR_FOLDER_ID);
  pdfBlob.setName(newFileName);
  var file = folder.createFile(pdfBlob);
  try {
    file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
  } catch (eSh) {}
  return { id: file.getId(), name: file.getName() };
}

function regenerateSingleCourseBrochureInPlaceV234_(courseCodeRaw) {
  var reqCode = String(courseCodeRaw || '').trim().toUpperCase();
  if (!reqCode) throw new Error('Please specify a valid course to refresh.');

  var ssId = (typeof PORTAL_CONFIG !== 'undefined' && PORTAL_CONFIG.SMART_FEES_SHEET_ID) || SMYK_V234_BROCHURE_CONFIG_.SMART_SHEET_ID;
  var ss = SpreadsheetApp.openById(ssId);
  var globalCfg = smyk234LoadGlobalSettings_(ss);
  var mSh = ss.getSheetByName('Master_Courses_2026');
  if (!mSh || mSh.getLastRow() < 2) throw new Error('Master course sheet is currently unavailable.');

  var lastRow = mSh.getLastRow();
  var lastCol = Math.max(38, mSh.getLastColumn());
  var vals = mSh.getRange(1, 1, lastRow, lastCol).getValues();
  var formulas = mSh.getRange(1, 1, lastRow, lastCol).getFormulas();
  var hdr = vals[0].map(function(h) { return String(h || '').trim().toLowerCase(); });

  var idxSlug = hdr.indexOf('website_url_slug');
  var idxMods = hdr.indexOf('modules_and_syllabus_highlights');
  var idxUsp = hdr.indexOf('course_usp');
  var idxPre = hdr.indexOf('pre_requisite');
  var idxAi = hdr.indexOf('course_brochure_pdf');
  var idxAk = hdr.indexOf('website_pdf_download_url');
  var idxLvl = hdr.indexOf('course_level');
  var idxModes = hdr.indexOf('teaching_modes');

  var hitRowIdx = -1;
  for (var r = 1; r < vals.length; r++) {
    var cId = String(vals[r][0] || '').trim().toUpperCase();
    var cSlug = (idxSlug !== -1) ? String(vals[r][idxSlug] || '').trim().toLowerCase() : '';
    if (cId === reqCode || (cSlug && cSlug === reqCode.toLowerCase())) {
      hitRowIdx = r;
      break;
    }
  }
  if (hitRowIdx === -1) throw new Error('Course "' + reqCode + '" was not found in the active course master.');

  var row = vals[hitRowIdx];
  var fRow = formulas[hitRowIdx];
  var sheetRowNum = hitRowIdx + 1;
  var codeUp = String(row[0] || '').trim().toUpperCase();
  var cleanName = smyk234CleanCourseName_(row[3] || codeUp);

  var existingFid = SMYK_V234_COURSE_DRIVE_IDS_[codeUp] || '';
  if (!existingFid && idxAk !== -1 && row[idxAk]) existingFid = smyk234ExtractDriveFileId_(row[idxAk]);
  if (!existingFid && idxAi !== -1 && (fRow[idxAi] || row[idxAi])) {
    existingFid = smyk234ExtractDriveFileId_(fRow[idxAi] || row[idxAi]);
  }
  if (existingFid === SMYK_V234_BROCHURE_CONFIG_.OWNER_PRIVATE_MASTER_BOOK_ID) {
    existingFid = SMYK_V234_COURSE_DRIVE_IDS_[codeUp] || '';
  }

  var courseObj = {
    code: codeUp,
    group: String(row[1] || ''),
    domain: String(row[2] || 'Data, Excel & AI'),
    name: cleanName,
    pitch: String(row[4] || ''),
    duration: String(row[5] || ''),
    cert: String(row[6] || ''),
    websiteUrl: String(row[10] || (globalCfg.Website_Base_URL + '/courses/' + (idxSlug !== -1 ? row[idxSlug] : ''))),
    seoSlug: idxSlug !== -1 ? String(row[idxSlug] || '') : '',
    modulesHighlights: idxMods !== -1 ? String(row[idxMods] || '') : '',
    usp: idxUsp !== -1 ? String(row[idxUsp] || '') : '',
    prereq: idxPre !== -1 ? String(row[idxPre] || '') : '',
    courseLevel: idxLvl !== -1 ? String(row[idxLvl] || '') : '',
    teachingModes: idxModes !== -1 ? String(row[idxModes] || '') : ''
  };

  var dynFileName = smyk234DynamicBrochureFileName_(cleanName);
  var htmlStr = smyk234Build3PageBrochureHtml_(courseObj, globalCfg);
  var pdfBlob = Utilities.newBlob(htmlStr, 'text/html', dynFileName.replace(/\.pdf$/i, '.html')).getAs('application/pdf');
  pdfBlob.setName(dynFileName);

  var driveRes = existingFid
    ? smyk234OverwriteDrivePdfInPlace_(existingFid, pdfBlob, dynFileName)
    : smyk234CreateNewDrivePdfInVault_(pdfBlob, dynFileName);

  var finalFid = String(driveRes.id || existingFid);
  SMYK_V234_COURSE_DRIVE_IDS_[codeUp] = finalFid;

  if (idxAi !== -1) {
    mSh.getRange(sheetRowNum, idxAi + 1).setFormula('=HYPERLINK("' + smyk234DriveViewUrl_(finalFid) + '", D' + sheetRowNum + ' & " \u2014 PDF")');
  }
  if (idxAk !== -1) {
    mSh.getRange(sheetRowNum, idxAk + 1).setValue(smyk234DriveDownloadUrl_(finalFid));
  }

  smyk234FlushCatalogCaches_();

  return {
    ok: true,
    code: codeUp,
    courseName: cleanName,
    fileName: dynFileName,
    fileId: finalFid,
    viewUrl: smyk234DriveViewUrl_(finalFid),
    downloadUrl: smyk234DriveDownloadUrl_(finalFid),
    updatedInPlace: Boolean(existingFid),
    updatedAtIst: Utilities.formatDate(new Date(), 'Asia/Kolkata', 'dd-MMM-yyyy hh:mm a')
  };
}

function smyk234FlushCatalogCaches_() {
  try {
    var c = CacheService.getScriptCache();
    c.removeAll([
      SMYK_V234_BROCHURE_CONFIG_.CACHE_CAT_KEY,
      SMYK_V234_BROCHURE_CONFIG_.CACHE_CAT_KEY + '_META',
      SMYK_V234_BROCHURE_CONFIG_.CACHE_CAT_KEY + '_RAW',
      SMYK_V234_BROCHURE_CONFIG_.CACHE_MANIFEST_KEY,
      'SMYK_SMART_CAT_V2340',
      'SMYK_SMART_CAT_V2340_RAW',
      'SMYK_BROCHURE_MANIFEST_V2340',
      'SMYK_SMART_CAT_V2293_META',
      'SMYK_SMART_CAT_V2293_RAW',
      'SMYK_UNIFIED_FEES_CAT_V82'
    ]);
  } catch (eFl) {}
}

/* ----------------------------------------------------------------------------
 * 4. PORTAL RPC ENDPOINTS (CALLED FROM FEES CARDS / PDF TAB)
 * ---------------------------------------------------------------------------- */
function portalRegenerateCourseBrochureV234(creds, courseCode) {
  var u = smyk234ResolveStaffUser_(creds);
  if (!smyk234CanManageBrochures_(u)) {
    return { ok: false, error: 'Only Management or Corporate HQ accounts can rebuild official Drive brochures.' };
  }
  try {
    return regenerateSingleCourseBrochureInPlaceV234_(courseCode);
  } catch (err) {
    return { ok: false, error: String(err && err.message ? err.message : err) };
  }
}

function portalSaveBrochureGlobalSettingsV234(creds, updatesObj) {
  var u = smyk234ResolveStaffUser_(creds);
  if (!smyk234CanManageBrochures_(u)) {
    return { ok: false, error: 'Only Management or Corporate HQ accounts can modify global brochure settings.' };
  }
  var up = updatesObj || {};
  try {
    var ssId = (typeof PORTAL_CONFIG !== 'undefined' && PORTAL_CONFIG.SMART_FEES_SHEET_ID) || SMYK_V234_BROCHURE_CONFIG_.SMART_SHEET_ID;
    var ss = SpreadsheetApp.openById(ssId);
    var gSh = ss.getSheetByName('Brochure_Global_Settings');
    if (!gSh) {
      gSh = ss.insertSheet('Brochure_Global_Settings');
      gSh.getRange(1, 1, 1, 3).setValues([['Setting_Key', 'Setting_Value', 'Purpose_Notes']]);
    }
    var lr = gSh.getLastRow();
    var existing = lr >= 2 ? gSh.getRange(2, 1, lr - 1, 2).getValues() : [];
    var rowByKey = {};
    for (var i = 0; i < existing.length; i++) {
      var k = String(existing[i][0] || '').trim();
      if (k) rowByKey[k] = i + 2;
    }
    var keys = Object.keys(up);
    for (var j = 0; j < keys.length; j++) {
      var key = String(keys[j] || '').trim();
      if (!key || key === 'Student_Helpline' || /Master_Folder_Book|Master_Vault_Folder/i.test(key)) continue;
      var val = String(up[key] || '').trim().replace(/\b(?:Free\s+)?(?:Classroom\s+)?Demo(?:\s+Class)?\b/gi, '1-on-1 Expert Tech Consultation');
      if (rowByKey[key]) {
        gSh.getRange(rowByKey[key], 2).setValue(val);
      } else {
        gSh.appendRow([key, val, 'Updated from Samyak One Portal PDF Manager']);
      }
    }
    smyk234FlushCatalogCaches_();
    return { ok: true, settings: smyk234LoadGlobalSettings_(ss) };
  } catch (err) {
    return { ok: false, error: String(err && err.message ? err.message : err) };
  }
}

function portalUpdateCourseAndRebuildPdfV234(creds, payload) {
  var u = smyk234ResolveStaffUser_(creds);
  if (!smyk234CanManageBrochures_(u)) {
    return { ok: false, error: 'Only Management or Corporate HQ accounts can edit course brochure content.' };
  }
  var p = payload || {};
  var reqCode = String(p.code || '').trim().toUpperCase();
  if (!reqCode) return { ok: false, error: 'Please select a course first.' };

  try {
    var ssId = (typeof PORTAL_CONFIG !== 'undefined' && PORTAL_CONFIG.SMART_FEES_SHEET_ID) || SMYK_V234_BROCHURE_CONFIG_.SMART_SHEET_ID;
    var ss = SpreadsheetApp.openById(ssId);
    var mSh = ss.getSheetByName('Master_Courses_2026');
    if (!mSh || mSh.getLastRow() < 2) throw new Error('Master course sheet is unavailable.');

    var vals = mSh.getRange(1, 1, mSh.getLastRow(), Math.max(38, mSh.getLastColumn())).getValues();
    var hdr = vals[0].map(function(h) { return String(h || '').trim().toLowerCase(); });
    var idxMods = hdr.indexOf('modules_and_syllabus_highlights');
    var idxUsp = hdr.indexOf('course_usp');
    var idxPre = hdr.indexOf('pre_requisite');

    var hitRow = -1;
    for (var r = 1; r < vals.length; r++) {
      if (String(vals[r][0] || '').trim().toUpperCase() === reqCode) { hitRow = r + 1; break; }
    }
    if (hitRow === -1) throw new Error('Course ' + reqCode + ' not found in Master_Courses_2026.');

    if (p.courseName && String(p.courseName).trim()) {
      mSh.getRange(hitRow, 4).setValue(smyk234CleanCourseName_(p.courseName));
    }
    if (p.duration && String(p.duration).trim()) {
      mSh.getRange(hitRow, 6).setValue(String(p.duration).trim());
    }
    if (idxMods !== -1 && typeof p.modulesHighlights === 'string' && p.modulesHighlights.trim()) {
      mSh.getRange(hitRow, idxMods + 1).setValue(p.modulesHighlights.trim());
    }
    if (idxUsp !== -1 && typeof p.usp === 'string') {
      mSh.getRange(hitRow, idxUsp + 1).setValue(p.usp.trim());
    }
    if (idxPre !== -1 && typeof p.prereq === 'string') {
      mSh.getRange(hitRow, idxPre + 1).setValue(p.prereq.trim());
    }
    SpreadsheetApp.flush();
    return regenerateSingleCourseBrochureInPlaceV234_(reqCode);
  } catch (err) {
    return { ok: false, error: String(err && err.message ? err.message : err) };
  }
}

function portalBatchSyncChangedBrochuresV234(creds) {
  var u = smyk234ResolveStaffUser_(creds);
  if (!smyk234CanManageBrochures_(u)) {
    return { ok: false, error: 'Only Management or Corporate HQ accounts can run batch brochure sync.' };
  }
  try {
    return AUTO_SYNC_CHANGED_BROCHURES_V234(15);
  } catch (err) {
    return { ok: false, error: String(err && err.message ? err.message : err) };
  }
}

function portalSendStudentBrochureEmailV234(creds, payload) {
  var u = smyk234ResolveStaffUser_(creds);
  if (!u || !u.email) {
    return { ok: false, error: 'Please sign in to send official course brochures by email.' };
  }
  var p = payload || {};
  var toEmail = String(p.studentEmail || '').trim().toLowerCase();
  if (!/^[a-z0-9._%+\-]+@[a-z0-9.\-]+\.[a-z]{2,}$/i.test(toEmail)) {
    return { ok: false, error: 'Please enter a valid student or parent email address.' };
  }
  var cName = smyk234CleanCourseName_(p.courseName || p.code || 'Samyak Career Program');
  var sName = String(p.studentName || 'Student').trim();
  var pdfUrl = String(p.brochureUrl || '').trim();
  if (pdfUrl.indexOf(SMYK_V234_BROCHURE_CONFIG_.OWNER_PRIVATE_MASTER_BOOK_ID) !== -1) {
    return { ok: false, error: 'Only individual modular course brochures may be sent to students.' };
  }
  var webUrl = String(p.websiteUrl || SMYK_V234_BROCHURE_CONFIG_.WEBSITE_BASE).trim();
  var dur = String(p.duration || 'Flexible Batch').trim();
  var g = smyk234LoadGlobalSettings_(null);

  var subj = cName + ' — Samyak Official Course Brochure & Syllabus';
  var htmlBody = '<div style="font-family:Inter,Arial,sans-serif;max-width:620px;margin:0 auto;border:1px solid #e2e8f0;border-radius:14px;overflow:hidden;color:#0f172a;">' +
    '<div style="background:#0b2545;color:#ffffff;padding:18px 22px;">' +
      '<div style="font-size:17px;font-weight:800;">' + smyk234EscapeHtml_(g.Brand_Name) + '</div>' +
      '<div style="font-size:12px;color:#cbd5e1;margin-top:3px;">' + smyk234EscapeHtml_(g.Campuses_Count) + ' &bull; Student Helpline: ' + smyk234EscapeHtml_(g.Student_Helpline) + '</div>' +
    '</div>' +
    '<div style="padding:20px 22px;line-height:1.6;font-size:14px;">' +
      '<p style="margin:0 0 12px;">Dear <strong>' + smyk234EscapeHtml_(sName) + '</strong>,</p>' +
      '<p style="margin:0 0 14px;">' + smyk234EscapeHtml_(g.WhatsApp_Intro_Line) + ' <strong>' + smyk234EscapeHtml_(cName) + '</strong> (' + smyk234EscapeHtml_(dur) + ').</p>' +
      '<div style="background:#f8fafc;border:1px solid #cbd5e1;border-left:4px solid #ea580c;border-radius:10px;padding:14px 16px;margin:14px 0;">' +
        '<div style="font-weight:800;font-size:15px;color:#0b2545;margin-bottom:8px;">' + smyk234EscapeHtml_(cName) + '</div>' +
        '<div style="margin-bottom:10px;font-size:13px;color:#334155;">Includes hands-on practical labs, ' + smyk234EscapeHtml_(g.Samyak_QR_Credential) + ', and ' + smyk234EscapeHtml_(g.Included_Student_Kit) + '.</div>' +
        (pdfUrl ? ('<a href="' + smyk234EscapeHtml_(pdfUrl) + '" style="display:inline-block;background:#0f766e;color:#ffffff;text-decoration:none;padding:9px 16px;border-radius:8px;font-weight:700;font-size:13px;margin-right:8px;">Open Official Brochure PDF &rarr;</a>') : '') +
        (webUrl ? ('<a href="' + smyk234EscapeHtml_(webUrl) + '" style="display:inline-block;background:#eff6ff;color:#1d4ed8;border:1px solid #bfdbfe;text-decoration:none;padding:8px 14px;border-radius:8px;font-weight:700;font-size:13px;">Explore Course Webpage &rarr;</a>') : '') +
      '</div>' +
      '<p style="margin:14px 0 0;font-size:13px;color:#475569;"><strong>' + smyk234EscapeHtml_(g.Consultation_CTA) + ':</strong> Call or WhatsApp <strong>' + smyk234EscapeHtml_(g.Student_Helpline) + '</strong></p>' +
    '</div>' +
  '</div>';

  try {
    MailApp.sendEmail({
      to: toEmail,
      subject: subj,
      htmlBody: htmlBody,
      name: 'Samyak Computer Classes Admissions'
    });
    return { ok: true, sentTo: toEmail, subject: subj };
  } catch (eMail) {
    return { ok: false, error: 'Could not dispatch email right now: ' + String(eMail && eMail.message ? eMail.message : eMail) };
  }
}

/* ----------------------------------------------------------------------------
 * 5. AUTOMATIC BACKGROUND CHANGE-HASH WATCHER (AUTO-UPDATES CHANGED ROWS)
 * ---------------------------------------------------------------------------- */
function smyk234ComputeRowDigest_(str) {
  var raw = Utilities.computeDigest(Utilities.DigestAlgorithm.MD5, String(str || ''), Utilities.Charset.UTF_8);
  var out = '';
  for (var i = 0; i < raw.length; i++) {
    var b = raw[i];
    if (b < 0) b += 256;
    var h = b.toString(16);
    if (h.length === 1) h = '0' + h;
    out += h;
  }
  return out.slice(0, 16);
}

function AUTO_SYNC_CHANGED_BROCHURES_V234(optMaxPerRun) {
  var maxUpdates = Number(optMaxPerRun) >= 0 ? Number(optMaxPerRun) : 12;
  var ssId = (typeof PORTAL_CONFIG !== 'undefined' && PORTAL_CONFIG.SMART_FEES_SHEET_ID) || SMYK_V234_BROCHURE_CONFIG_.SMART_SHEET_ID;
  var ss = SpreadsheetApp.openById(ssId);
  var globalCfg = smyk234LoadGlobalSettings_(ss);
  var globalSig = smyk234ComputeRowDigest_(JSON.stringify(globalCfg));

  var mSh = ss.getSheetByName('Master_Courses_2026');
  if (!mSh || mSh.getLastRow() < 2) return { ok: false, updated: 0 };

  var props = PropertiesService.getScriptProperties();
  var prevMap = {};
  var isFirstSeed = false;
  try {
    var rawPrev = props.getProperty(SMYK_V234_BROCHURE_CONFIG_.HASH_PROP_KEY);
    if (rawPrev) prevMap = JSON.parse(rawPrev) || {};
    else isFirstSeed = true;
  } catch (eP) { isFirstSeed = true; }

  var vals = mSh.getRange(1, 1, mSh.getLastRow(), Math.max(38, mSh.getLastColumn())).getValues();
  var hdr = vals[0].map(function(h) { return String(h || '').trim().toLowerCase(); });
  var idxMods = hdr.indexOf('modules_and_syllabus_highlights');
  var idxUsp = hdr.indexOf('course_usp');
  var idxPre = hdr.indexOf('pre_requisite');

  var nextMap = {};
  var updatedCodes = [];

  for (var r = 1; r < vals.length; r++) {
    var row = vals[r];
    var cid = String(row[0] || '').trim().toUpperCase();
    var cnm = smyk234CleanCourseName_(row[3]);
    if (!cid || !cnm || cid.indexOf('TOTAL') === 0 || cid.indexOf('SUMMARY') === 0) continue;
    var sigInput = [
      globalSig, cid, cnm, row[2], row[4], row[5], row[6], row[10],
      idxMods !== -1 ? row[idxMods] : '',
      idxUsp !== -1 ? row[idxUsp] : '',
      idxPre !== -1 ? row[idxPre] : ''
    ].join('||');
    var digest = smyk234ComputeRowDigest_(sigInput);

    if (isFirstSeed || maxUpdates === 0) {
      nextMap[cid] = digest;
      continue;
    }

    if (prevMap[cid] !== digest && updatedCodes.length < maxUpdates) {
      try {
        regenerateSingleCourseBrochureInPlaceV234_(cid);
        updatedCodes.push(cid);
        nextMap[cid] = digest;
      } catch (eReg) {
        nextMap[cid] = prevMap[cid] || '';
      }
    } else {
      nextMap[cid] = (prevMap[cid] === digest) ? digest : (prevMap[cid] || '');
    }
  }

  try {
    props.setProperty(SMYK_V234_BROCHURE_CONFIG_.HASH_PROP_KEY, JSON.stringify(nextMap));
  } catch (eSave) {}
  if (updatedCodes.length) smyk234FlushCatalogCaches_();

  return {
    ok: true,
    seededBaseline: isFirstSeed || maxUpdates === 0,
    updatedCount: updatedCodes.length,
    updatedCourses: updatedCodes
  };
}

function INSTALL_AUTO_BROCHURE_SYNC_TRIGGER_V234() {
  var triggers = ScriptApp.getProjectTriggers();
  var exists = false;
  for (var i = 0; i < triggers.length; i++) {
    if (triggers[i].getHandlerFunction() === 'AUTO_SYNC_CHANGED_BROCHURES_V234') {
      exists = true;
      break;
    }
  }
  if (!exists) {
    ScriptApp.newTrigger('AUTO_SYNC_CHANGED_BROCHURES_V234')
      .timeBased()
      .everyHours(1)
      .create();
  }
  return { ok: true, hourlyTriggerInstalled: true };
}

/* ----------------------------------------------------------------------------
 * 6. LIVE WEBSITE & PUBLIC BROCHURE MANIFEST / REDIRECT BUILDERS (MODULAR-ONLY)
 * ---------------------------------------------------------------------------- */
function buildPublicBrochureManifestV234_() {
  var cache = CacheService.getScriptCache();
  try {
    var cached = cache.get(SMYK_V234_BROCHURE_CONFIG_.CACHE_MANIFEST_KEY);
    if (cached) return JSON.parse(cached);
  } catch (eC) {}

  var cat = (typeof loadSmartCatalogMergedCoreV184_ === 'function')
    ? loadSmartCatalogMergedCoreV184_(null)
    : { courses: [] };
  var g = (cat && cat.globalBrochureSettings) || smyk234LoadGlobalSettings_(null);
  var list = (cat && cat.courses) || [];

  var byId = {};
  var bySlug = {};
  var onDemandById = {};

  for (var i = 0; i < list.length; i++) {
    var c = list[i];
    if (!c || !c.code) continue;
    var codeUp = String(c.code).toUpperCase();
    var fid = SMYK_V234_COURSE_DRIVE_IDS_[codeUp] || c.coursePdfFileId || smyk234ExtractDriveFileId_(c.courseBrochureUrl) || '';
    if (!fid && c.redirectCoreId) {
      fid = SMYK_V234_COURSE_DRIVE_IDS_[String(c.redirectCoreId).toUpperCase()] || '';
    }
    var entry = {
      courseId: c.code,
      courseName: smyk234CleanCourseName_(c.name),
      brochureFileName: smyk234DynamicBrochureFileName_(c.name),
      pages: 4,
      domainTrack: c.domain || '',
      duration: c.duration || '',
      websiteSlug: c.seoSlug || '',
      websiteCourseUrl: c.websiteUrl || '',
      coursePdfFileId: fid,
      coursePdfViewUrl: fid ? smyk234DriveViewUrl_(fid) : '',
      coursePdfPreviewUrl: fid ? smyk234DrivePreviewUrl_(fid) : '',
      coursePdfDownloadUrl: fid ? smyk234DriveDownloadUrl_(fid) : ''
    };
    if (c.isOnDemand1on1 || c.isCustomVault) {
      entry.redirectCoreId = c.redirectCoreId || (c.biggerIds && c.biggerIds[0]) || '';
      onDemandById[codeUp] = entry;
    } else {
      byId[codeUp] = entry;
      if (c.seoSlug) bySlug[String(c.seoSlug).toLowerCase()] = entry;
    }
  }

  var extras = [
    ['ADHRM', 'ADHRM — 1-Year Advanced Diploma in HR Management, Statutory Payroll & Analytics', 'Accounting & Finance', 'adhrm-advanced-diploma-human-resource-management'],
    ['ADGD', 'ADGD — 1-Year Advanced Diploma in Unity 3D Game Development & C# Scripting', 'Programming & App Dev', 'adgd-advanced-diploma-game-development'],
    ['ADSMS', 'ADSMS — 1-Year Advanced Diploma in Digital Sales, CRM & Revenue Leadership', 'Digital Marketing & E-Com', 'adsms-advanced-diploma-sales-marketing-skills']
  ];
  for (var e = 0; e < extras.length; e++) {
    var ex = extras[e];
    if (!byId[ex[0]] && SMYK_V234_COURSE_DRIVE_IDS_[ex[0]]) {
      var efid = SMYK_V234_COURSE_DRIVE_IDS_[ex[0]];
      var erec = {
        courseId: ex[0],
        courseName: ex[1],
        brochureFileName: smyk234DynamicBrochureFileName_(ex[1]),
        pages: 4,
        domainTrack: ex[2],
        duration: '1 Year',
        websiteSlug: ex[3],
        websiteCourseUrl: g.Website_Base_URL + '/courses/' + ex[3],
        coursePdfFileId: efid,
        coursePdfViewUrl: smyk234DriveViewUrl_(efid),
        coursePdfPreviewUrl: smyk234DrivePreviewUrl_(efid),
        coursePdfDownloadUrl: smyk234DriveDownloadUrl_(efid)
      };
      byId[ex[0]] = erec;
      bySlug[ex[3]] = erec;
    }
  }

  var manifestObj = {
    ok: true,
    schemaVersion: '3.1-modular-only',
    studentHelpline: g.Student_Helpline,
    modularCoursesFolderUrl: g.Modular_Brochures_Folder_URL,
    globalSettings: g,
    byCourseId: byId,
    byWebsiteSlug: bySlug,
    byOnDemandCourseId: onDemandById
  };

  try {
    var ser = JSON.stringify(manifestObj);
    if (ser.length < 95000) cache.put(SMYK_V234_BROCHURE_CONFIG_.CACHE_MANIFEST_KEY, ser, 600);
  } catch (ePut) {}

  return manifestObj;
}

function renderPublicBrochureLandingHtmlV234_(codeOrSlug, wantDownload) {
  var q = String(codeOrSlug || '').trim();
  var mf = buildPublicBrochureManifestV234_();
  var rec = mf.byCourseId[q.toUpperCase()] ||
            mf.byWebsiteSlug[q.toLowerCase()] ||
            mf.byOnDemandCourseId[q.toUpperCase()] || null;
  var fallbackWeb = SMYK_V234_BROCHURE_CONFIG_.WEBSITE_BASE + '/courses';
  var targetUrl = rec
    ? (wantDownload ? rec.coursePdfDownloadUrl : rec.coursePdfViewUrl)
    : fallbackWeb;
  var title = rec ? rec.brochureFileName : 'Samyak Official Course Brochures';
  var webUrl = (rec && rec.websiteCourseUrl) ? rec.websiteCourseUrl : fallbackWeb;

  var html = '<!DOCTYPE html><html><head><meta charset="utf-8">' +
    '<meta name="viewport" content="width=device-width,initial-scale=1">' +
    '<meta http-equiv="refresh" content="0;url=' + smyk234EscapeHtml_(targetUrl) + '">' +
    '<title>' + smyk234EscapeHtml_(title) + '</title>' +
    '<style>body{font-family:Inter,system-ui,sans-serif;background:#0b2545;color:#fff;display:flex;align-items:center;justify-content:center;min-height:100vh;margin:0;padding:20px;}' +
    '.card{background:#fff;color:#0f172a;max-width:480px;width:100%;border-radius:16px;padding:26px;box-shadow:0 20px 40px rgba(0,0,0,0.28);text-align:center;}' +
    '.btn{display:inline-block;background:#0f766e;color:#fff;text-decoration:none;padding:11px 20px;border-radius:10px;font-weight:800;font-size:14px;margin:8px 5px 0;}' +
    '.btn.sec{background:#eff6ff;color:#1d4ed8;border:1px solid #bfdbfe;}</style></head><body>' +
    '<div class="card">' +
      '<div style="font-size:12px;font-weight:800;color:#ea580c;text-transform:uppercase;letter-spacing:0.05em;">Samyak Official Modular Brochure</div>' +
      '<h2 style="margin:8px 0 6px;font-size:19px;">' + smyk234EscapeHtml_(rec ? rec.courseName : 'Explore Samyak Career Courses') + '</h2>' +
      '<p style="font-size:13px;color:#475569;margin:0 0 14px;">' + (rec ? 'Opening your 4-page modular course brochure...' : 'Redirecting to official course directory...') + '</p>' +
      '<a class="btn" href="' + smyk234EscapeHtml_(rec ? rec.coursePdfViewUrl : fallbackWeb) + '">' + (rec ? 'Open Brochure PDF &rarr;' : 'Browse Courses &rarr;') + '</a>' +
      (rec ? ('<a class="btn sec" href="' + smyk234EscapeHtml_(rec.coursePdfDownloadUrl) + '">Direct Download</a>') : '') +
      '<div style="margin-top:14px;font-size:12px;color:#64748b;">Admissions Helpline: <strong>9.105.106.105</strong> &bull; <a href="' + smyk234EscapeHtml_(webUrl) + '" style="color:#0f766e;">Course Webpage</a></div>' +
    '</div>' +
    '<script>try{window.top.location.replace(' + JSON.stringify(targetUrl) + ');}catch(e){window.location.replace(' + JSON.stringify(targetUrl) + ');}<\/script>' +
    '</body></html>';

  return HtmlService.createHtmlOutput(html)
    .setTitle(title)
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

/* ----------------------------------------------------------------------------
 * 7. CLIENT-SIDE PORTAL SHARE BAR, MODAL & MODULAR-ONLY PDF TAB INJECTION
 * ---------------------------------------------------------------------------- */
var SMYK_V234_CLIENT_ADDON_HTML_ = "<style id=\"smykDynamicBrochuresCssV234\">\n/* Force both \"Fees\" and \"PDF\" sub-tabs to stay side-by-side and visible in all modes */\n#subTabsList #sub_FEES_STRUCT.smyk-tucked-other207,\n#subTabsList #sub_PDF.smyk-tucked-other207 {\n  display: inline-flex !important;\n}\n#subTabsList #sub_PDF {\n  border-color: rgba(15, 118, 110, 0.35);\n}\n#subTabsList #sub_PDF.active {\n  background: #0f766e !important;\n  color: #ffffff !important;\n  border-color: #0f766e !important;\n}\n\n.smyk234-act-bar{display:flex;align-items:center;gap:5px;flex-wrap:wrap;padding-top:6px;margin-top:2px;border-top:1px dashed #e2e8f0;}\n.smyk234-pill{display:inline-flex;align-items:center;gap:4px;font-size:10.8px;font-weight:800;padding:4px 9px;border-radius:7px;cursor:pointer;text-decoration:none;border:1px solid transparent;transition:all 0.13s ease;line-height:1.2;font-family:Inter,system-ui,sans-serif;white-space:nowrap;}\n.smyk234-pill.pdf{background:#0f766e;color:#ffffff;border-color:#0f766e;}\n.smyk234-pill.pdf:hover{background:#115e59;}\n.smyk234-pill.wa{background:#ecfdf5;color:#15803d;border-color:#86efac;}\n.smyk234-pill.wa:hover{background:#dcfce7;border-color:#22c55e;}\n.smyk234-pill.em{background:#eff6ff;color:#1d4ed8;border-color:#bfdbfe;}\n.smyk234-pill.em:hover{background:#dbeafe;}\n.smyk234-pill.web{background:#f8fafc;color:#334155;border-color:#cbd5e1;}\n.smyk234-pill.web:hover{background:#f1f5f9;color:#0f172a;}\n.smyk234-pill.regen{background:#fff7ed;color:#c2410c;border-color:#fdba74;}\n.smyk234-pill.regen:hover{background:#ffedd5;}\n.smyk234-pill.cmd{background:#fef3c7;color:#92400e;border-color:#f59e0b;}\n.smyk234-pill.cmd:hover{background:#fde68a;}\n\n/* Unified \"PDF\" Tab Workspace Layout */\n#smykPdfHubPanelV234 {\n  padding: 12px 16px 28px;\n  font-family: Inter, system-ui, -apple-system, sans-serif;\n  color: #0f172a;\n}\n.smyk234-hub-top {\n  background: linear-gradient(135deg, #0b2545 0%, #134e4a 100%);\n  color: #ffffff;\n  border-radius: 15px;\n  padding: 13px 18px;\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 12px;\n  flex-wrap: wrap;\n  margin-bottom: 12px;\n  box-shadow: 0 6px 18px rgba(15, 23, 42, 0.12);\n}\n.smyk234-mode-seg {\n  display: inline-flex;\n  background: rgba(255, 255, 255, 0.12);\n  padding: 3px;\n  border-radius: 10px;\n  gap: 4px;\n}\n.smyk234-mode-btn {\n  border: none;\n  background: transparent;\n  color: #e2e8f0;\n  font-size: 12px;\n  font-weight: 800;\n  padding: 6px 13px;\n  border-radius: 8px;\n  cursor: pointer;\n  transition: all 0.14s ease;\n}\n.smyk234-mode-btn.active {\n  background: #f59e0b;\n  color: #0f172a;\n}\n.smyk234-split {\n  display: grid;\n  grid-template-columns: 360px minmax(0, 1fr);\n  gap: 14px;\n  align-items: start;\n}\n@media (max-width: 980px) {\n  .smyk234-split { grid-template-columns: 1fr; }\n}\n.smyk234-side {\n  background: #ffffff;\n  border: 1px solid #cbd5e1;\n  border-radius: 14px;\n  padding: 12px;\n  display: flex;\n  flex-direction: column;\n  gap: 9px;\n  max-height: calc(100vh - 185px);\n  min-height: 540px;\n}\n.smyk234-list {\n  overflow-y: auto;\n  display: flex;\n  flex-direction: column;\n  gap: 6px;\n  padding-right: 3px;\n  flex: 1;\n}\n.smyk234-item {\n  border: 1px solid #e2e8f0;\n  background: #f8fafc;\n  border-radius: 10px;\n  padding: 8.5px 10px;\n  cursor: pointer;\n  transition: all 0.12s ease;\n  text-align: left;\n}\n.smyk234-item:hover {\n  border-color: #94a3b8;\n  background: #ffffff;\n}\n.smyk234-item.active {\n  border: 2px solid #0f766e;\n  background: #f0fdfa;\n  box-shadow: 0 3px 10px rgba(15, 118, 110, 0.1);\n}\n.smyk234-viewer-card {\n  background: #ffffff;\n  border: 1px solid #cbd5e1;\n  border-radius: 14px;\n  padding: 13px 15px;\n  display: flex;\n  flex-direction: column;\n  gap: 10px;\n  min-height: 540px;\n}\n.smyk234-frame {\n  width: 100%;\n  height: calc(100vh - 330px);\n  min-height: 460px;\n  border: 1px solid #cbd5e1;\n  border-radius: 11px;\n  background: #0f172a;\n}\n.smyk234-chip-flt {\n  border: 1px solid #cbd5e1;\n  background: #f8fafc;\n  color: #334155;\n  font-size: 11px;\n  font-weight: 700;\n  padding: 3.5px 9px;\n  border-radius: 999px;\n  cursor: pointer;\n}\n.smyk234-chip-flt.active {\n  background: #0f766e;\n  border-color: #0f766e;\n  color: #ffffff;\n}\n\n.smyk234-modal-bg{position:fixed;inset:0;background:rgba(15,23,42,0.58);z-index:99995;display:flex;align-items:center;justify-content:center;padding:16px;backdrop-filter:blur(2px);}\n.smyk234-modal{background:#ffffff;border-radius:16px;max-width:560px;width:100%;padding:20px 22px;box-shadow:0 24px 48px rgba(15,23,42,0.26);border:1px solid #cbd5e1;font-family:Inter,system-ui,sans-serif;color:#0f172a;max-height:90vh;overflow-y:auto;}\n.smyk234-inp{width:100%;border:1px solid #cbd5e1;border-radius:9px;padding:7.5px 10px;font-size:12.5px;color:#0f172a;background:#f8fafc;outline:none;box-sizing:border-box;}\n.smyk234-inp:focus{border-color:#0f766e;background:#ffffff;}\n.smyk234-ta{width:100%;border:1px solid #cbd5e1;border-radius:10px;padding:9px 11px;font-size:12.5px;line-height:1.46;color:#1e293b;background:#f8fafc;resize:vertical;min-height:110px;font-family:Inter,system-ui,sans-serif;box-sizing:border-box;}\n</style>\n<script id=\"smykDynamicBrochuresJsV234\">\n(function(){\n  if (window.__SMYK_DYNAMIC_BROCHURES_V236_0__) return;\n  window.__SMYK_DYNAMIC_BROCHURES_V236_0__ = true;\n\n  var FALLBACK_COURSES_234 = [[\"ADHRM\", \"ADHRM — 1-Year Advanced Diploma in HR Management, Statutory Payroll & Analytics\", \"Accounting & Finance\", \"1-Year Job Diploma\", \"1 Year\", \"1qsHw1GBhBRT33P16-jUjyTHeEB5tEhiE\", \"adhrm-advanced-diploma-human-resource-management\"], [\"DAFA\", \"DAFA — Diploma in Corporate Finance, TallyPrime & SAP FICO\", \"Accounting & Finance\", \"1-Year Job Diploma\", \"1 Year\", \"1t7nhOWWI-eFOZkU2Wec4W9QceJ3DU2GC\", \"dafa-1-year-diploma-in-corporate-finance-tallyprime-gst-sap-fico\"], [\"ADCE\", \"ADCE — Advanced Diploma in Civil CAD, Revit BIM & Structural Design\", \"CAD, Civil & Interior\", \"1-Year Job Diploma\", \"1 Year\", \"1dIjx_I05sknoUNIILAPtKeXrCfBiZypD\", \"adce-1-year-advanced-diploma-in-civil-cad-revit-bim-course\"], [\"ADID\", \"ADID — Advanced Diploma in Interior Design & 3D Visualization\", \"CAD, Civil & Interior\", \"1-Year Job Diploma\", \"1 Year\", \"15dom-YjiZA1A_OAP891TvGlRGLdwjwhw\", \"adid-1-year-advanced-diploma-in-interior-architecture-3d-visualization\"], [\"ADDA\", \"ADDA — Advanced Diploma in Data & Business Analytics\", \"Data, Excel & AI\", \"1-Year Job Diploma\", \"1 Year\", \"1QWq__hdqI6mHlbHthRE9pVUu0FqvHWcc\", \"adda-1-year-advanced-diploma-in-data-business-analytics\"], [\"APDS\", \"APDS — Advanced Programme in Data Science & AI\", \"Data, Excel & AI\", \"1-Year Job Diploma\", \"1 Year\", \"18YjJx4OLeUAr78x-WA3AQVSx4SCGAXWk\", \"apds-1-year-advanced-programme-in-data-science-machine-learning-ai-course\"], [\"MDGAI\", \"MDGAI — Master Diploma in Generative AI & Digital Skills\", \"Data, Excel & AI\", \"1-Year Job Diploma\", \"1 Year\", \"17nb8IR0-oZGDwZ99noav4fp-0mP3K6U6\", \"mdgai-1-year-master-diploma-in-generative-ai-prompt-engineering-automation\"], [\"ADJD\", \"ADJD — Advanced Diploma in 3D CAD Jewellery Design\", \"Design, Video & 3D\", \"1-Year Job Diploma\", \"1 Year\", \"1c06ONXbm9K7U56Lp8ZxHVhLobFhhTUot\", \"adjd-1-year-advanced-diploma-in-jewellery-design-course\"], [\"DAM 3D\", \"DAM 3D — Diploma in 3D Animation, VFX & Multimedia\", \"Design, Video & 3D\", \"1-Year Job Diploma\", \"1 Year\", \"1Akz6ypdLda1_JAf3yVori58FGHx1NZCH\", \"dam-3d-1-year-diploma-in-3d-animation-vfx-multimedia-production\"], [\"ADSMS\", \"ADSMS — 1-Year Advanced Diploma in Digital Sales, CRM & Revenue Leadership\", \"Digital Marketing & E-Com\", \"1-Year Job Diploma\", \"1 Year\", \"1JH9-nLFbfPT1CbFqTzcKsB1UFovlDCrY\", \"adsms-advanced-diploma-sales-marketing-skills\"], [\"MPDM\", \"MPDM — Master Program in AI Digital Marketing\", \"Digital Marketing & E-Com\", \"1-Year Job Diploma\", \"1 Year\", \"1R2nGCSXoACpnGD9X-4LW_aKtDkRrdMYz\", \"mpdm-1-year-master-program-in-ai-powered-digital-performance-marketing-course\"], [\"ADCHN\", \"ADCHN — Advanced Diploma in Hardware, CCNA & Cloud Networking\", \"Networking, Cloud & Cyber\", \"1-Year Job Diploma\", \"1 Year\", \"16lxv0fC9PyFytukEOqBhKe4oKQr8cDfv\", \"adchn-1-year-advanced-diploma-in-hardware-ccna-course\"], [\"ADEH\", \"ADEH — Advanced Diploma in Cyber Security & Ethical Hacking\", \"Networking, Cloud & Cyber\", \"1-Year Job Diploma\", \"1 Year\", \"1NEa-s1jC3V7VnE416QyJvh1UvOyTG8Xb\", \"adeh-1-year-advanced-diploma-in-cyber-security-ethical-hacking\"], [\"ADCA\", \"ADCA — Advanced Diploma in Computer Applications\", \"Programming & App Dev\", \"1-Year Job Diploma\", \"1 Year\", \"14ATZ3SIsnqKyizlhzscCmxqSDRUW4mI3\", \"adca-1-year-advanced-diploma-in-computer-applications-full-stack-it\"], [\"ADGD\", \"ADGD — 1-Year Advanced Diploma in Unity 3D Game Development & C# Scripting\", \"Programming & App Dev\", \"1-Year Job Diploma\", \"1 Year\", \"15evIu-cx0eR3Gvx7nxRppamUHd4Kpjk6\", \"adgd-advanced-diploma-game-development\"], [\"ADWDD\", \"ADWDD — Advanced Diploma in Web Design & Full-Stack Development\", \"Web & Full Stack\", \"1-Year Job Diploma\", \"1 Year\", \"1bTni1W6o-8kbfbIGWAfbislMdPlshX3t\", \"adwdd-advanced-diploma-in-web-development-course\"], [\"SMYK-239\", \"CAP — Certified Accounts Professional (Tally, GST & Tax)\", \"Accounting & Finance\", \"Govt & Exam\", \"3-4 Months\", \"14myXBMGlhmAV9ByLXitdzMw8If7pVOf6\", \"cap-certified-accounts-tallyprime-gst-tax-professional-course\"], [\"SMYK-240\", \"CIA — Certified Industrial Accountant (Tally, GST, TDS & Audit)\", \"Accounting & Finance\", \"Govt & Exam\", \"6 Months\", \"1Ty0Cxdxhz6HUds3SiIN9CZc1rzmGEHt9\", \"cia-certified-industrial-accountant-course\"], [\"SMYK-241\", \"DFA — 1-Year Diploma in Financial Accounting & Taxation\", \"Accounting & Finance\", \"Govt & Exam\", \"1 Yr\", \"1RAMuVHa1k8y6KTxbhSFpXhRYjXc_nNBq\", \"dfa-1-year-diploma-in-financial-accounting-taxation-erp\"], [\"SMYK-057\", \"DOAP — Diploma in Office Automation, Tally & Publishing\", \"Accounting & Finance\", \"Regular Course\", \"6 months\", \"1YcaBjSjcL9FMasECQc55MIRZO8wSGXrH\", \"doap-diploma-in-office-automation-tally-desktop-publishing\"], [\"SMYK-039\", \"Diploma in Banking & Finance (BFSI)\", \"Accounting & Finance\", \"Regular Course\", \"4-6 Months\", \"14a2qZ4wbWimU3l6162OGHKpOxyDl_zWN\", \"professional-diploma-in-banking-bfsi-operations-finance\"], [\"SMYK-035\", \"GST Return Filing, E-Invoicing & E-Way Bill\", \"Accounting & Finance\", \"Regular Course\", \"1 month\", \"1QFmFdr4_YIXLbYNyNJo2uwOmHSOa1fij\", \"practical-gst-return-filing-e-invoicing-e-way-bill-course\"], [\"SMYK-238\", \"RS-CFA — Rajasthan Govt. Financial Accounting Certificate\", \"Accounting & Finance\", \"Govt & Exam\", \"2 Months\", \"1VSSFC71v1fvRZLbgpetS5lCN4bU69pYl\", \"rs-cfa-rkcl-rajasthan-financial-accounting-course\"], [\"SMYK-036\", \"SAP FICO (Finance & Controlling ERP)\", \"Accounting & Finance\", \"Regular Course\", \"2 Months\", \"16plF4VtkJjWakXJEftu83D-eBZ2arzwA\", \"sap-fico-course\"], [\"SMYK-119\", \"SAP MM (Materials Management ERP)\", \"Accounting & Finance\", \"Regular Course\", \"1.5 Months\", \"1AhcLOvKHD425FQH2PmYL4H_4Q0OdIweB\", \"sap-mm-course\"], [\"SMYK-118\", \"Stock Market, Technical Analysis & Price Action\", \"Accounting & Finance\", \"Regular Course\", \"3.5 Months\", \"1f0UoR2bI-eHys_SDp5Fmx_YZdJaszbR1\", \"stock-market-technical-analysis-trading-course\"], [\"SMYK-034\", \"TallyPrime with GST\", \"Accounting & Finance\", \"Regular Course\", \"2.5 Months\", \"1LJIAMwMg-UPusNCkPZ-9GJZCq5HgNiSf\", \"tallyprime-with-complete-gst-return-filing-course\"], [\"SMYK-034-PLUS\", \"TallyPrime, GST & Advanced Excel MIS Combo (PLUS)\", \"Accounting & Finance\", \"PLUS Upgrade Course\", \"3.5 Months\", \"1O0v_U5_VU7DLYj70aYkFi61tHrgI3iOG\", \"tallyprime-gst-return-filing-plus-course\"], [\"SMYK-107\", \"AutoCAD (2D & 3D)\", \"CAD, Civil & Interior\", \"Regular Course\", \"1.5 months\", \"1LCApy1MGy3LqE3Bp966FKfhOzGHo_y1w\", \"autocad-2d-drafting-3d-modeling-course\"], [\"SMYK-110-PLUS\", \"AutoCAD + 3ds Max + V-Ray Interior Design Combo (PLUS)\", \"CAD, Civil & Interior\", \"PLUS Upgrade Course\", \"3.5 Months\", \"1UNWs07PR6GvypskSgt9BreffAvcU7Csn\", \"autocad-3ds-max-chaos-v-ray-interior-visualization-plus-course\"], [\"SMYK-107-PLUS\", \"AutoCAD 2D/3D + Revit Architecture BIM Combo (PLUS)\", \"CAD, Civil & Interior\", \"PLUS Upgrade Course\", \"3 Months\", \"1JCYhc59WElXB3rsw3W8JnF750h36FQLk\", \"autocad-2d-3d-revit-architecture-bim-complete-cad-plus-course\"], [\"SMYK-108\", \"Autodesk 3ds Max (3D Interior & Architecture)\", \"CAD, Civil & Interior\", \"Regular Course\", \"1.5 months\", \"1uhYTJobWrqa2gnms9bZfHdVTc8Ef6RO_\", \"autodesk-3ds-max-interior-architectural-3d-modeling-course\"], [\"SMYK-231\", \"Autodesk ArtCAM (2D/3D CNC Router & Wood Design)\", \"CAD, Civil & Interior\", \"Regular Course\", \"1.5 months\", \"1Jf98V1eIJK5NMZVBq372_j7u-iebgapU\", \"autodesk-artcam-2d-3d-wood-stone-cnc-router-relief-design-course\"], [\"SMYK-152\", \"Autodesk Revit Architecture (3D BIM)\", \"CAD, Civil & Interior\", \"Regular Course\", \"1.5 Months\", \"1jZoRE3TzSsdfVoNO4KCiU1_RjXA7-rrK\", \"autodesk-revit-architecture-bim-course\"], [\"SMYK-151\", \"CNC & VMC Programming (G-Code & M-Code)\", \"CAD, Civil & Interior\", \"Regular Course\", \"1.5 months\", \"1WRh3WuUegKgxRjdVKbpS-oqdH3ZJdneT\", \"cnc-turning-vmc-milling-g-code-programming-course\"], [\"SMYK-111\", \"Certificate Diploma in Interior Design & AutoCAD (4 Months)\", \"CAD, Civil & Interior\", \"Regular Course\", \"3-4 Months\", \"17m5Kn09kjoio8tIT5FgNu4geEDxW_ZCo\", \"fast-track-diploma-in-interior-design-architectural-cad\"], [\"SMYK-109\", \"Chaos V-Ray Photorealistic Rendering\", \"CAD, Civil & Interior\", \"Regular Course\", \"1 months\", \"1WRRd6DkIqsR6mXhAbBex2cELKN6AJWFg\", \"chaos-v-ray-photorealistic-architectural-rendering-course\"], [\"SMYK-112\", \"Diploma in Interior Design & 3D Architecture (6 Months)\", \"CAD, Civil & Interior\", \"Regular Course\", \"6 Months\", \"1H0MOD1tNGqNYweb36kAkMIpZmtfGG2UY\", \"professional-diploma-in-interior-design-3d-architecture\"], [\"SMYK-112-PLUS\", \"Interior Design, 3ds Max & V-Ray Studio Diploma (PLUS)\", \"CAD, Civil & Interior\", \"PLUS Upgrade Course\", \"6.5 Months\", \"1-jUC6HF6Tfnn8keItFKEDPhbsFfuwRUH\", \"professional-interior-design-3ds-max-v-ray-photorealistic-studio-plus-course\"], [\"SMYK-223\", \"Oracle Primavera P6 Project Planning\", \"CAD, Civil & Interior\", \"Regular Course\", \"1.5 months\", \"1a1falGOMsmrrr0K2xxIglDuj5Kr8ZV33\", \"oracle-primavera-p6-epc-construction-project-scheduling-course\"], [\"SMYK-153\", \"STAAD.Pro Structural Analysis & Design\", \"CAD, Civil & Interior\", \"Regular Course\", \"1.5 Months\", \"1Eg5lDYZytRLKZkCgySr2TYMkB6eErNV1\", \"staad-pro-structural-analysis-design-course\"], [\"SMYK-154\", \"SketchUp 3D Interior & Space Modeling\", \"CAD, Civil & Interior\", \"Regular Course\", \"1 month\", \"1P7AFvSBYARJ3OkNlWYgLzF0OsBefxTWz\", \"sketchup-3d-interior-architectural-space-modeling-course\"], [\"SMYK-221\", \"SolidWorks 3D Mechanical CAD\", \"CAD, Civil & Interior\", \"Regular Course\", \"2 Months\", \"1bG6k4OPNplZa6cRVA2G9npF3IE6AcA-l\", \"dassault-solidworks-3d-mechanical-part-sheet-metal-assembly-course\"], [\"ADDA-PLUS\", \"ADDA PLUS — Data & Business Analytics + GenAI Diploma (13 Months)\", \"Data, Excel & AI\", \"PLUS Upgrade Course\", \"13 Months\", \"1YUo73IXGuawwqYYfd0buKLNDcvJYXDYx\", \"adda-plus-1-year-data-business-analytics-diploma-with-genai-bootcamp\"], [\"SMYK-043-PLUS\", \"Advanced Data Analytics, Power BI, Python & GenAI (PLUS)\", \"Data, Excel & AI\", \"PLUS Upgrade Course\", \"7-9 Months\", \"1AO9S8JTW1B4zOZkAI79VMZ9--JQCh9ZZ\", \"professional-diploma-in-data-analytics-power-bi-python-plus\"], [\"SMYK-043\", \"Advanced Diploma in Data Analytics, Power BI & Python\", \"Data, Excel & AI\", \"Regular Course\", \"6-8 Months\", \"1Se8RCtAfk5d4QH6djPAC0ZFuTTqyk2PT\", \"professional-diploma-in-data-analytics-power-bi-python\"], [\"SMYK-028-PLUS\", \"Advanced Excel, Power BI & AI MIS Automation (PLUS)\", \"Data, Excel & AI\", \"PLUS Upgrade Course\", \"2.5 Months\", \"19WStTTqD8-6yQVGsARICElL6aPEdKLhl\", \"advanced-ms-excel-power-bi-ai-mis-dashboard-automation-plus-course\"], [\"SMYK-028\", \"Advanced MS Excel & MIS Formulas\", \"Data, Excel & AI\", \"Regular Course\", \"1 Month\", \"14Te5XbmKSQbhgvfKKTFyuccIGqGNZkK4\", \"advanced-ms-excel-power-query-ai-formulas-macro-automation-course\"], [\"SMYK-094\", \"Advanced Python & Django Framework\", \"Data, Excel & AI\", \"Regular Course\", \"2 Months\", \"1PnHDmtdVSs12tANDXT1IMUIK8H-uB_Z0\", \"advanced-python-django-backend-web-engineering-course\"], [\"SMYK-090\", \"Artificial Intelligence (AI) Foundations\", \"Data, Excel & AI\", \"Regular Course\", \"1.5 Months\", \"1-1S8k0tp9PdMziENYOAR7oNGqzu8MPPe\", \"artificial-intelligence-neural-network-foundations-course\"], [\"SMYK-029\", \"Basic & Advanced MS Excel Combo\", \"Data, Excel & AI\", \"Regular Course\", \"1.5 Months\", \"1A4-zETj30JqN_n_48I67DYVOdGoYjseT\", \"complete-ms-excel-mastery-combo\"], [\"SMYK-027\", \"Basic MS Excel\", \"Data, Excel & AI\", \"Regular Course\", \"1 Month\", \"1SL6MVT8jN-9oWMRoOyVrli_jOrcNSVBq\", \"ms-excel-essentials-smart-spreadsheet-foundations-course\"], [\"SMYK-029-PLUS\", \"Complete MS Excel & AI Copilot Combo (PLUS)\", \"Data, Excel & AI\", \"PLUS Upgrade Course\", \"2 Months\", \"1p6lRbeMfr4SVqD4Qgn1WjgzPJlDyEI2Q\", \"complete-ms-excel-mastery-combo-plus\"], [\"SMYK-091\", \"Data Science & Machine Learning with Python\", \"Data, Excel & AI\", \"Regular Course\", \"1.5 Months\", \"1jawQ-hLhPK57871CbeSF12RutzYAEUhF\", \"machine-learning-with-python-scikit-learn-predictive-models-course\"], [\"SMYK-044-PLUS\", \"Diploma in Data Analytics & AI Tools (PLUS)\", \"Data, Excel & AI\", \"PLUS Upgrade Course\", \"4.5 Months\", \"1YaUAx8O41Z80nAkNE2h7euqY-ycaQkkn\", \"foundation-diploma-in-data-analytics-plus\"], [\"SMYK-044\", \"Diploma in Data Analytics (Excel, SQL & BI)\", \"Data, Excel & AI\", \"Regular Course\", \"4 Months\", \"1IIJo0Q-oHYetC1jvnqBeKF8oArFGPuMl\", \"foundation-diploma-in-data-analytics-excel-sql\"], [\"SMYK-092\", \"Diploma in Data Science, Machine Learning & AI\", \"Data, Excel & AI\", \"Regular Course\", \"3-4 Months\", \"126aKaVgu5L7DnK5X0HP8TO2iMk-Pr4C1\", \"professional-diploma-in-machine-learning-deep-learning-ai\"], [\"SMYK-042\", \"Diploma in MIS Reporting, Excel & SQL\", \"Data, Excel & AI\", \"Regular Course\", \"4-6 Months\", \"1Jx2Q3EVFJdi8fz5QNCe-rvhFcyh7zFc8\", \"professional-diploma-in-mis-reporting-advanced-excel-sql\"], [\"SMYK-042-PLUS\", \"Diploma in MIS, Excel, SQL & AI Analytics (PLUS)\", \"Data, Excel & AI\", \"PLUS Upgrade Course\", \"5-6.5 Months\", \"1hPETnbv2lUu6K2jn4MTmqQdS01Xh4KtI\", \"professional-diploma-in-mis-excel-sql-plus\"], [\"SMYK-040\", \"Generative AI, ChatGPT & Office Productivity\", \"Data, Excel & AI\", \"Regular Course\", \"3 Weeks\", \"1dWdDSNkCOFBOJgX-ixzGNH3L8PjSVlD5\", \"generative-ai-chatgpt-workplace-productivity-bootcamp\"], [\"SMYK-038\", \"Microsoft Power BI & Interactive Dashboards\", \"Data, Excel & AI\", \"Regular Course\", \"1.5 Months\", \"1mYiFxgy_tTqWcYpanKtXX3NYQFIqVEE9\", \"microsoft-power-bi-dax-interactive-business-dashboards-course\"], [\"SMYK-093\", \"Python Programming\", \"Data, Excel & AI\", \"Regular Course\", \"1.5 mths\", \"1jpx4ET_FTFy2Ap5hnpo8tKNsY_rq95TU\", \"python-programming-from-zero-to-automation-projects-course\"], [\"SMYK-045\", \"SQL Database & Data Querying\", \"Data, Excel & AI\", \"Regular Course\", \"35-38 Days\", \"1W3Ckh7SuB4gSbTpOEKFaCHNYn_m6jGcp\", \"sql-database-querying-relational-data-analytics-course\"], [\"SMYK-156\", \"3D Jewellery CAD Design (Rhino 3D & Matrix)\", \"Design, Video & 3D\", \"Regular Course\", \"2.5 Months\", \"10UJSMNfy7qkuGc4-daAetJmQffO5p3-R\", \"3d-jewellery-cad-design-mastery-rhino-3d-gemvision-matrix-course\"], [\"SMYK-126\", \"Adobe After Effects (Motion Graphics & VFX)\", \"Design, Video & 3D\", \"Regular Course\", \"2 Months\", \"1IvVP4ouxOEZclq0bTkuOrUO5hsEqervA\", \"adobe-after-effects-motion-graphics-visual-effects-course\"], [\"SMYK-053\", \"Adobe Illustrator\", \"Design, Video & 3D\", \"Regular Course\", \"1.5 month\", \"1hWgLcFiwhQ0osJOMgMaxGoulsMjGTpy1\", \"adobe-illustrator-brand-identity-vector-graphic-design-course\"], [\"SMYK-050\", \"Adobe Photoshop\", \"Design, Video & 3D\", \"Regular Course\", \"1 month\", \"1YYmKr3pKkqfGN4xLLO8jDWpj3XyIqgBd\", \"adobe-photoshop-advanced-photo-retouching-creative-design-course\"], [\"SMYK-124\", \"Adobe Premiere Pro Video Editing\", \"Design, Video & 3D\", \"Regular Course\", \"2 Months\", \"16zxtxkyNNSEZY_BdHAGJz6dseWC3Xngi\", \"adobe-premiere-pro-cinematic-video-reels-editing-course\"], [\"SMYK-051\", \"Canva Pro & Social Media Design\", \"Design, Video & 3D\", \"Regular Course\", \"15 Days\", \"16qn3j_PTbGNUZOc1dyh-rCp0Pa5WcPKl\", \"canva-pro-social-media-visual-branding-fast-track-course\"], [\"SMYK-049\", \"CorelDRAW Graphic & Print Design\", \"Design, Video & 3D\", \"Regular Course\", \"1 month\", \"1JShXeO0AuJlghDOqTQBb1oxWsKBGFG8i\", \"coreldraw-vector-illustration-print-packaging-design-course\"], [\"SMYK-048\", \"Desktop Publishing (DTP — CorelDRAW, Photoshop & InDesign)\", \"Design, Video & 3D\", \"Regular Course\", \"2 -3 Months\", \"1hfMl4pEjmPBA-1ZMXZTnFELpSznsItvp\", \"desktop-publishing-coreldraw-photoshop-indesign-course\"], [\"SMYK-047\", \"Graphic Design Diploma (Photoshop, Illustrator, CorelDRAW & InDesign)\", \"Design, Video & 3D\", \"Regular Course\", \"4-6 months\", \"1i2_bwZfNZZCgyyuEsgdg5660DFmr0bT2\", \"professional-diploma-in-graphic-design\"], [\"SMYK-047-PLUS\", \"Graphic Design, AI Creative Tools & Adobe Cert Diploma (PLUS)\", \"Design, Video & 3D\", \"PLUS Upgrade Course\", \"5-6.5 Months\", \"1lrQpkBRJqR64t8DFQlxnJP9wEv7PrBl0\", \"professional-diploma-in-graphic-design-plus\"], [\"SMYK-126-PLUS\", \"Premiere Pro Video Editing + After Effects VFX Studio (PLUS)\", \"Design, Video & 3D\", \"PLUS Upgrade Course\", \"4 Months\", \"1Tp2e0JLcNTdEkJ0i_1yJecTYt7hi5jdZ\", \"pro-video-editing-motion-vfx-studio-plus-course\"], [\"SMYK-124-PLUS\", \"Premiere Pro Video Editing + Photoshop Combo (PLUS)\", \"Design, Video & 3D\", \"PLUS Upgrade Course\", \"3 Months\", \"1UidrEmqta1sp79FF7tfcBRm_aD2RM9Vb\", \"adobe-premiere-pro-video-editing-plus-course\"], [\"SMYK-125\", \"Wondershare Filmora Video Editing\", \"Design, Video & 3D\", \"Regular Course\", \"1 Month\", \"1JqEUSsTEKvOMBmhA6nvF_bnLMXvMn13p\", \"wondershare-filmora-youtube-video-editing-course\"], [\"SMYK-074\", \"Advanced Performance Marketing, GA4 & AI Automation\", \"Digital Marketing & E-Com\", \"Regular Course\", \"4-5 Months\", \"1fDcuVzuJUz24sMc84466u1Ymhq5PZi2H\", \"advanced-performance-marketing-ga4-seo-ai-automation-course\"], [\"SMYK-073\", \"Digital Marketing, SEO & Meta/Google Ads\", \"Digital Marketing & E-Com\", \"Regular Course\", \"3.5 to 4 Months\", \"1CYEdqu7rKUJNV_ufIx3ChFJZuRbv78by\", \"ai-powered-digital-marketing-seo-meta-google-ads-affiliate-funnels-course\"], [\"SMYK-075\", \"E-Commerce Management (Amazon, Flipkart & D2C)\", \"Digital Marketing & E-Com\", \"Regular Course\", \"1.5 Months\", \"1E2X-rqbZ9nwq4F46_EzTu2DRgJtYFCgB\", \"e-commerce-marketplace-management-course\"], [\"SMYK-076\", \"WordPress Website Design\", \"Digital Marketing & E-Com\", \"Regular Course\", \"1 Month\", \"1z7RnIPSZUkODi4nUg5nvufFLdc2ofxVH\", \"wordpress-cms-business-website-design-course\"], [\"SMYK-076-PLUS\", \"WordPress, E-Commerce & On-Page SEO Combo (PLUS)\", \"Digital Marketing & E-Com\", \"PLUS Upgrade Course\", \"2 Months\", \"1A8oIRsfYKiuxl95ttB2V6aS410j8qhWT\", \"wordpress-business-website-plus-course\"], [\"UNI-V04\", \"B.Com — Bachelor of Commerce (3 Years, UGC)\", \"Govt Exams & Degrees\", \"University Degree\", \"3 Years\", \"11K6q9TzmaImzr7x_7eLBoK3oRUOvmMwN\", \"ugc-bcom-bachelor-of-commerce-degree\"], [\"UNI-V02\", \"BBA — Bachelor of Business Administration (3 Years, UGC)\", \"Govt Exams & Degrees\", \"University Degree\", \"3 Years\", \"1hjI4Jp7jaaATN1DulHShwDvNL0CLvEZU\", \"ugc-bba-bachelor-of-business-administration-degree\"], [\"UNI-V03\", \"BCA — Bachelor of Computer Applications (3 Years, UGC)\", \"Govt Exams & Degrees\", \"University Degree\", \"3 Years\", \"1mwWJOqW24vGOdbua7MOEQ449sd6Yolpl\", \"ugc-entitled-bca-vivekananda-global-university-course\"], [\"SMYK-026\", \"Basic Computer & MS Office\", \"Govt Exams & Degrees\", \"Regular Course\", \"1.5 Months\", \"1jIRsop9n0ReoJ3XUGoLA_QlZbHNQxSiT\", \"computer-fundamentals-ms-office-digital-literacy-course\"], [\"SMYK-058\", \"DCA — Diploma in Computer Applications (6 Months)\", \"Govt Exams & Degrees\", \"Regular Course\", \"6 Months\", \"1A4k8z-Mma6JE1J9raduDbVun9ViNqTVg\", \"dca-6-month-diploma-in-computer-applications-office-it\"], [\"SMYK-024\", \"English Touch Typing (Govt & Court Exams)\", \"Govt Exams & Degrees\", \"Regular Course\", \"1Month\", \"1MXyN0eTx3TcldqhGPAQyTz9TEPojox__\", \"high-speed-english-touch-typing-course\"], [\"SMYK-031\", \"High Court & LDC Computer Efficiency Test\", \"Govt Exams & Degrees\", \"Regular Course\", \"2 Months\", \"1JbHj1LP1VLI7ca7fcXV-BMnudKkApw5l\", \"high-court-ldc-computer-efficiency-test-mastery-course\"], [\"SMYK-025\", \"Hindi Typing — KrutiDev & Mangal (Govt Exams)\", \"Govt Exams & Degrees\", \"Regular Course\", \"1 Month\", \"1azJjcXGpQpg2ulhlCp_DjBOo5qftIn6Z\", \"high-speed-hindi-krutidev-mangal-typing-course\"], [\"UNI-V05\", \"MBA — Master of Business Administration (2 Years, UGC)\", \"Govt Exams & Degrees\", \"University Degree\", \"2 Years\", \"1_EBNtjhm0zLu_9d2j_Sr8uYvls2sQ1Xs\", \"ugc-mba-master-of-business-administration-degree\"], [\"UNI-V06\", \"MCA — Master of Computer Applications (2 Years, UGC)\", \"Govt Exams & Degrees\", \"University Degree\", \"2 Years\", \"14YBLaJPydQTTaf-sptK8TuR9_Twepi-A\", \"ugc-mca-master-of-computer-applications-degree\"], [\"SMYK-030\", \"MS Office 365 (Word, Excel & PowerPoint)\", \"Govt Exams & Degrees\", \"Regular Course\", \"2 Months\", \"1rrgVEYKHZEsutJGDH6hfy3hMo0O_wWEk\", \"microsoft-office-365-specialist-course\"], [\"SMYK-237\", \"MS-CIT (Maharashtra Govt. & MKCL Computer Course)\", \"Govt Exams & Degrees\", \"Govt & Exam\", \"50 Hours\", \"1wSq5GYm3oOTjEW-nghU7rzgsdhTL6j1n\", \"ms-cit-maharashtra-state-certificate-in-it-course\"], [\"SMYK-243\", \"NIELIT 'O' Level (1-Year Govt. IT Diploma)\", \"Govt Exams & Degrees\", \"Govt & Exam\", \"1 Yr\", \"1DjBKJoU4qTKUx26XJbElzpKWKBInrVi1\", \"nielit-o-level-1-year-govt-of-india-it-foundation-diploma\"], [\"SMYK-248\", \"NIELIT ACC — Awareness in Computer Concepts\", \"Govt Exams & Degrees\", \"Govt & Exam\", \"1 Month\", \"1ERKbL7uaxFTmbHVGG4ErfAOlSYui8-ea\", \"nielit-acc-awareness-in-computer-concepts-course\"], [\"SMYK-245\", \"NIELIT CCC (Govt. Exam Computer Course)\", \"Govt Exams & Degrees\", \"Govt & Exam\", \"2 Months\", \"11IqfTeJNqWmtH2l4S9orv0EyeQYkIMgJ\", \"nielit-ccc-course-on-computer-concepts\"], [\"SMYK-246\", \"NIELIT CCC Plus\", \"Govt Exams & Degrees\", \"Govt & Exam\", \"126 Hrs\", \"1I3K0MqjDSh8yOF68_yl8SVvVEBsfhGeK\", \"nielit-ccc-plus-advanced-office-e-governance-certificate-course\"], [\"SMYK-253\", \"NIOS 10th / 12th Open Schooling\", \"Govt Exams & Degrees\", \"Govt & Exam\", \"1 Year\", \"1nTrhJAF7bZw8PDWvw4aBPQPMv9heImkQ\", \"nios-10th-12th-open-school-admission-guidance\"], [\"SMYK-171\", \"PGDCA — Post Graduate Diploma in Computer Applications\", \"Govt Exams & Degrees\", \"Govt & Exam\", \"1 Year\", \"1sBKbDUIjTgUNnS3sU0mdpL-vmQuxpkUA\", \"pgdca-post-graduate-diploma-in-computer-applications\"], [\"SMYK-235\", \"RS-CIT (Rajasthan Govt. & RKCL Computer Course)\", \"Govt Exams & Degrees\", \"Govt & Exam\", \"50 Hours\", \"1plQUd6FIRpjBlaOmxWAFDPfLXPREc8xp\", \"rs-cit-rajasthan-state-certificate-in-it-course\"], [\"SMYK-236\", \"RS-CIT Re-Exam\", \"Govt Exams & Degrees\", \"Govt & Exam\", \"1.5 - 2 Months\", \"1LvD-FViM_dYKJHlAd83LzaOmXGSgJSoK\", \"rs-cit-re-examination-slot-practice-prep\"], [\"SMYK-190\", \"AWS, Azure & DevOps Cloud Computing\", \"Networking, Cloud & Cyber\", \"Regular Course\", \"1.5 months\", \"1iK4gsWCdJp8OzodY21nqSwzw8zQ7KoZJ\", \"multi-cloud-devops-foundations-course\"], [\"SMYK-089\", \"Cisco CCNA (Routing & Switching)\", \"Networking, Cloud & Cyber\", \"Regular Course\", \"2 Months\", \"1S5NjwKcnnQqvsiOdnRNBmMsvd3RZelKv\", \"cisco-ccna-enterprise-routing-switching-course\"], [\"SMYK-086\", \"CompTIA A+ PC Hardware & Troubleshooting\", \"Networking, Cloud & Cyber\", \"Regular Course\", \"2 - 3 mths\", \"14hspRclBGn_HaDiGoml6JMKxAcItqsdr\", \"comptia-a-pc-hardware-troubleshooting-os-support-course\"], [\"SMYK-085\", \"CompTIA Network+ (N+) Networking\", \"Networking, Cloud & Cyber\", \"Regular Course\", \"1 month\", \"1ci1SG8WN5SH-raFCuEGItqzubg4froEM\", \"comptia-network-enterprise-networking-foundations-course\"], [\"SMYK-087\", \"Diploma in IT Hardware, Networking & Cloud (CHNE)\", \"Networking, Cloud & Cyber\", \"Regular Course\", \"6 Months\", \"1u3_9B6UmoGj6XnmrXrBNtU28_BxQIYCg\", \"diploma-in-hardware-networking-chne-course\"], [\"SMYK-088\", \"Ethical Hacking & Cyber Security (CEH)\", \"Networking, Cloud & Cyber\", \"Regular Course\", \"2 Months\", \"1a_qvGFM9TBtg-k0v4MivfxFT87mFb7T_\", \"certified-ethical-hacking-cyber-security-defense-course\"], [\"SMYK-100\", \"Advanced Java (J2EE, JSP & Servlets)\", \"Programming & App Dev\", \"Regular Course\", \"1.5 mths\", \"1mfcO5BK1VRh6Il0fypzMZXJm77rMA2Fs\", \"advanced-java-course\"], [\"SMYK-097\", \"C & C++ Programming Combo\", \"Programming & App Dev\", \"Regular Course\", \"2.5 mth\", \"1Mv-PQhew-hS9NK23XPEzMbTbXcdcgh7o\", \"c-c-programming-logic-mastery-combo\"], [\"SMYK-095\", \"C Programming\", \"Programming & App Dev\", \"Regular Course\", \"1.5 mths\", \"1EOxCA96xQYYtS0i6O2PxOiiFw8erM6Bm\", \"c-programming-structured-logic-building-course\"], [\"SMYK-096\", \"C++ Object-Oriented Programming\", \"Programming & App Dev\", \"Regular Course\", \"1 mth\", \"1d_9AL8YKkSzOkLrSolYTg8OjM3l2gY-g\", \"c-object-oriented-programming-course\"], [\"SMYK-101\", \"Complete Java Developer Diploma (Core + Advanced Java)\", \"Programming & App Dev\", \"Regular Course\", \"3 Months\", \"11w-xG_rP5ZfNYoc-p4dttXJxFny9ULF3\", \"complete-java-developer-combo\"], [\"SMYK-099\", \"Core Java Programming\", \"Programming & App Dev\", \"Regular Course\", \"1.5 mths\", \"1keKUnZc7Gbv5XQffZELuIPBPmJehVtbl\", \"core-java-object-oriented-programming-course\"], [\"SMYK-098\", \"Data Structures & Algorithms (DSA in C/C++)\", \"Programming & App Dev\", \"Regular Course\", \"1.5 mths\", \"1VD59BXb8h8DOA5HWVx8EdWqXafunryks\", \"data-structures-algorithms-for-coding-interviews-course\"], [\"SMYK-144\", \"Flutter Mobile App Development (Android & iOS)\", \"Programming & App Dev\", \"Regular Course\", \"1.5 Months\", \"1xnHlv0O0qxNHqdUUrVZiSgPQFF_uJZrH\", \"flutter-cross-platform-ios-android-app-development-course\"], [\"SMYK-022\", \"Corporate Interview, GD & Resume Preparation\", \"Spoken English & Abroad\", \"Regular Course\", \"3 Weeks\", \"1RSPPmWk083rc9UbUwRwmdLJeAoTIu7c6\", \"corporate-interview-mastery-gd-resume-building-course\"], [\"SMYK-163\", \"German Language (Goethe A1 Beginner)\", \"Spoken English & Abroad\", \"Regular Course\", \"2.5 Months\", \"1fdLtIBywI5if4C_eeCL5xABHDtPj-Ss4\", \"german-language-goethe-a1-beginner-course\"], [\"SMYK-116\", \"IELTS Academic & General Preparation\", \"Spoken English & Abroad\", \"Regular Course\", \"70 Hrs\", \"19OG99TKNa6p9CIu90K-a6xenOzS5rWD7\", \"ielts-academic-general-8-band-preparation\"], [\"SMYK-020\", \"Personality Development & Public Confidence\", \"Spoken English & Abroad\", \"Regular Course\", \"3 Weeks\", \"1WL9yUYQ2qdx33UV5MiONPBGwYfCwvPNL\", \"personality-development-confidence-executive-etiquette-course\"], [\"SMYK-021\", \"Spoken English & Public Speaking\", \"Spoken English & Abroad\", \"Regular Course\", \"2 - 2.5 mths\", \"1hm6qSmwXv4EgFVikpXcWqZ41mJ5qYZWi\", \"spoken-english-public-speaking-workplace-fluency-course\"], [\"SMYK-021-PLUS\", \"Spoken English, Personality Dev & Interview Combo (PLUS)\", \"Spoken English & Abroad\", \"PLUS Upgrade Course\", \"3.5 Months\", \"1eKvs7hgv7XW05xymZr_j78ZhGo9onW5l\", \"spoken-english-personality-dev-interview-mastery-plus-course\"], [\"SMYK-065\", \"Diploma in Frontend Web Design & UI\", \"Web & Full Stack\", \"Regular Course\", \"6-7 Months\", \"1wUTcAdye1gJXB8dbbwFcrwci9p2EX1GK\", \"professional-diploma-in-frontend-web-design-interactive-media\"], [\"SMYK-072\", \"Full-Stack Java Web Development\", \"Web & Full Stack\", \"Regular Course\", \"3-4 Months\", \"1cuRzzaVLJ3tIgop69S9VejXWJ9qwqFOq\", \"full-stack-java-enterprise-web-development-course\"], [\"SMYK-068\", \"Full-Stack Python Web Development\", \"Web & Full Stack\", \"Regular Course\", \"3 Months\", \"1xaECA0z_m6uRNKc_dif7QSpfNOjcLqnx\", \"full-stack-python-web-development-course\"], [\"SMYK-068-PLUS\", \"Full-Stack Python, Django, React & GenAI Diploma (PLUS)\", \"Web & Full Stack\", \"PLUS Upgrade Course\", \"5.5 Months\", \"13o_U6noYEsHQFnNsioP0I0GrQc4O3sqq\", \"full-stack-python-django-react-generative-ai-developer-plus\"], [\"SMYK-078\", \"HTML5 Web Foundations\", \"Web & Full Stack\", \"Regular Course\", \"20 Days\", \"1ER0_TWzWa9N_5J1vgSnxY29m-0WeUXaQ\", \"html5-semantic-web-structure-web-standards-course\"], [\"SMYK-064\", \"JavaScript (ES6+)\", \"Web & Full Stack\", \"Regular Course\", \"1 Month\", \"1kIYAOzy0ZvsdTKpRkcgJLvAF0MCskKCi\", \"modern-javascript-interactive-dom-programming-course\"], [\"SMYK-084\", \"MERN Full-Stack Web Development\", \"Web & Full Stack\", \"Regular Course\", \"6+ Months\", \"1fju4yNumc_cq0YRBlSZ7SI1o-7hQgO8O\", \"mern-full-stack-software-engineering-course\"], [\"SMYK-066\", \"PHP & MySQL Web Development\", \"Web & Full Stack\", \"Regular Course\", \"2 mths\", \"1Moroxz2iDP80vV96Emjc8Zda6dFgL-of\", \"php-mysql-dynamic-backend-web-development-course\"], [\"SMYK-070\", \"React.js & MongoDB Frontend Stack\", \"Web & Full Stack\", \"Regular Course\", \"4-5 Months\", \"1BH3-Vl76JzPC86lwgJ3NsEM-xaBM5-Js\", \"mern-frontend-nosql-stack-course\"], [\"SMYK-063\", \"UI/UX Design with Figma\", \"Web & Full Stack\", \"Regular Course\", \"4-5 Months\", \"134NusoB8snri2e88ggbOb0EpRLdjjL-w\", \"ui-ux-product-design-mastery-figma-wireframing-prototyping-design-systems-course\"], [\"SMYK-062\", \"Website Design (HTML, CSS, JS & Live Portfolio)\", \"Web & Full Stack\", \"Regular Course\", \"3 mths\", \"1PqMvFzzFnvfLCtR-POFIEABkqE0PkqiL\", \"responsive-website-design-with-live-portfolio-brand-logo-course\"]];\n  var MODULAR_FOLDER_URL_234 = \"https://drive.google.com/drive/folders/1BO0puw6U63bGaiWOaIBFDlDgDmD7peDE\";\n  var SMART_SHEET_URL_234 = \"https://docs.google.com/spreadsheets/d/1iekh2TzXK7b1MWh3PpyiuJjWcjNbaDN0J5pTI_2U6N4/edit\";\n  var FEES_SHEET_URL_234 = \"https://docs.google.com/spreadsheets/d/1Z7sTQTXL5eCweAXE1kEYQFBPxrplJDQ3B-h2zjRgI24/edit\";\n  var WEB_BASE_234 = \"https://samyak-web--samyak-2027-website.asia-east1.hosted.app\";\n\n  var MODULAR_MAP_BY_CODE_234 = {};\n  for (var _mi = 0; _mi < FALLBACK_COURSES_234.length; _mi++) {\n    MODULAR_MAP_BY_CODE_234[String(FALLBACK_COURSES_234[_mi][0]).toUpperCase()] = FALLBACK_COURSES_234[_mi];\n  }\n\n  var PDF_HUB_STATE_234 = {\n    mode: \"VIEWER\",\n    filterKind: \"ALL\",\n    domainFilter: \"ALL\",\n    search: \"\",\n    selectedKey: \"COURSE:SMYK-034\",\n    shareOpen: false,\n    stuName: \"\",\n    stuPhone: \"\",\n    stuEmail: \"\",\n    loadingServer: false,\n    ownerPrivateBook: null,\n    checkedOwnerBook: false\n  };\n\n  function esc234_(s){\n    return String(s === null || s === undefined ? \"\" : s)\n      .replace(/&/g, \"&amp;\").replace(/</g, \"&lt;\").replace(/>/g, \"&gt;\").replace(/\"/g, \"&quot;\");\n  }\n  function escJs234_(s){ return esc234_(s).replace(/'/g, \"\\\\'\"); }\n\n  function viewUrl234_(fid){ return fid ? (\"https://drive.google.com/file/d/\" + fid + \"/view\") : \"\"; }\n  function prevUrl234_(fid){ return fid ? (\"https://drive.google.com/file/d/\" + fid + \"/preview\") : \"\"; }\n  function dlUrl234_(fid){ return fid ? (\"https://drive.google.com/uc?export=download&id=\" + fid) : \"\"; }\n\n  function extractFid234_(u){\n    var s = String(u || \"\");\n    var m1 = s.match(/\\/file\\/d\\/([A-Za-z0-9_-]{20,})/);\n    if (m1 && m1[1]) return m1[1];\n    var m2 = s.match(/[?&]id=([A-Za-z0-9_-]{20,})/);\n    if (m2 && m2[1]) return m2[1];\n    return \"\";\n  }\n\n  function notify234_(msg, kind){\n    if (typeof window.showToast === \"function\") { window.showToast(msg, kind || \"success\"); return; }\n    var t = document.getElementById(\"smyk234Toast\");\n    if (!t) {\n      t = document.createElement(\"div\");\n      t.id = \"smyk234Toast\";\n      t.style.cssText = \"position:fixed;bottom:20px;right:20px;z-index:99999;padding:10px 16px;border-radius:10px;color:#fff;font-size:13px;font-weight:700;box-shadow:0 10px 24px rgba(0,0,0,0.22);font-family:Inter,system-ui,sans-serif;\";\n      document.body.appendChild(t);\n    }\n    t.style.background = (kind === \"error\") ? \"#dc2626\" : \"#0f766e\";\n    t.textContent = msg;\n    t.style.display = \"block\";\n    clearTimeout(t._tm);\n    t._tm = setTimeout(function(){ t.style.display = \"none\"; }, 3400);\n  }\n\n  function getCreds234_(){\n    try { if (typeof window.getPortalCreds_ === \"function\") return window.getPortalCreds_(); } catch (e1) {}\n    try { if (window.state && window.state.creds) return window.state.creds; } catch (e2) {}\n    try { if (window.PORTAL_STATE && window.PORTAL_STATE.creds) return window.PORTAL_STATE.creds; } catch (e3) {}\n    return {};\n  }\n\n  function callServer234_(fnName, argsArr, onOk, onErr){\n    if (typeof window.invokeCookielessPostRpcV205_ === \"function\") {\n      window.invokeCookielessPostRpcV205_(fnName, argsArr || [], onOk, onErr);\n      return;\n    }\n    if (typeof google !== \"undefined\" && google.script && google.script.run && typeof google.script.run[fnName] === \"function\") {\n      var r = google.script.run\n        .withSuccessHandler(function(res){ if (onOk) onOk(res); })\n        .withFailureHandler(function(err){ if (onErr) onErr(err); });\n      r[fnName].apply(r, argsArr || []);\n      return;\n    }\n    if (onErr) onErr(new Error(\"Connection busy — please refresh once and try again.\"));\n  }\n\n  function isViewAsActiveClient234_(){\n    try {\n      var c = getCreds234_();\n      if (c && (c.viewAsEmail || c.impersonateEmail || c.actAsEmail)) return true;\n      var st = window.state;\n      if (st && (st.viewAsEmail || st.impersonateEmail || (st.user && (st.user.isImpersonating || st.user.viewAsEmail)))) return true;\n    } catch (eVa) {}\n    return false;\n  }\n\n  function isClientOwnerCandidate234_(){\n    if (isViewAsActiveClient234_()) return false;\n    try {\n      var u = window.state && window.state.user;\n      var em = String((u && (u.realEmail || u.email)) || \"\").trim().toLowerCase();\n      if (em === \"mmittal2000@gmail.com\") return true;\n      var c = getCreds234_();\n      var cem = String((c && c.email) || \"\").trim().toLowerCase();\n      if (cem === \"mmittal2000@gmail.com\") return true;\n    } catch (eOw) {}\n    return false;\n  }\n\n  function getActiveOwnerPrivateBook234_(){\n    if (isViewAsActiveClient234_()) return null;\n    if (PDF_HUB_STATE_234.ownerPrivateBook && PDF_HUB_STATE_234.ownerPrivateBook.viewUrl) {\n      return PDF_HUB_STATE_234.ownerPrivateBook;\n    }\n    var st = window.scsState184;\n    if (st && st.data && st.data.ownerPrivateMasterBook && st.data.ownerPrivateMasterBook.viewUrl) {\n      PDF_HUB_STATE_234.ownerPrivateBook = st.data.ownerPrivateMasterBook;\n      return PDF_HUB_STATE_234.ownerPrivateBook;\n    }\n    return null;\n  }\n\n  function maybeFetchOwnerPrivateBook234_(){\n    if (PDF_HUB_STATE_234.checkedOwnerBook || !isClientOwnerCandidate234_()) return;\n    PDF_HUB_STATE_234.checkedOwnerBook = true;\n    callServer234_(\"portalGetOwnerPrivateMasterBookV234\", [getCreds234_()], function(res){\n      if (res && res.ok && res.ownerPrivateMasterBook && !isViewAsActiveClient234_()) {\n        PDF_HUB_STATE_234.ownerPrivateBook = res.ownerPrivateMasterBook;\n        if (typeof window.state !== \"undefined\" && window.state && window.state.subTab === \"PDF\") {\n          renderPdfHubIntoMount234_(\"smykPdfHubPanelV234\");\n        }\n      }\n    }, function(){});\n  }\n\n  function scrubClientStreamLinks234_(){\n    try {\n      var st = window.scsState184;\n      if (st && st.data) {\n        st.data.masterVaultFolderUrl = \"\";\n        st.data.masterFolderBookUrl = \"\";\n        var arr = st.data.courses || [];\n        for (var i = 0; i < arr.length; i++) {\n          var c = arr[i];\n          if (!c) continue;\n          c.streamBrochureUrl = \"\";\n          var cu = String(c.code || \"\").toUpperCase();\n          var mapHit = MODULAR_MAP_BY_CODE_234[cu];\n          if (!mapHit && c.redirectCoreId) mapHit = MODULAR_MAP_BY_CODE_234[String(c.redirectCoreId).toUpperCase()];\n          if (mapHit && mapHit[5]) {\n            c.coursePdfFileId = mapHit[5];\n            c.courseBrochureUrl = viewUrl234_(mapHit[5]);\n            c.pdfDownloadUrl = dlUrl234_(mapHit[5]);\n          }\n        }\n      }\n      // Also hide any rendered \"Stream Brochure PDF\" anchor inside expanded Fees view\n      var expLinks = document.querySelectorAll(\".smyk230-exp-sec a\");\n      for (var k = 0; k < expLinks.length; k++) {\n        if ((expLinks[k].textContent || \"\").indexOf(\"Stream Brochure PDF\") !== -1) {\n          expLinks[k].style.display = \"none\";\n        }\n      }\n    } catch (eScrub) {}\n  }\n\n  function canManage234_(){\n    var st = window.scsState184;\n    if (st && st.data && (st.data.canManageBrochures || st.data.canSeeSheetLink)) return true;\n    try {\n      var u = window.state && window.state.user;\n      if (u && (u.isAdmin || u.isSuperAdmin || u.canViewAllBranches)) return true;\n      var rl = String((u && u.role) || \"\").toUpperCase();\n      if (/^(ADMIN|SUPER_ADMIN|CMD|COO|CORPORATE|HQ|DIRECTOR)/.test(rl)) return true;\n    } catch (eR) {}\n    return false;\n  }\n\n  function getUnifiedItems234_(){\n    scrubClientStreamLinks234_();\n    var items = [];\n\n    // Strict Owner-Only Private Master Book (returned ONLY by server for non-impersonated mmittal2000@gmail.com)\n    var owBook = getActiveOwnerPrivateBook234_();\n    if (owBook && owBook.fid) {\n      items.push({\n        key: \"OWNER:MASTER_BOOK\",\n        kind: \"OWNER_PRIVATE\",\n        code: \"OWNER-MASTER-BOOK\",\n        name: \"Owner Private — Complete 130-Page Print Folder Master Book\",\n        domain: \"Private CMD Print Edition (Silent in Drive)\",\n        duration: \"130 PAGES • Owner Only\",\n        fid: owBook.fid,\n        viewUrl: owBook.viewUrl,\n        previewUrl: owBook.previewUrl,\n        dlUrl: owBook.downloadUrl,\n        webUrl: WEB_BASE_234 + \"/courses\",\n        isEditableCourse: false\n      });\n    }\n\n    // All 132 Modular Course & Diploma PDFs (+ 48 On-Demand mapped to Modular PDFs)\n    var st = window.scsState184;\n    var liveList = (st && st.data && Array.isArray(st.data.courses) && st.data.courses.length) ? st.data.courses : null;\n    var seenCodes = {};\n\n    if (liveList) {\n      for (var i = 0; i < liveList.length; i++) {\n        var c = liveList[i];\n        if (!c || !c.code || c.isDiscarded) continue;\n        var cu = String(c.code).toUpperCase();\n        seenCodes[cu] = true;\n        var mapEntry = MODULAR_MAP_BY_CODE_234[cu] || (c.redirectCoreId ? MODULAR_MAP_BY_CODE_234[String(c.redirectCoreId).toUpperCase()] : null);\n        var cfid = (mapEntry && mapEntry[5]) || c.coursePdfFileId || extractFid234_(c.courseBrochureUrl) || \"\";\n        var isOd = Boolean(c.isOnDemand1on1 || c.isCustomVault);\n        var is1Yr = String(c.group || \"\").indexOf(\"1-Year\") !== -1;\n        items.push({\n          key: \"COURSE:\" + cu,\n          kind: isOd ? \"ONDEMAND\" : (is1Yr ? \"DIPLOMA_1YR\" : \"COURSE\"),\n          code: c.code,\n          name: c.name || c.code,\n          domain: c.domain || \"Career Track\",\n          group: c.group || \"\",\n          duration: c.duration || \"Flexible\",\n          fid: cfid,\n          viewUrl: cfid ? viewUrl234_(cfid) : (c.courseBrochureUrl || \"\"),\n          previewUrl: cfid ? prevUrl234_(cfid) : (c.courseBrochureUrl || \"\"),\n          dlUrl: cfid ? dlUrl234_(cfid) : (c.pdfDownloadUrl || \"\"),\n          webUrl: c.websiteUrl || (WEB_BASE_234 + \"/courses/\" + (c.seoSlug || \"\")),\n          modulesHighlights: c.modulesHighlights || c.topicDots || \"\",\n          usp: c.usp || \"\",\n          prereq: c.prereq || \"\",\n          isEditableCourse: !isOd,\n          rawCourse: c\n        });\n      }\n    }\n\n    for (var k = 0; k < FALLBACK_COURSES_234.length; k++) {\n      var fb = FALLBACK_COURSES_234[k];\n      var fcu = String(fb[0]).toUpperCase();\n      if (seenCodes[fcu]) continue;\n      var f1Yr = String(fb[3] || \"\").indexOf(\"1-Year\") !== -1;\n      items.push({\n        key: \"COURSE:\" + fcu,\n        kind: f1Yr ? \"DIPLOMA_1YR\" : \"COURSE\",\n        code: fb[0],\n        name: fb[1],\n        domain: fb[2],\n        group: fb[3],\n        duration: fb[4],\n        fid: fb[5],\n        viewUrl: viewUrl234_(fb[5]),\n        previewUrl: prevUrl234_(fb[5]),\n        dlUrl: dlUrl234_(fb[5]),\n        webUrl: WEB_BASE_234 + \"/courses/\" + (fb[6] || \"\"),\n        modulesHighlights: \"\",\n        usp: \"\",\n        prereq: \"\",\n        isEditableCourse: fcu !== \"ADHRM\" && fcu !== \"ADGD\" && fcu !== \"ADSMS\"\n      });\n    }\n\n    return items;\n  }\n\n  function findCourse234_(code){\n    scrubClientStreamLinks234_();\n    var target = String(code || \"\").toUpperCase();\n    var st = window.scsState184;\n    var list = (st && st.data && st.data.courses) || [];\n    for (var i = 0; i < list.length; i++) {\n      if (list[i] && String(list[i].code || \"\").toUpperCase() === target) return list[i];\n    }\n    var all = getUnifiedItems234_();\n    for (var j = 0; j < all.length; j++) {\n      if (String(all[j].code || \"\").toUpperCase() === target) {\n        return {\n          code: all[j].code, name: all[j].name, domain: all[j].domain,\n          duration: all[j].duration, courseBrochureUrl: all[j].viewUrl,\n          pdfDownloadUrl: all[j].dlUrl, websiteUrl: all[j].webUrl\n        };\n      }\n    }\n    return null;\n  }\n\n  function getGlobalSettingsClient234_(){\n    var st = window.scsState184;\n    var g = (st && st.data && st.data.globalBrochureSettings) || {};\n    return {\n      Brand_Name: g.Brand_Name || \"Samyak Computer Classes (ISO 9001:2015 Certified)\",\n      Student_Helpline: \"9.105.106.105\",\n      Campuses_Count: g.Campuses_Count || \"150+ Branches (India & Overseas)\",\n      Students_Trained: g.Students_Trained || \"2,75,000+ Learners Skilled\",\n      Consultation_CTA: g.Consultation_CTA || \"Book 1-on-1 Expert Career & Technical Team Consultation\",\n      Students_Placed: g.Students_Placed || \"85,000+ Career Placements\",\n      Included_Student_Kit: g.Included_Student_Kit || \"Complimentary AI Productivity & Placement Readiness Kit\",\n      EMI_Facility: g.EMI_Facility || \"Easy 0% Monthly Bank / NBFC Installment Options\",\n      Samyak_QR_Credential: g.Samyak_QR_Credential || \"Samyak's Internationally Valid & QR / Website Verifiable Certificate\",\n      NSDC_Credential: g.NSDC_Credential || \"NSDC Certificate — Govt. of India (Ministry of Skill Development)\",\n      WhatsApp_Intro_Line: g.WhatsApp_Intro_Line || \"Greetings from Samyak Computer Classes! Here is the official course brochure & syllabus for\"\n    };\n  }\n\n  function buildShareText234_(c, studentName){\n    var g = getGlobalSettingsClient234_();\n    var intro = g.WhatsApp_Intro_Line;\n    var cta = g.Consultation_CTA;\n    var phone = g.Student_Helpline || \"9.105.106.105\";\n    var sName = String(studentName || \"\").trim();\n    var nl = String.fromCharCode(10);\n    var greet = sName ? (\"Hello \" + sName + \",\" + nl + intro) : intro;\n    var cName = String((c && c.name) || \"Samyak Career Course\").trim();\n    var dur = String((c && c.duration) || \"Flexible Batch\").trim();\n    var pdfUrl = String((c && (c.viewUrl || c.courseBrochureUrl)) || \"\").trim();\n    var webUrl = String((c && (c.webUrl || c.websiteUrl)) || WEB_BASE_234).trim();\n    return greet + \" *\" + cName + \"* (\" + dur + \").\" + nl + nl +\n      \"Official Brochure PDF: \" + pdfUrl + nl +\n      \"Course Details & Syllabus: \" + webUrl + nl + nl +\n      cta + \": \" + phone;\n  }\n\n  function copyTextSafe234_(txt){\n    var ta = document.createElement(\"textarea\");\n    ta.value = txt;\n    ta.style.cssText = \"position:fixed;left:-9999px;top:0;\";\n    document.body.appendChild(ta);\n    ta.focus();\n    ta.select();\n    var ok = false;\n    try { ok = document.execCommand(\"copy\"); } catch (eCp) {}\n    document.body.removeChild(ta);\n    if (!ok && navigator.clipboard && navigator.clipboard.writeText) {\n      navigator.clipboard.writeText(txt).catch(function(){});\n      ok = true;\n    }\n    return ok;\n  }\n\n  /* ------------------------------------------------------------------------\n   * OPEN COURSE DIRECTLY IN THE UNIFIED \"PDF\" TAB VIEWER\n   * ------------------------------------------------------------------------ */\n  window.openSmyakPdfTab234 = function(optCourseCode, optEvent){\n    if (optEvent && typeof optEvent.stopPropagation === \"function\") optEvent.stopPropagation();\n    if (optCourseCode) {\n      var up = String(optCourseCode).trim().toUpperCase();\n      if (up === \"OWNER-MASTER-BOOK\" && getActiveOwnerPrivateBook234_()) PDF_HUB_STATE_234.selectedKey = \"OWNER:MASTER_BOOK\";\n      else PDF_HUB_STATE_234.selectedKey = \"COURSE:\" + up;\n      PDF_HUB_STATE_234.mode = \"VIEWER\";\n    }\n    if (typeof window.state !== \"undefined\" && window.state && window.state.isPureFaculty && typeof window.switchFacultySubView === \"function\") {\n      window.switchFacultySubView(\"pdf\");\n      return;\n    }\n    if (typeof window.state !== \"undefined\" && window.state && window.state.workspace !== \"ops\" && typeof window.switchWorkspace === \"function\") {\n      window.switchWorkspace(\"ops\");\n    }\n    if (typeof window.switchSubTab === \"function\") {\n      window.switchSubTab(\"PDF\");\n    }\n  };\n\n  function ensureLiveCatalogLoadedForPdfHub234_(){\n    maybeFetchOwnerPrivateBook234_();\n    var st = window.scsState184;\n    if ((st && st.loaded && st.data && st.data.courses && st.data.courses.length) || PDF_HUB_STATE_234.loadingServer) return;\n    PDF_HUB_STATE_234.loadingServer = true;\n    callServer234_(\"getSmartCourseSuggesterPayloadV184\", [getCreds234_(), \"\"], function(res){\n      PDF_HUB_STATE_234.loadingServer = false;\n      if (res && Array.isArray(res.courses) && res.courses.length) {\n        if (!window.scsState184) window.scsState184 = { loaded: true, data: res };\n        else { window.scsState184.data = res; window.scsState184.loaded = true; }\n        scrubClientStreamLinks234_();\n        if (res.ownerPrivateMasterBook && !isViewAsActiveClient234_()) {\n          PDF_HUB_STATE_234.ownerPrivateBook = res.ownerPrivateMasterBook;\n        }\n        if (typeof window.state !== \"undefined\" && window.state && window.state.subTab === \"PDF\") {\n          renderPdfHubIntoMount234_(\"smykPdfHubPanelV234\");\n        }\n      }\n    }, function(){\n      PDF_HUB_STATE_234.loadingServer = false;\n    });\n  }\n\n  function renderPdfHubIntoMount234_(mountId){\n    var host = document.getElementById(mountId);\n    if (!host) return;\n    ensureLiveCatalogLoadedForPdfHub234_();\n\n    var allItems = getUnifiedItems234_();\n    var selItem = null;\n    for (var i = 0; i < allItems.length; i++) {\n      if (allItems[i].key === PDF_HUB_STATE_234.selectedKey) { selItem = allItems[i]; break; }\n    }\n    if (!selItem && allItems.length) {\n      for (var sIdx = 0; sIdx < allItems.length; sIdx++) {\n        if (allItems[sIdx].kind !== \"OWNER_PRIVATE\") { selItem = allItems[sIdx]; break; }\n      }\n      if (!selItem) selItem = allItems[0];\n      PDF_HUB_STATE_234.selectedKey = selItem.key;\n    }\n\n    var domainsMap = {};\n    var domains = [];\n    var cntModular = 0, cnt1Yr = 0, cntCore = 0, cntOd = 0;\n    for (var d = 0; d < allItems.length; d++) {\n      var it = allItems[d];\n      if (it.kind === \"COURSE\" || it.kind === \"DIPLOMA_1YR\") cntModular++;\n      if (it.kind === \"DIPLOMA_1YR\") cnt1Yr++;\n      if (it.kind === \"COURSE\") cntCore++;\n      if (it.kind === \"ONDEMAND\") cntOd++;\n      if ((it.kind === \"COURSE\" || it.kind === \"DIPLOMA_1YR\") && it.domain && !domainsMap[it.domain]) {\n        domainsMap[it.domain] = true;\n        domains.push(it.domain);\n      }\n    }\n    domains.sort();\n\n    var q = String(PDF_HUB_STATE_234.search || \"\").trim().toLowerCase();\n    var fk = PDF_HUB_STATE_234.filterKind;\n    var df = PDF_HUB_STATE_234.domainFilter;\n\n    var filtered = allItems.filter(function(x){\n      if (x.kind === \"OWNER_PRIVATE\") {\n        return fk === \"OWNER_PRIVATE\" || (fk === \"ALL\" && !q && df === \"ALL\");\n      }\n      if (fk === \"OWNER_PRIVATE\") return false;\n      if (fk === \"DIPLOMA_1YR\" && x.kind !== \"DIPLOMA_1YR\") return false;\n      if (fk === \"COURSES\" && x.kind !== \"COURSE\") return false;\n      if (fk === \"ONDEMAND\" && x.kind !== \"ONDEMAND\") return false;\n      if (fk === \"ALL\" && x.kind === \"ONDEMAND\" && !q) return false;\n      if (df !== \"ALL\" && x.domain !== df) return false;\n      if (!q) return true;\n      var hay = (x.code + \" \" + x.name + \" \" + x.domain + \" \" + (x.duration || \"\")).toLowerCase();\n      return hay.indexOf(q) !== -1;\n    });\n\n    var isAdmin = canManage234_();\n    var owBook = getActiveOwnerPrivateBook234_();\n    var curMode = (PDF_HUB_STATE_234.mode === \"MANAGER\" && isAdmin) ? \"MANAGER\" : \"VIEWER\";\n\n    var topBarHtml =\n      '<div class=\"smyk234-hub-top\">' +\n        '<div>' +\n          '<div style=\"font-size:11px;font-weight:800;color:#fcd34d;text-transform:uppercase;letter-spacing:0.05em;\">Samyak Modular Brochure Center</div>' +\n          '<div style=\"font-size:17px;font-weight:900;color:#ffffff;margin-top:1px;\">&#128196; Modular Course &amp; Diploma PDF Viewer, Share &amp; Manager</div>' +\n          '<div style=\"font-size:11.5px;color:#cbd5e1;margin-top:2px;\">132 Individual 4-Page Course &amp; Diploma PDFs &bull; Zero Fees Printed &bull; Helpline <strong>9.105.106.105</strong></div>' +\n        '</div>' +\n        '<div style=\"display:flex;align-items:center;gap:8px;flex-wrap:wrap;\">' +\n          '<div class=\"smyk234-mode-seg\">' +\n            '<button type=\"button\" class=\"smyk234-mode-btn' + (curMode === \"VIEWER\" ? \" active\" : \"\") + '\" onclick=\"setPdfHubMode234(\\'VIEWER\\')\">&#128065; View &amp; Share PDFs</button>' +\n            (isAdmin ? ('<button type=\"button\" class=\"smyk234-mode-btn' + (curMode === \"MANAGER\" ? \" active\" : \"\") + '\" onclick=\"setPdfHubMode234(\\'MANAGER\\')\">&#9881; Manage &amp; Auto-Update</button>') : '') +\n          '</div>' +\n          (owBook ? ('<button type=\"button\" class=\"smyk234-pill cmd\" onclick=\"selectPdfHubItem234(\\'OWNER:MASTER_BOOK\\')\" title=\"Visible privately to Owner (mmittal2000@gmail.com) only\">&#128274; Owner Print Book</button>') : '') +\n          '<button type=\"button\" class=\"smyk234-pill web\" onclick=\"if(window.switchSubTab)window.switchSubTab(\\'FEES_STRUCT\\')\">&#128218; Go to Fees</button>' +\n          '<a class=\"smyk234-pill pdf\" style=\"background:#0d9488;border-color:#14b8a6;\" href=\"' + esc234_(MODULAR_FOLDER_URL_234) + '\" target=\"_blank\" rel=\"noopener noreferrer\">&#128193; Modular PDFs Folder &#8599;</a>' +\n        '</div>' +\n      '</div>';\n\n    if (curMode === \"MANAGER\") {\n      var g = getGlobalSettingsClient234_();\n      var editCourse = (selItem && selItem.isEditableCourse) ? selItem : null;\n      host.innerHTML = topBarHtml +\n        '<div style=\"display:grid;grid-template-columns:repeat(auto-fit,minmax(340px,1fr));gap:14px;align-items:start;\">' +\n          '<div class=\"smyk234-viewer-card\" style=\"min-height:auto;\">' +\n            '<div style=\"display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;border-bottom:1px solid #e2e8f0;padding-bottom:8px;\">' +\n              '<div><div style=\"font-size:14.5px;font-weight:900;color:#0f172a;\">1. Global Brochure Settings (Applies to All Modular PDFs &amp; Shares)</div><div style=\"font-size:11.5px;color:#64748b;\">Saved directly to your live Master Google Sheet</div></div>' +\n              '<button type=\"button\" id=\"smyk234SaveGlobalBtn\" class=\"smyk234-pill pdf\" style=\"padding:7px 13px;font-size:12px;\" onclick=\"saveGlobalBrochureSettings234(this)\">&#128190; Save Global Settings</button>' +\n            '</div>' +\n            '<div style=\"display:grid;grid-template-columns:1fr 1fr;gap:8px;\">' +\n              '<div style=\"grid-column:1 / -1;\"><label style=\"font-size:11px;font-weight:700;color:#475569;\">Institute Header Title</label><input id=\"smyk234Gs_Brand_Name\" class=\"smyk234-inp\" value=\"' + esc234_(g.Brand_Name) + '\" /></div>' +\n              '<div><label style=\"font-size:11px;font-weight:700;color:#475569;\">Campuses Badge</label><input id=\"smyk234Gs_Campuses_Count\" class=\"smyk234-inp\" value=\"' + esc234_(g.Campuses_Count) + '\" /></div>' +\n              '<div><label style=\"font-size:11px;font-weight:700;color:#475569;\">Students Trained Badge</label><input id=\"smyk234Gs_Students_Trained\" class=\"smyk234-inp\" value=\"' + esc234_(g.Students_Trained) + '\" /></div>' +\n              '<div><label style=\"font-size:11px;font-weight:700;color:#475569;\">Placements Badge</label><input id=\"smyk234Gs_Students_Placed\" class=\"smyk234-inp\" value=\"' + esc234_(g.Students_Placed) + '\" /></div>' +\n              '<div><label style=\"font-size:11px;font-weight:700;color:#475569;\">Installment Note</label><input id=\"smyk234Gs_EMI_Facility\" class=\"smyk234-inp\" value=\"' + esc234_(g.EMI_Facility) + '\" /></div>' +\n              '<div style=\"grid-column:1 / -1;\"><label style=\"font-size:11px;font-weight:700;color:#475569;\">Primary Consultation Call-to-Action</label><input id=\"smyk234Gs_Consultation_CTA\" class=\"smyk234-inp\" value=\"' + esc234_(g.Consultation_CTA) + '\" /></div>' +\n              '<div style=\"grid-column:1 / -1;\"><label style=\"font-size:11px;font-weight:700;color:#475569;\">Complimentary Student Kit Line</label><input id=\"smyk234Gs_Included_Student_Kit\" class=\"smyk234-inp\" value=\"' + esc234_(g.Included_Student_Kit) + '\" /></div>' +\n              '<div style=\"grid-column:1 / -1;\"><label style=\"font-size:11px;font-weight:700;color:#475569;\">WhatsApp &amp; Email Opening Greeting</label><input id=\"smyk234Gs_WhatsApp_Intro_Line\" class=\"smyk234-inp\" value=\"' + esc234_(g.WhatsApp_Intro_Line) + '\" /></div>' +\n            '</div>' +\n            '<div style=\"display:flex;gap:8px;flex-wrap:wrap;padding-top:8px;border-top:1px dashed #e2e8f0;\">' +\n              '<button type=\"button\" class=\"smyk234-pill regen\" style=\"padding:7px 13px;font-size:12px;\" onclick=\"batchSyncChangedPdfs234(this)\">&#9889; Sync All Changed Sheet Rows Now</button>' +\n              '<a class=\"smyk234-pill web\" style=\"padding:7px 12px;font-size:12px;\" href=\"' + esc234_(SMART_SHEET_URL_234) + '\" target=\"_blank\" rel=\"noopener noreferrer\">Open Smart Master Sheet &#8599;</a>' +\n              '<a class=\"smyk234-pill web\" style=\"padding:7px 12px;font-size:12px;\" href=\"' + esc234_(FEES_SHEET_URL_234) + '\" target=\"_blank\" rel=\"noopener noreferrer\">Open Fees Schedule Sheet &#8599;</a>' +\n            '</div>' +\n          '</div>' +\n\n          '<div class=\"smyk234-viewer-card\" style=\"min-height:auto;\">' +\n            '<div style=\"border-bottom:1px solid #e2e8f0;padding-bottom:8px;\">' +\n              '<div style=\"font-size:14.5px;font-weight:900;color:#0f172a;\">2. Edit &amp; Rebuild Any Modular Course PDF In-Place</div>' +\n              '<div style=\"font-size:11.5px;color:#64748b;\">Updates the Master Sheet row AND overwrites the existing Google Drive PDF (keeping the exact same link everywhere!)</div>' +\n            '</div>' +\n            '<div><label style=\"font-size:11px;font-weight:700;color:#475569;\">Choose Course or Diploma to Edit / Rebuild</label>' +\n              '<select id=\"smyk234MgrCourseSel\" class=\"smyk234-inp\" onchange=\"onMgrSelectCourse234(this.value)\">' +\n                allItems.filter(function(x){ return x.isEditableCourse; }).map(function(x){\n                  var sel = (editCourse && editCourse.code === x.code) ? ' selected' : '';\n                  return '<option value=\"' + esc234_(x.code) + '\"' + sel + '>' + esc234_(x.name) + ' (' + esc234_(x.duration) + ')</option>';\n                }).join(\"\") +\n              '</select>' +\n            '</div>' +\n            (editCourse ? (\n              '<div style=\"display:grid;grid-template-columns:2fr 1fr;gap:8px;\">' +\n                '<div><label style=\"font-size:11px;font-weight:700;color:#475569;\">Course Name (Updates PDF Title Automatically)</label><input id=\"smyk234Mc_Name\" class=\"smyk234-inp\" value=\"' + esc234_(editCourse.name) + '\" /></div>' +\n                '<div><label style=\"font-size:11px;font-weight:700;color:#475569;\">Duration</label><input id=\"smyk234Mc_Dur\" class=\"smyk234-inp\" value=\"' + esc234_(editCourse.duration) + '\" /></div>' +\n              '</div>' +\n              '<div><label style=\"font-size:11px;font-weight:700;color:#475569;\">Key Practical Modules (Bullet-separated)</label><textarea id=\"smyk234Mc_Mods\" class=\"smyk234-ta\" style=\"min-height:76px;\">' + esc234_(editCourse.modulesHighlights || \"\") + '</textarea></div>' +\n              '<div><label style=\"font-size:11px;font-weight:700;color:#475569;\">Course USP / Stand-Out Advantage</label><input id=\"smyk234Mc_Usp\" class=\"smyk234-inp\" value=\"' + esc234_(editCourse.usp || \"\") + '\" /></div>' +\n              '<div><label style=\"font-size:11px;font-weight:700;color:#475569;\">Eligibility / Pre-Requisite</label><input id=\"smyk234Mc_Pre\" class=\"smyk234-inp\" value=\"' + esc234_(editCourse.prereq || \"\") + '\" /></div>' +\n              '<div style=\"display:flex;gap:8px;flex-wrap:wrap;align-items:center;\">' +\n                '<button type=\"button\" class=\"smyk234-pill pdf\" style=\"padding:8px 15px;font-size:12.5px;\" onclick=\"saveCourseAndRebuildPdf234(this)\">&#128260; Save &amp; Update Google Drive PDF In-Place</button>' +\n                '<button type=\"button\" class=\"smyk234-pill web\" style=\"padding:8px 12px;font-size:12px;\" onclick=\"setPdfHubMode234(\\'VIEWER\\')\">&#128065; Preview Current PDF</button>' +\n              '</div>'\n            ) : '<div style=\"font-size:12.5px;color:#64748b;\">Select any course from the dropdown above to edit and rebuild its PDF.</div>') +\n          '</div>' +\n        '</div>';\n      return;\n    }\n\n    var filterChips = [\n      { id: \"ALL\", lbl: \"All Modular (\" + cntModular + \")\" },\n      { id: \"DIPLOMA_1YR\", lbl: \"1-Yr Diplomas (\" + cnt1Yr + \")\" },\n      { id: \"COURSES\", lbl: \"Courses & Combos (\" + cntCore + \")\" }\n    ];\n    if (cntOd > 0) filterChips.push({ id: \"ONDEMAND\", lbl: \"1-on-1 (\" + cntOd + \")\" });\n    if (owBook) filterChips.push({ id: \"OWNER_PRIVATE\", lbl: \"Owner Private (1)\" });\n\n    var shareMsg = selItem ? buildShareText234_(selItem, PDF_HUB_STATE_234.stuName) : \"\";\n\n    host.innerHTML = topBarHtml +\n      '<div class=\"smyk234-split\">' +\n        '<div class=\"smyk234-side\">' +\n          '<input id=\"smyk234HubSearch\" type=\"search\" class=\"smyk234-inp\" placeholder=\"Search course or diploma (Tally, ADDA, MBA, RS-CIT)...\" value=\"' + esc234_(PDF_HUB_STATE_234.search) + '\" oninput=\"onPdfHubSearch234(this.value)\" />' +\n          '<div style=\"display:flex;gap:4px;flex-wrap:wrap;\">' +\n            filterChips.map(function(fc){\n              return '<button type=\"button\" class=\"smyk234-chip-flt' + (fk === fc.id ? \" active\" : \"\") + '\" onclick=\"setPdfHubFilterKind234(\\'' + fc.id + '\\')\">' + fc.lbl + '</button>';\n            }).join(\"\") +\n          '</div>' +\n          '<select class=\"smyk234-inp\" style=\"padding:6px 9px;font-size:12px;\" onchange=\"setPdfHubDomain234(this.value)\">' +\n            '<option value=\"ALL\"' + (df === \"ALL\" ? \" selected\" : \"\") + '>All Domains / Categories</option>' +\n            domains.map(function(dm){\n              return '<option value=\"' + esc234_(dm) + '\"' + (df === dm ? \" selected\" : \"\") + '>' + esc234_(dm) + '</option>';\n            }).join(\"\") +\n          '</select>' +\n          '<div style=\"font-size:11px;font-weight:700;color:#64748b;\">Showing <strong style=\"color:#0f172a;\">' + filtered.length + '</strong> PDFs (Click any course to preview live)</div>' +\n          '<div id=\"smyk234HubList\" class=\"smyk234-list\">' +\n            (filtered.length ? filtered.map(function(it){\n              var act = selItem && selItem.key === it.key;\n              var tagBg = it.kind === \"OWNER_PRIVATE\" ? \"#fef3c7;color:#92400e\" : (it.kind === \"DIPLOMA_1YR\" ? \"#ede9fe;color:#5b21b6\" : \"#f0fdfa;color:#0f766e\");\n              return '<div class=\"smyk234-item' + (act ? \" active\" : \"\") + '\" onclick=\"selectPdfHubItem234(\\'' + escJs234_(it.key) + '\\')\">' +\n                '<div style=\"display:flex;justify-content:space-between;align-items:center;gap:6px;margin-bottom:2px;\">' +\n                  '<span style=\"font-size:10px;font-weight:800;padding:1.5px 6px;border-radius:6px;background:' + tagBg + ';\">' + esc234_(it.domain) + '</span>' +\n                  '<span style=\"font-size:10.5px;font-weight:700;color:#64748b;\">' + esc234_(it.duration) + '</span>' +\n                '</div>' +\n                '<div style=\"font-size:12.6px;font-weight:800;color:#0f172a;line-height:1.3;\">' + esc234_(it.name) + '</div>' +\n              '</div>';\n            }).join(\"\") : '<div style=\"padding:18px;text-align:center;font-size:12px;color:#64748b;\">No modular course PDFs matched your search.</div>') +\n          '</div>' +\n        '</div>' +\n\n        '<div class=\"smyk234-viewer-card\">' +\n          (selItem ? (\n            '<div style=\"display:flex;justify-content:space-between;align-items:flex-start;gap:10px;flex-wrap:wrap;padding-bottom:8px;border-bottom:1px solid #e2e8f0;\">' +\n              '<div style=\"min-width:220px;flex:1;\">' +\n                '<div style=\"font-size:10.5px;font-weight:800;color:' + (selItem.kind === \"OWNER_PRIVATE\" ? \"#b45309\" : \"#0f766e\") + ';text-transform:uppercase;\">' + esc234_(selItem.domain) + ' &bull; ' + esc234_(selItem.duration) + '</div>' +\n                '<div style=\"font-size:16px;font-weight:900;color:#0f172a;line-height:1.25;\">' + esc234_(selItem.name) + ' &mdash; PDF</div>' +\n              '</div>' +\n              '<div style=\"display:flex;gap:6px;flex-wrap:wrap;align-items:center;\">' +\n                (selItem.kind !== \"OWNER_PRIVATE\" ? ('<button type=\"button\" class=\"smyk234-pill wa\" style=\"padding:6px 11px;font-size:11.8px;\" onclick=\"togglePdfHubShareBox234()\">&#128172; ' + (PDF_HUB_STATE_234.shareOpen ? \"Hide Share Box\" : \"Send WhatsApp / Email\") + '</button>') : '') +\n                '<button type=\"button\" class=\"smyk234-pill em\" style=\"padding:6px 11px;font-size:11.8px;\" onclick=\"copySelectedPdfLink234()\">&#128279; Copy PDF Link</button>' +\n                (selItem.dlUrl ? ('<a class=\"smyk234-pill web\" style=\"padding:6px 11px;font-size:11.8px;\" href=\"' + esc234_(selItem.dlUrl) + '\" target=\"_blank\" rel=\"noopener noreferrer\">&#11015; Download</a>') : '') +\n                (selItem.viewUrl ? ('<a class=\"smyk234-pill pdf\" style=\"padding:6px 11px;font-size:11.8px;\" href=\"' + esc234_(selItem.viewUrl) + '\" target=\"_blank\" rel=\"noopener noreferrer\">Open Full Tab &#8599;</a>') : '') +\n                (selItem.webUrl && selItem.kind !== \"OWNER_PRIVATE\" ? ('<a class=\"smyk234-pill web\" style=\"padding:6px 10px;font-size:11.8px;\" href=\"' + esc234_(selItem.webUrl) + '\" target=\"_blank\" rel=\"noopener noreferrer\">&#127760; Webpage &#8599;</a>') : '') +\n                (isAdmin && selItem.isEditableCourse ? ('<button type=\"button\" class=\"smyk234-pill regen\" style=\"padding:6px 10px;font-size:11.8px;\" onclick=\"triggerScsBrochureRefresh234(\\'' + escJs234_(selItem.code) + '\\', this)\">&#128260; Rebuild PDF</button>') : '') +\n              '</div>' +\n            '</div>' +\n            (PDF_HUB_STATE_234.shareOpen && selItem.kind !== \"OWNER_PRIVATE\" ? (\n              '<div style=\"background:#f0fdf4;border:1px solid #86efac;border-radius:11px;padding:10px 12px;display:flex;flex-direction:column;gap:8px;\">' +\n                '<div style=\"display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:7px;\">' +\n                  '<input id=\"smyk234HubStuName\" class=\"smyk234-inp\" placeholder=\"Student Name (Optional)\" value=\"' + esc234_(PDF_HUB_STATE_234.stuName) + '\" oninput=\"onPdfHubShareInput234()\" />' +\n                  '<input id=\"smyk234HubStuPhone\" class=\"smyk234-inp\" placeholder=\"10-Digit WhatsApp Mobile\" maxlength=\"14\" value=\"' + esc234_(PDF_HUB_STATE_234.stuPhone) + '\" oninput=\"PDF_HUB_STATE_234_setPh(this.value)\" />' +\n                  '<input id=\"smyk234HubStuEmail\" type=\"email\" class=\"smyk234-inp\" placeholder=\"Student Email (Optional)\" value=\"' + esc234_(PDF_HUB_STATE_234.stuEmail) + '\" oninput=\"PDF_HUB_STATE_234_setEm(this.value)\" />' +\n                '</div>' +\n                '<textarea id=\"smyk234HubShareTa\" class=\"smyk234-ta\" style=\"min-height:86px;background:#ffffff;\">' + esc234_(shareMsg) + '</textarea>' +\n                '<div style=\"display:flex;gap:7px;flex-wrap:wrap;\">' +\n                  '<button type=\"button\" class=\"smyk234-pill pdf\" style=\"background:#16a34a;border-color:#16a34a;padding:7px 14px;font-size:12px;\" onclick=\"sendPdfHubWhatsApp234()\">&#128172; Send on WhatsApp</button>' +\n                  '<button type=\"button\" class=\"smyk234-pill em\" style=\"background:#1d4ed8;color:#fff;border-color:#1d4ed8;padding:7px 14px;font-size:12px;\" onclick=\"sendPdfHubEmail234(this)\">&#9993; Send Official Email</button>' +\n                  '<button type=\"button\" class=\"smyk234-pill web\" style=\"padding:7px 12px;font-size:12px;\" onclick=\"copyPdfHubShareText234()\">&#128203; Copy Message</button>' +\n                '</div>' +\n              '</div>'\n            ) : '') +\n            '<iframe class=\"smyk234-frame\" src=\"' + esc234_(selItem.previewUrl) + '\" allow=\"autoplay\" title=\"' + esc234_(selItem.name) + ' PDF Preview\"></iframe>'\n          ) : '') +\n        '</div>' +\n      '</div>';\n  }\n\n  function getActivePdfMountId234_(){\n    if (typeof window.state !== \"undefined\" && window.state && window.state.workspace === \"faculty\" && document.getElementById(\"fcBodyWrap\")) {\n      return \"fcBodyWrap\";\n    }\n    return \"smykPdfHubPanelV234\";\n  }\n\n  window.setPdfHubMode234 = function(m){ PDF_HUB_STATE_234.mode = m; renderPdfHubIntoMount234_(getActivePdfMountId234_()); };\n  window.setPdfHubFilterKind234 = function(fk){ PDF_HUB_STATE_234.filterKind = fk; renderPdfHubIntoMount234_(getActivePdfMountId234_()); };\n  window.setPdfHubDomain234 = function(dm){ PDF_HUB_STATE_234.domainFilter = dm; renderPdfHubIntoMount234_(getActivePdfMountId234_()); };\n  window.selectPdfHubItem234 = function(k){ PDF_HUB_STATE_234.selectedKey = k; renderPdfHubIntoMount234_(getActivePdfMountId234_()); };\n  window.togglePdfHubShareBox234 = function(){ PDF_HUB_STATE_234.shareOpen = !PDF_HUB_STATE_234.shareOpen; renderPdfHubIntoMount234_(getActivePdfMountId234_()); };\n  window.PDF_HUB_STATE_234_setPh = function(v){ PDF_HUB_STATE_234.stuPhone = v; };\n  window.PDF_HUB_STATE_234_setEm = function(v){ PDF_HUB_STATE_234.stuEmail = v; };\n\n  window.onPdfHubSearch234 = function(val){\n    PDF_HUB_STATE_234.search = String(val || \"\");\n    var mountId = getActivePdfMountId234_();\n    renderPdfHubIntoMount234_(mountId);\n    var inp = document.getElementById(\"smyk234HubSearch\");\n    if (inp) { inp.focus(); try { inp.setSelectionRange(inp.value.length, inp.value.length); } catch (eS) {} }\n  };\n\n  window.onPdfHubShareInput234 = function(){\n    var nmEl = document.getElementById(\"smyk234HubStuName\");\n    var taEl = document.getElementById(\"smyk234HubShareTa\");\n    PDF_HUB_STATE_234.stuName = nmEl ? nmEl.value : \"\";\n    var all = getUnifiedItems234_();\n    for (var i = 0; i < all.length; i++) {\n      if (all[i].key === PDF_HUB_STATE_234.selectedKey && taEl) {\n        taEl.value = buildShareText234_(all[i], PDF_HUB_STATE_234.stuName);\n        break;\n      }\n    }\n  };\n\n  window.copySelectedPdfLink234 = function(){\n    var all = getUnifiedItems234_();\n    for (var i = 0; i < all.length; i++) {\n      if (all[i].key === PDF_HUB_STATE_234.selectedKey) {\n        copyTextSafe234_(all[i].viewUrl);\n        notify234_(\"Copied PDF link for \" + all[i].name + \"!\");\n        return;\n      }\n    }\n  };\n\n  window.copyPdfHubShareText234 = function(){\n    var ta = document.getElementById(\"smyk234HubShareTa\");\n    if (ta) { copyTextSafe234_(ta.value); notify234_(\"Copied share message!\"); }\n  };\n\n  window.sendPdfHubWhatsApp234 = function(){\n    var ta = document.getElementById(\"smyk234HubShareTa\");\n    var digits = String(PDF_HUB_STATE_234.stuPhone || \"\").replace(/[^0-9]/g, \"\");\n    if (digits.length === 10) digits = \"91\" + digits;\n    var waBase = digits.length >= 11 ? (\"https://wa.me/\" + digits) : \"https://wa.me/\";\n    window.open(waBase + \"?text=\" + encodeURIComponent(ta ? ta.value : \"\"), \"_blank\", \"noopener\");\n  };\n\n  window.sendPdfHubEmail234 = function(btn){\n    var all = getUnifiedItems234_();\n    var sel = null;\n    for (var i = 0; i < all.length; i++) { if (all[i].key === PDF_HUB_STATE_234.selectedKey) { sel = all[i]; break; } }\n    if (!sel || sel.kind === \"OWNER_PRIVATE\") return;\n    var ta = document.getElementById(\"smyk234HubShareTa\");\n    var em = String(PDF_HUB_STATE_234.stuEmail || \"\").trim();\n    var subj = sel.name + \" — Samyak Official Course Brochure\";\n    if (!em) {\n      window.open(\"mailto:?subject=\" + encodeURIComponent(subj) + \"&body=\" + encodeURIComponent(ta ? ta.value : \"\"), \"_blank\");\n      return;\n    }\n    if (btn) { btn.disabled = true; btn.textContent = \"Sending...\"; }\n    callServer234_(\"portalSendStudentBrochureEmailV234\", [getCreds234_(), {\n      studentName: PDF_HUB_STATE_234.stuName, studentEmail: em, code: sel.code,\n      courseName: sel.name, duration: sel.duration, brochureUrl: sel.viewUrl, websiteUrl: sel.webUrl\n    }], function(res){\n      if (btn) { btn.disabled = false; btn.textContent = \"Send Official Email\"; }\n      if (res && res.ok) notify234_(\"Official brochure emailed to \" + res.sentTo + \"!\");\n      else window.open(\"mailto:\" + encodeURIComponent(em) + \"?subject=\" + encodeURIComponent(subj) + \"&body=\" + encodeURIComponent(ta ? ta.value : \"\"), \"_blank\");\n    }, function(){\n      if (btn) { btn.disabled = false; btn.textContent = \"Send Official Email\"; }\n      window.open(\"mailto:\" + encodeURIComponent(em) + \"?subject=\" + encodeURIComponent(subj) + \"&body=\" + encodeURIComponent(ta ? ta.value : \"\"), \"_blank\");\n    });\n  };\n\n  window.onMgrSelectCourse234 = function(code){\n    PDF_HUB_STATE_234.selectedKey = \"COURSE:\" + String(code || \"\").toUpperCase();\n    renderPdfHubIntoMount234_(getActivePdfMountId234_());\n  };\n\n  window.saveGlobalBrochureSettings234 = function(btn){\n    var keys = [\"Brand_Name\", \"Campuses_Count\", \"Students_Trained\", \"Students_Placed\", \"EMI_Facility\", \"Consultation_CTA\", \"Included_Student_Kit\", \"WhatsApp_Intro_Line\"];\n    var updates = {};\n    for (var i = 0; i < keys.length; i++) {\n      var el = document.getElementById(\"smyk234Gs_\" + keys[i]);\n      if (el) updates[keys[i]] = el.value;\n    }\n    if (btn) { btn.disabled = true; btn.textContent = \"Saving...\"; }\n    callServer234_(\"portalSaveBrochureGlobalSettingsV234\", [getCreds234_(), updates], function(res){\n      if (btn) { btn.disabled = false; btn.textContent = \"Save Global Settings\"; }\n      if (res && res.ok) {\n        if (window.scsState184 && window.scsState184.data) window.scsState184.data.globalBrochureSettings = res.settings;\n        notify234_(\"Saved global brochure settings to live Master Sheet!\");\n      } else {\n        notify234_((res && res.error) || \"Could not save settings.\", \"error\");\n      }\n    }, function(err){\n      if (btn) { btn.disabled = false; btn.textContent = \"Save Global Settings\"; }\n      notify234_(String((err && err.message) || err), \"error\");\n    });\n  };\n\n  window.saveCourseAndRebuildPdf234 = function(btn){\n    var selEl = document.getElementById(\"smyk234MgrCourseSel\");\n    if (!selEl || !selEl.value) return;\n    var payload = {\n      code: selEl.value,\n      courseName: (document.getElementById(\"smyk234Mc_Name\") || {}).value || \"\",\n      duration: (document.getElementById(\"smyk234Mc_Dur\") || {}).value || \"\",\n      modulesHighlights: (document.getElementById(\"smyk234Mc_Mods\") || {}).value || \"\",\n      usp: (document.getElementById(\"smyk234Mc_Usp\") || {}).value || \"\",\n      prereq: (document.getElementById(\"smyk234Mc_Pre\") || {}).value || \"\"\n    };\n    if (btn) { btn.disabled = true; btn.textContent = \"Saving & Rebuilding PDF...\"; }\n    callServer234_(\"portalUpdateCourseAndRebuildPdfV234\", [getCreds234_(), payload], function(res){\n      if (btn) { btn.disabled = false; btn.textContent = \"Save & Update Google Drive PDF In-Place\"; }\n      if (res && res.ok) {\n        var c = findCourse234_(payload.code);\n        if (c) {\n          c.name = res.courseName;\n          c.duration = payload.duration || c.duration;\n          c.modulesHighlights = payload.modulesHighlights;\n          c.topicDots = payload.modulesHighlights;\n          c.usp = payload.usp;\n          c.prereq = payload.prereq;\n          c.courseBrochureUrl = res.viewUrl;\n          c.pdfDownloadUrl = res.downloadUrl;\n        }\n        notify234_(\"Updated \" + res.fileName + \" in Google Drive (same link preserved)!\");\n      } else {\n        notify234_((res && res.error) || \"Update failed.\", \"error\");\n      }\n    }, function(err){\n      if (btn) { btn.disabled = false; btn.textContent = \"Save & Update Google Drive PDF In-Place\"; }\n      notify234_(String((err && err.message) || err), \"error\");\n    });\n  };\n\n  window.batchSyncChangedPdfs234 = function(btn){\n    if (btn) { btn.disabled = true; btn.textContent = \"Syncing Changed Rows...\"; }\n    callServer234_(\"portalBatchSyncChangedBrochuresV234\", [getCreds234_()], function(res){\n      if (btn) { btn.disabled = false; btn.textContent = \"Sync All Changed Sheet Rows Now\"; }\n      if (res && res.ok) {\n        notify234_(res.updatedCount > 0 ? (\"Updated \" + res.updatedCount + \" changed PDF(s) in place!\") : \"All 132 Modular Drive PDFs are already in sync with the Sheet!\");\n      } else {\n        notify234_((res && res.error) || \"Sync check could not complete.\", \"error\");\n      }\n    }, function(err){\n      if (btn) { btn.disabled = false; btn.textContent = \"Sync All Changed Sheet Rows Now\"; }\n      notify234_(String((err && err.message) || err), \"error\");\n    });\n  };\n\n  /* ------------------------------------------------------------------------\n   * MODAL COMPOSER (USED WHEN CLICKING SHARE ON ANY FEES CARD)\n   * ------------------------------------------------------------------------ */\n  window.openScsWaModal184 = function(code, optEventOrChannel){\n    if (optEventOrChannel && typeof optEventOrChannel.stopPropagation === \"function\") optEventOrChannel.stopPropagation();\n    var c = findCourse234_(code);\n    if (!c) { notify234_(\"Course brochure details not loaded yet.\", \"error\"); return; }\n    var existing = document.getElementById(\"smyk234ShareModalBg\");\n    if (existing && existing.parentNode) existing.parentNode.removeChild(existing);\n\n    var pdfUrl = c.courseBrochureUrl || c.viewUrl || \"\";\n    var dlUrl = c.pdfDownloadUrl || c.dlUrl || pdfUrl;\n    var webUrl = c.websiteUrl || c.webUrl || WEB_BASE_234;\n    var msg0 = buildShareText234_(c, \"\");\n    var isAdmin = canManage234_();\n    var safeCode = escJs234_(c.code);\n\n    var bg = document.createElement(\"div\");\n    bg.id = \"smyk234ShareModalBg\";\n    bg.className = \"smyk234-modal-bg\";\n    bg.onclick = function(ev){ if (ev.target === bg) bg.parentNode.removeChild(bg); };\n\n    bg.innerHTML =\n      '<div class=\"smyk234-modal\" onclick=\"event.stopPropagation()\">' +\n        '<div style=\"display:flex;justify-content:space-between;align-items:flex-start;gap:10px;margin-bottom:12px;\">' +\n          '<div>' +\n            '<div style=\"font-size:11px;font-weight:800;color:#0f766e;text-transform:uppercase;letter-spacing:0.04em;\">Official Modular Course Brochure</div>' +\n            '<div style=\"font-size:17px;font-weight:900;color:#0f172a;line-height:1.25;margin-top:2px;\">' + esc234_(c.name) + '</div>' +\n            '<div style=\"font-size:11.5px;color:#64748b;margin-top:2px;\">' + esc234_(c.domain || \"\") + ' &bull; ' + esc234_(c.duration || \"\") + ' &bull; Saved as: <strong>' + esc234_(c.name) + ' &mdash; PDF</strong></div>' +\n          '</div>' +\n          '<button type=\"button\" id=\"smyk234CloseBtn\" style=\"border:1px solid #cbd5e1;background:#f8fafc;border-radius:8px;padding:5px 10px;font-weight:800;cursor:pointer;\">&times;</button>' +\n        '</div>' +\n        '<div style=\"display:flex;gap:7px;flex-wrap:wrap;margin-bottom:12px;\">' +\n          '<button type=\"button\" class=\"smyk234-pill pdf\" style=\"padding:6px 12px;font-size:12px;\" onclick=\"document.body.removeChild(document.getElementById(\\'smyk234ShareModalBg\\'));openSmyakPdfTab234(\\'' + safeCode + '\\')\">&#128065; Open in PDF Viewer Tab</button>' +\n          (pdfUrl ? ('<a href=\"' + esc234_(pdfUrl) + '\" target=\"_blank\" rel=\"noopener noreferrer\" class=\"smyk234-pill web\" style=\"padding:6px 12px;font-size:12px;\">&#128196; New Tab &#8599;</a>') : \"\") +\n          (dlUrl ? ('<a href=\"' + esc234_(dlUrl) + '\" target=\"_blank\" rel=\"noopener noreferrer\" class=\"smyk234-pill web\" style=\"padding:6px 12px;font-size:12px;\">&#11015; Download</a>') : \"\") +\n          (isAdmin ? ('<button type=\"button\" id=\"smyk234RegenModalBtn\" class=\"smyk234-pill regen\" style=\"padding:6px 12px;font-size:12px;\">&#128260; Rebuild PDF</button>') : \"\") +\n        '</div>' +\n        '<div style=\"display:grid;grid-template-columns:repeat(auto-fit,minmax(155px,1fr));gap:8px;margin-bottom:10px;\">' +\n          '<div><label style=\"font-size:11px;font-weight:700;color:#475569;display:block;margin-bottom:3px;\">Student Name (Optional)</label><input id=\"smyk234StuName\" class=\"smyk234-inp\" placeholder=\"e.g. Aarav Sharma\" /></div>' +\n          '<div><label style=\"font-size:11px;font-weight:700;color:#475569;display:block;margin-bottom:3px;\">WhatsApp Mobile (Optional)</label><input id=\"smyk234StuPhone\" class=\"smyk234-inp\" placeholder=\"10-digit mobile\" maxlength=\"14\" /></div>' +\n          '<div><label style=\"font-size:11px;font-weight:700;color:#475569;display:block;margin-bottom:3px;\">Student Email (Optional)</label><input id=\"smyk234StuEmail\" type=\"email\" class=\"smyk234-inp\" placeholder=\"student@gmail.com\" /></div>' +\n        '</div>' +\n        '<div style=\"margin-bottom:12px;\">' +\n          '<label style=\"font-size:11px;font-weight:700;color:#475569;display:block;margin-bottom:4px;\">Ready-to-Send Brochure Message (Editable)</label>' +\n          '<textarea id=\"smyk234ShareTa\" class=\"smyk234-ta\"></textarea>' +\n        '</div>' +\n        '<div style=\"display:flex;gap:8px;flex-wrap:wrap;justify-content:space-between;align-items:center;\">' +\n          '<div style=\"display:flex;gap:7px;flex-wrap:wrap;\">' +\n            '<button type=\"button\" id=\"smyk234SendWaBtn\" style=\"background:#16a34a;color:#fff;border:none;border-radius:9px;padding:9px 15px;font-size:12.5px;font-weight:800;cursor:pointer;\">&#128172; Send on WhatsApp</button>' +\n            '<button type=\"button\" id=\"smyk234SendMailBtn\" style=\"background:#1d4ed8;color:#fff;border:none;border-radius:9px;padding:9px 15px;font-size:12.5px;font-weight:800;cursor:pointer;\">&#9993; Send Official Email</button>' +\n            '<button type=\"button\" id=\"smyk234CopyMsgBtn\" style=\"background:#f1f5f9;color:#0f172a;border:1px solid #cbd5e1;border-radius:9px;padding:9px 13px;font-size:12.5px;font-weight:800;cursor:pointer;\">&#128203; Copy Message</button>' +\n          '</div>' +\n          '<button type=\"button\" id=\"smyk234CopyPdfBtn\" style=\"background:#f0fdfa;color:#0f766e;border:1px solid #99f6e4;border-radius:9px;padding:8px 11px;font-size:11.5px;font-weight:800;cursor:pointer;\">Copy PDF Link</button>' +\n        '</div>' +\n      '</div>';\n\n    document.body.appendChild(bg);\n    var taEl = document.getElementById(\"smyk234ShareTa\");\n    var nmEl = document.getElementById(\"smyk234StuName\");\n    var phEl = document.getElementById(\"smyk234StuPhone\");\n    var emEl = document.getElementById(\"smyk234StuEmail\");\n    taEl.value = msg0;\n\n    nmEl.oninput = function(){ taEl.value = buildShareText234_(c, nmEl.value); };\n    document.getElementById(\"smyk234CloseBtn\").onclick = function(){ bg.parentNode.removeChild(bg); };\n\n    document.getElementById(\"smyk234SendWaBtn\").onclick = function(){\n      var digits = String(phEl.value || \"\").replace(/[^0-9]/g, \"\");\n      if (digits.length === 10) digits = \"91\" + digits;\n      var waBase = digits.length >= 11 ? (\"https://wa.me/\" + digits) : \"https://wa.me/\";\n      window.open(waBase + \"?text=\" + encodeURIComponent(taEl.value), \"_blank\", \"noopener\");\n    };\n\n    document.getElementById(\"smyk234SendMailBtn\").onclick = function(){\n      var em = String(emEl.value || \"\").trim();\n      var subj = c.name + \" — Samyak Official Course Brochure\";\n      if (!em) {\n        window.open(\"mailto:?subject=\" + encodeURIComponent(subj) + \"&body=\" + encodeURIComponent(taEl.value), \"_blank\");\n        return;\n      }\n      var btn = document.getElementById(\"smyk234SendMailBtn\");\n      btn.disabled = true; btn.textContent = \"Sending...\";\n      callServer234_(\"portalSendStudentBrochureEmailV234\", [getCreds234_(), {\n        studentName: nmEl.value, studentEmail: em, code: c.code,\n        courseName: c.name, duration: c.duration, brochureUrl: pdfUrl, websiteUrl: webUrl\n      }], function(res){\n        btn.disabled = false; btn.textContent = \"Send Official Email\";\n        if (res && res.ok) notify234_(\"Official brochure emailed to \" + res.sentTo + \"!\");\n        else window.open(\"mailto:\" + encodeURIComponent(em) + \"?subject=\" + encodeURIComponent(subj) + \"&body=\" + encodeURIComponent(taEl.value), \"_blank\");\n      }, function(){\n        btn.disabled = false; btn.textContent = \"Send Official Email\";\n        window.open(\"mailto:\" + encodeURIComponent(em) + \"?subject=\" + encodeURIComponent(subj) + \"&body=\" + encodeURIComponent(taEl.value), \"_blank\");\n      });\n    };\n\n    document.getElementById(\"smyk234CopyMsgBtn\").onclick = function(){\n      copyTextSafe234_(taEl.value);\n      notify234_(\"Brochure share message copied!\");\n    };\n    document.getElementById(\"smyk234CopyPdfBtn\").onclick = function(){\n      copyTextSafe234_(pdfUrl || webUrl);\n      notify234_(\"Course PDF link copied!\");\n    };\n    var regenBtn = document.getElementById(\"smyk234RegenModalBtn\");\n    if (regenBtn) {\n      regenBtn.onclick = function(){ window.triggerScsBrochureRefresh234(c.code, regenBtn); };\n    }\n  };\n\n  window.copyScsBrochureLink234 = function(code, ev){\n    if (ev && ev.stopPropagation) ev.stopPropagation();\n    var c = findCourse234_(code);\n    if (!c) return;\n    copyTextSafe234_(c.courseBrochureUrl || c.viewUrl || c.websiteUrl || \"\");\n    notify234_(\"Copied link for \" + c.name + \" — PDF!\");\n  };\n\n  window.triggerScsBrochureRefresh234 = function(code, btnOrEv){\n    if (btnOrEv && typeof btnOrEv.stopPropagation === \"function\") btnOrEv.stopPropagation();\n    var btn = (btnOrEv && btnOrEv.tagName === \"BUTTON\") ? btnOrEv : null;\n    if (btn) { btn.disabled = true; btn.textContent = \"Updating...\"; }\n    notify234_(\"Rebuilding official PDF in Google Drive from live sheet...\");\n    callServer234_(\"portalRegenerateCourseBrochureV234\", [getCreds234_(), code], function(res){\n      if (btn) { btn.disabled = false; btn.textContent = \"Rebuild PDF\"; }\n      if (res && res.ok) {\n        var c = findCourse234_(code);\n        if (c) { c.courseBrochureUrl = res.viewUrl; c.pdfDownloadUrl = res.downloadUrl; }\n        notify234_(\"Updated \" + res.fileName + \" in place (same link preserved)!\");\n      } else {\n        notify234_((res && res.error) || \"Could not update brochure right now.\", \"error\");\n      }\n    }, function(err){\n      if (btn) { btn.disabled = false; btn.textContent = \"Rebuild PDF\"; }\n      notify234_(String((err && err.message) || err), \"error\");\n    });\n  };\n\n  function decorateCourseCards234_(){\n    scrubClientStreamLinks234_();\n    var topTog = document.getElementById(\"scs184TogglesMount\");\n    if (topTog && !document.getElementById(\"smyk234JumpPdfTabBtn\")) {\n      var jBtn = document.createElement(\"button\");\n      jBtn.type = \"button\";\n      jBtn.id = \"smyk234JumpPdfTabBtn\";\n      jBtn.className = \"smyk234-pill pdf\";\n      jBtn.style.cssText = \"padding:6px 12px;font-size:12px;\";\n      jBtn.innerHTML = \"&#128196; PDF\";\n      jBtn.title = \"Open Modular Course & Diploma PDF Viewer & Share Studio\";\n      jBtn.onclick = function(){ window.openSmyakPdfTab234(\"\"); };\n      topTog.insertBefore(jBtn, topTog.firstChild);\n    }\n\n    var cards = document.querySelectorAll('.smyk230-card[id^=\"smyk230Card_\"], .smyk229-card[id^=\"smyk229Card_\"]');\n    if (!cards || !cards.length) return;\n    var isAdmin = canManage234_();\n    for (var i = 0; i < cards.length; i++) {\n      var card = cards[i];\n      if (card.querySelector(\".smyk234-act-bar\") || card.querySelector(\".smyk238-pdf-strip\")) continue;\n      var code = card.id.replace(/^smyk230Card_/, \"\").replace(/^smyk229Card_/, \"\");\n      var c = findCourse234_(code);\n      if (!c) continue;\n      var pdfUrl = c.courseBrochureUrl || c.viewUrl || \"\";\n      var safeCode = escJs234_(c.code);\n      var bar = document.createElement(\"div\");\n      bar.className = \"smyk234-act-bar\";\n      bar.onclick = function(ev){ ev.stopPropagation(); };\n      bar.innerHTML =\n        '<button type=\"button\" class=\"smyk234-pill pdf\" onclick=\"openSmyakPdfTab234(\\'' + safeCode + '\\', event)\" title=\"View ' + esc234_(c.name) + ' inside the Portal PDF Viewer\">&#128196; View PDF</button>' +\n        '<button type=\"button\" class=\"smyk234-pill wa\" onclick=\"openScsWaModal184(\\'' + safeCode + '\\', event)\" title=\"Share brochure via WhatsApp or Email\">&#128172; Share</button>' +\n        (pdfUrl ? ('<a class=\"smyk234-pill em\" href=\"' + esc234_(pdfUrl) + '\" target=\"_blank\" rel=\"noopener noreferrer\" title=\"Open Modular PDF in new tab\">&#8599;</a>') : \"\") +\n        (isAdmin && !c.isOnDemand1on1 ? ('<button type=\"button\" class=\"smyk234-pill regen\" onclick=\"triggerScsBrochureRefresh234(\\'' + safeCode + '\\', event)\" title=\"Rebuild PDF in place from latest Google Sheet row\">&#128260;</button>') : \"\");\n      card.appendChild(bar);\n    }\n  }\n\n  var _inSubTabSync234 = false;\n\n  function ensurePdfPanelMounted234_(){\n    var appEl = document.getElementById(\"portalApp\");\n    if (appEl && !document.getElementById(\"smykPdfHubPanelV234\")) {\n      var div = document.createElement(\"div\");\n      div.id = \"smykPdfHubPanelV234\";\n      div.style.display = \"none\";\n      appEl.appendChild(div);\n    }\n  }\n\n  function syncFeesLabelAndAdjacentPdfTab234_(){\n    if (_inSubTabSync234) return;\n    _inSubTabSync234 = true;\n    try {\n      ensurePdfPanelMounted234_();\n\n      if (typeof WORKSPACES !== \"undefined\" && WORKSPACES && WORKSPACES.ops && Array.isArray(WORKSPACES.ops.tabs)) {\n        var tabs = WORKSPACES.ops.tabs;\n        var feesIdx = -1;\n        var hasPdf = false;\n        for (var i = 0; i < tabs.length; i++) {\n          if (tabs[i].id === \"FEES_STRUCT\") {\n            tabs[i].label = \"\\uD83D\\uDCDA Fees\";\n            feesIdx = i;\n          } else if (tabs[i].id === \"PDF\") {\n            hasPdf = true;\n          }\n        }\n        if (!hasPdf) {\n          var pdfDef = { id: \"PDF\", label: \"\\uD83D\\uDCC4 PDF\", color: \"#0f766e\", prio: 79.5 };\n          if (feesIdx !== -1) tabs.splice(feesIdx + 1, 0, pdfDef);\n          else tabs.push(pdfDef);\n        }\n      }\n\n      var ws = (typeof window.state !== \"undefined\" && window.state && window.state.workspace) ? window.state.workspace : \"ops\";\n      var subList = document.getElementById(\"subTabsList\");\n      if (subList && ws === \"ops\") {\n        var feesBtn = document.getElementById(\"sub_FEES_STRUCT\");\n        if (feesBtn) {\n          feesBtn.classList.remove(\"smyk-tucked-other207\");\n          if (feesBtn.textContent.replace(/\\s+/g, \" \").trim().indexOf(\"Fees\") === -1 || feesBtn.textContent.indexOf(\"Courses\") !== -1) {\n            feesBtn.innerHTML = \"&#128218; Fees\";\n            feesBtn.title = \"Fees & Courses Explorer\";\n          }\n          var pdfBtn = document.getElementById(\"sub_PDF\");\n          if (!pdfBtn) {\n            pdfBtn = document.createElement(\"button\");\n            pdfBtn.type = \"button\";\n            pdfBtn.id = \"sub_PDF\";\n            pdfBtn.className = \"subtab-pill\";\n            pdfBtn.innerHTML = \"&#128196; PDF\";\n            pdfBtn.title = \"Modular Course & Diploma PDF Viewer, Share & Manager\";\n            pdfBtn.onclick = function(){ if (typeof window.switchSubTab === \"function\") window.switchSubTab(\"PDF\"); };\n          }\n          pdfBtn.classList.remove(\"smyk-tucked-other207\");\n          pdfBtn.classList.toggle(\"active\", Boolean(window.state && window.state.subTab === \"PDF\"));\n          if (feesBtn.nextElementSibling !== pdfBtn) {\n            feesBtn.insertAdjacentElement(\"afterend\", pdfBtn);\n          }\n        }\n      }\n\n      var fcAtt = document.getElementById(\"fcTab_attendance\");\n      if (fcAtt && fcAtt.parentNode && !document.getElementById(\"fcTab_pdf\")) {\n        var fBtn = document.createElement(\"button\");\n        fBtn.type = \"button\";\n        fBtn.id = \"fcTab_pdf\";\n        fBtn.className = \"fc-tab-btn\";\n        fBtn.innerHTML = \"&#128196; PDF\";\n        fBtn.title = \"View & Share Official Modular Course Brochure PDFs\";\n        fBtn.onclick = function(){ if (typeof window.switchFacultySubView === \"function\") window.switchFacultySubView(\"pdf\"); };\n        fcAtt.parentNode.appendChild(fBtn);\n      }\n    } catch (eSync) {}\n    _inSubTabSync234 = false;\n  }\n\n  function installNavigationAndExplorerHooks234_(){\n    syncFeesLabelAndAdjacentPdfTab234_();\n    scrubClientStreamLinks234_();\n\n    var subList = document.getElementById(\"subTabsList\");\n    if (subList && !subList._v234Obs && typeof MutationObserver !== \"undefined\") {\n      var obs = new MutationObserver(function(){ syncFeesLabelAndAdjacentPdfTab234_(); });\n      obs.observe(subList, { childList: true, subtree: true });\n      subList._v234Obs = obs;\n    }\n\n    if (typeof window.enforceSingleViewLockV71 === \"function\" && !window.enforceSingleViewLockV71._v234PdfHooked) {\n      var origLock = window.enforceSingleViewLockV71;\n      var wLock = function(){\n        if (typeof window.state !== \"undefined\" && window.state && window.state.subTab === \"PDF\") {\n          var appEl = document.getElementById(\"portalApp\");\n          if (appEl && appEl.children) {\n            for (var i = 0; i < appEl.children.length; i++) {\n              var ch = appEl.children[i];\n              if (!ch || !ch.id || (typeof V71_CHROME_BAR_IDS !== \"undefined\" && V71_CHROME_BAR_IDS[ch.id])) continue;\n              ch.style.display = (ch.id === \"smykPdfHubPanelV234\") ? \"block\" : \"none\";\n            }\n          }\n          return;\n        }\n        var r = origLock.apply(this, arguments);\n        var pEl = document.getElementById(\"smykPdfHubPanelV234\");\n        if (pEl && (!window.state || window.state.subTab !== \"PDF\")) pEl.style.display = \"none\";\n        return r;\n      };\n      wLock._v234PdfHooked = true;\n      window.enforceSingleViewLockV71 = wLock;\n    }\n\n    if (typeof window.switchSubTab === \"function\" && !window.switchSubTab._v234PdfHooked) {\n      var origSub = window.switchSubTab;\n      var wSub = function(subId){\n        ensurePdfPanelMounted234_();\n        var panel = document.getElementById(\"smykPdfHubPanelV234\");\n        if (subId === \"PDF\") {\n          if (window.state) window.state.subTab = \"PDF\";\n          if (typeof hideAllContentViews === \"function\") hideAllContentViews();\n          if (typeof syncNestedModeBarsV99_ === \"function\") syncNestedModeBarsV99_(\"PDF\");\n          if (typeof syncSleekKpiStripVisibilityV83 === \"function\" && window.state) syncSleekKpiStripVisibilityV83(window.state.workspace, \"PDF\");\n          syncFeesLabelAndAdjacentPdfTab234_();\n          document.querySelectorAll(\"#subTabsList .subtab-pill\").forEach(function(b){\n            b.classList.toggle(\"active\", b.id === \"sub_PDF\");\n          });\n          if (panel) {\n            panel.style.display = \"block\";\n            renderPdfHubIntoMount234_(\"smykPdfHubPanelV234\");\n          }\n          return;\n        }\n        if (panel) panel.style.display = \"none\";\n        var out = origSub.apply(this, arguments);\n        setTimeout(syncFeesLabelAndAdjacentPdfTab234_, 20);\n        return out;\n      };\n      wSub._v234PdfHooked = true;\n      window.switchSubTab = wSub;\n    }\n\n    if (typeof window.switchWorkspace === \"function\" && !window.switchWorkspace._v234PdfHooked) {\n      var origWs = window.switchWorkspace;\n      var wWs = function(){\n        var out = origWs.apply(this, arguments);\n        setTimeout(syncFeesLabelAndAdjacentPdfTab234_, 30);\n        return out;\n      };\n      wWs._v234PdfHooked = true;\n      window.switchWorkspace = wWs;\n    }\n\n    if (typeof window.switchFacultySubView === \"function\" && !window.switchFacultySubView._v234PdfHooked) {\n      var origFc = window.switchFacultySubView;\n      var wFc = function(view){\n        syncFeesLabelAndAdjacentPdfTab234_();\n        var fBtn = document.getElementById(\"fcTab_pdf\");\n        if (view === \"pdf\") {\n          if (typeof fcState !== \"undefined\" && fcState) fcState.subView = \"pdf\";\n          document.querySelectorAll(\".fc-tab-btn\").forEach(function(b){ b.classList.toggle(\"active\", b.id === \"fcTab_pdf\"); });\n          renderPdfHubIntoMount234_(\"fcBodyWrap\");\n          return;\n        }\n        if (fBtn) fBtn.classList.remove(\"active\");\n        return origFc.apply(this, arguments);\n      };\n      wFc._v234PdfHooked = true;\n      window.switchFacultySubView = wFc;\n    }\n\n    if (typeof window.renderSmartCourseSuggesterV184 === \"function\" && !window.renderSmartCourseSuggesterV184._v234Wrapped) {\n      var prevR = window.renderSmartCourseSuggesterV184;\n      var wrappedR = function(){\n        scrubClientStreamLinks234_();\n        var out = prevR.apply(this, arguments);\n        try { decorateCourseCards234_(); } catch (eDec) {}\n        return out;\n      };\n      wrappedR._v229_3Installed = prevR._v229_3Installed;\n      wrappedR._v230Installed = prevR._v230Installed;\n      wrappedR._v234Wrapped = true;\n      window.renderSmartCourseSuggesterV184 = wrappedR;\n      try { decorateCourseCards234_(); } catch (eNow) {}\n    }\n  }\n\n  if (document.readyState === \"loading\") {\n    document.addEventListener(\"DOMContentLoaded\", installNavigationAndExplorerHooks234_);\n  } else {\n    installNavigationAndExplorerHooks234_();\n  }\n  setTimeout(installNavigationAndExplorerHooks234_, 180);\n  setTimeout(installNavigationAndExplorerHooks234_, 650);\n  setTimeout(installNavigationAndExplorerHooks234_, 1800);\n})();\n<\/script>\n";

function smyk234InjectClientAddon_(rawHtml) {
  var html = String(rawHtml || '');
  if (!html || html.indexOf('__SMYK_DYNAMIC_BROCHURES_V236_0__') !== -1) return html;
  if (html.indexOf('id="otpStepCard"') !== -1 || html.indexOf('SMYK_LOSSLESS_UI_GZ_V233:') !== -1) return html;
  // Strip any older cached v234 style/script blocks cleanly before injecting v23.6.0
  html = html.replace(/<style id="smykDynamicBrochuresCssV234">[\s\S]*?<\/style>/gi, '');
  html = html.replace(/<script id="smykDynamicBrochuresJsV234">[\s\S]*?<\/script>/gi, '');
  var bIdx = html.lastIndexOf('</body>');
  return bIdx !== -1
    ? (html.slice(0, bIdx) + '\n' + SMYK_V234_CLIENT_ADDON_HTML_ + '\n' + html.slice(bIdx))
    : (html + '\n' + SMYK_V234_CLIENT_ADDON_HTML_);
}

/* ----------------------------------------------------------------------------
 * 8. NON-HOISTED IIFE WRAPPERS FOR CATALOG, LEGACY FEES, SHELL & DOGET
 * ---------------------------------------------------------------------------- */
(function initDynamicCourseBrochuresV234_() {
  var prevCombo = (typeof globalThis !== 'undefined' && globalThis.__SMYK_ACTIVE_SHELL_COMBO_KEY__)
    ? String(globalThis.__SMYK_ACTIVE_SHELL_COMBO_KEY__)
    : 'SMYK_SH22_BASE';
  prevCombo = prevCombo.replace(/_CAT229[0-9]*\b/g, '').replace(/_BR23[0-9]+\b/g, '');
  prevCombo = (prevCombo + '_BR2360').slice(-56);
  if (typeof globalThis !== 'undefined') globalThis.__SMYK_ACTIVE_SHELL_COMBO_KEY__ = prevCombo;

  function rewriteShellPrefixV234_(pfx) {
    var p = String(pfx || '');
    if (p.indexOf('SMYK_UISHELL_') === 0 || p.indexOf('SMYK_SH22_') === 0 || p.indexOf('SMYK_SHELL_CANON_') === 0) {
      return globalThis.__SMYK_ACTIVE_SHELL_COMBO_KEY__ || 'SMYK_SHELL_CANON_V236_0';
    }
    return p;
  }

  if (typeof putGzipChunkedCacheV130_ === 'function') {
    putGzipChunkedCacheV130_ = (function(_origPut234) {
      return function(prefix, rawStr, ttlSec) {
        return _origPut234(rewriteShellPrefixV234_(prefix), rawStr, ttlSec);
      };
    })(putGzipChunkedCacheV130_);
  }
  if (typeof getGzipChunkedCacheV130_ === 'function') {
    getGzipChunkedCacheV130_ = (function(_origGet234) {
      return function(prefix) {
        return _origGet234(rewriteShellPrefixV234_(prefix));
      };
    })(getGzipChunkedCacheV130_);
  }

  if (typeof sanitizeMainPortalShellV234_ === 'function') {
    sanitizeMainPortalShellV234_ = (function(_origSan234) {
      return function(rawHtml) {
        return smyk234InjectClientAddon_(_origSan234.apply(this, arguments));
      };
    })(sanitizeMainPortalShellV234_);
  }
  if (typeof applyUiShellPatchesV206_ === 'function') {
    applyUiShellPatchesV206_ = (function(_orig206) {
      return function(rawHtml) {
        return smyk234InjectClientAddon_(_orig206.apply(this, arguments));
      };
    })(applyUiShellPatchesV206_);
  }
  if (typeof applyUiPatchesV207_ === 'function') {
    applyUiPatchesV207_ = (function(_orig207) {
      return function(rawHtml) {
        return smyk234InjectClientAddon_(_orig207.apply(this, arguments));
      };
    })(applyUiPatchesV207_);
  }
  if (typeof getPortalAppShellHtml === 'function') {
    getPortalAppShellHtml = (function(_origShell) {
      return function() {
        return smyk234InjectClientAddon_(_origShell.apply(this, arguments));
      };
    })(getPortalAppShellHtml);
  }
  if (typeof renderPortalHtmlFastCachedV216_ === 'function') {
    renderPortalHtmlFastCachedV216_ = (function(_origFast216) {
      return function(bootVals) {
        return smyk234InjectClientAddon_(_origFast216.apply(this, arguments));
      };
    })(renderPortalHtmlFastCachedV216_);
    renderPortalHtmlFastCachedV130_ = renderPortalHtmlFastCachedV216_;
  } else if (typeof renderPortalHtmlFastCachedV130_ === 'function') {
    renderPortalHtmlFastCachedV130_ = (function(_origFast130) {
      return function(bootVals) {
        return smyk234InjectClientAddon_(_origFast130.apply(this, arguments));
      };
    })(renderPortalHtmlFastCachedV130_);
  }

  // Upgrade loadSmartCatalogMergedCoreV184_ so all 129 Core + 48 On-Demand courses carry strictly modular PDFs (zero stream/master links)
  if (typeof loadSmartCatalogMergedCoreV184_ === 'function') {
    loadSmartCatalogMergedCoreV184_ = (function(_origLoadCat) {
      return function(legacyFeesSS) {
        var cache = CacheService.getScriptCache();
        var cKey = SMYK_V234_BROCHURE_CONFIG_.CACHE_CAT_KEY;
        try {
          var hit = (typeof getGzipChunkedCacheV130_ === 'function') ? getGzipChunkedCacheV130_(cKey) : cache.get(cKey + '_RAW');
          if (hit) {
            var txt = (typeof hit === 'string') ? hit : (hit.text || '');
            if (txt) return JSON.parse(txt);
          }
        } catch (eHit) {}

        var data = _origLoadCat.apply(this, arguments) || { courses: [] };
        var courses = Array.isArray(data.courses) ? data.courses : [];
        var byCode = {};
        for (var i = 0; i < courses.length; i++) {
          if (courses[i] && courses[i].code) {
            byCode[String(courses[i].code).toUpperCase()] = courses[i];
          }
        }

        var globalCfg = smyk234DefaultGlobalSettings_();
        var liveIds = {};
        var liveSlugs = {};
        var liveWebs = {};

        try {
          var ssId = (typeof PORTAL_CONFIG !== 'undefined' && PORTAL_CONFIG.SMART_FEES_SHEET_ID) || SMYK_V234_BROCHURE_CONFIG_.SMART_SHEET_ID;
          var smartSS = SpreadsheetApp.openById(ssId);
          globalCfg = smyk234LoadGlobalSettings_(smartSS);
          var mSh = smartSS.getSheetByName('Master_Courses_2026');
          if (mSh && mSh.getLastRow() >= 2) {
            var lc = Math.min(46, mSh.getLastColumn());
            var vals = mSh.getRange(1, 1, Math.min(250, mSh.getLastRow()), lc).getValues();
            var fmls = mSh.getRange(1, 1, Math.min(250, mSh.getLastRow()), lc).getFormulas();
            var hdr = vals[0].map(function(h) { return String(h || '').trim().toLowerCase(); });
            var idxWeb = hdr.indexOf('syllabus_url');
            var idxSlug = hdr.indexOf('website_url_slug');
            var idxAi = hdr.indexOf('course_brochure_pdf');
            var idxAk = hdr.indexOf('website_pdf_download_url');

            for (var r = 1; r < vals.length; r++) {
              var cid = String(vals[r][0] || '').trim().toUpperCase();
              if (!cid || cid.indexOf('TOTAL') === 0) continue;
              var fid = SMYK_V234_COURSE_DRIVE_IDS_[cid] || '';
              if (!fid && idxAk !== -1 && vals[r][idxAk]) fid = smyk234ExtractDriveFileId_(vals[r][idxAk]);
              if (!fid && idxAi !== -1) fid = smyk234ExtractDriveFileId_(fmls[r][idxAi] || vals[r][idxAi]);
              if (fid && fid !== SMYK_V234_BROCHURE_CONFIG_.OWNER_PRIVATE_MASTER_BOOK_ID) liveIds[cid] = fid;
              if (idxSlug !== -1 && vals[r][idxSlug]) liveSlugs[cid] = String(vals[r][idxSlug]).trim();
              if (idxWeb !== -1 && vals[r][idxWeb]) liveWebs[cid] = String(vals[r][idxWeb]).trim();
            }
          }
        } catch (eSheet) {}

        // Enrich all Core courses strictly with Modular PDFs (clear streamBrochureUrl)
        for (var k = 0; k < courses.length; k++) {
          var c = courses[k];
          if (!c || !c.code || c.isOnDemand1on1 || c.isCustomVault) continue;
          var cu = String(c.code).toUpperCase();
          var dedicatedFid = SMYK_V234_COURSE_DRIVE_IDS_[cu] || liveIds[cu] || smyk234ExtractDriveFileId_(c.courseBrochureUrl);
          if (dedicatedFid) {
            c.coursePdfFileId = dedicatedFid;
            c.courseBrochureUrl = smyk234DriveViewUrl_(dedicatedFid);
            c.pdfDownloadUrl = smyk234DriveDownloadUrl_(dedicatedFid);
          }
          c.streamBrochureUrl = '';
          if (liveSlugs[cu]) c.seoSlug = liveSlugs[cu];
          if (liveWebs[cu]) c.websiteUrl = liveWebs[cu];
          c.brochureLabel = smyk234CleanCourseName_(c.name) + ' — PDF';
        }

        // Enrich On-Demand specialist courses strictly via their Modular Course PDF (clear streamBrochureUrl)
        for (var m = 0; m < courses.length; m++) {
          var od = courses[m];
          if (!od || (!od.isOnDemand1on1 && !od.isCustomVault)) continue;
          var redCode = String(od.redirectCoreId || (od.biggerIds && od.biggerIds[0]) || '').toUpperCase();
          var targetCore = byCode[redCode];
          var odFid = SMYK_V234_COURSE_DRIVE_IDS_[String(od.code || '').toUpperCase()] ||
                      SMYK_V234_COURSE_DRIVE_IDS_[redCode] ||
                      (targetCore && targetCore.coursePdfFileId) || '';
          if (odFid) {
            od.coursePdfFileId = odFid;
            od.courseBrochureUrl = smyk234DriveViewUrl_(odFid);
            od.pdfDownloadUrl = smyk234DriveDownloadUrl_(odFid);
          }
          od.streamBrochureUrl = '';
          if (!od.websiteUrl && targetCore && targetCore.websiteUrl) od.websiteUrl = targetCore.websiteUrl;
          od.brochureLabel = smyk234CleanCourseName_(targetCore ? targetCore.name : od.name) + ' — PDF';
        }

        data.globalBrochureSettings = globalCfg;
        data.modularFolderUrl = 'https://drive.google.com/drive/folders/1BO0puw6U63bGaiWOaIBFDlDgDmD7peDE';
        data.masterVaultFolderUrl = '';
        data.masterFolderBookUrl = '';
        data.list = courses;

        try {
          var ser = JSON.stringify(data);
          if (typeof putGzipChunkedCacheV130_ === 'function') putGzipChunkedCacheV130_(cKey, ser, 600);
          else if (ser.length < 95000) cache.put(cKey + '_RAW', ser, 600);
        } catch (eCache) {}

        return data;
      };
    })(loadSmartCatalogMergedCoreV184_);
  }

  if (typeof buildSmartCourseSuggesterPayloadV184_ === 'function') {
    buildSmartCourseSuggesterPayloadV184_ = (function(_origPayload) {
      return function(user, legacyFeesSS, qStr) {
        var p = _origPayload.apply(this, arguments);
        if (p && typeof p === 'object') {
          p.canManageBrochures = smyk234CanManageBrochures_(user);
          p.masterVaultFolderUrl = '';
          p.masterFolderBookUrl = '';
          p.ownerPrivateMasterBook = smyk234IsStrictOwnerCmd_(user, null)
            ? smyk234BuildOwnerPrivateBookPayload_()
            : null;
        }
        return p;
      };
    })(buildSmartCourseSuggesterPayloadV184_);
  }

  if (typeof buildUnifiedFeesCatalog_ === 'function') {
    buildUnifiedFeesCatalog_ = (function(_origFeesCat) {
      return function(ss, qStr) {
        var list = _origFeesCat.apply(this, arguments);
        if (!Array.isArray(list) || !list.length) return list;
        for (var i = 0; i < list.length; i++) {
          var it = list[i];
          if (!it) continue;
          var codeUp = String(it.code || '').toUpperCase();
          var fid = codeUp && SMYK_V234_COURSE_DRIVE_IDS_[codeUp] ? SMYK_V234_COURSE_DRIVE_IDS_[codeUp] : '';
          if (fid) {
            it.courseBrochureUrl = smyk234DriveViewUrl_(fid);
            it.pdfDownloadUrl = smyk234DriveDownloadUrl_(fid);
          }
          it.streamBrochureUrl = '';
        }
        return list;
      };
    })(buildUnifiedFeesCatalog_);
  }

  if (typeof doGet === 'function') {
    doGet = (function(_origDoGet234) {
      return function(e) {
        if (e && e.parameter) {
          var modeP = String(e.parameter.mode || e.parameter.action || '').trim().toLowerCase();
          if (modeP === 'brochure_manifest' || modeP === 'course_pdfs_json') {
            var mf = buildPublicBrochureManifestV234_();
            return ContentService.createTextOutput(JSON.stringify(mf))
              .setMimeType(ContentService.MimeType.JSON);
          }
          if (modeP === 'brochure' || modeP === 'course_pdf') {
            var codeOrSlug = String(e.parameter.code || e.parameter.id || e.parameter.slug || '').trim();
            var wantDl = String(e.parameter.dl || e.parameter.download || '') === '1';
            return renderPublicBrochureLandingHtmlV234_(codeOrSlug, wantDl);
          }
        }
        var out = _origDoGet234.apply(this, arguments);
        if (out && typeof out.getContent === 'function' && typeof out.setContent === 'function') {
          var c = out.getContent();
          if (typeof c === 'string' && c.indexOf('<!DOCTYPE html') !== -1 && c.indexOf('id="otpStepCard"') === -1) {
            var patched = smyk234InjectClientAddon_(c);
            if (typeof healDownstreamHtmlSyntaxBugsV233_ === 'function') {
              patched = healDownstreamHtmlSyntaxBugsV233_(patched);
            }
            out.setContent(patched);
          }
        }
        return out;
      };
    })(doGet);
  }
})();

function RUN_ONCE_ACTIVATE_DYNAMIC_BROCHURES_V234() {
  smyk234FlushCatalogCaches_();
  var trig = { hourlyTriggerInstalled: false };
  try { trig = INSTALL_AUTO_BROCHURE_SYNC_TRIGGER_V234(); } catch (eTr) {}
  var baseline = { seededBaseline: false };
  try { baseline = AUTO_SYNC_CHANGED_BROCHURES_V234(0); } catch (eBs) {}
  var mf = buildPublicBrochureManifestV234_();
  var summary = {
    ok: true,
    version: SMYK_V234_BROCHURE_CONFIG_.VERSION,
    dedicatedModularCoursePdfsCount: Object.keys(mf.byCourseId || {}).length,
    onDemandMappedCount: Object.keys(mf.byOnDemandCourseId || {}).length,
    ownerPrivateMasterBookGatedTo: SMYK_V234_BROCHURE_CONFIG_.OWNER_CMD_EMAIL,
    hourlyAutoSyncActive: Boolean(trig.hourlyTriggerInstalled),
    baselineSeededWithoutOverwritingStaticV2: baseline,
    sampleDynamicEntry: (mf.byCourseId && mf.byCourseId['SMYK-034']) || null,
    nextStep: 'Click Deploy -> Manage deployments -> Edit (pencil) -> Version: New version -> Deploy'
  };
  Logger.log(JSON.stringify(summary));
  return summary;
}
