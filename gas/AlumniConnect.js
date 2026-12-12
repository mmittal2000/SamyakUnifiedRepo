/**
 * SAMYAK ONE PORTAL — ALUMNI CAREER, PLACEMENT, UPSELL, FEEDBACK & RANKINGS ENGINE (AlumniConnect.gs v7.2)
 * - Thank-You + QR Verification Link + Targeted Next-Skill Cross-Sell + Referral Cash Gift + 1-Min Feedback Email & WhatsApp
 * - Pulls Live Matching Job Openings from "Master Placement Data 2026" (Main Companies List)
 * - Captures Placement Drive Registration, Employer Sharing Consent, Resume Upload & 1-Min Star Ratings (?alumni=STUDENT_ID)
 * - Computes Branch Rank, Faculty Rank, Course Satisfaction Rank & NPS in "Alumni_Career_&_Rankings"
 * - Routes Alumni Upgrade & Friend Referral Leads straight into "Mktg Leads"
 * - Zero backtick template literals; PROPER() names, DD-MMM-YYYY dates & strict whitespace trimming
 */

var ALUMNI_CFG = {
  PLACEMENT_MASTER_TITLE: 'Master Placement Data 2026',
  PLACEMENT_COMPANIES_TAB: 'Main Companies List',
  PLACEMENT_RESUMES_TITLE: 'Placement Data in Samyak',
  PLACEMENT_RESUMES_TAB: 'Student Resumes',
  RANKINGS_TAB: 'Alumni_Career_&_Rankings',
  RESUME_FOLDER_NAME: 'Samyak_Alumni_Resumes',
  VERIFY_COURSE_BASE: 'https://samyakinfotech.com/verify-certificate-with-id',
  GLOBAL_CERTS: [
    'Microsoft Office Specialist (Certiport)',
    'Adobe Certified Professional (Certiport)',
    'Tally Prime Official Certification',
    'SAP Global Certification',
    'ISTQB Software Testing Certification',
    'NSDC Central Govt. Certificate'
  ]
};

/* ===================== 1. DYNAMIC EXTERNAL PLACEMENT SHEET HELPERS ===================== */

function openOptionalSheetByTitle_(propKey, titleKeyword) {
  var props = PropertiesService.getScriptProperties();
  var cached = props.getProperty(propKey);
  if (cached) {
    try { return SpreadsheetApp.openById(cached); } catch (e) {}
  }
  var it = DriveApp.getFilesByName(titleKeyword);
  while (it.hasNext()) {
    var f = it.next();
    if (!f.isTrashed() && f.getMimeType() === MimeType.GOOGLE_SHEETS) {
      props.setProperty(propKey, f.getId());
      return SpreadsheetApp.openById(f.getId());
    }
  }
  var q = DriveApp.searchFiles("title contains '" + titleKeyword.replace(/'/g, "\\'") + "' and mimeType = 'application/vnd.google-apps.spreadsheet' and trashed = false");
  if (q.hasNext()) {
    var fid = q.next().getId();
    props.setProperty(propKey, fid);
    return SpreadsheetApp.openById(fid);
  }
  return null;
}

function getSkillTokensForCourse_(courseName) {
  var c = sanitizeText_(courseName).toLowerCase();
  if (/tally|gst|account|cap|cia|dfa|dafa|sap|excel|mis|banking|finance/.test(c)) {
    return ['tally', 'account', 'excel', 'mis', 'gst', 'sap', 'finance', 'back office', 'data entry', 'computer operator'];
  }
  if (/digital|seo|smo|smm|marketing|mpdm|ecommerce|social/.test(c)) {
    return ['digital', 'seo', 'smo', 'smm', 'dm', 'marketing', 'social', 'content', 'e-commerce', 'sales'];
  }
  if (/graphic|photoshop|corel|illustrator|video|premiere|after|animation|maya|3d|ui|ux|figma|cad|autocad|revit|interior|solidworks/.test(c)) {
    return ['graphic', 'gd', 'video', 'design', 'autocad', 'cad', '3d', 'interior', 'solidworks', 'creative', 'ui', 'ux'];
  }
  if (/python|java|full stack|mern|mean|react|node|php|web|html|css|net|flutter|android|data science|data analytics|ai|ml|power bi|testing|hacking/.test(c)) {
    return ['developer', 'python', 'java', 'web', 'react', 'mern', 'php', 'wordpress', 'data', 'analyst', 'it', 'flutter', 'software', 'testing'];
  }
  return ['computer operator', 'excel', 'back office', 'sales', 'telecaller', 'executive', 'intern', 'fresher'];
}

function getMatchingPlacementJobs_(courseName, branchName, limitCount) {
  var maxOut = limitCount || 4;
  var cacheKey = 'alumni_jobs_v2_' + sanitizeText_(courseName).toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 24);
  return getCachedJson_(cacheKey, 900, function() {
    var jobs = [];
    try {
      var ss = openOptionalSheetByTitle_('SMYK_SS_PLACEMENT_2026', ALUMNI_CFG.PLACEMENT_MASTER_TITLE);
      if (!ss) return jobs;
      var sh = ss.getSheetByName(ALUMNI_CFG.PLACEMENT_COMPANIES_TAB) || ss.getSheets()[0];
      if (!sh || sh.getLastRow() < 2) return jobs;

      var lastR = Math.min(sh.getLastRow(), 500);
      var vals = sh.getRange(2, 1, lastR - 1, Math.min(sh.getLastColumn(), 11)).getDisplayValues();
      var tokens = getSkillTokensForCourse_(courseName);
      var brLower = sanitizeText_(branchName).toLowerCase();
      var scored = [];

      for (var i = vals.length - 1; i >= 0; i--) {
        var r = vals[i];
        var company = sanitizeText_(r[1]);
        var skills = sanitizeText_(r[3]);
        var salary = sanitizeText_(r[6]);
        var remarks = (sanitizeText_(r[7]) + ' ' + sanitizeText_(r[8])).toLowerCase();
        var city = sanitizeText_(r[9]);
        if (!company || !skills) continue;
        if (remarks.indexOf('no requirement') !== -1 || remarks.indexOf('closed') !== -1 || skills.toLowerCase().indexOf('no requirement') !== -1) continue;

        var skLow = skills.toLowerCase();
        var score = 0;
        for (var t = 0; t < tokens.length; t++) {
          if (skLow.indexOf(tokens[t]) !== -1) score += 3;
        }
        if (city && brLower && brLower.indexOf(city.toLowerCase().split(',')[0].trim()) !== -1) score += 2;
        scored.push({
          score: score,
          idx: i,
          company: toProperCase_(company),
          role: skills.length > 95 ? (skills.slice(0, 92) + '...') : skills,
          salary: salary || 'As per interview',
          city: toProperCase_(city || 'Jaipur / Multi-Location')
        });
      }

      scored.sort(function(a, b) { return b.score !== a.score ? (b.score - a.score) : (b.idx - a.idx); });
      for (var j = 0; j < Math.min(maxOut, scored.length); j++) {
        jobs.push({ company: scored[j].company, role: scored[j].role, salary: scored[j].salary, city: scored[j].city });
      }
    } catch (e) {}
    return jobs;
  });
}

/* ===================== 2. STUDENT PROFILE & THANK-YOU / CROSS-SELL / FEEDBACK BUILDERS ===================== */

function buildAlumniHubUrl_(studentId, sheetKey) {
  var execUrl = resolveExecUrl_();
  if (!execUrl) return 'https://samyakinfotech.com/verify-certificate/';
  return execUrl + '?alumni=' + encodeURIComponent(sanitizeText_(studentId)) + (sheetKey ? ('&s=' + encodeURIComponent(sheetKey)) : '');
}

function getCertRowMetaForShare_(payload, optVerifyUrl) {
  payload = payload || {};
  var branch = sanitizeText_(payload.branch);
  var faculty = toProperCase_(payload.faculty);
  var startDate = sanitizeText_(payload.startDate);
  var endDate = sanitizeText_(payload.endDate);
  var studentId = sanitizeText_(payload.studentId);

  if ((!branch || !faculty) && payload.sheetKey && payload.rowNumber) {
    try {
      var cfg = getSheetCfgByKey_(payload.sheetKey);
      var sh = openPortalSheet_('CERT').getSheetByName(cfg.name);
      if (sh) {
        var r = sh.getRange(parseInt(payload.rowNumber, 10), 1, 1, 20).getDisplayValues()[0];
        if (!branch) branch = sanitizeText_(r[17]);
        if (!faculty) faculty = toProperCase_(r[14]);
        if (!startDate) startDate = formatDdMmmYyyy_(r[6]);
        if (!endDate) endDate = formatDdMmmYyyy_(r[7]);
        if (!studentId) studentId = sanitizeText_(r[3]);
      }
    } catch (e) {}
  }

  var corr = lookupCorrelatedCourses_(payload.certCourse || '');
  var upsellText = corr.upsell || 'Data Analytics & AI, SAP-FICO, Full Stack Development, or Digital Marketing';
  var verifyUrl = sanitizeText_(optVerifyUrl || payload.verifyUrl)
    || (studentId ? (ALUMNI_CFG.VERIFY_COURSE_BASE + '?student-id=' + encodeURIComponent(studentId)) : 'https://samyakinfotech.com/verify-certificate/');

  return {
    studentId: studentId,
    fullName: toProperCase_(payload.fullName),
    certCourse: sanitizeText_(payload.certCourse),
    branch: branch,
    faculty: faculty,
    startDate: startDate,
    endDate: endDate,
    upsellText: upsellText,
    verifyUrl: verifyUrl,
    alumniUrl: buildAlumniHubUrl_(studentId || payload.fullName, payload.sheetKey || 'SMYK')
  };
}

/**
 * High-Conversion WhatsApp Message Builder (Thank-You + Verify QR Link + Cross-Sell + Feedback)
 */
function buildRichCertWhatsAppMsg_(payload, certDriveUrl, optVerifyUrl) {
  var meta = getCertRowMetaForShare_(payload, optVerifyUrl);
  return 'Congratulations & Thank You, *' + meta.fullName + '*! 🎓🎉\n\n' +
    'Thank you for learning with *Samyak Computer Classes*' + (meta.branch ? (' (*' + meta.branch + '*)') : '') +
    '! Your official QR-verified certificate for *' + meta.certCourse + '* is ready.\n' +
    (meta.studentId ? ('*Credential ID:* ' + meta.studentId + '\n') : '') +
    '\n📄 *Download Official Certificate PDF:*\n' + certDriveUrl + '\n' +
    '🔍 *Instant Employer Verification:*\n' + meta.verifyUrl + '\n\n' +
    '🌟 *Your Exclusive Samyak Alumni Privileges:*\n' +
    '1️⃣ *Share 1-Min Feedback:* Rate your experience' + (meta.faculty ? (' with *' + meta.faculty + '*') : '') + ' & help us serve you even better ⭐\n' +
    '2️⃣ *Next-Skill Alumni Scholarship:* Unlock a *Special Alumni Fee Benefit* on *' + meta.upsellText + '* + *NSDC / Global Certifications*\n' +
    '3️⃣ *Refer & Earn Cash Gift:* Refer a friend or classmate to any Samyak branch & receive an *Exciting Cash Gift Reward* 💰\n' +
    '4️⃣ *Placement Connect:* Register for Saturday Placement Drives & live job openings\n\n' +
    '👉 *Share Feedback & Claim Alumni Benefits (1-Tap):*\n' + meta.alumniUrl + '\n\n' +
    'Wishing you unstoppable career growth!\n— *Team Samyak IT Solutions Pvt. Ltd.*';
}

/**
 * Rich Automated HTML Email Builder:
 *   1) Sincere Thank-You & Congratulations + Attached PDF + Direct Download + Live QR Website Verification Badge
 *   2) 1-Minute Star Feedback Request (Faculty, Branch & Course Rating)
 *   3) Personalized Next-Skill Cross-Sell (from Course_Master_Ref + Global/NSDC Certifications) & Refer-a-Friend Cash Reward
 *   4) Live Skill-Matched Placement Openings + LinkedIn Credential Addition Guide
 */
function buildRichCertEmailHtml_(payload, certDriveUrl, optVerifyUrl) {
  var meta = getCertRowMetaForShare_(payload, optVerifyUrl);
  var jobs = getMatchingPlacementJobs_(meta.certCourse, meta.branch, 3);

  var jobsHtml = '';
  if (jobs.length > 0) {
    jobsHtml = '<div style="background:#f8fafc;border:1px solid #cbd5e1;border-radius:10px;padding:15px 18px;margin:18px 0;">' +
      '<div style="font-size:13.5px;font-weight:800;color:#0b1f44;margin-bottom:8px;">💼 Live Job Openings Matched to Your Course:</div>' +
      '<ul style="margin:0;padding-left:18px;font-size:13px;color:#334155;line-height:1.65;">' +
      jobs.map(function(j) {
        return '<li><strong>' + escCert_(j.role) + '</strong> &mdash; ' + escCert_(j.company) + ' (' + escCert_(j.city) + ' | ' + escCert_(j.salary) + ')</li>';
      }).join('') +
      '</ul>' +
      '<div style="margin-top:10px;"><a href="' + escCert_(meta.alumniUrl) + '" style="color:#1d4ed8;font-weight:800;font-size:12.5px;text-decoration:underline;">Apply via Samyak Placement Cell &rarr;</a></div>' +
      '</div>';
  }

  return '<div style="font-family:Inter,Segoe UI,Arial,sans-serif;max-width:650px;margin:0 auto;border:1px solid #cbd5e1;border-radius:14px;overflow:hidden;background:#ffffff;color:#0f172a;">' +

    // 1. CELEBRATORY HEADER BANNER
    '<div style="background:linear-gradient(135deg,#0b1f44 0%,#153b75 55%,#1d4ed8 100%);color:#ffffff;padding:26px 28px;border-bottom:4px solid #f59e0b;">' +
    '<div style="font-size:11.5px;font-weight:800;letter-spacing:0.8px;text-transform:uppercase;color:#fde68a;margin-bottom:4px;">Official QR-Verified Digital Credential</div>' +
    '<h2 style="margin:0;font-size:22px;font-weight:800;line-height:1.25;">Congratulations &amp; Thank You, ' + escCert_(meta.fullName) + '! 🎓</h2>' +
    '<p style="margin:6px 0 0;font-size:13px;color:#e2e8f0;">Samyak Computer Classes (A Unit of Samyak IT Solutions Pvt. Ltd.)</p>' +
    '</div>' +

    '<div style="padding:24px 28px;font-size:14px;line-height:1.65;">' +

    // 2. WARM THANK-YOU OPENING
    '<p style="margin-top:0;">Dear <strong>' + escCert_(meta.fullName) + '</strong>,</p>' +
    '<p>Heartfelt congratulations on successfully completing <strong>' + escCert_(meta.certCourse) + '</strong>' +
    (meta.branch ? (' at <strong>Samyak (' + escCert_(meta.branch) + ')</strong>') : '') +
    (meta.startDate && meta.endDate ? (' (' + escCert_(meta.startDate) + ' to ' + escCert_(meta.endDate) + ')') : '') +
    '! Thank you for trusting Team Samyak' + (meta.faculty ? (' and your mentor <strong>' + escCert_(meta.faculty) + '</strong>') : '') +
    ' with your skill and career journey. Your official QR-embedded PDF certificate is attached to this email and available below:</p>' +

    // 3. CERTIFICATE DOWNLOAD + LIVE WEBSITE VERIFICATION BLOCK
    '<div style="background:#f0fdf4;border:1.5px solid #86efac;border-radius:12px;padding:18px 20px;margin:18px 0;text-align:center;">' +
    (meta.studentId ? ('<div style="font-size:12.5px;color:#166534;font-weight:700;margin-bottom:10px;">Official Credential ID: <span style="background:#ffffff;border:1px solid #86efac;padding:2px 9px;border-radius:5px;font-family:monospace;font-size:13px;">' + escCert_(meta.studentId) + '</span></div>') : '') +
    '<div style="margin-bottom:10px;">' +
    '<a href="' + escCert_(certDriveUrl) + '" style="display:inline-block;background:#15803d;color:#ffffff;padding:11px 22px;border-radius:8px;text-decoration:none;font-weight:800;font-size:14px;margin:4px;">📄 Download Certificate PDF</a>' +
    '<a href="' + escCert_(meta.verifyUrl) + '" style="display:inline-block;background:#0b1f44;color:#ffffff;padding:11px 18px;border-radius:8px;text-decoration:none;font-weight:800;font-size:13.5px;margin:4px;">🔍 Verify Online on Website</a>' +
    '</div>' +
    '<div style="font-size:12px;color:#334155;">Scan the QR code on your certificate or share <a href="' + escCert_(meta.verifyUrl) + '" style="color:#15803d;font-weight:700;">samyakinfotech.com verification</a> with HR &amp; LinkedIn recruiters anytime.</div>' +
    '</div>' +

    // 4. 1-MINUTE FEEDBACK REQUEST (HIGH VISIBILITY)
    '<div style="background:#eff6ff;border-left:5px solid #1d4ed8;border-radius:10px;padding:16px 18px;margin:18px 0;">' +
    '<div style="font-size:15px;font-weight:800;color:#0b1f44;margin-bottom:6px;">⭐ How Was Your Experience? Share Your 60-Second Feedback</div>' +
    '<p style="margin:0 0 12px;font-size:13.5px;color:#1e293b;">Your honest feedback celebrates great teaching' + (meta.faculty ? (' by <strong>' + escCert_(meta.faculty) + '</strong>') : '') + ' and helps us keep improving across our 150+ branches. Please take 60 seconds to rate your course &amp; branch (and optionally register for upcoming Saturday Placement Drives):</p>' +
    '<a href="' + escCert_(meta.alumniUrl) + '" style="display:inline-block;background:#1d4ed8;color:#ffffff;padding:10px 20px;border-radius:8px;text-decoration:none;font-weight:800;font-size:13.5px;">⭐ Rate Your Experience &amp; Join Placement Connect &rarr;</a>' +
    '</div>' +

    // 5. v14.2 PURE TRANSACTIONAL ALUMNI & CAREER PORTAL NOTE (ZERO PROMOTIONAL SPAM COPY)
    '<div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;padding:15px 18px;margin:18px 0;">' +
    '<div style="font-size:14px;font-weight:800;color:#0f172a;margin-bottom:6px;">🎓 Official Alumni &amp; Placement Support Desk</div>' +
    '<p style="margin:0;font-size:13px;color:#334155;">Keep your Student ID (<strong>' + escCert_(meta.studentId || 'Registered ID') + '</strong>) handy for lifetime online credential verification, placement interview schedules, and advanced syllabus guidance via your <a href="' + escCert_(meta.alumniUrl) + '" style="color:#1d4ed8;font-weight:700;">Samyak Alumni Pass</a>.</p>' +
    '</div>' +

    jobsHtml +

    // 6. LINKEDIN CREDENTIAL BADGE TIP
    '<div style="border:1px solid #e2e8f0;border-radius:10px;padding:14px 18px;margin:18px 0;background:#ffffff;font-size:13px;color:#334155;">' +
    '<strong style="color:#0b1f44;">💡 2-Minute LinkedIn Booster:</strong> Open LinkedIn &rarr; <em>Add profile section</em> &rarr; <em>Licenses &amp; certifications</em> &rarr; Name: <strong>' + escCert_(meta.certCourse) + '</strong>, Issuing Organization: <strong>Samyak Computer Classes</strong>' +
    (meta.studentId ? (', Credential ID: <strong>' + escCert_(meta.studentId) + '</strong>') : '') +
    ', Credential URL: <a href="' + escCert_(meta.verifyUrl) + '" style="color:#1d4ed8;">' + escCert_(meta.verifyUrl) + '</a>.' +
    '</div>' +

    '<p style="margin-bottom:0;">Thank you once again for being a proud part of the Samyak family. Wishing you tremendous career success ahead!<br/><br/>Warm regards,<br/><strong>Team Samyak Computer Classes</strong><br/><span style="font-size:12px;color:#64748b;">Web: <a href="https://samyakinfotech.com" style="color:#1d4ed8;">samyakinfotech.com</a> &bull; Support: +91-7413873777 &bull; Placement: +91-7413825777</span></p>' +
    '</div></div>';
}

/* ===================== 3. ALUMNI HUB PAGE LOADER (?alumni=STUDENT_ID) ===================== */

function findStudentContextForAlumniHub_(rawId, rawSheetKey) {
  var q = sanitizeText_(rawId);
  var qLow = q.toLowerCase();
  var found = null;

  try {
    var certSS = openPortalSheet_('CERT');
    var sheetOrder = CERT_HUB_CFG.SHEETS.slice();
    if (rawSheetKey) {
      sheetOrder.sort(function(a, b) { return (a.key === rawSheetKey ? -1 : (b.key === rawSheetKey ? 1 : 0)); });
    }
    for (var s = 0; s < sheetOrder.length && !found; s++) {
      var sh = certSS.getSheetByName(sheetOrder[s].name);
      if (!sh || sh.getLastRow() < 2) continue;
      var hits = sh.createTextFinder(q).matchCase(false).findAll();
      for (var h = hits.length - 1; h >= 0; h--) {
        var rNum = hits[h].getRow();
        if (rNum < 2) continue;
        var r = sh.getRange(rNum, 1, 1, Math.min(sh.getLastColumn(), 32)).getDisplayValues()[0];
        var id1 = sanitizeText_(r[3]), id2 = r.length > 26 ? sanitizeText_(r[26]) : '', nm = toProperCase_(r[5]);
        if (id1.toLowerCase() === qLow || id2.toLowerCase() === qLow || nm.toLowerCase() === qLow) {
          found = {
            studentId: id1 || id2 || q,
            fullName: nm,
            course: sanitizeText_(r[4]) || sanitizeText_(r[9]),
            startDate: formatDdMmmYyyy_(r[6]),
            endDate: formatDdMmmYyyy_(r[7]),
            email: sanitizeEmail_(r[10]),
            mobile: String(r[11] || '').replace(/\D/g, '').slice(-10),
            faculty: toProperCase_(r[14]),
            branch: sanitizeText_(r[17]),
            sheetKey: sheetOrder[s].key
          };
          break;
        }
      }
    }
  } catch (e) {}

  if (!found && q) {
    try {
      var admSS = openPortalSheet_('ADMISSIONS');
      for (var t = 0; t < PORTAL_CONFIG.ADMISSIONS_TABS.length && !found; t++) {
        var aSh = admSS.getSheetByName(PORTAL_CONFIG.ADMISSIONS_TABS[t]);
        if (!aSh || aSh.getLastRow() < 3) continue;
        var hit = aSh.getRange(3, 15, aSh.getLastRow() - 2, 1).createTextFinder(q).matchEntireCell(true).matchCase(false).findNext();
        if (hit) {
          var ar = aSh.getRange(hit.getRow(), 1, 1, 36).getDisplayValues()[0];
          found = {
            studentId: sanitizeText_(ar[14]).toUpperCase(),
            fullName: toProperCase_(ar[0]),
            course: sanitizeText_(ar[10]),
            startDate: formatDdMmmYyyy_(ar[4]),
            endDate: '',
            email: sanitizeEmail_(ar[31]),
            mobile: String(ar[8] || '').replace(/\D/g, '').slice(-10),
            faculty: toProperCase_(ar[12]),
            branch: sanitizeText_(ar[5]),
            sheetKey: 'ADMISSIONS'
          };
        }
      }
    } catch (e2) {}
  }

  if (!found) {
    found = { studentId: q, fullName: '', course: '', startDate: '', endDate: '', email: '', mobile: '', faculty: '', branch: '', sheetKey: '' };
  }
  var corr = lookupCorrelatedCourses_(found.course);
  found.recommendedCourses = (corr.upsell || 'Data Analytics & AI, SAP-FICO, Full Stack Development, Digital Marketing').split(/[,;]+/).map(sanitizeText_).filter(Boolean);
  found.globalCerts = ALUMNI_CFG.GLOBAL_CERTS;
  found.jobs = getMatchingPlacementJobs_(found.course, found.branch, 6);
  return found;
}

function renderAlumniCareerHubPage(rawId, rawSheetKey) {
  var _drvCheck = sanitizeText_(rawId).toUpperCase();
  if (_drvCheck === 'DRIVE' || _drvCheck.indexOf('DRIVE_') === 0 || _drvCheck === 'PLACEMENT_DRIVE') {
    return renderPlacementDriveGateQrPageV13_(rawId, rawSheetKey);
  }
  var ctx = findStudentContextForAlumniHub_(rawId, rawSheetKey);
  var tpl = HtmlService.createTemplateFromFile('AlumniHubUI');
  tpl.logoUrl = PORTAL_CONFIG.LOGO_URL;
  tpl.bootJson = JSON.stringify(ctx);
  return tpl.evaluate()
    .setTitle('Samyak Alumni Career, Placement & Rewards Hub')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL)
    .addMetaTag('viewport', 'width=device-width, initial-scale=1');
}

/* ===================== 4. SAVE PLACEMENT + CONSENT + FEEDBACK + UPSELL + REFERRALS ===================== */

function getOrCreateAlumniRankingsSheet_() {
  var ss = openPortalSheet_('CERT');
  var sh = ss.getSheetByName(ALUMNI_CFG.RANKINGS_TAB);
  if (!sh) {
    sh = ss.insertSheet(ALUMNI_CFG.RANKINGS_TAB);
    sh.getRange(1, 1, 1, 25).setValues([[
      'Submitted_Date', 'Student_ID', 'Student_Name', 'Mobile', 'Email', 'Branch', 'Course', 'Faculty',
      'Career_Status', 'Wants_Placement_Drive', 'Employer_Consent', 'Preferred_City', 'LinkedIn_URL', 'Resume_URL',
      'Faculty_Rating', 'Branch_Rating', 'Course_Rating', 'NPS_Score', 'Testimonial_Consent', 'Review_Text',
      'Upsell_Course_Interest', 'Global_Cert_Interest', 'Referral_Name', 'Referral_Mobile', 'Referral_Course'
    ]]).setFontWeight('bold').setBackground('#0b1f44').setFontColor('#ffffff');
    sh.setFrozenRows(1);
  }
  return sh;
}

function submitAlumniCareerAndFeedback(form) {
  var stuId = sanitizeText_(form.studentId).toUpperCase();
  var stuName = toProperCase_(form.fullName);
  var mobile = String(form.mobile || '').replace(/\D/g, '').slice(-10);
  var email = sanitizeEmail_(form.email);
  var branch = sanitizeText_(form.branch);
  var course = sanitizeText_(form.course);
  var faculty = toProperCase_(form.faculty);

  if (!stuName || mobile.length !== 10) {
    throw new Error('Please enter your Full Name and 10-digit Mobile Number.');
  }

  var wantsPlacement = sanitizeText_(form.wantsPlacement) === 'YES' ? 'YES' : 'NO';
  var employerConsent = sanitizeText_(form.employerConsent) === 'YES' ? 'YES' : 'NO';
  if (wantsPlacement === 'YES' && employerConsent !== 'YES') {
    throw new Error('Please tick the Employer Sharing Consent box so our Placement Cell can connect your profile with hiring companies.');
  }

  var resumeUrl = '';
  try {
    if (form.resumeBase64 && form.resumeName) {
      var rFld = DriveApp.getFolderById(getOrCreateDriveFld_('ALUMNI_RESUME_FOLDER_ID', ALUMNI_CFG.RESUME_FOLDER_NAME));
      var rFile = rFld.createFile(Utilities.newBlob(
        Utilities.base64Decode(form.resumeBase64),
        form.resumeMime || 'application/pdf',
        (stuId || mobile) + '_RESUME_' + sanitizeText_(form.resumeName).replace(/[^\w.\-]/g, '_')
      ));
      try { rFile.setSharing(DriveApp.Access.PRIVATE, DriveApp.Permission.NONE); } catch (ePrvCv) {}
      resumeUrl = rFile.getUrl();
    }
  } catch (eRes) {
    throw new Error('Could not upload your resume file right now. Please try again.');
  }

  var todayFmt = formatDdMmmYyyy_(new Date());
  var facRating = parseInt(form.facultyRating, 10) || 0;
  var brRating = parseInt(form.branchRating, 10) || 0;
  var crsRating = parseInt(form.courseRating, 10) || 0;
  var npsScore = form.npsScore !== '' && form.npsScore !== undefined ? parseInt(form.npsScore, 10) : '';
  var testConsent = sanitizeText_(form.testimonialConsent) === 'YES' ? 'YES' : 'NO';
  var reviewText = sanitizeText_(form.reviewText);
  var prefCity = toProperCase_(form.preferredCity);
  var linkedinUrl = sanitizeText_(form.linkedinUrl);
  var careerStatus = sanitizeText_(form.careerStatus);
  var upsellCourse = sanitizeText_(form.upsellCourse);
  var globalCert = sanitizeText_(form.globalCert);
  var refName = toProperCase_(form.refName);
  var refMobile = String(form.refMobile || '').replace(/\D/g, '').slice(-10);
  var refCourse = sanitizeText_(form.refCourse);

  var lock = acquireSmoothLock_(10000, 3, 'ALUMNI_FB_SAVE');
  try {
    var rankSh = getOrCreateAlumniRankingsSheet_();
    var targetR = rankSh.getLastRow() + 1;
    writeRowNoRestriction_(rankSh, targetR, 1, [
      todayFmt, stuId, stuName, mobile, email, branch, course, faculty,
      careerStatus, wantsPlacement, employerConsent, prefCity, linkedinUrl, resumeUrl,
      facRating || '', brRating || '', crsRating || '', npsScore, testConsent, reviewText,
      upsellCourse, globalCert, refName, refMobile, refCourse
    ]);

    if (wantsPlacement === 'YES' && employerConsent === 'YES') {
      try {
        var plSS = openOptionalSheetByTitle_('SMYK_SS_PLACEMENT_RESUMES', ALUMNI_CFG.PLACEMENT_RESUMES_TITLE);
        var plSh = plSS ? plSS.getSheetByName(ALUMNI_CFG.PLACEMENT_RESUMES_TAB) : null;
        if (plSh) {
          writeRowNoRestriction_(plSh, plSh.getLastRow() + 1, 1, [
            todayFmt, stuName, mobile, '', course, course, '', prefCity, 'Yes',
            careerStatus || 'Fresher', '', '', course, branch,
            'Verified Samyak Alumni (' + stuId + ')' + (linkedinUrl ? (' | LinkedIn: ' + linkedinUrl) : ''),
            email, '', '', '', resumeUrl, faculty, careerStatus || 'Fresher', 'Employer Consent: YES (Alumni Hub)'
          ]);
        }
      } catch (ePl) {}
    }

    try {
      var mktgSh = openPortalSheet_('SALES').getSheetByName('Mktg Leads');
      if (mktgSh) {
        if (upsellCourse || globalCert) {
          var pitchLead = [upsellCourse, globalCert].filter(Boolean).join(' + ');
          writeRowNoRestriction_(mktgSh, mktgSh.getLastRow() + 1, 1, [
            todayFmt, stuName + ' [Alumni Upgrade - ' + stuId + ']', mobile, branch, pitchLead, email
          ]);
        }
        if (refName && refMobile.length === 10) {
          writeRowNoRestriction_(mktgSh, mktgSh.getLastRow() + 1, 1, [
            todayFmt, refName + ' [Alumni Referral by ' + stuName + ' ' + mobile + ']', refMobile, branch, refCourse || course, ''
          ]);
        }
      }
    } catch (eMktg) {}
  } finally {
    lock.releaseLock();
  }

  try {
    var isLow = (facRating > 0 && facRating <= 3) || (brRating > 0 && brRating <= 3) || (crsRating > 0 && crsRating <= 3) || (npsScore !== '' && npsScore <= 6);
    if (isLow) {
      safeCompliantSendMailV142_({
        to: PORTAL_CONFIG.FOUNDER_EMAILS[0],
        subject: '[Alumni Feedback Alert] ' + branch + ' — ' + stuName + ' (' + course + ')',
        htmlBody: '<p><strong>Low Alumni Satisfaction Alert</strong></p>' +
          '<p><strong>Student:</strong> ' + escCert_(stuName) + ' (' + escCert_(stuId) + ', ' + escCert_(mobile) + ')<br>' +
          '<strong>Branch:</strong> ' + escCert_(branch) + '<br><strong>Course:</strong> ' + escCert_(course) + '<br><strong>Faculty:</strong> ' + escCert_(faculty) + '<br>' +
          '<strong>Ratings:</strong> Faculty ' + facRating + '/5 | Branch ' + brRating + '/5 | Course ' + crsRating + '/5 | NPS ' + npsScore + '/10<br>' +
          '<strong>Feedback:</strong> ' + escCert_(reviewText || '(No text)') + '</p>',
        category: 'FOUNDER_ALERT',
        contextLabel: 'Low Alumni Feedback Alert'
      });
    }
  } catch (eAlert) {}

  var isPromoter = (facRating >= 4 && brRating >= 4) || (npsScore !== '' && npsScore >= 9);
  return {
    ok: true,
    isPromoter: isPromoter,
    message: 'Thank you, ' + stuName + '! Your feedback, Placement profile, and Alumni benefits have been registered with Team Samyak.'
  };
}

/* ===================== 5. BRANCH, FACULTY & COURSE RANKINGS ENGINE ===================== */

function getAlumniRankingsSummary(creds, branchFilter) {
  var user = authenticateUser_(creds);
  var sh = getOrCreateAlumniRankingsSheet_();
  var empty = { ok: true, kpis: { responses: 0, nps: 0, placementReady: 0, upsells: 0, referrals: 0 }, branchRanks: [], facultyRanks: [], courseRanks: [] };
  if (!sh || sh.getLastRow() < 2) return empty;

  var vals = sh.getRange(2, 1, sh.getLastRow() - 1, 25).getDisplayValues();
  var allowedSet = toLowerMap_(user.allowedBranches);
  var brSel = sanitizeText_(branchFilter || 'ALL').toLowerCase();

  var bAgg = {}, fAgg = {}, cAgg = {};
  var responses = 0, promoters = 0, detractors = 0, npsCount = 0, placementReady = 0, upsells = 0, referrals = 0;

  function addBucket(map, key, label, sub, rating) {
    if (!key || !rating) return;
    if (!map[key]) map[key] = { name: label, sub: sub, sum: 0, cnt: 0 };
    map[key].sum += rating;
    map[key].cnt++;
  }

  for (var i = 0; i < vals.length; i++) {
    var r = vals[i];
    var branch = sanitizeText_(r[5]) || 'Unspecified';
    if (!user.canViewAllBranches && !allowedSet[branch.toLowerCase()]) continue;
    if (brSel && brSel !== 'all' && branch.toLowerCase() !== brSel) continue;

    responses++;
    var course = sanitizeText_(r[6]) || 'Unspecified';
    var faculty = toProperCase_(r[7]) || 'Unspecified';
    if (sanitizeText_(r[9]) === 'YES' && sanitizeText_(r[10]) === 'YES') placementReady++;
    if (sanitizeText_(r[20]) || sanitizeText_(r[21])) upsells++;
    if (sanitizeText_(r[22]) && sanitizeText_(r[23])) referrals++;

    var fR = parseInt(r[14], 10) || 0, bR = parseInt(r[15], 10) || 0, cR = parseInt(r[16], 10) || 0;
    addBucket(fAgg, faculty.toLowerCase() + '|' + branch.toLowerCase(), faculty, branch, fR);
    addBucket(bAgg, branch.toLowerCase(), branch, '', bR);
    addBucket(cAgg, course.toLowerCase(), course, '', cR);

    if (r[17] !== '') {
      var nps = parseInt(r[17], 10);
      if (!isNaN(nps)) {
        npsCount++;
        if (nps >= 9) promoters++;
        else if (nps <= 6) detractors++;
      }
    }
  }

  function rankAlumniSurveyListV169_(map) {
    return Object.keys(map).map(function(k) {
      var x = map[k];
      return { name: x.name, sub: x.sub, avg: Math.round((x.sum / x.cnt) * 100) / 100, count: x.cnt };
    }).sort(function(a, b) { return b.avg !== a.avg ? (b.avg - a.avg) : (b.count - a.count); });
  }

  return {
    ok: true,
    kpis: {
      responses: responses,
      nps: npsCount ? Math.round(((promoters - detractors) / npsCount) * 100) : 0,
      placementReady: placementReady,
      upsells: upsells,
      referrals: referrals
    },
    branchRanks: rankAlumniSurveyListV169_(bAgg),
    facultyRanks: rankAlumniSurveyListV169_(fAgg),
    courseRanks: rankAlumniSurveyListV169_(cAgg)
  };
}

/* ============================================================================
 * 6. SAMYAK SMART PLACEMENT DRIVE ENGINE (v13.0 — Zero-Conflict Drop-In)
 * - Public Mobile QR Gate Check-In (?alumni=DRIVE or ?alumni=DRIVE_28NOV2026)
 * - Instant Admissions-2026 Verification: Active Status, Strict Zero-Due Gate, DOJ & Tenure
 * - Centralized Tracker in Samyak One Portal (1QVee_u5sbfepR3lpRsnM1gd29wL7HCA3nf-dwuWQlmY -> Placement_Drive_Tracker)
 * - Live Sync to Student Sheet -> Placement Tab + 1-Line Outcome Stamp in Admissions-2026 Counselor Comments
 * - 15-Second Expert Quick Checklist (Resume, Dressing, Presentation, English, Technical, Practical, Confidence, Portfolio)
 * - Role-Scoped & Branch-Wise Visibility + 4-Digit On-Site Panelist PIN for Multi-Branch Interview Experts
 * - Strictly ZERO backtick template literals
 * ============================================================================ */

var PL_DRIVE_V13_CFG = {
  MASTER_PORTAL_SS_ID: '1QVee_u5sbfepR3lpRsnM1gd29wL7HCA3nf-dwuWQlmY',
  TRACKER_TAB: 'Placement_Drive_Tracker',
  HEADERS: [
    'Drive_Date', 'Token_No', 'CheckIn_Time_IST', 'Gate_Status', 'Student_ID',
    'Student_Name', 'Mobile', 'Branch', 'Course', 'Main_Faculty',
    'DOJ', 'Tenure_Days', 'Course_Progress', 'Total_Fees_Rs', 'Fees_Paid_Rs',
    'Due_At_Gate_Rs', 'Target_Job_Role', 'Carrying_Resume', 'Resume_URL', 'Interview_Outcome',
    'Interview_Company', 'Offered_Salary', 'Improve_Checklist', 'Expert_Rating', 'Expert_Comment',
    'Evaluated_By_Time', 'Counselor_FollowUp'
  ],
  IMPROVE_ITEMS: [
    'Resume / CV Format',
    'Dressing & Grooming',
    'Presentation & Self-Intro',
    'English & Communication',
    'Technical Concepts',
    'Practical / Machine Test',
    'Confidence & Body Language',
    'Portfolio / Live Projects'
  ],
  OUTCOMES: [
    'Pending Interview',
    'Selected (Final Offer)',
    'Shortlisted (Round 2)',
    'On Hold / Client Review',
    'Needs Improvement',
    'Absent in Room'
  ]
};

function getDefaultDriveDateFmtV13_(optRawDate) {
  var raw = sanitizeText_(optRawDate);
  if (raw) {
    if (/^\d{4}-\d{2}-\d{2}$/.test(raw)) {
      var parts = raw.split('-');
      var dtIso = new Date(parseInt(parts[0], 10), parseInt(parts[1], 10) - 1, parseInt(parts[2], 10), 12, 0, 0);
      if (!isNaN(dtIso.getTime())) return formatDdMmmYyyy_(dtIso);
    }
    var cleaned = raw.replace(/^DRIVE_/i, '').trim();
    if (/^\d{1,2}-[A-Za-z]{3}-\d{4}$/.test(cleaned)) return formatDdMmmYyyy_(cleaned);
  }
  var now = new Date();
  var istHour = parseInt(Utilities.formatDate(now, PORTAL_CONFIG.TIMEZONE, 'H'), 10) || 0;
  var istDow = Utilities.formatDate(now, PORTAL_CONFIG.TIMEZONE, 'EEE');
  // Friday evening after 5 PM automatically defaults to Saturday morning's Placement Drive!
  if (istDow === 'Fri' && istHour >= 17) {
    return formatDdMmmYyyy_(new Date(now.getTime() + 14 * 3600 * 1000));
  }
  return formatDdMmmYyyy_(now);
}

function getTodayDrivePanelPinV13_() {
  try {
    var custom = sanitizeText_(PropertiesService.getScriptProperties().getProperty('PL_DRIVE_PANEL_PIN_V13'));
    if (custom && custom.length >= 4) return custom.toUpperCase();
  } catch (eP) {}
  return 'DRV-' + Utilities.formatDate(new Date(), PORTAL_CONFIG.TIMEZONE, 'ddMM');
}

// v16.9 Hygiene: Uses canonical getOrCreateWaTemplatesSheet_() in SamyakPortal.gs (zero global collision)

function getOrCreatePlacementDriveSheetV13_() {
  var ss = null;
  try {
    ss = SpreadsheetApp.openById(PL_DRIVE_V13_CFG.MASTER_PORTAL_SS_ID);
  } catch (eHub) {
    ss = openPortalSheet_('ADMISSIONS');
  }
  var sh = ss.getSheetByName(PL_DRIVE_V13_CFG.TRACKER_TAB);
  if (!sh) {
    sh = ss.insertSheet(PL_DRIVE_V13_CFG.TRACKER_TAB);
    sh.getRange(1, 1, 1, PL_DRIVE_V13_CFG.HEADERS.length)
      .setValues([PL_DRIVE_V13_CFG.HEADERS])
      .setFontWeight('bold')
      .setBackground('#0b1f44')
      .setFontColor('#ffffff');
    sh.setFrozenRows(1);
    try { sh.getRange('E:E').setNumberFormat('@'); sh.getRange('G:G').setNumberFormat('@'); } catch (eFmt) {}
  }
  return sh;
}

function inferJobStreamFromCourseV13_(courseName) {
  var c = sanitizeText_(courseName).toLowerCase();
  if (/tally|gst|account|cap|cia|dfa|sap|banking|finance/.test(c)) return 'Accounts / Tally / GST';
  if (/digital|seo|smm|smo|marketing|ecommerce/.test(c)) return 'Digital Marketing / SEO';
  if (/graphic|photoshop|corel|illustrator|video|premiere|ui|ux|figma|animation/.test(c)) return 'Graphic / Video / UI-UX';
  if (/autocad|cad|revit|interior|solidworks|3ds/.test(c)) return 'AutoCAD / Interior / CAD';
  if (/data|analytics|power bi|tableau|mis|advance excel|advanced excel/.test(c)) return 'Data Analytics / MIS / Excel';
  if (/python|java|full stack|mern|react|web|php|flutter|software|c\+\+|testing/.test(c)) return 'Software / Web / IT Dev';
  return 'Computer Operator / Back Office';
}

function calcTenureDaysFromDojV13_(dojStr) {
  var s = sanitizeText_(dojStr);
  if (!s) return 0;
  var dt = new Date(s);
  if (isNaN(dt.getTime())) return 0;
  var diff = Math.floor((new Date().getTime() - dt.getTime()) / 86400000);
  return diff > 0 ? diff : 0;
}


/**
 * Strict Regional Scope for 28-Nov-2026 Placement Drive at Malviya Nagar, Jaipur:
 * Includes ONLY Jaipur branches (including Bagru & Chomu under RJ - Jaipur - *) and Dausa (RJ - Dausa - Agra Road).
 * Strictly excludes Ajmer, Kota, Alwar, Sikar, Jodhpur, Churu, Kuchaman, Delhi, Gurgaon, Dehradun, Gujarat, etc.
 */
function isJaipurDausaBagruBranchV133_(branchName) {
  var b = sanitizeText_(branchName).toLowerCase();
  if (!b) return false;
  // Immediate exclusion of outstation cities even if sub-locality name overlaps (e.g. RJ - Ajmer - Vaishali Nagar)
  if (/ajmer|kota|alwar|jodhpur|sikar|bhilwara|churu|baran|hanumangarh|kuchaman|ladnun|bikaner|udaipur|pali|bharatpur|delhi|gurgaon|gurugram|noida|dehradun|ludhiana|ahmedabad|^dl\s*-|^hr\s*-|^up\s*-|^mp\s*-|^gj\s*-|^uk\s*-|^ar\s*-|^pb\s*-|^mh\s*-/.test(b)) {
    return false;
  }
  if (b.indexOf('jaipur') !== -1 || b.indexOf('dausa') !== -1 || b.indexOf('bagru') !== -1) {
    return true;
  }
  // Legacy short branch aliases used in older जयपुर rows of Admissions-2026
  return /^(malviya nagar|mn|sodala|vaishali|vaishali nagar|gopalpura|gpl|raja park|rp|mansarovar|msrvr|pratap nagar|pn|jagatpura|jgtpura|sanganer|vidhyadhar nagar|vdn|jhotwara|jwara|banipark|bani park|chomu|murlipura|brahmpuri|brp|niwaru|niwaru road|niwaru rd|sirsi road|bhankrota|muhana|patrakar|vatika|hathoj|c scheme|c-scheme|dcm|dcm ajmer rd|corporate office)$/.test(b);
}


function normalizeBranchKeyV13_(br) {
  var s = sanitizeText_(br).toLowerCase();
  if (!s) return '';
  s = s.replace(/^rj\s*-\s*jaipur\s*-\s*/i, '')
       .replace(/^rj\s*-\s*/i, '')
       .replace(/^dl\s*-\s*/i, '')
       .replace(/^hr\s*-\s*/i, '')
       .replace(/\s+/g, ' ').trim();
  return s;
}

function canUserAccessBranchV13_(user, rowBranch) {
  if (!user) return false;
  if (user.canViewAllBranches) return true;
  var rbFull = sanitizeText_(rowBranch).toLowerCase();
  var rbShort = normalizeBranchKeyV13_(rowBranch);
  var list = user.allowedBranches || [];
  for (var i = 0; i < list.length; i++) {
    var abFull = sanitizeText_(list[i]).toLowerCase();
    var abShort = normalizeBranchKeyV13_(list[i]);
    if (!abFull) continue;
    if (abFull === rbFull || (abShort && rbShort && abShort === rbShort)) return true;
    if (rbFull.indexOf(abFull) !== -1 || abFull.indexOf(rbFull) !== -1) return true;
  }
  return false;
}

function findStudentCoursesInAdmissionsV13_(rawQuery, allowPartialForStaff) {
  var q = sanitizeText_(rawQuery);
  if (!q) return [];
  var digits = q.replace(/\D/g, '');
  var isExactMobile = (digits.length === 10 && /^[6-9]\d{9}$/.test(digits));
  var upId = q.toUpperCase();
  var isLikelyId = (/^\d{4}-\d{4,6}$/.test(upId) || upId.length >= 5);

  if (!allowPartialForStaff && !isExactMobile && !isLikelyId) {
    throw new Error('Please enter your exact 10-digit Mobile Number or Student Enrolment ID (e.g. 2605-21804).');
  }

  var matches = [];
  var seenKey = {};
  var admSS = openPortalSheet_('ADMISSIONS');

  for (var t = 0; t < PORTAL_CONFIG.ADMISSIONS_TABS.length; t++) {
    var tabName = PORTAL_CONFIG.ADMISSIONS_TABS[t];
    var sh = admSS.getSheetByName(tabName);
    if (!sh || sh.getLastRow() < 3) continue;

    var finder = sh.createTextFinder(isExactMobile ? digits : q).matchCase(false);
    if (!allowPartialForStaff && !isExactMobile) finder = finder.matchEntireCell(true);
    var hits = finder.findAll();

    for (var h = 0; h < hits.length; h++) {
      var rNum = hits[h].getRow();
      if (rNum < 3) continue;
      var rk = tabName + ':' + rNum;
      if (seenKey[rk]) continue;
      seenKey[rk] = true;

      var maxC = Math.min(sh.getMaxColumns(), 72);
      var row = sh.getRange(rNum, 1, 1, maxC).getDisplayValues()[0];
      var stuName = toProperCase_(row[0]);
      var dueAmt = Math.max(0, parseNumber_(row[1]));
      var pctPaid = sanitizeText_(row[2]);
      var dojFmt = formatDdMmmYyyy_(row[4]) || sanitizeText_(row[4]);
      var branch = sanitizeText_(row[5]);
      var altMob = String(row[7] || '').replace(/\D/g, '').slice(-10);
      var priMob = String(row[8] || '').replace(/\D/g, '').slice(-10);
      var course = sanitizeText_(row[10]);
      var rawStatus = sanitizeText_(row[11]);
      var mainFac = toProperCase_(row[12]);
      var totFees = Math.max(0, parseNumber_(row[13]));
      var enrolId = sanitizeText_(row[14]).toUpperCase();
      var paidFees = Math.max(0, parseNumber_(row[16]));
      var email = row.length > 31 ? sanitizeEmail_(row[31]) : '';
      var jStage = row.length >= 58 ? sanitizeText_(row[57]) : '';
      var pctCourse = row.length >= 67 ? sanitizeText_(row[66]) : '';

      if (!stuName && !enrolId) continue;

      if (!allowPartialForStaff) {
        var idMatch = (enrolId && enrolId === upId);
        var mobMatch = (isExactMobile && (priMob === digits || altMob === digits));
        if (!idMatch && !mobMatch) continue;
      }

      var isCancelled = (/cancel|drop/i.test(rawStatus) || /cancel/i.test(jStage));
      matches.push({
        sourceTab: tabName,
        rowNumber: rNum,
        studentId: enrolId || ('ROW-' + rNum),
        studentName: stuName,
        mobile: priMob || altMob,
        email: email,
        branch: branch,
        course: course,
        faculty: mainFac || 'Assigned Faculty',
        doj: dojFmt,
        tenureDays: calcTenureDaysFromDojV13_(dojFmt),
        status: rawStatus || jStage || 'In Process',
        journeyStage: jStage,
        courseProgress: (/over|certif/i.test(rawStatus) || /over|certif/i.test(jStage)) ? (rawStatus || jStage) : (pctCourse || rawStatus || 'In Process'),
        totalFees: totFees,
        feesPaid: paidFees,
        dueAmount: isCancelled ? 0 : dueAmt,
        pctPaid: pctPaid,
        isCancelled: isCancelled,
        suggestedRole: inferJobStreamFromCourseV13_(course)
      });
    }
  }

  // Sort active/completed Zero-Due records first, newest DOJ first
  matches.sort(function(a, b) {
    if (a.isCancelled !== b.isCancelled) return a.isCancelled ? 1 : -1;
    if ((a.dueAmount <= 0) !== (b.dueAmount <= 0)) return a.dueAmount <= 0 ? -1 : 1;
    return b.rowNumber - a.rowNumber;
  });
  return matches;
}

function bustUiShellForFlexibleDriveOnceV146_() {
  try {
    var c = CacheService.getScriptCache();
    if (!c.get('SMYK_PL146_FLEX_BUST_V2')) {
      c.put('SMYK_PL146_FLEX_BUST_V2', '1', 21600);
      c.remove('SMYK_UISHELL_V146_META');
      c.remove('SMYK_UISHELL_V145_META');
    }
  } catch (eB) {}
}

var PL_FLEX_BRANCH_LIST_V146 = [
  'RJ - Jaipur - Malviya Nagar',
  'RJ - Jaipur - Vaishali Nagar',
  'RJ - Jaipur - Mansarovar',
  'RJ - Jaipur - Gopalpura',
  'RJ - Jaipur - Pratap Nagar',
  'RJ - Jaipur - Jagatpura',
  'RJ - Jaipur - Sodala',
  'RJ - Jaipur - Raja Park',
  'RJ - Jaipur - Jhotwara',
  'RJ - Jaipur - Vidhyadhar Nagar',
  'RJ - Jaipur - Sanganer',
  'RJ - Jaipur - Murlipura',
  'RJ - Jaipur - Banipark',
  'RJ - Jaipur - C Scheme',
  'RJ - Jaipur - Brahmpuri',
  'RJ - Jaipur - Niwaru Road',
  'RJ - Jaipur - Sirsi Road',
  'RJ - Jaipur - Bhankrota',
  'RJ - Jaipur - Muhana',
  'RJ - Jaipur - Patrakar',
  'RJ - Jaipur - Vatika',
  'RJ - Jaipur - Hathoj',
  'RJ - Jaipur - Chomu',
  'RJ - Jaipur - Bagru',
  'RJ - Jaipur - DCM Ajmer RD',
  'RJ - Jaipur - Corporate Office',
  'RJ - Dausa - Agra Road',
  'RJ - Alwar - Manu Marg',
  'RJ - Alwar - Scheme 3',
  'RJ - Sikar - Piprali Road',
  'RJ - Ajmer - Vaishali Nagar'
];

function isDriveStrictAllowedZoneV146_(branchName) {
  var b = sanitizeText_(branchName).toLowerCase();
  if (!b) return false;
  if (/^(dl|hr|up|mp|gj|uk|ar|as|br|cg|hp|jk|mh|mn|od|pb|tn)\s*-/.test(b)) return false;
  if (/\b(kota|jodhpur|udaipur|baran|bhilwara|churu|hanumangarh|kuchaman|kuchamancity|ladnun|bikaner|pali|bharatpur|delhi|gurgaon|gurugram|noida|dehradun|ludhiana|ahmedabad|ahemdabad|mumbai|pune|lucknow|patna)\b/.test(b)) {
    return false;
  }
  return /\b(jaipur|bagru|dausa|alwar|sikar|ajmer)\b/.test(b);
}

function getDriveStrictDropdownBranchesV146_() {
  var out = PL_FLEX_BRANCH_LIST_V146.slice();
  try {
    var ml = typeof loadMasterListsCached_ === 'function' ? loadMasterListsCached_() : null;
    if (ml && Array.isArray(ml.branches)) {
      for (var i = 0; i < ml.branches.length; i++) {
        var bn = sanitizeText_(ml.branches[i]);
        if (!bn || bn === 'RJ - Jaipur - Vatika Road') continue;
        if (typeof isBranchClosedV134_ === 'function' && isBranchClosedV134_(bn)) continue;
        if (isDriveStrictAllowedZoneV146_(bn) && out.indexOf(bn) === -1) {
          out.push(bn);
        }
      }
    }
  } catch (eMl) {}
  return out;
}

function normalizeToStrictDriveBranchV146_(rawBr, optAllowedList) {
  var s = sanitizeText_(rawBr);
  if (!s) return '';
  var list = optAllowedList || getDriveStrictDropdownBranchesV146_();
  var sLow = s.toLowerCase();
  for (var i = 0; i < list.length; i++) {
    if (list[i].toLowerCase() === sLow) return list[i];
  }
  var aliasMap = {
    'mn': 'RJ - Jaipur - Malviya Nagar',
    'malviya nagar': 'RJ - Jaipur - Malviya Nagar',
    'vaishali': 'RJ - Jaipur - Vaishali Nagar',
    'vaishali nagar': 'RJ - Jaipur - Vaishali Nagar',
    'msrvr': 'RJ - Jaipur - Mansarovar',
    'mansarovar': 'RJ - Jaipur - Mansarovar',
    'gpl': 'RJ - Jaipur - Gopalpura',
    'gopalpura': 'RJ - Jaipur - Gopalpura',
    'pn': 'RJ - Jaipur - Pratap Nagar',
    'pratap nagar': 'RJ - Jaipur - Pratap Nagar',
    'jgtpura': 'RJ - Jaipur - Jagatpura',
    'jagatpura': 'RJ - Jaipur - Jagatpura',
    'sodala': 'RJ - Jaipur - Sodala',
    'corporate office': 'RJ - Jaipur - Corporate Office',
    'rj - jaipur - corporate office (sodala)': 'RJ - Jaipur - Corporate Office',
    'rp': 'RJ - Jaipur - Raja Park',
    'raja park': 'RJ - Jaipur - Raja Park',
    'jwara': 'RJ - Jaipur - Jhotwara',
    'jhotwara': 'RJ - Jaipur - Jhotwara',
    'vdn': 'RJ - Jaipur - Vidhyadhar Nagar',
    'vidhyadhar nagar': 'RJ - Jaipur - Vidhyadhar Nagar',
    'sanganer': 'RJ - Jaipur - Sanganer',
    'murlipura': 'RJ - Jaipur - Murlipura',
    'banipark': 'RJ - Jaipur - Banipark',
    'bani park': 'RJ - Jaipur - Banipark',
    'c scheme': 'RJ - Jaipur - C Scheme',
    'c-scheme': 'RJ - Jaipur - C Scheme',
    'brp': 'RJ - Jaipur - Brahmpuri',
    'brahmpuri': 'RJ - Jaipur - Brahmpuri',
    'niwaru': 'RJ - Jaipur - Niwaru Road',
    'niwaru road': 'RJ - Jaipur - Niwaru Road',
    'niwaru rd': 'RJ - Jaipur - Niwaru Road',
    'sirsi road': 'RJ - Jaipur - Sirsi Road',
    'bhankrota': 'RJ - Jaipur - Bhankrota',
    'muhana': 'RJ - Jaipur - Muhana',
    'patrakar': 'RJ - Jaipur - Patrakar',
    'vatika': 'RJ - Jaipur - Vatika',
    'vatika road': 'RJ - Jaipur - Vatika',
    'rj - jaipur - vatika road': 'RJ - Jaipur - Vatika',
    'hathoj': 'RJ - Jaipur - Hathoj',
    'chomu': 'RJ - Jaipur - Chomu',
    'bagru': 'RJ - Jaipur - Bagru',
    'dcm': 'RJ - Jaipur - DCM Ajmer RD',
    'dcm ajmer rd': 'RJ - Jaipur - DCM Ajmer RD',
    'dausa': 'RJ - Dausa - Agra Road',
    'alwar': 'RJ - Alwar - Manu Marg',
    'manu marg': 'RJ - Alwar - Manu Marg',
    'scheme 3': 'RJ - Alwar - Scheme 3',
    'sikar': 'RJ - Sikar - Piprali Road',
    'piprali road': 'RJ - Sikar - Piprali Road',
    'ajmer': 'RJ - Ajmer - Vaishali Nagar'
  };
  if (aliasMap[sLow]) return aliasMap[sLow];
  return '';
}

var PL_FLEX_POPULAR_COURSES_V146 = [
  'Tally Prime + GST',
  'CAP (Certified Accounting Professional)',
  'Advanced Excel & MIS Reporting',
  'Data Analytics (Power BI, SQL & Python)',
  'Full Stack Web Development (MERN / Python)',
  'Python Programming',
  'Java / C / C++ Programming',
  'Digital Marketing & AI',
  'Graphic Designing & Video Editing',
  'UI/UX Designing (Figma)',
  'AutoCAD / Interior / Revit',
  'Basic Computer + MS Office + Typing',
  'RS-CIT + Practical Computer',
  'Cyber Security / Networking',
  'BCA / MCA / PGDCA (Distance)'
];

var PL_SALES_EXPORT_HEADERS_V146 = [
  'Drive_Date', 'Token_No', 'CheckIn_Time_IST', 'Verification_Status',
  'Student_Name', 'Branch_Name', 'Course_Name', 'Course_Completed_Pct',
  'Mobile_Number', 'Student_ID', 'Main_Faculty', 'DOJ', 'Tenure_Days',
  'Total_Fees_Rs', 'Fees_Paid_Rs', 'Due_In_Sheet_Rs', 'Target_Job_Stream',
  'Carrying_Resume', 'Interview_Outcome', 'Interview_Company',
  'Offered_Salary', 'Improve_Checklist', 'Expert_Comment'
];

function getOrCreateSalesDriveTabV146_() {
  var salesSS = openPortalSheet_('SALES');
  var tabName = 'Placement_Drive_Live';
  var sh = salesSS.getSheetByName(tabName);
  if (!sh) {
    sh = salesSS.insertSheet(tabName, 0);
    sh.getRange(1, 1, 1, PL_SALES_EXPORT_HEADERS_V146.length)
      .setValues([PL_SALES_EXPORT_HEADERS_V146])
      .setFontWeight('bold')
      .setBackground('#0b1f44')
      .setFontColor('#ffffff');
    sh.setFrozenRows(1);
    try {
      sh.getRange('I:J').setNumberFormat('@');
      sh.getRange('H:H').setNumberFormat('@');
    } catch (eFmt) {}
  } else if (sh.getLastRow() === 0) {
    sh.getRange(1, 1, 1, PL_SALES_EXPORT_HEADERS_V146.length)
      .setValues([PL_SALES_EXPORT_HEADERS_V146])
      .setFontWeight('bold')
      .setBackground('#0b1f44')
      .setFontColor('#ffffff');
    sh.setFrozenRows(1);
  }
  return { ss: salesSS, sh: sh };
}

function formatVerificationLabelFromGateStatusV146_(gateStatus, dueAmt) {
  var gs = sanitizeText_(gateStatus).toUpperCase();
  var due = Math.max(0, Math.round(parseNumber_(dueAmt)));
  if (gs === 'WALKIN_UNVERIFIED') return 'UNVERIFIED (MATCH LATER)';
  if (gs === 'VERIFIED_DUE_IN' || gs === 'OVERRIDE_IN' || due > 0) {
    return 'VERIFIED (DUE RS. ' + due + ' - ALLOWED)';
  }
  if (gs === 'HOLD_DUE') return 'HOLD_DUE (RS. ' + due + ')';
  return 'VERIFIED (ZERO DUE)';
}

function convertTrackerRowToSalesExportRowV146_(tr) {
  // tr is a 27-col row from Placement_Drive_Tracker
  var gateSt = sanitizeText_(tr[3]);
  var dueRs = Math.max(0, Math.round(parseNumber_(tr[15])));
  var verLbl = formatVerificationLabelFromGateStatusV146_(gateSt, dueRs);
  return [
    sanitizeText_(tr[0]),                // 1. Drive_Date
    sanitizeText_(tr[1]),                // 2. Token_No
    sanitizeText_(tr[2]),                // 3. CheckIn_Time_IST
    verLbl,                              // 4. Verification_Status
    toProperCase_(tr[5]),                // 5. Student_Name (Field 1)
    sanitizeText_(tr[7]),                // 6. Branch_Name (Field 2)
    sanitizeText_(tr[8]),                // 7. Course_Name (Field 3)
    sanitizeText_(tr[12]) || 'In Process', // 8. Course_Completed_Pct (Field 4)
    sanitizeText_(tr[6]),                // 9. Mobile_Number
    sanitizeText_(tr[4]),                // 10. Student_ID
    toProperCase_(tr[9]),                // 11. Main_Faculty
    sanitizeText_(tr[10]),               // 12. DOJ
    sanitizeText_(tr[11]),               // 13. Tenure_Days
    parseNumber_(tr[13]) || 0,           // 14. Total_Fees_Rs
    parseNumber_(tr[14]) || 0,           // 15. Fees_Paid_Rs
    dueRs,                               // 16. Due_In_Sheet_Rs
    sanitizeText_(tr[16]),               // 17. Target_Job_Stream
    sanitizeText_(tr[17]),               // 18. Carrying_Resume
    sanitizeText_(tr[19]) || 'Pending Interview', // 19. Interview_Outcome
    sanitizeText_(tr[20]),               // 20. Interview_Company
    sanitizeText_(tr[21]),               // 21. Offered_Salary
    sanitizeText_(tr[22]),               // 22. Improve_Checklist
    sanitizeText_(tr[24])                // 23. Expert_Comment
  ];
}

function upsertRowToSalesSheetPlacementTabV146_(trackerRow27) {
  try {
    var bundle = getOrCreateSalesDriveTabV146_();
    var sh = bundle.sh;
    var salesRow = convertTrackerRowToSalesExportRowV146_(trackerRow27);
    var dLow = sanitizeText_(salesRow[0]).toLowerCase();
    var tokUp = sanitizeText_(salesRow[1]).toUpperCase();
    var sidUp = sanitizeText_(salesRow[9]).toUpperCase();
    var targetRow = 0;

    if (sh.getLastRow() >= 2) {
      var scan = sh.getRange(2, 1, sh.getLastRow() - 1, 10).getDisplayValues();
      for (var i = scan.length - 1; i >= 0; i--) {
        if (sanitizeText_(scan[i][0]).toLowerCase() !== dLow) continue;
        var rTok = sanitizeText_(scan[i][1]).toUpperCase();
        var rSid = sanitizeText_(scan[i][9]).toUpperCase();
        if ((tokUp && rTok === tokUp) || (sidUp && rSid === sidUp)) {
          targetRow = i + 2;
          break;
        }
      }
    }

    if (targetRow > 0) {
      writeRowNoRestriction_(sh, targetRow, 1, salesRow);
    } else {
      var nr = sh.getLastRow() + 1;
      try {
        sh.getRange(nr, 8).setNumberFormat('@');
        sh.getRange(nr, 9, 1, 2).setNumberFormat('@');
      } catch (eNf) {}
      writeRowNoRestriction_(sh, nr, 1, salesRow);
    }
  } catch (eSalesSync) {
    Logger.log('Sales Sheet live sync note: ' + eSalesSync.message);
  }
}

/**
 * 1-Click Sync / Export All Placement Drive Rows into Samyak Sales Sheet -> Placement_Drive_Live
 */
function exportPlacementDriveToSalesSheetV146(creds, payload) {
  var user = authenticateUser_(creds);
  payload = payload || {};
  var reqDate = sanitizeText_(payload.driveDate);
  var activeDate = reqDate === 'ALL' ? 'ALL' : getDefaultDriveDateFmtV13_(reqDate);

  var trkSh = getOrCreatePlacementDriveSheetV13_();
  var rawRows = trkSh.getLastRow() >= 2
    ? trkSh.getRange(2, 1, trkSh.getLastRow() - 1, PL_DRIVE_V13_CFG.HEADERS.length).getDisplayValues()
    : [];

  var filteredTracker = [];
  for (var i = 0; i < rawRows.length; i++) {
    var dDate = sanitizeText_(rawRows[i][0]);
    if (!dDate) continue;
    if (activeDate !== 'ALL' && dDate.toLowerCase() !== activeDate.toLowerCase()) continue;
    filteredTracker.push(rawRows[i]);
  }

  var lk = acquireSmoothLock_(15000, 3, 'PL_SALES_EXPORT_V146');
  try {
    var bundle = getOrCreateSalesDriveTabV146_();
    var salesSS = bundle.ss;
    var sh = bundle.sh;

    var existingIndex = {};
    if (sh.getLastRow() >= 2) {
      var exVals = sh.getRange(2, 1, sh.getLastRow() - 1, 10).getDisplayValues();
      for (var e = 0; e < exVals.length; e++) {
        var keyE = sanitizeText_(exVals[e][0]).toLowerCase() + '||' + (sanitizeText_(exVals[e][1]).toUpperCase() || sanitizeText_(exVals[e][9]).toUpperCase());
        existingIndex[keyE] = e + 2;
      }
    }

    var appended = [];
    var updatedCnt = 0;
    for (var k = 0; k < filteredTracker.length; k++) {
      var sRow = convertTrackerRowToSalesExportRowV146_(filteredTracker[k]);
      var keyK = sanitizeText_(sRow[0]).toLowerCase() + '||' + (sanitizeText_(sRow[1]).toUpperCase() || sanitizeText_(sRow[9]).toUpperCase());
      if (existingIndex[keyK]) {
        writeRowNoRestriction_(sh, existingIndex[keyK], 1, sRow);
        updatedCnt++;
      } else {
        appended.push(sRow);
      }
    }

    if (appended.length) {
      var startR = sh.getLastRow() + 1;
      try {
        sh.getRange(startR, 8, appended.length, 3).setNumberFormat('@');
      } catch (eFmtB) {}
      sh.getRange(startR, 1, appended.length, PL_SALES_EXPORT_HEADERS_V146.length).setValues(appended);
    }
    SpreadsheetApp.flush();

    var sheetUrl = '';
    return {
      ok: true,
      exportedCount: filteredTracker.length,
      addedCount: appended.length,
      updatedCount: updatedCnt,
      sheetTitle: salesSS.getName(),
      tabName: sh.getName(),
      sheetUrl: sheetUrl,
      message: 'Synced ' + filteredTracker.length + ' student drive record(s) to "' + salesSS.getName() + ' -> ' + sh.getName() + '"!'
    };
  } finally {
    lk.releaseLock();
  }
}

function findFlexibleDriveMatchesV146_(rawQuery, optStudentName, optBranchName) {
  var q = sanitizeText_(rawQuery);
  var qDigits = q.replace(/\D/g, '');
  var mob10 = qDigits.length >= 10 ? qDigits.slice(-10) : '';
  var upId = q.toUpperCase();
  var nmTarget = sanitizeText_(optStudentName).toLowerCase();
  var brTargetShort = normalizeBranchKeyV13_(optBranchName);

  var results = [];
  var seen = {};

  // Fast Path 1: Scan 35ms Gzip-Cached Admissions Snapshot (Zero Sheets I/O for 100+ simultaneous QR scans!)
  try {
    if (typeof getSharedAdmissionsRowsSnapshotV7_ === 'function') {
      var bMap = typeof getBrandOwnedBranchMapCached_ === 'function' ? getBrandOwnedBranchMapCached_() : {};
      var snap = getSharedAdmissionsRowsSnapshotV7_(bMap) || [];
      for (var i = snap.length - 1; i >= 0; i--) {
        var s = snap[i];
        if (!s) continue;
        var eid = sanitizeText_(s.enrolId).toUpperCase();
        var sMob = String(s.mobile || '').replace(/\D/g, '').slice(-10);
        var sAlt = String(s.altMobile || '').replace(/\D/g, '').slice(-10);
        var sNm = toProperCase_(s.name);
        var sBr = sanitizeText_(s.branch);
        if (!sNm && !eid) continue;

        var matched = false;
        if (upId && eid && eid === upId) matched = true;
        else if (mob10 && (sMob === mob10 || sAlt === mob10)) matched = true;
        else if (!q && nmTarget && nmTarget.length >= 4 && sNm.toLowerCase() === nmTarget) {
          if (!brTargetShort || normalizeBranchKeyV13_(sBr) === brTargetShort) matched = true;
        } else if (nmTarget && nmTarget.length >= 4 && sNm.toLowerCase() === nmTarget && brTargetShort && normalizeBranchKeyV13_(sBr) === brTargetShort) {
          matched = true;
        }
        if (!matched) continue;

        var rk = (s.sourceTab || 'Samyak') + ':' + (eid || s.rowNumber || i);
        if (seen[rk]) continue;
        seen[rk] = true;

        var dueVal = Math.max(0, parseNumber_(s.totalDue !== undefined ? s.totalDue : s.dueNum));
        var totVal = Math.max(0, parseNumber_(s.totalFees !== undefined ? s.totalFees : s.totalFeesNum));
        var paidVal = Math.max(0, parseNumber_(s.totalRecd !== undefined ? s.totalRecd : s.totalRecdNum));
        var rawPct = sanitizeText_(s.coursePct || s.pctCourse || (s.cells && s.cells[21]) || '');
        var jStg = sanitizeText_(s.journeyStage || s.statusNote || '');
        var pctDisp = (/over|certif|complet/i.test(jStg) || rawPct === '100%') ? '100% (Course Completed)' : (rawPct || '80%');
        var dojStr = formatDdMmmYyyy_(s.doj) || sanitizeText_(s.doj);

        results.push({
          sourceTab: s.sourceTab || 'Samyak',
          rowNumber: s.rowNumber || 0,
          studentId: eid || ('ROW-' + (s.rowNumber || i)),
          studentName: sNm,
          mobile: sMob || sAlt,
          branch: sBr,
          course: sanitizeText_(s.course),
          faculty: toProperCase_(s.faculty) || 'Assigned Faculty',
          doj: dojStr,
          tenureDays: calcTenureDaysFromDojV13_(dojStr),
          status: jStg || 'Active',
          journeyStage: jStg,
          courseProgress: pctDisp,
          totalFees: totVal,
          feesPaid: paidVal,
          dueAmount: s.isCancelled ? 0 : dueVal,
          isCancelled: Boolean(s.isCancelled),
          suggestedRole: inferJobStreamFromCourseV13_(s.course)
        });
      }
    }
  } catch (eSnap) {}

  // Fallback Path 2: Live TextFinder only if snapshot had 0 hits and query looks like an ID or 10-digit mobile
  if (!results.length && (mob10 || /^\d{4}-\d{4,6}$/.test(upId))) {
    try {
      results = findStudentCoursesInAdmissionsV13_(mob10 || upId, true);
    } catch (eTf) {}
  }

  results.sort(function(a, b) {
    if (a.isCancelled !== b.isCancelled) return a.isCancelled ? 1 : -1;
    if ((a.dueAmount <= 0) !== (b.dueAmount <= 0)) return a.dueAmount <= 0 ? -1 : 1;
    return (b.rowNumber || 0) - (a.rowNumber || 0);
  });
  return results;
}

function findExistingDriveEntryV13_(sh, driveDateFmt, studentId, mobile10, optStudentName) {
  if (!sh || sh.getLastRow() < 2) return null;
  var lr = sh.getLastRow();
  var vals = sh.getRange(2, 1, lr - 1, PL_DRIVE_V13_CFG.HEADERS.length).getDisplayValues();
  var dLow = sanitizeText_(driveDateFmt).toLowerCase();
  var sIdUp = sanitizeText_(studentId).toUpperCase();
  var nmLow = sanitizeText_(optStudentName).toLowerCase();
  for (var i = vals.length - 1; i >= 0; i--) {
    var r = vals[i];
    if (sanitizeText_(r[0]).toLowerCase() !== dLow) continue;
    var rId = sanitizeText_(r[4]).toUpperCase();
    var rNm = sanitizeText_(r[5]).toLowerCase();
    var rMob = String(r[6] || '').replace(/\D/g, '').slice(-10);
    if (sIdUp && rId === sIdUp) {
      return { rowNumber: i + 2, row: r };
    }
    if (mobile10 && rMob === mobile10 && (!nmLow || !rNm || rNm === nmLow)) {
      return { rowNumber: i + 2, row: r };
    }
  }
  return null;
}

function generateNextDriveTokenV13_(sh, driveDateFmt) {
  var maxNum = 0;
  if (sh && sh.getLastRow() >= 2) {
    var vals = sh.getRange(2, 1, sh.getLastRow() - 1, 2).getDisplayValues();
    var dLow = sanitizeText_(driveDateFmt).toLowerCase();
    for (var i = 0; i < vals.length; i++) {
      if (sanitizeText_(vals[i][0]).toLowerCase() !== dLow) continue;
      var tok = sanitizeText_(vals[i][1]);
      var m = tok.match(/(\d+)$/);
      if (m) {
        var n = parseInt(m[1], 10) || 0;
        if (n > maxNum) maxNum = n;
      }
    }
  }
  var nextN = maxNum + 1;
  var pad = nextN < 10 ? ('00' + nextN) : (nextN < 100 ? ('0' + nextN) : String(nextN));
  return '#P-' + pad;
}

function stampPlacementNoteToAdmissionsV13_(studentId, noteLine) {
  var upId = sanitizeText_(studentId).toUpperCase();
  if (!upId || !noteLine || upId.indexOf('WLK-') === 0 || upId.indexOf('ROW-') === 0) return;
  try {
    var admSS = openPortalSheet_('ADMISSIONS');
    var loc = locateAdmissionsStudentRow_(admSS, '', 0, upId);
    if (!loc || !loc.sh) return;
    ensureJourneyColumnsOnTab_(loc.sh);
    var cCol = PORTAL_CONFIG.JOURNEY_COL + 12;
    var tsCol = PORTAL_CONFIG.JOURNEY_COL + 8;
    var existing = sanitizeText_(loc.sh.getRange(loc.rowNumber, cCol).getDisplayValue());
    var cleanedPrev = existing.replace(/\[DRIVE [^\]]+\]\s*\|?\s*/g, '').trim();
    var combined = noteLine + (cleanedPrev ? (' | ' + cleanedPrev) : '');
    if (combined.length > 900) combined = combined.slice(0, 900);
    var nowStamp = Utilities.formatDate(new Date(), PORTAL_CONFIG.TIMEZONE, 'dd-MMM-yyyy hh:mm a');
    setCellNoRestriction_(loc.sh, loc.rowNumber, tsCol, nowStamp);
    setCellNoRestriction_(loc.sh, loc.rowNumber, cCol, combined);
    if (typeof recordStudentDeltaPatchV90_ === 'function') {
      recordStudentDeltaPatchV90_(upId, {
        touchedToday: true,
        appliedUpdates: { '20': nowStamp, '24': combined }
      });
    }
  } catch (eSt) {
    Logger.log('Placement stamp note: ' + eSt.message);
  }
}

/**
 * Public QR Step 1 (FLEXIBLE v14.6.1):
 * - Fetches Master Details if Student ID or Mobile matches Admissions-2026
 * - NEVER blocks anyone! If unregistered mobile or no Student ID yet, opens the 4-Field Quick Entry Form cleanly.
 */
function verifyDriveStudentPublicV13(rawQuery, optDriveDate) {
  if (typeof assertPublicEndpointBurstSafeV157_ === 'function') assertPublicEndpointBurstSafeV157_('pub_drive_gate_v184', 35);
  var q = sanitizeText_(rawQuery);
  var digits = q.replace(/\D/g, '');
  var mob10 = digits.length >= 10 ? digits.slice(-10) : '';
  var driveDate = getDefaultDriveDateFmtV13_(optDriveDate);

  var allMatches = q ? findFlexibleDriveMatchesV146_(q, '', '') : [];
  var activeList = allMatches.filter(function(m) { return !m.isCancelled; });
  var chosenPool = activeList.length ? activeList : allMatches;

  var sh = getOrCreatePlacementDriveSheetV13_();

  if (!chosenPool.length) {
    var existingWalkIn = mob10 ? findExistingDriveEntryV13_(sh, driveDate, '', mob10, '') : null;
    var existingWalkPass = null;
    if (existingWalkIn && existingWalkIn.row && sanitizeText_(existingWalkIn.row[3]) !== 'HOLD_DUE') {
      var ew = existingWalkIn.row;
      existingWalkPass = {
        gateStatus: sanitizeText_(ew[3]),
        tokenNo: sanitizeText_(ew[1]),
        checkInTime: sanitizeText_(ew[2]),
        studentName: sanitizeText_(ew[5]),
        studentId: sanitizeText_(ew[4]),
        branch: sanitizeText_(ew[7]),
        course: sanitizeText_(ew[8]),
        courseProgress: sanitizeText_(ew[12]),
        targetRole: sanitizeText_(ew[16]),
        interviewOutcome: sanitizeText_(ew[19])
      };
    }
    var guessName = (!mob10 && /[A-Za-z]{3,}/.test(q) && !/\d/.test(q)) ? toProperCase_(q) : '';
    return {
      ok: true,
      isVerified: false,
      verificationTag: 'UNVERIFIED (MATCH LATER)',
      driveDate: driveDate,
      studentId: '',
      studentName: guessName,
      mobile: mob10,
      maskedMobile: mob10 ? ('******' + mob10.slice(-4)) : '',
      branch: '',
      course: '',
      faculty: '',
      doj: '',
      tenureDays: 0,
      courseProgress: '80%',
      dueAmount: 0,
      anyAccountDue: 0,
      isZeroDue: true,
      suggestedRole: 'Computer Operator / Back Office',
      courses: [],
      existingPass: existingWalkPass
    };
  }

  var strictBranches = getDriveStrictDropdownBranchesV146_();
  var zoneMatches = chosenPool.filter(function(m) { return Boolean(normalizeToStrictDriveBranchV146_(m.branch, strictBranches)); });
  var primary = zoneMatches.length ? zoneMatches[0] : chosenPool[0];
  var courseList = zoneMatches.length ? zoneMatches : chosenPool;
  var mappedPrimaryBranch = normalizeToStrictDriveBranchV146_(primary.branch, strictBranches);

  var existing = findExistingDriveEntryV13_(sh, driveDate, primary.studentId, primary.mobile, primary.studentName);
  var existingPass = null;
  if (existing && existing.row && sanitizeText_(existing.row[3]) !== 'HOLD_DUE') {
    var er = existing.row;
    existingPass = {
      gateStatus: sanitizeText_(er[3]),
      tokenNo: sanitizeText_(er[1]),
      checkInTime: sanitizeText_(er[2]),
      studentName: sanitizeText_(er[5]) || primary.studentName,
      studentId: sanitizeText_(er[4]) || primary.studentId,
      branch: sanitizeText_(er[7]) || primary.branch,
      course: sanitizeText_(er[8]) || primary.course,
      courseProgress: sanitizeText_(er[12]) || primary.courseProgress,
      targetRole: sanitizeText_(er[16]),
      interviewOutcome: sanitizeText_(er[19]),
      interviewCompany: sanitizeText_(er[20])
    };
  }

  return {
    ok: true,
    isVerified: true,
    verificationTag: primary.dueAmount <= 0 ? 'VERIFIED (ZERO DUE)' : ('VERIFIED (DUE RS. ' + Math.round(primary.dueAmount) + ')'),
    driveDate: driveDate,
    studentId: primary.studentId,
    studentName: primary.studentName,
    mobile: mob10 || primary.mobile,
    maskedMobile: primary.mobile ? ('******' + primary.mobile.slice(-4)) : '',
    branch: mappedPrimaryBranch,
    course: primary.course,
    faculty: primary.faculty,
    doj: primary.doj,
    tenureDays: primary.tenureDays,
    courseProgress: primary.courseProgress || '80%',
    dueAmount: primary.dueAmount,
    anyAccountDue: primary.dueAmount,
    isZeroDue: (primary.dueAmount <= 0),
    suggestedRole: primary.suggestedRole,
    courses: courseList.map(function(c) {
      return {
        studentId: c.studentId,
        course: c.course,
        branch: c.branch,
        doj: c.doj,
        dueAmount: c.dueAmount,
        courseProgress: c.courseProgress || '80%',
        suggestedRole: c.suggestedRole
      };
    }),
    existingPass: existingPass
  };
}

/**
 * Public QR Step 2 (FLEXIBLE v14.6.1):
 * - Captures the 4 mandatory student fields: Student Name, Branch Name, Course Name, % Course Completed (+ Mobile)
 * - Attaches verified master details when matched (even by Name + Branch if mobile changed!), or adds as Walk-In so EVERYONE gets a Green #P-XXX Token!
 * - Live-writes to BOTH Placement_Drive_Tracker (Placement Live) AND Samyak Sales Sheet (Placement_Drive_Live)!
 */
function submitDriveStudentCheckInPublicV13(payload) {
  payload = payload || {};
  var driveDate = getDefaultDriveDateFmtV13_(payload.driveDate);
  var rawQ = sanitizeText_(payload.studentId || payload.query);
  var enteredMob = String(payload.mobile || payload.query || '').replace(/\D/g, '').slice(-10);
  if (enteredMob.length !== 10) enteredMob = '';

  var stuNameIn = toProperCase_(sanitizeText_(payload.studentName));
  var branchIn = sanitizeText_(payload.branch);
  var courseIn = sanitizeText_(payload.course);
  var pctCompletedIn = sanitizeText_(payload.courseCompletedPct || payload.courseProgress);

  // Attempt master match by ID / Mobile OR by exact (Student Name + Branch) if mobile changed!
  var matches = findFlexibleDriveMatchesV146_(rawQ || enteredMob, stuNameIn, branchIn);
  var activeMatches = matches.filter(function(m) { return !m.isCancelled; });
  var matchedStu = activeMatches.length ? activeMatches[0] : (matches.length ? matches[0] : null);

  if (matchedStu && courseIn) {
    for (var i = 0; i < activeMatches.length; i++) {
      if (activeMatches[i].course && activeMatches[i].course.toLowerCase() === courseIn.toLowerCase()) {
        matchedStu = activeMatches[i];
        break;
      }
    }
  }

  var strictBranches = getDriveStrictDropdownBranchesV146_();
  var finalName = stuNameIn || (matchedStu ? matchedStu.studentName : '');
  var finalBranch = normalizeToStrictDriveBranchV146_(branchIn, strictBranches) || (matchedStu ? normalizeToStrictDriveBranchV146_(matchedStu.branch, strictBranches) : '');
  var finalCourse = courseIn || (matchedStu ? matchedStu.course : '');
  var finalPct = pctCompletedIn || (matchedStu ? matchedStu.courseProgress : '80%');
  var finalMobile = enteredMob || (matchedStu ? matchedStu.mobile : '');

  if (!finalName || !finalBranch || !finalCourse || !finalPct) {
    throw new Error('Please select a valid Branch from the dropdown (Jaipur, Bagru, Dausa, Alwar, Sikar, or Ajmer) and fill Student Name, Course Name & % Course Completed.');
  }

  var targetRole = sanitizeText_(payload.targetRole) || inferJobStreamFromCourseV13_(finalCourse);
  var carryingCv = sanitizeText_(payload.carryingResume) || 'Yes (Hardcopy)';
  var nowIst = Utilities.formatDate(new Date(), PORTAL_CONFIG.TIMEZONE, 'dd-MMM-yyyy hh:mm a');

  var lock = acquireSmoothLock_(12000, 3, 'PL_DRIVE_CHECKIN');
  var tokenNo = '';
  var gateStatus = '';
  var finalStudentId = '';
  var savedRow27 = null;

  try {
    var sh = getOrCreatePlacementDriveSheetV13_();
    var lookupId = matchedStu ? matchedStu.studentId : '';
    var existing = findExistingDriveEntryV13_(sh, driveDate, lookupId, finalMobile, finalName);

    if (existing && existing.row && sanitizeText_(existing.row[3]) !== 'HOLD_DUE') {
      tokenNo = sanitizeText_(existing.row[1]);
      gateStatus = sanitizeText_(existing.row[3]);
      finalStudentId = sanitizeText_(existing.row[4]);
      savedRow27 = existing.row.slice();
      savedRow27[5] = finalName;
      savedRow27[6] = finalMobile || savedRow27[6];
      savedRow27[7] = finalBranch;
      savedRow27[8] = finalCourse;
      savedRow27[12] = finalPct;
      savedRow27[16] = targetRole;
      savedRow27[17] = carryingCv;
      writeRowNoRestriction_(sh, existing.rowNumber, 1, savedRow27);
      SpreadsheetApp.flush();
    } else {
      tokenNo = (existing && existing.row && sanitizeText_(existing.row[1]).indexOf('#P-') === 0)
        ? sanitizeText_(existing.row[1])
        : generateNextDriveTokenV13_(sh, driveDate);

      if (matchedStu) {
        finalStudentId = matchedStu.studentId;
        gateStatus = matchedStu.dueAmount > 0 ? 'VERIFIED_DUE_IN' : 'CHECKED_IN';
        savedRow27 = [
          driveDate, tokenNo, nowIst, gateStatus, finalStudentId,
          finalName, finalMobile || matchedStu.mobile, finalBranch, finalCourse, matchedStu.faculty || 'Assigned Faculty',
          matchedStu.doj || '', matchedStu.tenureDays || 0, finalPct, matchedStu.totalFees || 0, matchedStu.feesPaid || 0,
          matchedStu.dueAmount || 0, targetRole, carryingCv, '', 'Pending Interview',
          '', '', '', '', '', '', ''
        ];
      } else {
        var cleanTokDigits = tokenNo.replace(/[^0-9]/g, '') || String(Math.floor(100 + Math.random() * 900));
        finalStudentId = 'WLK-P' + cleanTokDigits;
        gateStatus = 'WALKIN_UNVERIFIED';
        savedRow27 = [
          driveDate, tokenNo, nowIst, gateStatus, finalStudentId,
          finalName, finalMobile, finalBranch, finalCourse, 'Verify Later',
          'Verify Later', 0, finalPct, 0, 0,
          0, targetRole, carryingCv, '', 'Pending Interview',
          '', '', '', '', 'Unverified QR Entry — Match ID/Mobile Later', '', ''
        ];
      }

      if (existing) {
        writeRowNoRestriction_(sh, existing.rowNumber, 1, savedRow27);
      } else {
        var nr = sh.getLastRow() + 1;
        try {
          sh.getRange(nr, 5).setNumberFormat('@');
          sh.getRange(nr, 7).setNumberFormat('@');
          sh.getRange(nr, 13).setNumberFormat('@');
        } catch (eF2) {}
        writeRowNoRestriction_(sh, nr, 1, savedRow27);
      }
      SpreadsheetApp.flush();
    }
  } finally {
    lock.releaseLock();
  }

  // Real-Time Sync to "Samyak Sales Sheet -> Placement_Drive_Live"
  if (savedRow27) {
    upsertRowToSalesSheetPlacementTabV146_(savedRow27);
  }

  if (matchedStu && finalStudentId.indexOf('WLK-') !== 0) {
    stampPlacementNoteToAdmissionsV13_(finalStudentId, '[DRIVE ' + driveDate + ': Checked-In ' + tokenNo + ' (' + finalPct + ' | ' + targetRole + ')]');
  }

  return {
    ok: true,
    isVerified: Boolean(matchedStu),
    verificationLabel: formatVerificationLabelFromGateStatusV146_(gateStatus, matchedStu ? matchedStu.dueAmount : 0),
    driveDate: driveDate,
    gateStatus: gateStatus,
    tokenNo: tokenNo,
    checkInTime: nowIst,
    studentId: finalStudentId,
    studentName: finalName,
    mobile: finalMobile,
    branch: finalBranch,
    course: finalCourse,
    courseCompletedPct: finalPct,
    doj: matchedStu ? matchedStu.doj : 'Verify Later',
    faculty: matchedStu ? matchedStu.faculty : 'Verify Later',
    dueAmount: matchedStu ? matchedStu.dueAmount : 0,
    targetRole: targetRole,
    carryingResume: carryingCv
  };
}

/**
 * Renders the Upgraded Flexible Mobile Gate QR Check-In Page (?alumni=DRIVE & ?alumni=DRIVE_FLEX)
 * - Fetches master details when found, OR lets unverified / no-ID students fill the 4 fields and enter immediately!
 */
function renderPlacementDriveGateQrPageV13_(rawParam, optDateParam) {
  bustUiShellForFlexibleDriveOnceV146_();
  var driveDate = getDefaultDriveDateFmtV13_(optDateParam || rawParam);
  var logo = escCert_(PORTAL_CONFIG.LOGO_URL || '');

  var allBranches = getDriveStrictDropdownBranchesV146_();

  var html = '<!DOCTYPE html><html><head><meta charset="utf-8">' +
    '<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1">' +
    '<title>Samyak Placement Drive — Instant Entry Pass</title>' +
    '<style>' +
    '*{box-sizing:border-box;font-family:Inter,-apple-system,Segoe UI,Roboto,sans-serif;}' +
    'body{margin:0;background:linear-gradient(160deg,#0b1f44 0%,#132f63 55%,#0f172a 100%);color:#0f172a;min-height:100vh;padding:14px;}' +
    '.wrap{max-width:480px;margin:0 auto;}' +
    '.card{background:#ffffff;border-radius:20px;padding:20px 18px;box-shadow:0 22px 48px rgba(0,0,0,0.34);border-top:5px solid #22c55e;}' +
    '.hdr{text-align:center;margin-bottom:14px;}' +
    '.hdr img{height:40px;object-fit:contain;margin-bottom:6px;}' +
    '.badge-dt{display:inline-block;background:#eff6ff;color:#1d4ed8;border:1px solid #bfdbfe;font-size:11.5px;font-weight:800;padding:4px 11px;border-radius:999px;margin-bottom:6px;}' +
    'h1{margin:3px 0;font-size:20px;font-weight:900;color:#0b1f44;}' +
    '.sub{font-size:12.5px;color:#475569;margin:0;line-height:1.4;}' +
    'label{display:block;font-size:12px;font-weight:800;color:#1e293b;margin:11px 0 4px;}' +
    'input,select{width:100%;padding:11px 12px;font-size:16px;font-weight:700;border:1.5px solid #cbd5e1;border-radius:10px;outline:none;background:#fff;color:#0f172a;}' +
    'input:focus,select:focus{border-color:#1d4ed8;box-shadow:0 0 0 3px rgba(29,78,216,0.12);}' +
    '.btn{width:100%;padding:13px 16px;border:none;border-radius:12px;font-size:15px;font-weight:900;cursor:pointer;margin-top:12px;transition:0.15s;}' +
    '.btn-pri{background:linear-gradient(135deg,#0b1f44,#1d4ed8);color:#fff;}' +
    '.btn-grn{background:linear-gradient(135deg,#15803d,#16a34a);color:#fff;box-shadow:0 8px 20px rgba(22,163,74,0.28);}' +
    '.btn-sec{background:#f1f5f9;color:#0f172a;border:1.5px solid #cbd5e1;font-size:13px;padding:10px 14px;margin-top:9px;}' +
    '.btn:disabled{opacity:0.6;cursor:wait;}' +
    '.ver-banner{padding:10px 12px;border-radius:12px;font-size:12px;font-weight:800;margin-bottom:10px;line-height:1.4;}' +
    '.ver-ok{background:#ecfdf5;border:1.5px solid #86efac;color:#166534;}' +
    '.ver-add{background:#fffbeb;border:1.5px solid #fde047;color:#92400e;}' +
    '.pass-ok{background:linear-gradient(145deg,#ecfdf5,#d1fae5);border:2.5px solid #16a34a;border-radius:18px;padding:18px;text-align:center;margin-top:10px;}' +
    '.tok{font-size:38px;font-weight:900;color:#15803d;letter-spacing:1px;margin:6px 0;}' +
    '.err{background:#fef2f2;color:#b91c1c;border:1px solid #fecaca;padding:10px 12px;border-radius:10px;font-size:12.5px;font-weight:700;margin-top:10px;display:none;}' +
    '.grid2{display:grid;grid-template-columns:1fr 1fr;gap:8px;}' +
    '</style></head><body><div class="wrap"><div class="card">' +
    '<div class="hdr">' + (logo ? '<img src="' + logo + '" alt="Samyak">' : '') +
    '<div><span class="badge-dt">Live Drive: ' + escCert_(driveDate) + '</span></div>' +
    '<h1>Placement Drive Entry Pass</h1>' +
    '<p class="sub"><strong>Venue: Samyak Malviya Nagar Branch, Jaipur</strong><br>Instant Check-In &bull; Fetch Record or Fill 4 Quick Details</p></div>' +

    '<div id="step1">' +
    '<label>Enter Your 10-Digit Mobile OR Student ID</label>' +
    '<input type="text" id="qInp" placeholder="e.g. 98290XXXXX or 2605-21804" autocomplete="tel">' +
    '<button type="button" class="btn btn-pri" id="btnVerify" onclick="runVerify(false)">Fetch My Details &amp; Continue &rarr;</button>' +
    '<button type="button" class="btn btn-sec" onclick="runVerify(true)">Different Mobile / No Student ID Yet? Fill Directly &rarr;</button>' +
    '</div>' +

    '<div id="errBox" class="err"></div>' +
    '<div id="step2" style="display:none;"></div>' +
    '<div id="step3" style="display:none;"></div>' +

    '</div></div>' +
    '<script>' +
    'var DRIVE_DATE = ' + JSON.stringify(driveDate) + ';' +
    'var BRANCH_LIST = ' + JSON.stringify(allBranches) + ';' +
    'var COURSE_LIST = ' + JSON.stringify(PL_FLEX_POPULAR_COURSES_V146) + ';' +
    'var VERIFIED = null;' +
    'function escH(s){return String(s||"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");}' +
    'function showErr(msg){var b=document.getElementById("errBox");b.style.display=msg?"block":"none";b.textContent=msg||"";}' +
    'function runVerify(skipLookup){' +
    '  var q=document.getElementById("qInp").value.trim();' +
    '  showErr("");' +
    '  if(skipLookup && !q){' +
    '    VERIFIED={isVerified:false,studentId:"",studentName:"",mobile:"",branch:"",course:"",courseProgress:"80%",suggestedRole:"Computer Operator / Back Office",courses:[]};' +
    '    renderStep2(VERIFIED); return;' +
    '  }' +
    '  if(q.length<3){showErr("Please type your 10-digit Mobile Number, Student ID, or tap Fill Directly below.");return;}' +
    '  var btn=document.getElementById("btnVerify"); btn.disabled=true; btn.textContent="Checking Records...";' +
    '  google.script.run.withSuccessHandler(function(res){' +
    '    btn.disabled=false; btn.textContent="Fetch My Details & Continue \\u2192";' +
    '    VERIFIED=res||{isVerified:false,studentName:"",mobile:q.replace(/\\D/g,"").slice(-10),branch:"",course:"",courseProgress:"80%"};' +
    '    renderStep2(VERIFIED);' +
    '  }).withFailureHandler(function(){' +
    '    btn.disabled=false; btn.textContent="Fetch My Details & Continue \\u2192";' +
    '    VERIFIED={isVerified:false,studentName:"",mobile:q.replace(/\\D/g,"").slice(-10),branch:"",course:"",courseProgress:"80%"};' +
    '    renderStep2(VERIFIED);' +
    '  }).verifyDriveStudentPublicV13(q, DRIVE_DATE);' +
    '}' +
    'function onCourseSelChange(sel){' +
    '  var customBox=document.getElementById("customCourseWrap");' +
    '  if(customBox) customBox.style.display=(sel.value==="__OTHER__")?"block":"none";' +
    '}' +
    'function renderStep2(res){' +
    '  if(res.existingPass && res.existingPass.tokenNo && res.existingPass.tokenNo.indexOf("#P-")===0){' +
    '    renderPassCard({isVerified:res.isVerified,verificationLabel:res.verificationTag,gateStatus:res.existingPass.gateStatus,tokenNo:res.existingPass.tokenNo,checkInTime:res.existingPass.checkInTime,studentName:res.existingPass.studentName||res.studentName,studentId:res.existingPass.studentId||res.studentId,branch:res.existingPass.branch||res.branch,course:res.existingPass.course||res.course,courseCompletedPct:res.existingPass.courseProgress||res.courseProgress,doj:res.doj,targetRole:res.existingPass.targetRole||res.suggestedRole,interviewOutcome:res.existingPass.interviewOutcome});' +
    '    return;' +
    '  }' +
    '  document.getElementById("step1").style.display="none";' +
    '  var s2=document.getElementById("step2"); s2.style.display="block";' +
    '  var bannerHtml = res.isVerified' +
    '    ? "<div class=\\"ver-banner ver-ok\\">\\u2705 Record Fetched ("+escH(res.studentId)+(res.doj?" &bull; DOJ: "+escH(res.doj):"")+")! Confirm the 4 details below &amp; tap Get Entry Token.</div>"' +
    '    : "<div class=\\"ver-banner ver-add\\">\\u26a1 Quick Drive Entry: Please fill your 4 details below to get your instant Interview Token #!</div>";' +
    '  var brOpts = "<option value=\\"\\">-- Select Branch (Jaipur, Bagru, Dausa, Alwar, Sikar, Ajmer) * --</option>";' +
    '  for(var b=0;b<BRANCH_LIST.length;b++){' +
    '    var bn=BRANCH_LIST[b]; var sel=(res.branch && res.branch.toLowerCase()===bn.toLowerCase());' +
    '    brOpts += "<option value=\\""+escH(bn)+"\\""+(sel?" selected":"")+">"+escH(bn)+"</option>";' +
    '  }' +
    '  var crsPool = [];' +
    '  if(res.courses && res.courses.length){ for(var c=0;c<res.courses.length;c++){ if(res.courses[c].course && crsPool.indexOf(res.courses[c].course)===-1) crsPool.push(res.courses[c].course); } }' +
    '  if(res.course && crsPool.indexOf(res.course)===-1) crsPool.unshift(res.course);' +
    '  for(var p=0;p<COURSE_LIST.length;p++){ if(crsPool.indexOf(COURSE_LIST[p])===-1) crsPool.push(COURSE_LIST[p]); }' +
    '  var crsOpts = "<option value=\\"\\">-- Select Your Course Name * --</option>" + crsPool.map(function(cn){return "<option value=\\""+escH(cn)+"\\""+(res.course===cn?" selected":"")+">"+escH(cn)+"</option>";}).join("") + "<option value=\\"__OTHER__\\">Other Course (Type Below)</option>";' +
    '  var pctChoices = ["100% (Course Completed)","90%","80%","70%","60%","50%","Below 50% (In Process)"];' +
    '  var curPct = String(res.courseProgress||"80%");' +
    '  var pctOpts = pctChoices.map(function(pc){ var match=(curPct.indexOf(pc.split(" ")[0])===0); return "<option value=\\""+escH(pc)+"\\""+(match?" selected":"")+">"+escH(pc)+"</option>"; }).join("");' +
    '  s2.innerHTML = bannerHtml +' +
    '    "<label>1. Student Full Name *</label>"+' +
    '    "<input type=\\"text\\" id=\\"fStuName\\" value=\\""+escH(res.studentName||"")+"\\" placeholder=\\"Enter your full name\\">"+' +
    '    "<label>2. Samyak Branch Name *</label>"+' +
    '    "<select id=\\"fBranch\\">"+brOpts+"</select>"+' +
    '    "<label>3. Course Name *</label>"+' +
    '    "<select id=\\"fCourse\\" onchange=\\"onCourseSelChange(this)\\">"+crsOpts+"</select>"+' +
    '    "<div id=\\"customCourseWrap\\" style=\\"display:none;margin-top:6px;\\"><input type=\\"text\\" id=\\"fCustomCourse\\" placeholder=\\"Type your Course Name *\\"></div>"+' +
    '    "<label>4. % Course Completed *</label>"+' +
    '    "<select id=\\"fPct\\">"+pctOpts+"</select>"+' +
    '    "<div class=\\"grid2\\">"+' +
    '      "<div><label>Active 10-Digit Mobile *</label><input type=\\"tel\\" id=\\"fMob\\" maxlength=\\"10\\" value=\\""+escH(res.mobile||"")+"\\" placeholder=\\"98290XXXXX\\"></div>"+' +
    '      "<div><label>Carrying Resume?</label><select id=\\"selCv\\"><option value=\\"Yes (Hardcopy)\\">Yes (Printed)</option><option value=\\"Softcopy on Phone\\">Softcopy</option><option value=\\"Need Resume Help\\">Need Help</option></select></div>"+' +
    '    "</div>"+' +
    '    "<label>Preferred Interview Job Stream</label><select id=\\"selRole\\">"+' +
    '    ["Accounts / Tally / GST","Data Analytics / MIS / Excel","Digital Marketing / SEO","Graphic / Video / UI-UX","Software / Web / IT Dev","AutoCAD / Interior / CAD","Computer Operator / Back Office"].map(function(r){return "<option value=\\""+escH(r)+"\\""+(r===res.suggestedRole?" selected":"")+">"+escH(r)+"</option>";}).join("")+' +
    '    "</select>"+' +
    '    "<button type=\\"button\\" class=\\"btn btn-grn\\" id=\\"btnCheckIn\\" onclick=\\"submitCheckIn()\\">Confirm &amp; Get Entry Token \\u2713</button>"+' +
    '    "<button type=\\"button\\" class=\\"btn btn-sec\\" onclick=\\"document.getElementById(\'step2\').style.display=\'none\';document.getElementById(\'step1\').style.display=\'block\';\\">&larr; Back</button>";' +
    '}' +
    'function submitCheckIn(){' +
    '  showErr("");' +
    '  var nm=document.getElementById("fStuName").value.trim();' +
    '  var br=document.getElementById("fBranch").value.trim();' +
    '  var crsSel=document.getElementById("fCourse").value;' +
    '  var crs=(crsSel==="__OTHER__")?document.getElementById("fCustomCourse").value.trim():crsSel;' +
    '  var pct=document.getElementById("fPct").value;' +
    '  var mob=document.getElementById("fMob").value.replace(/\\D/g,"").slice(-10);' +
    '  if(!nm || !br || !crs || !pct){showErr("Please fill all 4 required fields: Student Name, Branch Name, Course Name, and % Course Completed.");return;}' +
    '  if(mob.length!==10){showErr("Please enter a valid 10-digit Mobile Number so the Placement Desk can call you.");return;}' +
    '  var btn=document.getElementById("btnCheckIn"); btn.disabled=true; btn.textContent="Generating Entry Pass...";' +
    '  google.script.run.withSuccessHandler(function(out){' +
    '    btn.disabled=false; renderPassCard(out);' +
    '  }).withFailureHandler(function(e){' +
    '    btn.disabled=false; btn.textContent="Confirm & Get Entry Token \\u2713"; showErr(e&&e.message?e.message:String(e));' +
    '  }).submitDriveStudentCheckInPublicV13({' +
    '    driveDate:DRIVE_DATE,' +
    '    studentId:(VERIFIED&&VERIFIED.studentId)||"",' +
    '    query:document.getElementById("qInp").value.trim(),' +
    '    studentName:nm,' +
    '    branch:br,' +
    '    course:crs,' +
    '    courseCompletedPct:pct,' +
    '    mobile:mob,' +
    '    targetRole:document.getElementById("selRole").value,' +
    '    carryingResume:document.getElementById("selCv").value' +
    '  });' +
    '}' +
    'function renderPassCard(out){' +
    '  document.getElementById("step1").style.display="none";' +
    '  document.getElementById("step2").style.display="none";' +
    '  var s3=document.getElementById("step3"); s3.style.display="block";' +
    '  var verBadge = out.isVerified ? "\\u2705 Master Verified Entry Pass" : "\\u2705 Placement Drive Entry Pass (Registered)";' +
    '  s3.innerHTML="<div class=\\"pass-ok\\"><div style=\\"font-size:12px;font-weight:900;color:#166534;text-transform:uppercase;\\">"+verBadge+"</div><div class=\\"tok\\">"+escH(out.tokenNo)+"</div><div style=\\"font-size:17px;font-weight:900;color:#0b1f44;\\">"+escH(out.studentName)+"</div><div style=\\"font-size:12.5px;color:#334155;font-weight:800;margin-top:4px;\\">"+escH(out.studentId||"Walk-In")+" &bull; "+escH(out.branch)+"</div><div style=\\"font-size:12px;color:#334155;margin-top:7px;background:rgba(255,255,255,0.75);padding:8px;border-radius:10px;\\"><strong>Course:</strong> "+escH(out.course)+"<br><strong>Completed:</strong> "+escH(out.courseCompletedPct||"Confirmed")+" &bull; <strong>Stream:</strong> "+escH(out.targetRole||"")+"</div><div style=\\"margin-top:10px;font-size:12px;color:#166534;font-weight:900;\\">Show this Green Token # at the Interview Room Desk!</div></div>";' +
    '}' +
    '</script></body></html>';

  return HtmlService.createHtmlOutput(html)
    .setTitle('Samyak Placement Drive — QR Gate Pass')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL)
    .addMetaTag('viewport', 'width=device-width, initial-scale=1');
}

function getPlacementEligibleZeroDuePoolV13_(forceRefresh) {
  var cache = CacheService.getScriptCache();
  var cKey = 'PL_ELIG_POOL_V133_JPR';
  if (!forceRefresh) {
    try {
      var raw = cache.get(cKey);
      if (raw) return JSON.parse(raw);
    } catch (eC) {}
  }

  var pool = [];
  var seenId = {};
  try {
    var admId = getSheetId_('ADMISSIONS');
    var tabs = PORTAL_CONFIG.ADMISSIONS_TABS;
    for (var t = 0; t < tabs.length; t++) {
      var tNm = tabs[t];
      var coreRows = [];
      var jRows = [];
      if (typeof Sheets !== 'undefined' && Sheets.Spreadsheets && Sheets.Spreadsheets.Values) {
        try {
          var bRes = Sheets.Spreadsheets.Values.batchGet(admId, {
            ranges: ["'" + tNm + "'!A3:Q", "'" + tNm + "'!BF3:BO"],
            valueRenderOption: 'FORMATTED_VALUE'
          });
          if (bRes && bRes.valueRanges) {
            coreRows = (bRes.valueRanges[0] && bRes.valueRanges[0].values) ? bRes.valueRanges[0].values : [];
            jRows = (bRes.valueRanges[1] && bRes.valueRanges[1].values) ? bRes.valueRanges[1].values : [];
          }
        } catch (eFast) {}
      }
      if (!coreRows.length) {
        var sh = openPortalSheet_('ADMISSIONS').getSheetByName(tNm);
        if (sh && sh.getLastRow() >= 3) {
          var nr = sh.getLastRow() - 2;
          coreRows = sh.getRange(3, 1, nr, 17).getDisplayValues();
          if (sh.getMaxColumns() >= 67) jRows = sh.getRange(3, 58, nr, 10).getDisplayValues();
        }
      }

      for (var i = coreRows.length - 1; i >= 0; i--) {
        var r = coreRows[i] || [];
        var jr = jRows[i] || [];
        var stuName = toProperCase_(r[0]);
        var dueAmt = parseNumber_(r[1]);
        var doj = sanitizeText_(r[4]);
        var branch = sanitizeText_(r[5]);
        var mob = String(r[8] || r[7] || '').replace(/\D/g, '').slice(-10);
        var course = sanitizeText_(r[10]);
        var status = sanitizeText_(r[11]);
        var fac = toProperCase_(r[12]);
        var totFees = parseNumber_(r[13]);
        var enrolId = sanitizeText_(r[14]).toUpperCase();
        var jStage = sanitizeText_(jr[0]);
        var pctCrs = sanitizeText_(jr[9]);

        if (!enrolId || !stuName || !branch || seenId[enrolId]) continue;
        if (!isJaipurDausaBagruBranchV133_(branch)) continue;
        if (/cancel|drop/i.test(status) || /cancel/i.test(jStage)) continue;
        if (dueAmt > 0 || totFees <= 0) continue;
        if (tNm === 'RS-CIT' && !/tally|excel|typing/i.test(course)) continue;

        var isReady = (/over|certif/i.test(status) || /over|certif/i.test(jStage) || /^(70|80|90|100)%$/.test(pctCrs));
        if (!isReady) continue;

        seenId[enrolId] = true;
        pool.push({
          studentId: enrolId,
          studentName: stuName,
          mobile: mob,
          branch: branch,
          course: course,
          faculty: fac || 'Assigned',
          doj: formatDdMmmYyyy_(doj) || doj,
          courseProgress: (/over|certif/i.test(status) ? status : (pctCrs || jStage || 'Ready')),
          dueAmount: 0
        });
        if (pool.length >= 900) break;
      }
      if (pool.length >= 900) break;
    }
  } catch (ePool) {
    Logger.log('Eligible pool note: ' + ePool.message);
  }

  try {
    var serialized = JSON.stringify(pool);
    if (serialized.length < 95000) cache.put(cKey, serialized, 300);
  } catch (ePut) {}
  return pool;
}

function getActiveHiringCompaniesListV13_() {
  return getCachedJson_('PL_COMPANIES_V13', 900, function() {
    var list = [];
    var seen = {};
    try {
      var ss = openOptionalSheetByTitle_('SMYK_SS_PLACEMENT_2026', ALUMNI_CFG.PLACEMENT_MASTER_TITLE);
      if (!ss) return list;
      var sh = ss.getSheetByName(ALUMNI_CFG.PLACEMENT_COMPANIES_TAB) || ss.getSheets()[0];
      if (!sh || sh.getLastRow() < 2) return list;
      var vals = sh.getRange(2, 1, Math.min(sh.getLastRow() - 1, 350), 10).getDisplayValues();
      for (var i = vals.length - 1; i >= 0; i--) {
        var nm = toProperCase_(vals[i][1]);
        var role = sanitizeText_(vals[i][3]);
        var sal = sanitizeText_(vals[i][6]);
        if (!nm || seen[nm.toLowerCase()]) continue;
        seen[nm.toLowerCase()] = true;
        list.push({ company: nm, roles: role.slice(0, 70), salary: sal });
        if (list.length >= 60) break;
      }
    } catch (e) {}
    return list;
  });
}

function canUserEvaluateCandidatesV13_(user, panelPinUnlocked) {
  if (!user) return false;
  if (user.canViewAllBranches || panelPinUnlocked) return true;
  var r = sanitizeText_(user.role).toUpperCase();
  if (r === 'MANAGER' || r === 'FACULTY' || r === 'TRAINER' || isDueOrFeedbackRoleStr_(r)) return true;
  return false;
}

function getPlacementDriveDashboardV13(creds, filters) {
  bustUiShellForFlexibleDriveOnceV146_();
  var user = authenticateUser_(creds);
  filters = filters || {};
  var reqDate = sanitizeText_(filters.driveDate);
  var activeDate = reqDate === 'ALL' ? 'ALL' : getDefaultDriveDateFmtV13_(reqDate);
  var todayPin = getTodayDrivePanelPinV13_();
  var suppliedPin = sanitizeText_(filters.panelPin).toUpperCase();
  var panelPinUnlocked = Boolean(suppliedPin && suppliedPin === todayPin);
  var canViewAllVisited = Boolean(user.canViewAllBranches || panelPinUnlocked);
  var canEvaluate = canUserEvaluateCandidatesV13_(user, panelPinUnlocked);

  var sh = getOrCreatePlacementDriveSheetV13_();
  var rawRows = sh.getLastRow() >= 2
    ? sh.getRange(2, 1, sh.getLastRow() - 1, PL_DRIVE_V13_CFG.HEADERS.length).getDisplayValues()
    : [];

  var driveDatesSet = {};
  driveDatesSet[getDefaultDriveDateFmtV13_('')] = true;
  var visitedMapById = {};
  var records = [];

  for (var i = rawRows.length - 1; i >= 0; i--) {
    var r = rawRows[i];
    var dDate = sanitizeText_(r[0]);
    if (dDate) driveDatesSet[dDate] = true;
    if (activeDate !== 'ALL' && dDate.toLowerCase() !== activeDate.toLowerCase()) continue;

    var br = sanitizeText_(r[7]) || 'Unspecified';
    if (!canViewAllVisited && !canUserAccessBranchV13_(user, br)) continue;

    var sId = sanitizeText_(r[4]).toUpperCase();
    var gateSt = sanitizeText_(r[3]) || 'CHECKED_IN';
    var outcome = sanitizeText_(r[19]) || 'Pending Interview';
    var checklistArr = sanitizeText_(r[22]) ? sanitizeText_(r[22]).split(/\s*,\s*/).filter(Boolean) : [];

    if (sId) visitedMapById[sId] = gateSt;

    records.push({
      rowType: gateSt === 'HOLD_DUE' ? 'HOLD_DUE' : 'VISITED',
      isWalkInUnverified: (gateSt === 'WALKIN_UNVERIFIED' || sId.indexOf('WLK-') === 0),
      rowNumber: i + 2,
      driveDate: dDate,
      tokenNo: sanitizeText_(r[1]),
      checkInTime: sanitizeText_(r[2]),
      gateStatus: gateSt,
      studentId: sId,
      studentName: toProperCase_(r[5]),
      mobile: sanitizeText_(r[6]),
      branch: br,
      course: sanitizeText_(r[8]),
      faculty: toProperCase_(r[9]),
      doj: sanitizeText_(r[10]),
      tenureDays: parseInt(r[11], 10) || 0,
      courseProgress: sanitizeText_(r[12]),
      dueAmount: parseNumber_(r[15]),
      targetRole: sanitizeText_(r[16]),
      carryingResume: sanitizeText_(r[17]),
      resumeUrl: sanitizeText_(r[18]),
      interviewOutcome: outcome,
      interviewCompany: sanitizeText_(r[20]),
      offeredSalary: sanitizeText_(r[21]),
      improveChecklist: checklistArr,
      expertRating: parseInt(r[23], 10) || 0,
      expertComment: sanitizeText_(r[24]),
      evaluatedByTime: sanitizeText_(r[25]),
      counselorFollowUp: sanitizeText_(r[26])
    });
  }

  var eligPool = getPlacementEligibleZeroDuePoolV13_(Boolean(filters.forceRefresh));
  for (var p = 0; p < eligPool.length; p++) {
    var ep = eligPool[p];
    if (visitedMapById[ep.studentId]) continue;
    if (!user.canViewAllBranches && !canUserAccessBranchV13_(user, ep.branch)) continue;
    records.push({
      rowType: 'ABSENT',
      isWalkInUnverified: false,
      rowNumber: 0,
      driveDate: activeDate === 'ALL' ? getDefaultDriveDateFmtV13_('') : activeDate,
      tokenNo: 'NOT VISITED',
      checkInTime: '',
      gateStatus: 'DID_NOT_ATTEND',
      studentId: ep.studentId,
      studentName: ep.studentName,
      mobile: ep.mobile,
      branch: ep.branch,
      course: ep.course,
      faculty: ep.faculty,
      doj: ep.doj,
      tenureDays: calcTenureDaysFromDojV13_(ep.doj),
      courseProgress: ep.courseProgress,
      dueAmount: 0,
      targetRole: inferJobStreamFromCourseV13_(ep.course),
      carryingResume: '',
      resumeUrl: '',
      interviewOutcome: 'Did Not Attend',
      interviewCompany: '',
      offeredSalary: '',
      improveChecklist: [],
      expertRating: 0,
      expertComment: '',
      evaluatedByTime: '',
      counselorFollowUp: ''
    });
  }

  var kpis = {
    eligibleTotal: 0,
    visited: 0,
    walkInAdded: 0,
    didNotAttend: 0,
    holdDue: 0,
    pendingEval: 0,
    selectedOrShortlisted: 0,
    needsImprovement: 0
  };
  var branchMap = {};

  for (var k = 0; k < records.length; k++) {
    var rec = records[k];
    var bName = rec.branch || 'Unspecified';
    if (!branchMap[bName]) {
      branchMap[bName] = { branch: bName, eligible: 0, visited: 0, absent: 0, holdDue: 0, positive: 0, needsPrep: 0 };
    }
    var bObj = branchMap[bName];

    if (rec.rowType === 'HOLD_DUE') {
      kpis.holdDue++;
      bObj.holdDue++;
    } else if (rec.rowType === 'VISITED') {
      kpis.visited++;
      if (rec.isWalkInUnverified) kpis.walkInAdded++;
      kpis.eligibleTotal++;
      bObj.visited++;
      bObj.eligible++;
      var outLow = rec.interviewOutcome.toLowerCase();
      if (outLow.indexOf('selected') !== -1 || outLow.indexOf('shortlisted') !== -1) {
        kpis.selectedOrShortlisted++;
        bObj.positive++;
      } else if (outLow.indexOf('improve') !== -1 || rec.improveChecklist.length > 0 && outLow.indexOf('pending') === -1) {
        kpis.needsImprovement++;
        bObj.needsPrep++;
      } else {
        kpis.pendingEval++;
      }
    } else {
      kpis.didNotAttend++;
      kpis.eligibleTotal++;
      bObj.absent++;
      bObj.eligible++;
    }
  }

  var branchSegregation = Object.keys(branchMap).map(function(bk) {
    var x = branchMap[bk];
    x.turnoutPct = x.eligible > 0 ? Math.round((x.visited / x.eligible) * 100) : 0;
    return x;
  }).sort(function(a, b) {
    return b.visited !== a.visited ? (b.visited - a.visited) : (b.eligible - a.eligible);
  });

  var execUrl = resolveExecUrl_();
  var qrGateUrl = execUrl ? (execUrl + '?alumni=DRIVE') : '';
  var salesSheetUrl = '';
  try {
    salesSheetUrl = '';
  } catch (eSu) {}

  return {
    ok: true,
    activeDate: activeDate,
    availableDates: Object.keys(driveDatesSet),
    qrGateUrl: qrGateUrl,
    salesSheetUrl: salesSheetUrl,
    branchOptions: getDriveStrictDropdownBranchesV146_(),
    courseOptions: PL_FLEX_POPULAR_COURSES_V146,
    canViewAllBranches: Boolean(user.canViewAllBranches),
    panelPinUnlocked: panelPinUnlocked,
    canEvaluate: canEvaluate,
    adminPanelPin: user.canViewAllBranches ? todayPin : '',
    staffName: user.staffName,
    role: user.role,
    kpis: kpis,
    branchSegregation: branchSegregation,
    improveOptions: PL_DRIVE_V13_CFG.IMPROVE_ITEMS,
    outcomeOptions: PL_DRIVE_V13_CFG.OUTCOMES,
    companies: getActiveHiringCompaniesListV13_(),
    records: records
  };
}

/**
 * Authenticated Desk Check-In (Supports BOTH ID/Mobile Lookup AND 4-Field Unverified Walk-In Entry!)
 */
function manualDeskCheckInV13(creds, payload) {
  var user = authenticateUser_(creds);
  payload = payload || {};
  var q = sanitizeText_(payload.query);
  var driveDate = getDefaultDriveDateFmtV13_(payload.driveDate);
  var stuNameIn = toProperCase_(sanitizeText_(payload.studentName));
  var branchIn = sanitizeText_(payload.branch);
  var courseIn = sanitizeText_(payload.course);
  var pctIn = sanitizeText_(payload.courseCompletedPct) || '80%';
  var mobIn = String(payload.mobile || q || '').replace(/\D/g, '').slice(-10);
  if (mobIn.length !== 10) mobIn = '';

  var matches = q ? findFlexibleDriveMatchesV146_(q, stuNameIn, branchIn).filter(function(m) { return !m.isCancelled; }) : [];
  var stu = matches.length ? matches[0] : null;

  if (!stu && (!stuNameIn || !branchIn || !courseIn)) {
    throw new Error('Not found in Admissions-2026. Please fill Student Name, Branch, Course & % Completed below to add them directly!');
  }

  var nowIst = Utilities.formatDate(new Date(), PORTAL_CONFIG.TIMEZONE, 'dd-MMM-yyyy hh:mm a');
  var strictDeskBranches = getDriveStrictDropdownBranchesV146_();
  var finalName = stuNameIn || (stu ? stu.studentName : '');
  var finalBranch = normalizeToStrictDriveBranchV146_(branchIn, strictDeskBranches) || (stu ? normalizeToStrictDriveBranchV146_(stu.branch, strictDeskBranches) : '');
  if (!finalBranch) throw new Error('Please select a valid Branch from the dropdown (Jaipur, Bagru, Dausa, Alwar, Sikar, or Ajmer only).');
  var finalCourse = courseIn || (stu ? stu.course : '');
  var finalPct = pctIn || (stu ? stu.courseProgress : '80%');
  var finalMob = mobIn || (stu ? stu.mobile : '');
  var targetRole = sanitizeText_(payload.targetRole) || inferJobStreamFromCourseV13_(finalCourse);

  var lock = acquireSmoothLock_(10000, 3, 'PL_DRIVE_CHECKIN');
  var tokenNo = '';
  var finalId = '';
  var rowVals = null;
  try {
    var sh = getOrCreatePlacementDriveSheetV13_();
    var existing = findExistingDriveEntryV13_(sh, driveDate, stu ? stu.studentId : '', finalMob, finalName);
    if (existing && existing.row && sanitizeText_(existing.row[3]) !== 'HOLD_DUE') {
      tokenNo = sanitizeText_(existing.row[1]);
      finalId = sanitizeText_(existing.row[4]);
      rowVals = existing.row;
    } else {
      tokenNo = (existing && existing.row && sanitizeText_(existing.row[1]).indexOf('#P-') === 0)
        ? sanitizeText_(existing.row[1])
        : generateNextDriveTokenV13_(sh, driveDate);
      if (stu) {
        finalId = stu.studentId;
        var gateSt = stu.dueAmount > 0 ? 'VERIFIED_DUE_IN' : 'CHECKED_IN';
        rowVals = [
          driveDate, tokenNo, nowIst, gateSt, finalId,
          finalName, finalMob, finalBranch, finalCourse, stu.faculty,
          stu.doj, stu.tenureDays, finalPct, stu.totalFees, stu.feesPaid,
          stu.dueAmount, targetRole, 'Desk (' + user.staffName + ')', '', 'Pending Interview',
          '', '', '', '', '', '', ''
        ];
      } else {
        finalId = 'WLK-P' + (tokenNo.replace(/[^0-9]/g, '') || '001');
        rowVals = [
          driveDate, tokenNo, nowIst, 'WALKIN_UNVERIFIED', finalId,
          finalName, finalMob, finalBranch, finalCourse, 'Verify Later',
          'Verify Later', 0, finalPct, 0, 0,
          0, targetRole, 'Desk (' + user.staffName + ')', '', 'Pending Interview',
          '', '', '', '', 'Desk Walk-In — Match ID Later', '', ''
        ];
      }
      if (existing) {
        writeRowNoRestriction_(sh, existing.rowNumber, 1, rowVals);
      } else {
        var nr = sh.getLastRow() + 1;
        try { sh.getRange(nr, 5).setNumberFormat('@'); sh.getRange(nr, 7).setNumberFormat('@'); } catch (eF) {}
        writeRowNoRestriction_(sh, nr, 1, rowVals);
      }
      SpreadsheetApp.flush();
    }
  } finally {
    lock.releaseLock();
  }

  if (rowVals) upsertRowToSalesSheetPlacementTabV146_(rowVals);
  if (stu) stampPlacementNoteToAdmissionsV13_(finalId, '[DRIVE ' + driveDate + ': Checked-In ' + tokenNo + ' via Desk]');

  return {
    ok: true,
    tokenNo: tokenNo,
    studentName: finalName,
    studentId: finalId,
    branch: finalBranch,
    message: 'Checked in ' + finalName + ' (' + finalId + ') with Token ' + tokenNo + ' & synced to Sales Sheet!'
  };
}

function savePlacementExpertEvaluationV13(creds, payload) {
  var user = authenticateUser_(creds);
  payload = payload || {};
  var panelPinOk = Boolean(payload.panelPin && sanitizeText_(payload.panelPin).toUpperCase() === getTodayDrivePanelPinV13_());
  if (!canUserEvaluateCandidatesV13_(user, panelPinOk)) {
    throw new Error('Only Interview Panelists, Faculty, Managers, or HQ Admins can submit interview outcomes.');
  }

  var studentId = sanitizeText_(payload.studentId).toUpperCase();
  var driveDate = getDefaultDriveDateFmtV13_(payload.driveDate);
  var outcome = sanitizeText_(payload.interviewOutcome) || 'Pending Interview';
  var company = toProperCase_(sanitizeText_(payload.interviewCompany));
  var salary = sanitizeText_(payload.offeredSalary);
  var checklist = Array.isArray(payload.improveChecklist)
    ? payload.improveChecklist.map(sanitizeText_).filter(Boolean).join(', ')
    : sanitizeText_(payload.improveChecklist);
  var rating = parseInt(payload.expertRating, 10) || 0;
  var comment = sanitizeText_(payload.expertComment);
  var stamp = user.staffName + ' | ' + Utilities.formatDate(new Date(), PORTAL_CONFIG.TIMEZONE, 'dd-MMM-yyyy hh:mm a');

  var lock = acquireSmoothLock_(10000, 3, 'PL_DRIVE_EVAL');
  var stuName = '';
  var stuBranch = '';
  var updatedFullRow = null;
  try {
    var sh = getOrCreatePlacementDriveSheetV13_();
    var existing = findExistingDriveEntryV13_(sh, driveDate, studentId, sanitizeText_(payload.mobile), '');
    if (!existing) {
      throw new Error('Candidate must be Checked-In at the Drive Gate before recording interview evaluation.');
    }
    stuName = sanitizeText_(existing.row[5]);
    stuBranch = sanitizeText_(existing.row[7]);
    if (!user.canViewAllBranches && !panelPinOk && !canUserAccessBranchV13_(user, stuBranch)) {
      throw new Error('Enter Today\'s Drive Panel PIN to evaluate candidates from other branches.');
    }
    writeRowNoRestriction_(sh, existing.rowNumber, 20, [
      outcome, company, salary, checklist, rating || '', comment, stamp
    ]);
    SpreadsheetApp.flush();
    updatedFullRow = sh.getRange(existing.rowNumber, 1, 1, PL_DRIVE_V13_CFG.HEADERS.length).getDisplayValues()[0];
  } finally {
    lock.releaseLock();
  }

  if (updatedFullRow) upsertRowToSalesSheetPlacementTabV146_(updatedFullRow);

  var shortSum = '[DRIVE ' + driveDate + ': ' + outcome +
    (company ? (' @ ' + company) : '') +
    (checklist ? (' | Improve: ' + checklist) : '') +
    (comment ? (' | ' + comment.slice(0, 80)) : '') + ']';
  stampPlacementNoteToAdmissionsV13_(studentId, shortSum);

  return {
    ok: true,
    studentId: studentId,
    studentName: stuName,
    message: 'Saved interview outcome (' + outcome + ') for ' + stuName + ' & synced to Sales Sheet!'
  };
}

function savePlacementCounselorFollowUpV13(creds, payload) {
  var user = authenticateUser_(creds);
  payload = payload || {};
  var studentId = sanitizeText_(payload.studentId).toUpperCase();
  var driveDate = getDefaultDriveDateFmtV13_(payload.driveDate);
  var note = sanitizeText_(payload.followUpNote);
  if (!studentId || !note) throw new Error('Please enter a follow-up note.');

  var stampNote = note + ' (' + user.staffName + ' ' + Utilities.formatDate(new Date(), PORTAL_CONFIG.TIMEZONE, 'dd-MMM hh:mm a') + ')';
  var lock = acquireSmoothLock_(10000, 3, 'PL_DRIVE_EVAL');
  try {
    var sh = getOrCreatePlacementDriveSheetV13_();
    var existing = findExistingDriveEntryV13_(sh, driveDate, studentId, '', '');
    if (existing) {
      setCellNoRestriction_(sh, existing.rowNumber, 27, stampNote);
      SpreadsheetApp.flush();
    }
  } finally {
    lock.releaseLock();
  }

  stampPlacementNoteToAdmissionsV13_(studentId, '[DRIVE FOLLOW-UP ' + driveDate + ': ' + stampNote + ']');
  return { ok: true, message: 'Saved Counselor follow-up for ' + studentId + '!' };
}

function savePlacementCoordinatorBatchV13(creds, payload) {
  var user = authenticateUser_(creds);
  payload = payload || {};
  var panelPinOk = Boolean(payload.panelPin && sanitizeText_(payload.panelPin).toUpperCase() === getTodayDrivePanelPinV13_());
  if (!canUserEvaluateCandidatesV13_(user, panelPinOk)) {
    throw new Error('Only HQ, Sub-Admins, Managers, or Coordinators unlocked with Today\'s Coordinator PIN can update drive outcomes.');
  }

  var items = Array.isArray(payload.items) ? payload.items : [];
  if (!items.length) return { ok: true, updatedCount: 0, message: 'No changes to save.' };

  var driveDate = getDefaultDriveDateFmtV13_(payload.driveDate);
  var stamp = user.staffName + ' | ' + Utilities.formatDate(new Date(), PORTAL_CONFIG.TIMEZONE, 'dd-MMM-yyyy hh:mm a');
  var updatedCount = 0;
  var admNotesQueue = [];

  var lock = acquireSmoothLock_(15000, 3, 'PL_DRIVE_EVAL');
  try {
    var sh = getOrCreatePlacementDriveSheetV13_();
    var lr = sh.getLastRow();
    if (lr < 2) throw new Error('No checked-in students found in Placement_Drive_Tracker yet.');
    var vals = sh.getRange(2, 1, lr - 1, PL_DRIVE_V13_CFG.HEADERS.length).getDisplayValues();
    var dLow = sanitizeText_(driveDate).toLowerCase();

    var rowIndexByStuId = {};
    for (var r = 0; r < vals.length; r++) {
      if (sanitizeText_(vals[r][0]).toLowerCase() !== dLow) continue;
      var sid = sanitizeText_(vals[r][4]).toUpperCase();
      if (sid) rowIndexByStuId[sid] = r;
    }

    for (var i = 0; i < items.length; i++) {
      var it = items[i] || {};
      var stuId = sanitizeText_(it.studentId).toUpperCase();
      if (!stuId || rowIndexByStuId[stuId] === undefined) continue;
      var idx = rowIndexByStuId[stuId];
      var rowArr = vals[idx];
      var stuBr = sanitizeText_(rowArr[7]);
      if (!user.canViewAllBranches && !panelPinOk && !canUserAccessBranchV13_(user, stuBr)) continue;

      var outcome = sanitizeText_(it.interviewOutcome) || sanitizeText_(rowArr[19]) || 'Pending Interview';
      var company = toProperCase_(sanitizeText_(it.interviewCompany !== undefined ? it.interviewCompany : rowArr[20]));
      var salary = sanitizeText_(it.offeredSalary !== undefined ? it.offeredSalary : rowArr[21]);
      var checklist = Array.isArray(it.improveChecklist)
        ? it.improveChecklist.map(sanitizeText_).filter(Boolean).join(', ')
        : sanitizeText_(it.improveChecklist !== undefined ? it.improveChecklist : rowArr[22]);
      var rating = parseInt(it.expertRating, 10) || parseInt(rowArr[23], 10) || '';
      var comment = sanitizeText_(it.expertComment !== undefined ? it.expertComment : rowArr[24]);

      writeRowNoRestriction_(sh, idx + 2, 20, [
        outcome, company, salary, checklist, rating, comment, stamp
      ]);
      updatedCount++;

      admNotesQueue.push({
        studentId: stuId,
        note: '[DRIVE ' + driveDate + ': ' + outcome +
          (company ? (' @ ' + company) : '') +
          (checklist ? (' | Improve: ' + checklist) : '') +
          (comment ? (' | ' + comment.slice(0, 80)) : '') + ']'
      });
    }
    SpreadsheetApp.flush();
  } finally {
    lock.releaseLock();
  }

  for (var a = 0; a < Math.min(admNotesQueue.length, 25); a++) {
    stampPlacementNoteToAdmissionsV13_(admNotesQueue[a].studentId, admNotesQueue[a].note);
  }

  try { exportPlacementDriveToSalesSheetV146(creds, { driveDate: driveDate }); } catch (eExB) {}

  return {
    ok: true,
    updatedCount: updatedCount,
    message: 'Saved Coordinator outcomes for ' + updatedCount + ' student(s) & synced to Sales Sheet!'
  };
}

// === END OF AlumniConnect.gs ===
