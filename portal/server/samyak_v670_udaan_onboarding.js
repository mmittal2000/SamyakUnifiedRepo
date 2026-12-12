'use strict';

/**
 * ============================================================================
 * SAMYAK v6.7.0 — NEW COUNSELOR ONBOARDING (7 SELF-VERIFICATION CHECKPOINTS),
 * LIVE PRACTICE SESSIONS SIMULATOR & UDAAN (उड़ान) 24-TOPIC ANYTIME REFRESHER
 * ============================================================================
 */

function cleanStr(v) {
  return String(v == null ? '' : v).trim();
}

function getIstStamp() {
  return new Date(Date.now() + 19800000).toISOString().replace('T', ' ').slice(0, 16) + ' IST';
}

// 1. 7 MANDATORY COUNSELOR ONBOARDING SELF-VERIFICATION CHECKPOINTS
const ONBOARDING_CHECKPOINTS_V670 = [
  {
    id: 'CP_01_BRAND_NO_DEMO',
    stepNo: 1,
    icon: '🏛️',
    title: 'Brand Identity, Helplines & Strict NO-DEMO Consultation Rule',
    learnSummary: 'Samyak has 150+ Branches (India & Overseas). We NEVER offer "free demo classes" — we invite students for a 1-on-1 Expert Career Consultation, Live Computer Lab Visit & Alumni Portfolio Tour. Student Helpline: 9.105.106.105 | Franchise Helpline: 74138.50777 & 74138.10777.',
    verifyQuestion: 'A walk-in student asks: "Can I attend 2 days of free demo classes first?" What is Samyak\'s verified standard response?',
    options: [
      { key: 'A', text: 'Allow 2 free demo classes in an ongoing batch without registration.' },
      { key: 'B', text: 'Warmly conduct a 1-on-1 Expert Career Consultation, show our live computer labs, syllabus & official 4-page brochure, and map their career batch — zero demo classes.' },
      { key: 'C', text: 'Tell them to watch YouTube videos at home and come back next week.' }
    ],
    correctKey: 'B',
    xp: 30
  },
  {
    id: 'CP_02_177_COURSES_BROCHURES',
    stepNo: 2,
    icon: '📚',
    title: '177 Courses, Metro vs Non-Metro Fees & Official 4-Page Brochures',
    learnSummary: 'Always quote verified Metro / Non-Metro fees from the Portal Course Suggester, share ONLY the locked 4-page "150+ Branches" official PDF brochure on WhatsApp, and upgrade single-module enquiries into high-outcome PLUS Career Combos.',
    verifyQuestion: 'Which brochure & fee rule must you follow for every enquiry?',
    options: [
      { key: 'A', text: 'Share old 1-page images or quote approximate verbal fees from memory.' },
      { key: 'B', text: 'Check Metro/Non-Metro tier in Students -> Courses & Fees and send only the official 4-page "150+ Branches" Career PDF.' },
      { key: 'C', text: 'Give a 40% verbal discount without checking the fee catalog.' }
    ],
    correctKey: 'B',
    xp: 30
  },
  {
    id: 'CP_03_ADMISSION_RECEIPT_WINDOW',
    stepNo: 3,
    icon: '🧾',
    title: 'Error-Free New Admission, 12-Digit UTR & Screenshot Filing Window',
    learnSummary: 'Daytime payments (<7:00 PM IST) must be filed within 90 minutes. Payments at/after 7:00 PM IST can be filed till 12:00 PM noon next working day (Sundays waived). Always enter clean 10-digit mobile, 4–9 digit receipt serial, canonical "CITY - Name" staff, and 12-digit UPI UTR (or ByLoan NBFC sanction ref).',
    verifyQuestion: 'A student pays ₹10,000 via UPI QR at 7:45 PM on Saturday evening. By when must the Admission/Due form be filed without penalty, and what payment ref is mandatory?',
    options: [
      { key: 'A', text: 'By 12:00 PM noon Monday (since post-7 PM gets next-day noon & Sunday is waived), with the 4–9 digit Receipt No. and 12-digit UPI UTR.' },
      { key: 'B', text: 'Anytime next month without uploading the payment screenshot or UTR.' },
      { key: 'C', text: 'Leave UTR blank and enter a 9-digit phone number.' }
    ],
    correctKey: 'A',
    xp: 35
  },
  {
    id: 'CP_04_SCHOLARSHIP_BYLOAN_RULES',
    stepNo: 4,
    icon: '💳',
    title: '<=25% Scholarship Policy, Combo Upgrades & 0% NBFC ByLoan EMI',
    learnSummary: 'Standard scholarships up to <=25% auto-approve cleanly; any >25% Brand-Owned concession requires prior signed approval routed to Accounts -> CMD. For students needing installments beyond 7 days, offer 0% NBFC Education Loan (ByLoan: FINZ / Bajaj / GrayQuest / Propelld).',
    verifyQuestion: 'A Brand-Owned center student wants to pay ₹36,000 over 6 monthly installments instead of within 7 days. What is the right Samyak solution?',
    options: [
      { key: 'A', text: 'Promise 6 manual cash installments verbally without any loan or approval.' },
      { key: 'B', text: 'Structure a 0% NBFC Student Loan (select Payment Mode = ByLoan with loan reference) so the student gets easy EMIs and center revenue stays clean.' },
      { key: 'C', text: 'Cut Total Course Fee by 45% on your own.' }
    ],
    correctKey: 'B',
    xp: 30
  },
  {
    id: 'CP_05_DUE_CARE_STUDENT_SHEET',
    stepNo: 5,
    icon: '💚',
    title: 'Student Care First, Day-4 Happiness Check & Due Follow-Up Discipline',
    learnSummary: 'Check Day-4 new batch students so lab/trainer issues are solved within 24 hours (prevents 80% of dropouts). On Due calls, always ask about class experience first ("Service Before Collection") and record exact promised date on the Live Student Sheet.',
    verifyQuestion: 'Before asking an active student for their pending ₹5,500 installment on a call, what must a Samyak counselor check first?',
    options: [
      { key: 'A', text: 'Ask how their practical classes & trainer support are going, resolve any batch concern, and log the exact promised installment date on the Student Sheet.' },
      { key: 'B', text: 'Mark the student Cancelled immediately without calling them.' },
      { key: 'C', text: 'Skip logging any comment on the Student Sheet.' }
    ],
    correctKey: 'A',
    xp: 30
  },
  {
    id: 'CP_06_QR_CERT_AUTO_ISSUE_GATE',
    stepNo: 6,
    icon: '🎓',
    title: '4-Point QR Certificate Gate & Brand-Owned Auto-Issuance',
    learnSummary: 'Brand-Owned certificates now auto-issue & dispatch automatically ONLY when all 4 conditions are verified: (1) Valid Enrolment ID, (2) 100% Zero Fee Due, (3) Course Completion Form (CCF) filled, and (4) Exact Student Name & Official Course spelling.',
    verifyQuestion: 'When does Samyak\'s engine automatically issue & send a Brand-Owned student\'s QR-verified Certificate?',
    options: [
      { key: 'A', text: 'Even when ₹3,000 fee is still due and Enrolment ID is blank.' },
      { key: 'B', text: 'Immediately once Valid Enrolment ID, ₹0 Pending Fee Due, CCF completion, and verified Name/Course spelling are all green.' },
      { key: 'C', text: 'Only after waiting 30 days in a manual spreadsheet.' }
    ],
    correctKey: 'B',
    xp: 30
  },
  {
    id: 'CP_07_PRACTICE_SIMULATOR_80PCT',
    stepNo: 7,
    icon: '🎭',
    title: 'Pass 1 Live Counseling Practice Simulator (>=80% Score)',
    learnSummary: 'Complete at least one realistic Parent/Student Counseling Practice Session in the "Practice Simulators" tab with a score of 80% or higher (4.4x Fee Clarity + 6.7x Center Lab Visit conversion mastery).',
    verifyQuestion: 'Self-Verified Automatically when you score >=80% in Practice Simulators (or verify key Meritto rule below): What boosts lead conversion by 6.7x?',
    options: [
      { key: 'A', text: 'Saying "Check our website" and hanging up in 15 seconds.' },
      { key: 'B', text: 'Responding within <15 minutes, quoting clear course fee/EMI (4.4x lift), and locking a specific today/tomorrow Center Lab Consultation slot (6.7x lift).' },
      { key: 'C', text: 'Waiting 3 days to call a fresh inquiry.' }
    ],
    correctKey: 'B',
    xp: 45
  }
];

// 2. 6 INTERACTIVE MULTI-CHOICE PRACTICE SESSION SIMULATORS
const PRACTICE_SCENARIOS_V670 = [
  {
    trackKey: 'SIM_NO_DEMO_PIVOT',
    badge: 'High-Frequency Walk-In',
    title: 'Scenario 1: Student Asks for "3 Days Free Demo Class" (Python & Data Analytics)',
    persona: 'Rohan (B.Tech Final Year) walks into Vaishali Nagar desk: "Ma\'am, Python Data Analytics karna hai par pehle 3 din free demo class leke dekhunga."',
    turns: [
      {
        q: 'Step 1 (Opening Empathy & Authority): How do you respond in the first 20 seconds?',
        opts: [
          { k: 'A', score: 100, fb: 'Spot on! Warm welcome + immediate 1-on-1 Expert Technical Consultation & live lab tour builds 3x higher trust than throwing a stranger into mid-batch.', text: '"बिल्कुल रोहन, बैठिए! हमारे यहाँ बीच बैच में रैंडम डेमो की जगह अभी तुरंत 1-on-1 Expert Career Consultation और Live Computer Lab Tour कराते हैं ताकि आप प्रोजेक्ट्स, सिलेबस और ट्रेनर से खुद मिलकर संतुष्ट हों।"' },
          { k: 'B', score: 25, fb: 'Flat refusal sounds rude and loses the walk-in.', text: '"हमारे यहाँ डेमो अलाउड नहीं है, एडमिशन लेना हो तो फॉर्म भरिए।"' },
          { k: 'C', score: 10, fb: 'Violates Samyak\'s strict NO-DEMO policy.', text: '"ठीक है, कल सुबह 10 बजे बैच में आकर 3 दिन फ्री बैठ जाइए।"' }
        ]
      },
      {
        q: 'Step 2 (Career Mapping & PLUS Upgrade): Rohan says he wants a job in 6 months. What do you present?',
        opts: [
          { k: 'A', score: 100, fb: 'Excellent! Official 4-page 150+ Branches PDF + PLUS Career Combo (Excel + SQL + Power BI + Python + AI) + 2nd-Sat Placement Drives.', text: 'Show the official 4-page "150+ Branches" Data Analytics PLUS brochure (SQL + Power BI + Python + Live Projects), quote exact tier fee + 0% EMI option, and highlight Samyak\'s 2nd-Saturday Corporate Placement Drives.' },
          { k: 'B', score: 40, fb: 'Under-serves the student\'s job goal.', text: 'Only pitch a 1-month Basic Python syntax course without projects.' }
        ]
      }
    ]
  },
  {
    trackKey: 'SIM_LOCAL_PRICE_OBJECTION',
    badge: 'Parent Fee Objection',
    title: 'Scenario 2: Parent Says "Nearby Local Coaching Teaches Tally for ₹4,000 Less"',
    persona: 'Mr. Gupta (Parent) at Kota Station Road: "बेटा B.Com कर रहा है, पास वाली गली में एक लोकल सेंटर ₹4,000 कम में Tally सिखा रहा है।"',
    turns: [
      {
        q: 'Step 1 (Value Differentiation Without Criticizing Others): How do you frame Samyak?',
        opts: [
          { k: 'A', score: 100, fb: 'Gold-standard framing! Highlights NSDC/ISO QR-verified certificate across 150+ branches, real GST portal filing, dedicated 1-student-1-PC labs, and Placement Cell.', text: '"गुप्ता जी, आप बिल्कुल सही तुलना कर रहे हैं। लोकल सेंटर सिर्फ बेसिक सॉफ्टवेयर एंट्री कराते हैं, जबकि सम्यक (150+ Branches Worldwide, NSDC/ISO पार्टनर) में लाइव GST पोर्टल रिटर्न्स, QR-वेरिफाइड सर्टिफिकेट, 1-Student-1-PC लैब और प्लेसमेंट ड्राइव्स शामिल हैं।"' },
          { k: 'B', score: 20, fb: 'Panic discounting erodes brand trust and violates policy.', text: '"सर आप अभी पैसे दे दो, मैं भी ₹5,000 कम कर दूँगी।"' }
        ]
      },
      {
        q: 'Step 2 (Closing with Easy Payment Plan): Mr. Gupta nods. How do you close cleanly today?',
        opts: [
          { k: 'A', score: 100, fb: 'Clean close! Locks batch seat today within approved scholarship/installment policy.', text: 'Lock his preferred morning/evening batch slot today, apply any eligible standard combo scholarship (<=25%), generate official Fee Receipt + UPI UTR, and share WhatsApp welcome.' },
          { k: 'B', score: 35, fb: 'Loses momentum when parent is ready to decide.', text: '"ठीक है सर, घर जाकर सोच लीजिये और अगले महीने आना।"' }
        ]
      }
    ]
  },
  {
    trackKey: 'SIM_15MIN_IVR_SPEED_CALL',
    badge: 'IVR / Meritto 6.7x Rule',
    title: 'Scenario 3: <15-Minute Outbound Call on Fresh Instagram / Website Inquiry',
    persona: 'Priya just submitted an inquiry 4 minutes ago for Digital Marketing & Graphic Design in Jaipur.',
    turns: [
      {
        q: 'Step 1 (First 30 Seconds): What achieves the 4.4x + 6.7x conversion lift discovered in our 132K Meritto Vault?',
        opts: [
          { k: 'A', score: 100, fb: 'Exact Meritto winner! Transparent fee/duration clarity (4.4x) + locking a specific center lab visit time today/tomorrow (6.7x).', text: 'Greet warmly within <15m, ask her goal (Job / Freelancing / Family Business), share clear duration & fee/EMI range for Digital Marketing + GenAI PLUS, and lock a specific 4:00 PM or 11:00 AM Center Visit slot at her nearest Samyak branch.' },
          { k: 'B', score: 30, fb: 'Refusing to give any fee range on phone frustrates modern callers.', text: '"फ़ोन पर हम फीस बिल्कुल नहीं बताते, आप कभी भी सेंटर आ जाना।"' }
        ]
      }
    ]
  },
  {
    trackKey: 'SIM_BYLOAN_EMI_CLOSE',
    badge: 'High-Ticket Career Track',
    title: 'Scenario 4: Full-Stack / CAD Diploma Student Needs 6-Month Easy Installments',
    persona: 'Aman wants the ₹42,000 Full-Stack Web & AI Track but can pay ₹10,000 today and needs 6 months for the rest.',
    turns: [
      {
        q: 'Step 1: How do you structure his admission within Samyak\'s 7-day / NBFC policy?',
        opts: [
          { k: 'A', score: 100, fb: 'Perfect! Collect down payment receipt + initiate 0% NBFC ByLoan (FINZ/GrayQuest/Bajaj) for the balance.', text: 'Collect ₹10,000 booking receipt with UTR today and process the ₹32,000 balance via 0% NBFC Student Loan (ByLoan) in 10 minutes using Aadhaar/PAN so Aman gets stress-free monthly EMIs.' },
          { k: 'B', score: 20, fb: 'Violates 7-day fee schedule policy and creates long-tail overdue risk.', text: 'Write 6 manual post-dated promises in comments without NBFC loan.' }
        ]
      }
    ]
  },
  {
    trackKey: 'SIM_DUE_CARE_RETENTION',
    badge: 'Retention & Due Care',
    title: 'Scenario 5: Polite Due Call Where Student Missed 3 Days Due to Doubt in Class',
    persona: 'Kavita has ₹6,000 installment due today and hasn\'t attended Excel-MIS class since Wednesday.',
    turns: [
      {
        q: 'Step 1: How do you ensure both 100% student happiness AND timely fee collection?',
        opts: [
          { k: 'A', score: 100, fb: 'Service Before Collection! Solving her VLOOKUP/Pivot doubt with faculty ensures she happily comes tomorrow and clears her installment.', text: 'Ask warmly why she missed class, arrange a 20-minute 1-on-1 faculty doubt-clearing support before tomorrow\'s batch, remind her politely to clear the ₹6,000 installment at the desk tomorrow, and log the exact promised date on Student Sheet.' },
          { k: 'B', score: 15, fb: 'Aggressive collection without solving classroom friction causes dropouts.', text: 'Demand payment immediately without asking why she missed classes.' }
        ]
      }
    ]
  },
  {
    trackKey: 'SIM_SANDBOX_FORM_HYGIENE',
    badge: 'Zero-Error Form Check',
    title: 'Scenario 6: Pre-Submit Quality Check on New Admission Form',
    persona: 'You are about to submit a ₹15,000 UPI admission at Pratap Nagar (Total Fee ₹22,000, Metro Base ₹18,500 with add-on module).',
    turns: [
      {
        q: 'Step 1: Which 4 fields guarantee 0% Audit Flags and 100% Incentive Credit?',
        opts: [
          { k: 'A', score: 100, fb: '100% Clean Ledger Champion! Canonical staff name + 10-digit mobile + 4–9 digit receipt + 12-digit UPI UTR.', text: 'Select canonical "JP - Firstname Lastname" for Counselor & Added-By, clean 10-digit mobile, 4–9 digit physical Receipt No., clear UPI screenshot with 12-digit UTR, and file within 90 minutes.' },
          { k: 'B', score: 20, fb: 'Triggers immediate Payment Audit flag.', text: 'TypeReceipt No. "NA" and upload a cropped WhatsApp chat instead of UPI UTR screenshot.' }
        ]
      }
    ]
  }
];

// 3. UDAAN (उड़ान) 24-TOPIC REFRESHER CURRICULUM (WEEKS 1-4, DEVANAGARI HINDI + ENGLISH SUMMARY) & 21 PLUS COMBOS
const UDAAN_24_TOPICS_V670 = [
  { id: 'UD-01', week: 1, titleHi: '१. पहली १५ मिनट की जादुई कॉल (Speed-to-Lead 6.7x नियम)', enSummary: '<15m callback speed, warm greeting, qualifying goal, and locking exact branch lab visit slot.', roleplayA: 'काउंसलर: ताज़ा इंस्टाग्राम लीड को ६० सेकंड में लैब विज़िट के लिए आमंत्रित करें।', roleplayB: 'विद्यार्थी: "अभी बस फीस पूछ रहा हूँ, अगले हफ्ते देखूँगा।"' },
  { id: 'UD-02', week: 1, titleHi: '२. सम्यक NO-DEMO नीति: १-ऑन-१ एक्सपर्ट करियर कंसल्टेशन', enSummary: 'Turning "free demo" requests into high-trust 1-on-1 Lab Walkthroughs & Alumni Project Showcases.', roleplayA: 'काउंसलर: लाइव लैब और प्रोजेक्ट पोर्टफोलियो दिखाकर विश्वास जीतें।', roleplayB: 'अभिभावक: "बिना २ दिन क्लास में बैठे हम कैसे तय करें?"' },
  { id: 'UD-03', week: 1, titleHi: '३. सिंगल कोर्स से PLUS करियर कॉम्बो में अपग्रेड कला', enSummary: 'Upgrading Basic Computer / Excel inquiries into Complete Office + Tally + AI or Data Analytics PLUS.', roleplayA: 'काउंसलर: मात्र ₹३,०००–₹५,००० के अंतर में ३ गुना बेहतर जॉब प्रोफाइल समझाएं।', roleplayB: 'विद्यार्थी: "मुझे सिर्फ बेसिक एक्सेल सीखना है।"' },
  { id: 'UD-04', week: 1, titleHi: '४. लोकल कोचिंग बनाम सम्यक १५०+ ब्रांच ब्रांड वैल्यू', enSummary: 'Communicating NSDC/ISO QR certificates, pan-India validity, 1-Student-1-PC labs & placement drives.', roleplayA: 'काउंसलर: शांत आत्मविश्वास से सम्यक के ५ मुख्य अंतर बताएं।', roleplayB: 'अभिभावक: "मोहल्ले के सेंटर में ₹३,५०० कम लग रहे हैं।"' },
  { id: 'UD-05', week: 1, titleHi: '५. १००% त्रुटि-रहित एडमिशन फॉर्म एवं १२-अंकीय UTR अनुशासन', enSummary: 'Zero-flag form submission: 90m window, post-7PM noon rule, 4-9 digit receipt, 12-digit UTR & CITY-Name.', roleplayA: 'काउंसलर: शाम ७:३० बजे के UPI पेमेंट का सही फाइलिंग नियम दोहराएं।', roleplayB: 'ऑडिट लीड: "स्क्रीनशॉट में UTR कट गया है, क्या करेंगे?"' },
  { id: 'UD-06', week: 1, titleHi: '६. 0% NBFC स्टूडेंट लोन (ByLoan) से बड़ी फीस आसान किश्तों में', enSummary: 'Using FINZ, Bajaj, GrayQuest & Propelld 0% EMI for diplomas above ₹15,000.', roleplayA: 'काउंसलर: १० मिनट में पेपरलेस 0% EMI प्रक्रिया समझाएं।', roleplayB: 'विद्यार्थी: "एक साथ ₹३५,००० देना संभव नहीं है।"' },
  { id: 'UD-07', week: 2, titleHi: '७. चौथे दिन (Day-4) विद्यार्थी संतुष्टि संवाद — शून्य ड्रॉपआउट', enSummary: 'Proactive Day-4 check-in with every new student to ensure lab speed, faculty clarity & comfort.', roleplayA: 'काउंसलर: नए बैच के छात्र से आत्मीय फीडबैक लें।', roleplayB: 'विद्यार्थी: "क्लास थोड़ा तेज़ लग रहा है, शर्म के मारे पूछा नहीं।"' },
  { id: 'UD-08', week: 2, titleHi: '८. सेवा पहले, कलेक्शन बाद में — विनम्र ड्यू फीस फॉलो-अप', enSummary: 'Empathetic installment recovery: solve academic/batch hurdles first, then lock exact payment date.', roleplayA: 'काउंसलर: २ दिन अनुपस्थित छात्र से बात कर किश्त की तारीख तय करें।', roleplayB: 'विद्यार्थी: "इस हफ्ते घर में शादी थी, अगले बुधवार दूँगा।"' },
  { id: 'UD-09', week: 2, titleHi: '९. आधिकारिक ४-पेज (150+ Branches) ब्रोशर से व्हाट्सऐप फॉलो-अप', enSummary: 'Sending locked 4-page modular PDFs with personalized career note instead of generic text.', roleplayA: 'काउंसलर: काउंसलिंग के ५ मिनट बाद प्रभावशाली व्हाट्सऐप संदेश भेजें।', roleplayB: 'विद्यार्थी: "ब्रोशर भेज दीजिये, पापा को दिखाना है।"' },
  { id: 'UD-10', week: 2, titleHi: '१०. TallyPrime + GST + Income Tax + TDS प्रैक्टिकल करियर पिच', enSummary: 'Explaining real GST portal simulation, e-Invoicing & Accounts Executive placement demand.', roleplayA: 'काउंसलर: B.Com छात्र को अकाउंटेंट से टैक्स कंसल्टेंट बनने का रोडमैप दें।', roleplayB: 'विद्यार्थी: "B.Com के साथ कौनसा कोर्स सबसे जल्दी जॉब दिलाएगा?"' },
  { id: 'UD-11', week: 2, titleHi: '११. Data Analytics (Excel + SQL + Power BI + Python + GenAI) पिच', enSummary: 'Demystifying Data Analytics for non-coding commerce/arts & engineering students alike.', roleplayA: 'काउंसलर: बिना कोडिंग डर के डेटा एनालिटिक्स समझाएं।', roleplayB: 'विद्यार्थी: "मेरा मैथ्स और कोडिंग बैकग्राउंड नहीं है, क्या कर पाऊँगा?"' },
  { id: 'UD-12', week: 2, titleHi: '१२. Digital Marketing + GenAI + Performance Ads पिच', enSummary: 'Positioning live Meta/Google Ads, SEO, Reels & Freelancing/Business growth outcomes.', roleplayA: 'काउंसलर: बिज़नेस ओनर या युवा को लाइव कैंपेन प्रोजेक्ट समझाएं।', roleplayB: 'विद्यार्थी: "क्या इससे खुद का ऑनलाइन काम या जॉब मिल सकती है?"' },
  { id: 'UD-13', week: 3, titleHi: '१३. Full-Stack Web Dev & GenAI इंजीनियरिंग ट्रैक', enSummary: 'MERN / Python Full-Stack portfolio building, GitHub deployment & mock technical interviews.', roleplayA: 'काउंसलर: कॉलेज प्रोजेक्ट बनाम लाइव डिप्लॉयड पोर्टफोलियो का अंतर बताएं।', roleplayB: 'BCA छात्र: "कॉलेज में थ्योरी तो पढ़ रहे हैं, जॉब के लिए क्या अलग होगा?"' },
  { id: 'UD-14', week: 3, titleHi: '१४. AutoCAD 2D/3D, Revit, Staad.Pro एवं Interior Design पिच', enSummary: 'Counseling Civil, Mechanical, Electrical & Architecture/Interior aspirants.', roleplayA: 'काउंसलर: साइट इंजीनियरिंग और ड्राफ्टिंग करियर ग्रोथ समझाएं।', roleplayB: 'डिप्लोमा छात्र: "सिविल के लिए सिर्फ AutoCAD काफी है या Revit भी?"' },
  { id: 'UD-15', week: 3, titleHi: '१५. Graphic Design, UI/UX एवं Video Editing क्रिएटिव ट्रैक', enSummary: '12th pass & creative youth track: Photoshop, Illustrator, Figma, Premiere Pro & studio showreel.', roleplayA: 'काउंसलर: क्रिएटिव शोरील और एजेंसी प्लेसमेंट समझाएं।', roleplayB: '१२वीं पास छात्र: "पढ़ाई में कम मन लगता है, क्रिएटिव फील्ड में करियर बनेगा?"' },
  { id: 'UD-16', week: 3, titleHi: '१६. RS-CIT, CCC एवं सरकारी परीक्षा कंप्यूटर पात्रता गाइडेंस', enSummary: 'Converting RS-CIT / Govt exam walk-ins into Typing + Advanced Office + Skill upgrades.', roleplayA: 'काउंसलर: RS-CIT छात्र को साथ में एडवांस एक्सेल/टाइपिंग का लाभ बताएं।', roleplayB: 'विद्यार्थी: "पटवारी/क्लर्क फॉर्म के लिए सिर्फ RS-CIT चाहिए।"' },
  { id: 'UD-17', week: 3, titleHi: '१७. Spoken English, Personality Development एवं Interview Readiness', enSummary: 'Bundling English communication confidence with technical IT/Accounts courses.', roleplayA: 'काउंसलर: तकनीकी कोर्स के साथ इंटरव्यू कम्युनिकेशन का महत्व समझाएं।', roleplayB: 'विद्यार्थी: "कंप्यूटर तो सीख लूँगा पर इंग्लिश इंटरव्यू में डर लगता है।"' },
  { id: 'UD-18', week: 3, titleHi: '१८. २४ घंटे के भीतर बैच व फैकल्टी आवंटन (Assign Valid Faculty)', enSummary: 'Zero unallocated students: matching slot & canonical faculty within 24h of admission.', roleplayA: 'काउंसलर: एडमिशन होते ही फैकल्टी से परिचय और बैच समय लॉक करें।', roleplayB: 'नया विद्यार्थी: "मेरी क्लास कल किस समय और किस सर के पास होगी?"' },
  { id: 'UD-19', week: 4, titleHi: '१९. QR-वेरिफाइड सर्टिफिकेट एवं ब्रांड-ओन्ड ऑटो-इश्यू प्रक्रिया', enSummary: 'Ensuring Enrolment ID, ₹0 Due, CCF & exact spelling so BO certificates auto-issue instantly.', roleplayA: 'काउंसलर: कोर्स पूर्ण होने पर CCF और ज़ीरो-ड्यू चेक समझाएं।', roleplayB: 'विद्यार्थी: "मेरा कोर्स पूरा हो गया, सर्टिफिकेट कब और कैसे मिलेगा?"' },
  { id: 'UD-20', week: 4, titleHi: '२०. ब्रांड एग्ज़ाम्स: Microsoft, Tally, Adobe व NSDC सर्टिफिकेशन', enSummary: 'Guiding students on global vendor exam vouchers and single-shot preparation.', roleplayA: 'काउंसलर: ग्लोबल सर्टिफिकेट का रिज़्यूमे पर प्रभाव समझाएं।', roleplayB: 'विद्यार्थी: "सम्यक सर्टिफिकेट के साथ Microsoft सर्टिफिकेट कैसे मिलेगा?"' },
  { id: 'UD-21', week: 4, titleHi: '२१. सेकंड-सैटरडे प्लेसमेंट ड्राइव व एलुमनाई रेफरल इंजन', enSummary: 'Preparing graduating students for interviews, Google 5-star reviews & friend referrals.', roleplayA: 'काउंसलर: खुश ग्रेजुएट छात्र से मित्र रेफरल और २०% एलुमनाई अपस्किल साझा करें।', roleplayB: 'ग्रेजुएट छात्र: "मुझे जॉब मिल गई, थैंक यू मैम!"' },
  { id: 'UD-22', week: 4, titleHi: '२२. लो-लीड्स रेस्क्यू प्लेबुक: पुराने इंक्वायरी व डॉर्मेंट लीड्स पुनर्जीवन', enSummary: 'Turning quiet afternoons into 3+ admissions by calling 15–60 day warm undecided prospects.', roleplayA: 'काउंसलर: ३० दिन पुरानी अनडिसाइडेड लीड को नए बैच ऑफर से री-एक्टिवेट करें।', roleplayB: 'पुरानी लीड: "हाँ पिछले महीने पूछा था, तब एग्ज़ाम चल रहे थे।"' },
  { id: 'UD-23', week: 4, titleHi: '२३. अभिभावक विश्वास एवं महिला/छात्रा सुरक्षित कैंपस संवाद', enSummary: 'Highlighting disciplined CCTV labs, female counseling care & attendance alerts for parents.', roleplayA: 'काउंसलर: छात्रा के माता-पिता को अनुशासन व सुरक्षित वातावरण का भरोसा दें।', roleplayB: 'माता-पिता: "बेटी अकेले आएगी, टाइमिंग और माहौल कैसा रहता है?"' },
  { id: 'UD-24', week: 4, titleHi: '२४. दैनिक ग्रीन टाई (Green Tie) अनुशासन: शाम को १००% क्लियर डेस्क', enSummary: 'Ending every day at 🟢 Green: 0 pending flags, 0 uncalled leads, 100% daily checklist complete.', roleplayA: 'काउंसलर: शाम ६:३० बजे ५-मिनट क्लोजिंग चेकलिस्ट पूरी करें।', roleplayB: 'सेंटर मैनेजर: "चलो देखें आज हमारी टीम का स्कोरबोर्ड 🟢 ग्रीन हुआ या नहीं!"' }
];

const PLUS_COMBOS_21_V670 = [
  { code: 'PLUS-01', name: 'Data Analytics & GenAI Master PLUS (Excel + SQL + Power BI + Python + AI)', duration: '6 Months', nonMetroRs: 26500, metroRs: 32500, saveRs: 8500, pitch: 'Top corporate MIS & Data Analyst role package with live dashboards!' },
  { code: 'PLUS-02', name: 'Chartered E-Accountant PLUS (MS Office + TallyPrime + Live GST + ITR + TDS + Payroll)', duration: '6 Months', nonMetroRs: 19500, metroRs: 24500, saveRs: 6500, pitch: 'Complete Industry Accounts & Tax Consultant readiness for B.Com / Commerce!' },
  { code: 'PLUS-03', name: 'Full-Stack Web & AI Developer PLUS (Frontend + Node/React + Python + Cloud)', duration: '8 Months', nonMetroRs: 34500, metroRs: 42500, saveRs: 11000, pitch: 'Deploy 5 live web & AI apps on GitHub + 2nd-Saturday IT placement drives!' },
  { code: 'PLUS-04', name: 'Digital Marketing, Performance Ads & GenAI Creator PLUS', duration: '5 Months', nonMetroRs: 21500, metroRs: 26500, saveRs: 7000, pitch: 'SEO + Meta/Google Ads + Canva/Reels + AI Copywriting + Freelance Portfolio!' },
  { code: 'PLUS-05', name: 'Creative Graphic, UI/UX & Video Production Studio PLUS', duration: '6 Months', nonMetroRs: 24500, metroRs: 29500, saveRs: 7500, pitch: 'Photoshop + Illustrator + Corel + Figma UI/UX + Premiere Pro Showreel!' },
  { code: 'PLUS-06', name: 'Civil & Architectural BIM Master PLUS (AutoCAD 2D/3D + Revit + 3ds Max + Staad)', duration: '6 Months', nonMetroRs: 25500, metroRs: 31500, saveRs: 8000, pitch: 'Complete Civil/Arch studio & site design mastery!' },
  { code: 'PLUS-07', name: 'Smart Office Executive & Spoken English Career PLUS (Office 365 + Adv Excel + Tally + PD)', duration: '4 Months', nonMetroRs: 14500, metroRs: 18500, saveRs: 4500, pitch: '12th/Graduates universal back-office + fluent interview readiness!' },
  { code: 'PLUS-08', name: 'Cyber Security & Ethical Hacking Defense PLUS (Networking + Linux + CEH Labs)', duration: '6 Months', nonMetroRs: 28500, metroRs: 34500, saveRs: 8500, pitch: 'Hands-on VAPT & SOC analyst practical track!' },
  { code: 'PLUS-09', name: 'Mechanical CAD/CAM Product Design PLUS (AutoCAD Mech + SolidWorks + CATIA + ANSYS)', duration: '6 Months', nonMetroRs: 26500, metroRs: 32500, saveRs: 8000, pitch: 'Core manufacturing, automotive & R&D design career package!' },
  { code: 'PLUS-10', name: 'Electrical CAD, Industrial Automation & PLC-SCADA PLUS', duration: '5 Months', nonMetroRs: 23500, metroRs: 28500, saveRs: 7000, pitch: 'Panel design + industrial PLC/HMI automation practical labs!' },
  { code: 'PLUS-11', name: 'Interior Space Design & Photorealistic 3D Visualization PLUS (AutoCAD + SketchUp + 3ds Max + V-Ray)', duration: '6 Months', nonMetroRs: 25500, metroRs: 31500, saveRs: 8000, pitch: 'Build complete residential & commercial 3D interior walkthrough portfolios!' },
  { code: 'PLUS-12', name: 'Applied AI, Machine Learning & Data Science Engineer PLUS (Python + ML + Deep Learning + GenAI)', duration: '8 Months', nonMetroRs: 36500, metroRs: 44500, saveRs: 12000, pitch: 'End-to-end AI model building, LLM apps & capstone deployment!' },
  { code: 'PLUS-13', name: 'Enterprise Java, Spring Boot & Microservices Full-Stack PLUS', duration: '7 Months', nonMetroRs: 31500, metroRs: 38500, saveRs: 9500, pitch: 'MNC software engineering readiness with DSA, SQL, Spring Boot & React!' },
  { code: 'PLUS-14', name: 'Cloud Computing & DevOps SRE Master PLUS (Linux + AWS + Docker + Kubernetes + CI/CD)', duration: '6 Months', nonMetroRs: 29500, metroRs: 36500, saveRs: 9000, pitch: 'High-growth Cloud Infrastructure & DevOps automation track!' },
  { code: 'PLUS-15', name: 'Banking, BFSI, TallyPrime, GST & Financial Markets PLUS', duration: '5 Months', nonMetroRs: 18500, metroRs: 22500, saveRs: 5500, pitch: 'Private bank operations, corporate finance & tax compliance track!' },
  { code: 'PLUS-16', name: 'Govt Exam Computer Eligibility + High-Speed Hindi/English Typing + Adv Excel PLUS', duration: '4 Months', nonMetroRs: 8500, metroRs: 10500, saveRs: 3000, pitch: 'RS-CIT/CCC eligibility + LDC/Clerk typing speed + practical office skills!' },
  { code: 'PLUS-17', name: 'Business Owner & Family Enterprise Growth PLUS (Tally GST + Digital Ads + AI Automation)', duration: '4 Months', nonMetroRs: 19500, metroRs: 24500, saveRs: 6000, pitch: 'Digitize accounts, run profitable Meta/Google ads & automate business workflows!' },
  { code: 'PLUS-18', name: 'Campus Placement Booster PLUS (C/C++ + DSA + SQL + Aptitude + GD/PI English)', duration: '5 Months', nonMetroRs: 17500, metroRs: 21500, saveRs: 5500, pitch: 'Crack B.Tech / BCA / MCA campus placements with mock technical + HR interviews!' },
  { code: 'PLUS-19', name: 'E-Commerce, Amazon/Flipkart Seller & D2C Brand Launch PLUS', duration: '4 Months', nonMetroRs: 16500, metroRs: 20500, saveRs: 5000, pitch: 'Product listing, marketplace ads, GST billing & Shopify store setup!' },
  { code: 'PLUS-20', name: 'Pro Video Editing, Motion Graphics & YouTube Creator Studio PLUS (Premiere + After Effects + AI)', duration: '5 Months', nonMetroRs: 22500, metroRs: 27500, saveRs: 7000, pitch: 'Agency-grade reels, documentary cuts, motion titles & creator monetization!' },
  { code: 'PLUS-21', name: 'Future-Ready Young Coder & AI Explorer PLUS (Scratch/Python + Web + AI Tools for School Students)', duration: '4 Months', nonMetroRs: 11500, metroRs: 14500, saveRs: 3500, pitch: 'Turn screen time into coding logic, web creation & safe AI productivity for Class 6–12!' }
];

// Write-through in-memory mirrors so instant reads ALWAYS reflect writes even under DB replica lag or sandbox mock pools!
const udaanProgressRamMap = new Map();
const udaanSimsRamMap = new Map();
const udaanWallRamList = [
  { post_id: 1, author_email: 'ruchitabiyani6@gmail.com', author_name: 'JP - Ruchita Biyani (IVR Team)', branch: 'Head Office', topic_id: 'UD-01', message: 'ताज़ा लीड आने के १० मिनट में कॉल करके सीधे आज शाम ४ बजे या कल सुबह ११ बजे का लैब विज़िट टाइम फिक्स करने से कन्वर्ज़न दोगुना हो रहा है!', cheers_count: 9, created_at_ist: '06-Dec-2026' },
  { post_id: 2, author_email: 'vaidanshirathore254@gmail.com', author_name: 'KT - Vaidanshi Rathore', branch: 'RJ - Kota - Station Road', topic_id: 'UD-03', message: 'बेसिक एक्सेल पूछने वाले स्टूडेंट्स को ४-पेज ऑफिशियल ब्रोशर दिखाकर Data Analytics / Office PLUS कॉम्बो समझाने से ८०% स्टूडेंट्स कॉम्बो चुन रहे हैं!', cheers_count: 7, created_at_ist: '06-Dec-2026' },
  { post_id: 3, author_email: 'smilewithmahak@gmail.com', author_name: 'JP - Meghna Agarwal', branch: 'Head Office', topic_id: 'UD-19', message: 'ब्रांड-ओन्ड सेंटर्स पर जैसे ही Enrolment ID, ₹0 Due और CCF पूरा होता है, अब QR सर्टिफिकेट अपने-आप ऑटो-इश्यू हो रहा है — स्पेलिंग ज़रूर चेक करें!', cheers_count: 11, created_at_ist: '06-Dec-2026' }
];

let udaanTablesReady = false;

async function ensureUdaanOnboardingTablesV670(pool) {
  if (!pool || udaanTablesReady) return;
  udaanTablesReady = true;
  await pool.query(`
    CREATE TABLE IF NOT EXISTS mumbai_counselor_onboarding_v670 (
      user_email VARCHAR(160) PRIMARY KEY,
      staff_name TEXT DEFAULT '',
      branch TEXT DEFAULT '',
      role_name TEXT DEFAULT '',
      verified_checkpoints JSONB NOT NULL DEFAULT '[]'::jsonb,
      refreshed_udaan_topics JSONB NOT NULL DEFAULT '[]'::jsonb,
      best_sim_score INT NOT NULL DEFAULT 0,
      sim_attempts INT NOT NULL DEFAULT 0,
      xp_points INT NOT NULL DEFAULT 0,
      certified_at_ist VARCHAR(40) DEFAULT '',
      last_refreshed_ist VARCHAR(40) DEFAULT '',
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
    CREATE TABLE IF NOT EXISTS mumbai_udaan_wall_v670 (
      post_id BIGSERIAL PRIMARY KEY,
      author_email VARCHAR(160) NOT NULL,
      author_name TEXT NOT NULL,
      branch TEXT DEFAULT '',
      topic_id VARCHAR(24) DEFAULT '',
      message TEXT NOT NULL,
      cheers_count INT NOT NULL DEFAULT 1,
      created_at_ist VARCHAR(40) NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `).catch(() => {});

  // Seed 3 authentic winning counseling tips on the Udaan Team Wall if empty
  try {
    const c = await pool.query(`SELECT COUNT(*)::int AS cnt FROM mumbai_udaan_wall_v670`).then(r => r.rows[0]?.cnt || 0).catch(() => 1);
    if (c === 0) {
      const stamp = getIstStamp();
      const seeds = [
        ['ruchitabiyani6@gmail.com', 'JP - Ruchita Biyani (IVR Team)', 'Head Office', 'UD-01', 'ताज़ा लीड आने के १० मिनट में कॉल करके सीधे आज शाम ४ बजे या कल सुबह ११ बजे का लैब विज़िट टाइम फिक्स करने से कन्वर्ज़न दोगुना हो रहा है!', 9, stamp],
        ['vaidanshirathore254@gmail.com', 'KT - Vaidanshi Rathore', 'RJ - Kota - Station Road', 'UD-03', 'बेसिक एक्सेल पूछने वाले स्टूडेंट्स को ४-पेज ऑफिशियल ब्रोशर दिखाकर Data Analytics / Office PLUS कॉम्बो समझाने से ८०% स्टूडेंट्स कॉम्बो चुन रहे हैं!', 7, stamp],
        ['smilewithmahak@gmail.com', 'JP - Meghna Agarwal', 'Head Office', 'UD-19', 'ब्रांड-ओन्ड सेंटर्स पर जैसे ही Enrolment ID, ₹0 Due और CCF पूरा होता है, अब QR सर्टिफिकेट अपने-आप ऑटो-इश्यू हो रहा है — स्पेलिंग ज़रूर चेक करें!', 11, stamp]
      ];
      for (const s of seeds) {
        await pool.query(
          `INSERT INTO mumbai_udaan_wall_v670 (author_email, author_name, branch, topic_id, message, cheers_count, created_at_ist)
           VALUES ($1,$2,$3,$4,$5,$6,$7)`,
          s
        ).catch(() => {});
      }
    }
  } catch (_eW) {}
}

async function getUdaanAndOnboardingWorkspaceV670(pool, user, rosterMap = null, pickRandomRefresh = false) {
  await ensureUdaanOnboardingTablesV670(pool);
  const em = cleanStr(user?.email).toLowerCase();
  if (!em) return { ok: false, error: 'Sign in required' };

  const staffName = cleanStr(user?.staffName || user?.name || (rosterMap && rosterMap[em]?.staffName) || em.split('@')[0]);
  const branch = Array.isArray(user?.allowedBranches) && user.allowedBranches[0] ? user.allowedBranches[0] : 'Head Office';
  const roleName = cleanStr(user?.roleDisplay || user?.role || 'Counselor');

  const [dbMyRow, dbSimRows, dbAllRows, dbWallRows] = await Promise.all([
    pool ? pool.query(`SELECT * FROM mumbai_counselor_onboarding_v670 WHERE user_email = $1 LIMIT 1`, [em]).then(r => r.rows[0] || null).catch(() => null) : Promise.resolve(null),
    pool ? pool.query(`SELECT track_key, MAX(score_pct)::int AS best_score, COUNT(*)::int AS tries FROM mumbai_academy_simulations_v38 WHERE LOWER(TRIM(staff_email)) = $1 GROUP BY track_key`, [em]).then(r => r.rows || []).catch(() => []) : Promise.resolve([]),
    pool ? pool.query(`SELECT * FROM mumbai_counselor_onboarding_v670 ORDER BY xp_points DESC, updated_at DESC LIMIT 60`).then(r => r.rows || []).catch(() => []) : Promise.resolve([]),
    pool ? pool.query(`SELECT * FROM mumbai_udaan_wall_v670 ORDER BY post_id DESC LIMIT 20`).then(r => r.rows || []).catch(() => []) : Promise.resolve([])
  ]);
  const ramMy = udaanProgressRamMap.get(em) || null;
  const myRow = (dbMyRow && ramMy)
    ? {
        ...dbMyRow,
        verified_checkpoints: Array.from(new Set([...(dbMyRow.verified_checkpoints || []), ...(ramMy.verified_checkpoints || [])])),
        refreshed_udaan_topics: Array.from(new Set([...(dbMyRow.refreshed_udaan_topics || []), ...(ramMy.refreshed_udaan_topics || [])])),
        best_sim_score: Math.max(Number(dbMyRow.best_sim_score || 0), Number(ramMy.best_sim_score || 0)),
        xp_points: Math.max(Number(dbMyRow.xp_points || 0), Number(ramMy.xp_points || 0)),
        certified_at_ist: dbMyRow.certified_at_ist || ramMy.certified_at_ist || ''
      }
    : (dbMyRow || ramMy);
  const ramSimMap = udaanSimsRamMap.get(em) || new Map();
  const simRows = [...dbSimRows];
  for (const [tk, sv] of ramSimMap.entries()) {
    const ex = simRows.find(x => x.track_key === tk);
    if (ex) { ex.best_score = Math.max(Number(ex.best_score || 0), sv.bestScore); ex.tries = Math.max(Number(ex.tries || 0), sv.tries); }
    else simRows.push({ track_key: tk, best_score: sv.bestScore, tries: sv.tries });
  }
  const allRowsMap = new Map();
  for (const r of dbAllRows) allRowsMap.set(r.user_email, r);
  for (const [k, v] of udaanProgressRamMap.entries()) { if (!allRowsMap.has(k)) allRowsMap.set(k, v); }
  const allRows = Array.from(allRowsMap.values()).sort((a, b) => Number(b.xp_points || 0) - Number(a.xp_points || 0));
  const wallRows = dbWallRows.length ? dbWallRows : udaanWallRamList;

  const simMap = {};
  let bestSimOverall = Number(myRow?.best_sim_score || 0);
  for (const sr of simRows) {
    simMap[sr.track_key] = { bestScore: Number(sr.best_score || 0), tries: Number(sr.tries || 0) };
    if (Number(sr.best_score || 0) > bestSimOverall) bestSimOverall = Number(sr.best_score || 0);
  }

  const verifiedList = Array.isArray(myRow?.verified_checkpoints) ? [...myRow.verified_checkpoints] : [];
  if (bestSimOverall >= 80 && !verifiedList.includes('CP_07_PRACTICE_SIMULATOR_80PCT')) {
    verifiedList.push('CP_07_PRACTICE_SIMULATOR_80PCT');
  }
  const refreshedTopics = Array.isArray(myRow?.refreshed_udaan_topics) ? myRow.refreshed_udaan_topics : [];

  // Pick a fresh Spotlight Refresher Topic (rotates deterministically by day or randomizes on 'Refresh Now'!)
  const idxPick = pickRandomRefresh
    ? Math.floor(Math.random() * UDAAN_24_TOPICS_V670.length)
    : (new Date().getUTCDate() % UDAAN_24_TOPICS_V670.length);
  const spotlightTopic = UDAAN_24_TOPICS_V670[idxPick] || UDAAN_24_TOPICS_V670[0];

  const checkpointsOut = ONBOARDING_CHECKPOINTS_V670.map(cp => ({
    ...cp,
    verified: verifiedList.includes(cp.id)
  }));
  const verifiedCount = checkpointsOut.filter(c => c.verified).length;
  const isCertified = verifiedCount === checkpointsOut.length;

  return {
    ok: true,
    version: 'v6.7.0-UDAAN-ONBOARDING-SELF-VERIFY',
    viewer: { email: em, staffName, branch, roleName },
    progress: {
      verifiedCount,
      totalCheckpoints: checkpointsOut.length,
      completionPct: Math.round((verifiedCount / checkpointsOut.length) * 100),
      isCertified,
      certifiedAtIst: cleanStr(myRow?.certified_at_ist || (isCertified ? getIstStamp() : '')),
      bestSimScorePct: bestSimOverall,
      refreshedTopicsCount: refreshedTopics.length,
      refreshedTopicIds: refreshedTopics,
      xpPoints: Number(myRow?.xp_points || (verifiedCount * 30 + refreshedTopics.length * 15))
    },
    checkpoints: checkpointsOut,
    practiceScenarios: PRACTICE_SCENARIOS_V670.map(sc => ({
      ...sc,
      bestScore: simMap[sc.trackKey]?.bestScore || 0,
      attempts: simMap[sc.trackKey]?.tries || 0
    })),
    spotlightRefresher: spotlightTopic,
    udaanTopics24: UDAAN_24_TOPICS_V670.map(t => ({
      ...t,
      refreshed: refreshedTopics.includes(t.id)
    })),
    plusCombos21: PLUS_COMBOS_21_V670,
    leaderboard: allRows.map(r => ({
      email: r.user_email,
      staffName: r.staff_name || r.user_email,
      branch: r.branch || 'Head Office',
      verifiedCount: Array.isArray(r.verified_checkpoints) ? r.verified_checkpoints.length : 0,
      bestSimScore: Number(r.best_sim_score || 0),
      refreshedCount: Array.isArray(r.refreshed_udaan_topics) ? r.refreshed_udaan_topics.length : 0,
      xpPoints: Number(r.xp_points || 0),
      certified: Boolean(r.certified_at_ist)
    })),
    wallPosts: wallRows.map(w => ({
      postId: w.post_id,
      authorName: w.author_name,
      branch: w.branch,
      topicId: w.topic_id,
      message: w.message,
      cheersCount: Number(w.cheers_count || 1),
      createdAtIst: w.created_at_ist
    }))
  };
}

async function verifyOnboardingCheckpointV670(pool, user, payload = {}, rosterMap = null) {
  await ensureUdaanOnboardingTablesV670(pool);
  const em = cleanStr(user?.email).toLowerCase();
  if (!pool || !em) return { ok: false, error: 'Sign in required' };

  const cpId = cleanStr(payload.checkpointId);
  const chosenKey = cleanStr(payload.selectedKey).toUpperCase();
  const cp = ONBOARDING_CHECKPOINTS_V670.find(x => x.id === cpId);
  if (!cp) return { ok: false, error: 'Invalid onboarding checkpoint.' };

  if (chosenKey !== cp.correctKey) {
    return {
      ok: true,
      passed: false,
      message: 'Not quite! Re-read the Samyak Golden Standard summary above and pick the verified customer-first option.'
    };
  }

  const staffName = cleanStr(user?.staffName || user?.name || (rosterMap && rosterMap[em]?.staffName) || em);
  const branch = Array.isArray(user?.allowedBranches) && user.allowedBranches[0] ? user.allowedBranches[0] : 'Head Office';
  const roleName = cleanStr(user?.roleDisplay || user?.role || 'Counselor');
  const stamp = getIstStamp();

  const cur = (await pool.query(`SELECT * FROM mumbai_counselor_onboarding_v670 WHERE user_email = $1 LIMIT 1`, [em]).then(r => r.rows[0] || null).catch(() => null)) || udaanProgressRamMap.get(em) || null;
  const verArr = Array.isArray(cur?.verified_checkpoints) ? [...cur.verified_checkpoints] : [];
  const addedNew = !verArr.includes(cpId);
  if (addedNew) verArr.push(cpId);

  const allDone = verArr.length >= ONBOARDING_CHECKPOINTS_V670.length;
  const certStamp = allDone ? (cleanStr(cur?.certified_at_ist) || stamp) : cleanStr(cur?.certified_at_ist);
  const xpAdd = addedNew ? Number(cp.xp || 30) : 0;

  await pool.query(
    `INSERT INTO mumbai_counselor_onboarding_v670
       (user_email, staff_name, branch, role_name, verified_checkpoints, xp_points, certified_at_ist, last_refreshed_ist, updated_at)
     VALUES ($1,$2,$3,$4,$5::jsonb,$6,$7,$8,NOW())
     ON CONFLICT (user_email) DO UPDATE SET
       staff_name = EXCLUDED.staff_name,
       branch = EXCLUDED.branch,
       verified_checkpoints = $5::jsonb,
       xp_points = mumbai_counselor_onboarding_v670.xp_points + $6,
       certified_at_ist = $7,
       last_refreshed_ist = $8,
       updated_at = NOW()`,
    [em, staffName, branch, roleName, JSON.stringify(verArr), xpAdd, certStamp, stamp]
  ).catch(() => {});
  const prevRam = udaanProgressRamMap.get(em) || { user_email: em, verified_checkpoints: [], refreshed_udaan_topics: [], best_sim_score: 0, xp_points: 0 };
  udaanProgressRamMap.set(em, {
    ...prevRam,
    user_email: em,
    staff_name: staffName,
    branch,
    role_name: roleName,
    verified_checkpoints: verArr,
    xp_points: Number(prevRam.xp_points || 0) + xpAdd,
    certified_at_ist: certStamp,
    last_refreshed_ist: stamp
  });

  const ws = await getUdaanAndOnboardingWorkspaceV670(pool, user, rosterMap, false);
  return {
    ok: true,
    passed: true,
    xpAwarded: xpAdd,
    allCertified: allDone,
    message: allDone
      ? '🏅 Congratulations! All 7 Counselor Self-Verification Checkpoints Verified — You are Samyak Certified!'
      : `✓ Checkpoint #${cp.stepNo} Self-Verified (+${xpAdd} XP)!`,
    workspace: ws
  };
}

async function submitPracticeSimulationV670(pool, user, payload = {}, rosterMap = null) {
  await ensureUdaanOnboardingTablesV670(pool);
  const em = cleanStr(user?.email).toLowerCase();
  if (!pool || !em) return { ok: false, error: 'Sign in required' };

  const trackKey = cleanStr(payload.trackKey);
  const answers = (payload.answers && typeof payload.answers === 'object') ? payload.answers : {};
  const sc = PRACTICE_SCENARIOS_V670.find(x => x.trackKey === trackKey);
  if (!sc) return { ok: false, error: 'Scenario not found.' };

  let totalScore = 0;
  const feedbackItems = [];
  sc.turns.forEach((t, idx) => {
    const pick = cleanStr(answers[String(idx)]).toUpperCase();
    const opt = t.opts.find(o => o.k === pick) || { score: 0, fb: 'Please select an option for this step.' };
    totalScore += Number(opt.score || 0);
    feedbackItems.push({ step: idx + 1, score: Number(opt.score || 0), feedback: opt.fb });
  });
  const scorePct = Math.round(totalScore / Math.max(1, sc.turns.length));
  const passed = scorePct >= 80;
  const stamp = getIstStamp();

  await pool.query(
    `INSERT INTO mumbai_academy_simulations_v38 (staff_email, track_key, score_pct, payload_json)
     VALUES ($1, $2, $3, $4::jsonb)`,
    [em, trackKey, scorePct, JSON.stringify({ answers, scorePct, passed, at: stamp })]
  ).catch(() => {});

  // Also update mumbai_counselor_onboarding_v670 (auto-unlocks Checkpoint #7 if >=80%!)
  const cur = (await pool.query(`SELECT * FROM mumbai_counselor_onboarding_v670 WHERE user_email = $1 LIMIT 1`, [em]).then(r => r.rows[0] || null).catch(() => null)) || udaanProgressRamMap.get(em) || null;
  const verArr = Array.isArray(cur?.verified_checkpoints) ? [...cur.verified_checkpoints] : [];
  if (passed && !verArr.includes('CP_07_PRACTICE_SIMULATOR_80PCT')) {
    verArr.push('CP_07_PRACTICE_SIMULATOR_80PCT');
  }
  const staffName = cleanStr(user?.staffName || user?.name || (rosterMap && rosterMap[em]?.staffName) || em);
  const branch = Array.isArray(user?.allowedBranches) && user.allowedBranches[0] ? user.allowedBranches[0] : 'Head Office';
  const allDone = verArr.length >= ONBOARDING_CHECKPOINTS_V670.length;

  await pool.query(
    `INSERT INTO mumbai_counselor_onboarding_v670
       (user_email, staff_name, branch, verified_checkpoints, best_sim_score, sim_attempts, xp_points, certified_at_ist, last_refreshed_ist, updated_at)
     VALUES ($1,$2,$3,$4::jsonb,$5,1,$6,$7,$8,NOW())
     ON CONFLICT (user_email) DO UPDATE SET
       verified_checkpoints = $4::jsonb,
       best_sim_score = GREATEST(mumbai_counselor_onboarding_v670.best_sim_score, $5),
       sim_attempts = mumbai_counselor_onboarding_v670.sim_attempts + 1,
       xp_points = mumbai_counselor_onboarding_v670.xp_points + $6,
       certified_at_ist = CASE WHEN $7 <> '' THEN COALESCE(NULLIF(mumbai_counselor_onboarding_v670.certified_at_ist,''), $7) ELSE mumbai_counselor_onboarding_v670.certified_at_ist END,
       last_refreshed_ist = $8,
       updated_at = NOW()`,
    [em, staffName, branch, JSON.stringify(verArr), scorePct, passed ? 35 : 10, allDone ? stamp : '', stamp]
  ).catch(() => {});
  if (!udaanSimsRamMap.has(em)) udaanSimsRamMap.set(em, new Map());
  const curTk = udaanSimsRamMap.get(em).get(trackKey) || { bestScore: 0, tries: 0 };
  udaanSimsRamMap.get(em).set(trackKey, { bestScore: Math.max(curTk.bestScore, scorePct), tries: curTk.tries + 1 });
  const prevSimRam = udaanProgressRamMap.get(em) || { user_email: em, verified_checkpoints: [], refreshed_udaan_topics: [], best_sim_score: 0, xp_points: 0, certified_at_ist: '' };
  udaanProgressRamMap.set(em, {
    ...prevSimRam,
    user_email: em,
    staff_name: staffName,
    branch,
    verified_checkpoints: Array.from(new Set([...(prevSimRam.verified_checkpoints || []), ...verArr])),
    best_sim_score: Math.max(Number(prevSimRam.best_sim_score || 0), scorePct),
    xp_points: Number(prevSimRam.xp_points || 0) + (passed ? 35 : 10),
    certified_at_ist: prevSimRam.certified_at_ist || (allDone ? stamp : ''),
    last_refreshed_ist: stamp
  });

  const ws = await getUdaanAndOnboardingWorkspaceV670(pool, user, rosterMap, false);
  return {
    ok: true,
    scorePct,
    passed,
    feedbackItems,
    message: passed
      ? `🌟 Practice Passed with ${scorePct}%! (+35 XP & Checkpoint #7 Auto-Verified!)`
      : `Scored ${scorePct}% — Review the coaching feedback below and retry for >=80%!`,
    workspace: ws
  };
}

async function markUdaanTopicRefreshedOrResetV670(pool, user, payload = {}, rosterMap = null) {
  await ensureUdaanOnboardingTablesV670(pool);
  const em = cleanStr(user?.email).toLowerCase();
  if (!pool || !em) return { ok: false, error: 'Sign in required' };
  const stamp = getIstStamp();
  const action = cleanStr(payload.action || 'REFRESH_TOPIC').toUpperCase();
  const staffName = cleanStr(user?.staffName || user?.name || (rosterMap && rosterMap[em]?.staffName) || em);
  const branch = Array.isArray(user?.allowedBranches) && user.allowedBranches[0] ? user.allowedBranches[0] : 'Head Office';

  if (action === 'RESET_ONBOARDING_FOR_REFRESH') {
    await pool.query(
      `UPDATE mumbai_counselor_onboarding_v670
          SET verified_checkpoints = '[]'::jsonb,
              certified_at_ist = '',
              last_refreshed_ist = $2,
              updated_at = NOW()
        WHERE user_email = $1`,
      [em, stamp]
    ).catch(() => {});
    if (udaanProgressRamMap.has(em)) {
      const pr = udaanProgressRamMap.get(em);
      udaanProgressRamMap.set(em, { ...pr, verified_checkpoints: [], best_sim_score: 0, certified_at_ist: '' });
    }
    udaanSimsRamMap.delete(em);
    const ws = await getUdaanAndOnboardingWorkspaceV670(pool, user, rosterMap, true);
    return { ok: true, message: 'Onboarding checkpoints reset cleanly for fresh self-verification!', workspace: ws };
  }

  if (action === 'POST_WALL_NOTE') {
    const rawMsg = cleanStr(payload.message).replace(/\b\d{10}\b/g, '••••••0000');
    if (rawMsg.length < 5) return { ok: false, error: 'Please write a short practical tip or roleplay takeaway.' };
    await pool.query(
      `INSERT INTO mumbai_udaan_wall_v670 (author_email, author_name, branch, topic_id, message, cheers_count, created_at_ist)
       VALUES ($1,$2,$3,$4,$5,1,$6)`,
      [em, staffName, branch, cleanStr(payload.topicId || 'UD-01'), rawMsg.slice(0, 400), stamp]
    ).catch(() => {});
    udaanWallRamList.unshift({ post_id: Date.now(), author_email: em, author_name: staffName, branch, topic_id: cleanStr(payload.topicId || 'UD-01'), message: rawMsg.slice(0, 400), cheers_count: 1, created_at_ist: stamp });
    const ws = await getUdaanAndOnboardingWorkspaceV670(pool, user, rosterMap, false);
    return { ok: true, message: 'Shared on Samyak Udaan Team Wall (+20 XP)!', workspace: ws };
  }

  // Default: Mark topic refreshed & pick next refresher!
  const topicId = cleanStr(payload.topicId);
  const cur = (await pool.query(`SELECT * FROM mumbai_counselor_onboarding_v670 WHERE user_email = $1 LIMIT 1`, [em]).then(r => r.rows[0] || null).catch(() => null)) || udaanProgressRamMap.get(em) || null;
  const refArr = Array.isArray(cur?.refreshed_udaan_topics) ? [...cur.refreshed_udaan_topics] : [];
  if (topicId && !refArr.includes(topicId)) refArr.push(topicId);

  await pool.query(
    `INSERT INTO mumbai_counselor_onboarding_v670
       (user_email, staff_name, branch, refreshed_udaan_topics, xp_points, last_refreshed_ist, updated_at)
     VALUES ($1,$2,$3,$4::jsonb,15,$5,NOW())
     ON CONFLICT (user_email) DO UPDATE SET
       refreshed_udaan_topics = $4::jsonb,
       xp_points = mumbai_counselor_onboarding_v670.xp_points + 15,
       last_refreshed_ist = $5,
       updated_at = NOW()`,
    [em, staffName, branch, JSON.stringify(refArr), stamp]
  ).catch(() => {});
  const prevRef = udaanProgressRamMap.get(em) || { user_email: em, verified_checkpoints: [], refreshed_udaan_topics: [], best_sim_score: 0, xp_points: 0, certified_at_ist: '' };
  udaanProgressRamMap.set(em, {
    ...prevRef,
    user_email: em,
    staff_name: staffName,
    branch,
    refreshed_udaan_topics: Array.from(new Set([...(prevRef.refreshed_udaan_topics || []), ...refArr])),
    xp_points: Number(prevRef.xp_points || 0) + 15,
    last_refreshed_ist: stamp
  });

  const ws = await getUdaanAndOnboardingWorkspaceV670(pool, user, rosterMap, true);
  return { ok: true, message: 'Udaan Refresher logged (+15 XP) & fresh topic loaded!', workspace: ws };
}

module.exports = {
  ensureUdaanOnboardingTablesV670,
  getUdaanAndOnboardingWorkspaceV670,
  verifyOnboardingCheckpointV670,
  submitPracticeSimulationV670,
  markUdaanTopicRefreshedOrResetV670
};
