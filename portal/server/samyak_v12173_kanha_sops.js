'use strict';
/**
 * ============================================================================
 * SAMYAK ONE PORTAL v12.1.73 (Gate 192) — Ask Kanha "Samyak Brain" micro-SOP library
 * ============================================================================
 * Plain Hinglish / English step-by-step answers for every staff "How do I…" question.
 * Each SOP: id · domain · title · keys (comma-separated phrases a person may type, Hinglish + English) ·
 * steps[] · screen { tab, sub, label } (Open Screen / Show Me How) · optional form · audience.
 *   audience: 'ALL' (every signed-in staff, Partners included) · 'INTERNAL' (Samyak team only, never Partners)
 *             · 'ADMIN' (CMD / Sub-Admins / HR / Accounts leads)
 *             · 'FRANCHISE' (v12.1.75: CMD / Sub-Admins / Franchise team members who see Franchise Leads — the portal's
 *               canSeeFranchiseB2bLeads; CMD 18-Dec-2026: Counselors do not see Franchise Leads).
 * Rules baked in: No-Demo policy (1-on-1 Expert Career Consultation only); Retail phone 9.105.106.105 vs
 * Franchise 74138.50777 & 74138.10777 (never mixed); >= 8 KB genuine upload; Student ID <-> Name match; digital
 * fee receipt paused (colored physical receipt); maker-checker (nobody approves their own request); salary is
 * never discussed here (HR / CMD only, inside HR & Payroll).
 * ============================================================================
 */

const SOPS_V12173 = [];
function S(id, domain, title, keys, steps, screen, extra) {
  SOPS_V12173.push(Object.assign({ id, domain, title, keys: String(keys).split(',').map((k) => k.trim().toLowerCase()).filter(Boolean), steps, screen: screen || null, audience: 'INTERNAL' }, extra || {}));
}
const SC = (tab, sub, label) => ({ tab, sub: sub || '', label: label || '' });

// ---------------------------------------------------------------- Admissions (18)
S('ADM-01', 'Admissions', 'New admission kaise bharein', 'new admission, naya admission, admission form, add student, student add, enroll student, enrol, admission kaise, admission bharna, register student, admission entry',
  ['Students tab → "All Forms" kholiye.', '"New Admission" form chuniye.', 'Student ka naam, mobile, course (399 courses ki list se) aur branch bhariye.', 'Fee, discount aur pehli payment ki details bhariye; colored physical receipt ka saaf scan (8 KB se bada) upload kariye.', 'Submit dabaiye — Student ID turant ban jaati hai. Galti ho to Correction form se badlein, dubara admission mat bhariye.'],
  SC('STUDENTS', 'ALL_FORMS', 'All Forms'), { form: 'NEW_ADMISSION', audience: 'ALL' });
S('ADM-02', 'Admissions', 'Student ID kaise dhundhein', 'student id, enrolment id, enrollment id, roll number, student dhundhna, find student, search student, student search, id kya hai',
  ['Students tab → "Directory" kholiye.', 'Search box mein naam, mobile ke last 4 digit ya Student ID likhiye.', 'Student par click karke 360° view kholiye — wahan ID, course, fee aur dues sab dikhte hain.'],
  SC('STUDENTS', 'DIRECTORY', 'Student Directory'), { audience: 'ALL' });
S('ADM-03', 'Admissions', 'Student 360 kaise kholein', 'student 360, student profile, student details, student ka record, poori details, full profile',
  ['Students → Directory mein student search kariye.', 'Naam par click kariye — 360° drawer khulega.', 'Fees, receipts, attendance, certificates aur timeline wahi ek jagah milenge.'],
  SC('STUDENTS', 'DIRECTORY', 'Student Directory'), { audience: 'ALL' });
S('ADM-04', 'Admissions', 'Course aur fee kaise check karein', 'course fee, fees of course, course list, 399 course, course ki fee, kitni fee, fee structure, course price, course details',
  ['Students tab → "Courses & Fees" kholiye.', 'Course ka naam search kariye (jaise Tally, ADCA, Python).', 'Wahan official fee, duration aur syllabus dikh jaata hai. Fee isi list se lijiye, apni taraf se mat banaiye.'],
  SC('STUDENTS', 'COURSES_FEES', 'Courses & Fees'), { audience: 'ALL' });
S('ADM-05', 'Admissions', 'Batch transfer kaise karein', 'batch transfer, batch change, batch badalna, timing change, batch shift, change batch',
  ['Students → All Forms → "Branch / Batch Transfer" form kholiye.', 'Student ID daaliye — naam apne aap aayega, match kariye.', 'Naya batch aur reason likhiye, submit kariye.', 'Request Approvals mein jaati hai; status Tasks → Approvals mein "Waiting on Others" tab mein dikhega.'],
  SC('STUDENTS', 'ALL_FORMS', 'All Forms'), { form: 'BRANCH_BATCH_TRANSFER', audience: 'ALL' });
S('ADM-06', 'Admissions', 'Student ko doosri branch mein transfer kaise karein', 'branch transfer, student transfer, dusri branch, other branch, shift branch, transfer student',
  ['Students → All Forms → "Student Branch Transfer" kholiye.', 'Student ID aur naya branch chuniye, reason likhiye.', 'Submit kariye — dono branch ke owner ke paas approval jaata hai. Fee aur dues saath mein move hote hain, alag se kuch mat badliye.'],
  SC('STUDENTS', 'ALL_FORMS', 'All Forms'), { form: 'STUDENT_BRANCH_TRANSFER', audience: 'ALL' });
S('ADM-07', 'Admissions', 'Student ID aur naam match nahi ho raha (400 error)', 'id name mismatch, 400 error, name match nahi, student id galat, id aur naam, name mismatch, mismatch error',
  ['Form mein Student ID aur naam dono bilkul waise likhiye jaise Directory mein hain.', 'Directory mein search karke sahi ID copy kariye.', 'Agar Directory mein naam hi galat hai to pehle "Correction" form se naam theek karwaiye, phir form dubara bhariye.'],
  SC('STUDENTS', 'DIRECTORY', 'Student Directory'), { audience: 'ALL' });
S('ADM-08', 'Admissions', 'Upload "file too small" (8 KB) error', '8 kb, file too small, upload error, photo upload, scan upload, attachment error, proof upload nahi ho raha, image chhoti',
  ['Portal sirf 8 KB se badi asli scan / photo leta hai — screenshot ka chhota thumbnail nahi.', 'Phone camera se receipt / document ki saaf photo lijiye (achhi roshni, poora page).', 'Wahi file dubara upload kariye. PDF bhi chalega agar 8 KB se bada ho.'],
  null, { audience: 'ALL' });
S('ADM-09', 'Admissions', 'Admission intel / conversion kaise dekhein', 'admission report, conversion, admission intel, kitne admission, admissions count, monthly admissions',
  ['Students → "Admissions Intel" kholiye.', 'Month aur branch filter lagaiye.', 'Conversion %, counselor-wise admissions aur trend wahi dikhte hain.'],
  SC('STUDENTS', 'ADMISSIONS_INTEL', 'Admissions Intel'));
S('ADM-10', 'Admissions', 'Demo class ke liye kya bolein', 'demo, demo class, free demo, trial class, demo dena, demo lecture',
  ['Samyak mein demo class nahi hoti — No-Demo Policy.', 'Student ko 1-on-1 Expert Career Consultation offer kariye: course, career aur fee ki poori guidance.', 'Lead mein "Consultation booked" note likhiye taaki follow-up ho.'],
  SC('LEADS', 'QUEUE', 'Leads'), { audience: 'ALL' });
S('ADM-11', 'Admissions', 'Student ka admission cancel kaise karein', 'cancel admission, admission cancel, student chhod raha, dropout, admission band, withdraw',
  ['Students → All Forms → "Correction" form kholiye.', 'Field mein "Admission Status" chuniye, Old Value aur New Value (Cancelled) likhiye.', 'Reason aur proof lagaiye. Cancel ek money change hai — Accounts verify karte hain, CMD final karte hain. Aap khud fee mat badliye.'],
  SC('STUDENTS', 'CORRECTIONS', 'Corrections'), { audience: 'ALL' });
S('ADM-12', 'Admissions', 'Alumni / pass-out student kaise dekhein', 'alumni, passout, pass out students, old students, purane student, ex students',
  ['Students → "Alumni" kholiye.', 'Naam ya course se search kariye — placement aur certificate status wahan milega.'],
  SC('STUDENTS', 'ALUMNI', 'Alumni'));
S('ADM-13', 'Admissions', 'Submitted forms ka status kaise dekhein', 'submitted forms, form status, maine jo form bhara, form kahan gaya, form pending, my forms',
  ['Students → "Submitted Forms" kholiye.', 'Apna form ID ya student naam search kariye.', 'Status: Pending (approval baaki), Approved, ya Returned (reason ke saath). Returned ho to wahi se theek karke dobara bhejiye.'],
  SC('STUDENTS', 'SUBMITTED_FORMS', 'Submitted Forms'), { audience: 'ALL' });
S('ADM-14', 'Admissions', 'Daily checklist kaise bharein', 'daily checklist, checklist, branch checklist, rozana checklist, opening checklist, closing checklist',
  ['Students → "Daily Checklist" kholiye.', 'Har item tick kariye (opening, cleanliness, cash, attendance).', 'Save dabaiye — branch head aur Operations ko turant dikhta hai.'],
  SC('STUDENTS', 'DAILY_CHECKLIST', 'Daily Checklist'));
S('ADM-15', 'Admissions', 'Govt exam / brand exam form kaise bharein', 'govt exam, government exam, brand exam, exam form, rscit, exam registration',
  ['Students → All Forms → "Brand / Govt Exam" form kholiye.', 'Student ID, exam ka naam aur date bhariye.', 'Fees agar lagti hai to receipt ka scan lagaiye, submit kariye.'],
  SC('STUDENTS', 'ALL_FORMS', 'All Forms'), { form: 'BRAND_GOVT_EXAM', audience: 'ALL' });
S('ADM-16', 'Admissions', 'Student ka mobile number kyun chhupa hai', 'mobile hidden, number masked, mobile nahi dikh raha, number chhupa, unmask mobile',
  ['Privacy ke liye mobile number masked dikhta hai (sirf last 4 digit).', 'Call karna ho to Student 360 mein call / WhatsApp button use kariye — number apne aap lagta hai.', 'Poora number sirf zaroorat par aapke role ke hisaab se dikhaya jaata hai.'],
  SC('STUDENTS', 'DIRECTORY', 'Student Directory'), { audience: 'ALL' });
S('ADM-17', 'Admissions', 'Student ka phone number kaun sa dena hai', 'helpline, student helpline, contact number, phone number dena, kaun sa number, retail number',
  ['Students aur unke parents ke liye sirf Retail helpline: 9.105.106.105.', 'Franchise / partner enquiry ke liye alag number hai: 74138.50777 aur 74138.10777.', 'Dono number kabhi mix mat kariye.'],
  null, { audience: 'ALL' });
S('ADM-18', 'Admissions', 'Course builder / naya course kaise jodein', 'course builder, new course, naya course, course add, course create',
  ['Students → "Course Builder" kholiye (Admins ke liye).', 'Course naam, duration, fee aur syllabus bhariye.', 'Save karke approval ke liye bhejiye — approve hone ke baad hi admission form mein dikhega.'],
  SC('STUDENTS', 'COURSE_BUILDER', 'Course Builder'), { audience: 'ADMIN' });

// ---------------------------------------------------------------- Fees, Receipts, UTR, Cash-to-HO (24)
S('FEE-01', 'Fees', 'Due fee / installment kaise jama karein', 'due fee, installment, fees jama, fee collect, fee lena, due receipt, kist, emi fee, balance fee, pending fee',
  ['Students → All Forms → "Due Receipt" form kholiye.', 'Student ID daaliye — naam aur baaki dues apne aap aate hain.', 'Amount, mode (Cash / UPI / Card / Cheque) aur UTR (online ho to) bhariye.', 'Colored physical receipt ka saaf scan (8 KB+) lagaiye, submit kariye.'],
  SC('STUDENTS', 'ALL_FORMS', 'All Forms'), { form: 'DUE_RECEIPT', audience: 'ALL' });
S('FEE-02', 'Fees', 'UTR number kahan milega', 'utr, utr number, transaction id, upi reference, ref number, utr kahan, reference number',
  ['UPI app (GPay / PhonePe / Paytm) mein payment kholiye → "UPI Ref No / UTR" 12 digit ka number.', 'Bank transfer mein bank SMS / statement mein UTR hota hai.', 'Form mein sirf yahi 12 digit number daaliye — screenshot ka naam ya time nahi.'],
  null, { audience: 'ALL' });
S('FEE-03', 'Fees', 'Duplicate UTR error aa raha hai', 'duplicate utr, utr already used, utr error, same utr, utr pehle se',
  ['Iska matlab yeh UTR pehle kisi receipt mein lag chuka hai.', 'Student 360 → Receipts mein check kariye ki payment pehle se entry to nahi hai.', 'Agar sach mein naya payment hai to UTR dubara dhyan se padhiye (12 digit). Phir bhi error ho to Accounts (Shankar) ko ticket bhejiye.'],
  SC('STUDENTS', 'DIRECTORY', 'Student Directory'), { audience: 'ALL' });
S('FEE-04', 'Fees', 'Digital fee receipt kyun nahi ban rahi', 'digital receipt, e receipt, receipt pdf, online receipt, receipt generate, receipt download, receipt print',
  ['Digital fee receipt abhi CMD ne pause ki hui hai.', 'Student ko colored physical receipt dijiye aur uska scan form mein lagaiye.', 'Payment ka record portal mein form submit karte hi ban jaata hai.'],
  null, { audience: 'ALL' });
S('FEE-05', 'Fees', 'Cash HO (Head Office) ko kaise bhejein', 'cash to ho, cash ho, cash handover, cash jama karna, cash bhejna, ho cash, head office cash, cash deposit',
  ['Branch Cash tab (ya Students → Cash & Hisab) kholiye.', '"Cash to HO" form chuniye.', 'Amount, kis custodian ko diya, date aur slip / bank deposit ka scan (8 KB+) lagaiye.', 'Submit kariye — custodian ke "Recd" ke baad Hisab mein dikhta hai.'],
  SC('STUDENTS', 'CASH_HISAB', 'Cash & Hisab'), { audience: 'INTERNAL' });
S('FEE-06', 'Fees', 'Partial cash settlement kaise karein', 'partial settlement, cash settlement, settlement form, adhura cash, part cash, settlement',
  ['Students → All Forms → "Cash Settlement" form kholiye.', 'Kitna cash diya, kisko diya aur slip ki photo lagaiye.', 'Submit kariye. Sheet mein aane mein thoda time lag sakta hai — portal ka record hi pakka hai.'],
  SC('STUDENTS', 'ALL_FORMS', 'All Forms'), { form: 'CASH_SETTLEMENT', audience: 'INTERNAL' });
S('FEE-07', 'Fees', 'Branch cash / Hisab kaise dekhein', 'hisab, hisab kitab, branch cash, cash balance, cash kitna, cash in hand, galla',
  ['Branch Cash tab kholiye.', 'Aaj ka cash, HO ko bheja hua aur baaki balance dikhega.', 'Kuch galat lage to khud entry mat badliye — Accounts ko ticket bhejiye.'],
  SC('STUDENTS', 'CASH_HISAB', 'Cash & Hisab'), { audience: 'INTERNAL' });
S('FEE-08', 'Fees', 'Defaulters / due list kaise dekhein', 'defaulters, due list, dues list, pending dues, overdue, kiske paise baaki, due students',
  ['Students → "Defaulters" (ya "Due Desk") kholiye.', 'Branch aur due date filter lagaiye.', 'Har student par call / WhatsApp button hai — baat karke promise date note kariye.'],
  SC('STUDENTS', 'DEFAULTERS', 'Defaulters'), { audience: 'ALL' });
S('FEE-09', 'Fees', 'Due Desk par promise date kaise likhein', 'promise date, payment promise, due desk, follow up dues, due follow up, kab dega',
  ['Students → "Due Desk" kholiye.', 'Student chuniye → call ke baad "Promise date" aur note likhiye.', 'Teesri baar promise tootne par case apne aap branch head ke paas jaata hai.'],
  SC('STUDENTS', 'DUE_DESK', 'Due Desk'));
S('FEE-10', 'Fees', 'UPI QR / payment link kaise bhejein', 'payment link, qr code, upi qr, razorpay link, pay link, online payment link',
  ['Student 360 kholiye → "Payment Link / QR" button.', 'Amount daaliye, link WhatsApp par bhejiye ya QR dikhaiye.', 'Payment aate hi entry apne aap match hoti hai; phir bhi Due Receipt form ke liye UTR note kar lijiye.'],
  SC('STUDENTS', 'DIRECTORY', 'Student Directory'));
S('FEE-11', 'Fees', 'Fee galat entry ho gayi — kaise theek karein', 'wrong fee, fee galat, galat amount, wrong amount, fee correction, paid galat, amount theek',
  ['Khud koi fee / paid amount mat badliye.', 'Students → Corrections → "Raise Correction" mein field "Received / Paid Fees" chuniye.', 'Old Value aur New Value likhiye, reason aur receipt ka scan lagaiye.', 'Yeh sirf queue mein jaata hai: Accounts (Shankar) verify karte hain, phir apply hota hai.'],
  SC('STUDENTS', 'CORRECTIONS', 'Corrections'), { audience: 'ALL' });
S('FEE-12', 'Fees', 'Discount / scholarship kaise dein', 'discount, scholarship, fee kam, concession, waiver, chhoot, fee reduce',
  ['Admission form mein discount field mein amount daaliye — 15% se zyada discount approval mein jaata hai.', 'Partner branch par fee kam karna sirf CMD decide karte hain.', 'Baad mein discount badalna ho to Correction form (money change) use kariye.'],
  SC('STUDENTS', 'ALL_FORMS', 'All Forms'), { audience: 'ALL' });
S('FEE-13', 'Fees', 'Refund kaise process karein', 'refund, paise wapas, money back, fee wapas, return fee',
  ['Refund sirf approval se hota hai — khud entry mat badliye.', 'Students → Corrections mein field "Refund" chuniye, amount aur reason likhiye.', 'Accounts verify karte hain aur CMD final karte hain.'],
  SC('STUDENTS', 'CORRECTIONS', 'Corrections'), { audience: 'INTERNAL' });
S('FEE-14', 'Fees', 'NBFC / ByLoan / 0% EMI case kaise dekhein', 'nbfc, byloan, by loan, emi, 0% emi, loan student, finance, loan case',
  ['Accounts → "NBFC / ByLoan Recon" kholiye.', 'Student ka loan status aur disbursal match kariye.', 'Mismatch ho to Accounts ko note bhejiye — student ki fee khud mat badliye.'],
  SC('ACCOUNTS', 'NBFC_BYLOAN_RECON', 'NBFC / ByLoan'));
S('FEE-15', 'Fees', 'Payment tamper / suspicious receipt kaise report karein', 'tamper, fake receipt, suspicious payment, payment audit, fraud, galat receipt',
  ['Accounts → "Payment Tamper Audit" kholiye (Accounts / Audit).', 'Doubtful receipt par "Flag" lagaiye, reason likhiye.', 'Branch staff: seedha Accounts ko Helpdesk ticket bhejiye.'],
  SC('ACCOUNTS', 'PAYMENT_TAMPER_AUDIT', 'Payment Audit'), { audience: 'ADMIN' });
S('FEE-16', 'Fees', 'Cash collection ka total kaise dekhein', 'collection, aaj ka collection, today collection, kitna aaya, fee collection report, collection report',
  ['Tasks / Home par aaj ka collection card dikhta hai.', 'Detail ke liye Branch Cash tab kholiye.', 'Ya Kanha se poochiye "aaj ka collection kitna hai".'],
  SC('STUDENTS', 'CASH_HISAB', 'Cash & Hisab'));
S('FEE-17', 'Fees', 'Cheque payment kaise lein', 'cheque, check payment, cheque se fee, bank cheque, chq',
  ['Due Receipt form mein mode "Cheque" chuniye.', 'Cheque number, bank aur date bhariye, cheque ki photo lagaiye.', 'Clear hone tak Accounts isse pending rakhte hain.'],
  SC('STUDENTS', 'ALL_FORMS', 'All Forms'), { form: 'DUE_RECEIPT', audience: 'ALL' });
S('FEE-18', 'Fees', 'Card swipe payment kaise entry karein', 'card payment, swipe, pos, debit card, credit card',
  ['Due Receipt form mein mode "Card" chuniye.', 'POS slip ka reference number aur slip ki photo lagaiye.', 'Submit kariye.'],
  SC('STUDENTS', 'ALL_FORMS', 'All Forms'), { form: 'DUE_RECEIPT', audience: 'ALL' });
S('FEE-19', 'Fees', 'Kit / book / voucher fee kaise lein', 'kit fee, book fee, voucher, kit, books, study material fee',
  ['Kit / Book / Voucher fees course fee se alag hai.', 'Students → All Forms mein sahi form chuniye (Kit / Voucher).', 'Inke dues course dues mein nahi jodte — receipt alag rakhiye.'],
  SC('STUDENTS', 'ALL_FORMS', 'All Forms'));
S('FEE-20', 'Fees', 'Saturday Hisab kaise karein', 'saturday hisab, weekly hisab, saturday, hafte ka hisab, weekly closing',
  ['Har Saturday Branch Cash tab kholiye.', 'Hafte ka cash, HO ko bheja aur expenses match kariye — variance ₹0 hona chahiye.', 'Kuch mismatch ho to Accounts ko batao, khud adjust mat kariye.'],
  SC('STUDENTS', 'CASH_HISAB', 'Cash & Hisab'), { audience: 'INTERNAL' });
S('FEE-21', 'Fees', 'Student ne online payment kiya par entry nahi dikh rahi', 'payment not showing, payment nahi dikh raha, online payment missing, paid but not showing, entry missing',
  ['Student se UTR / transaction ID lijiye.', 'Due Receipt form mein woh UTR daal ke entry kariye.', 'Agar "duplicate UTR" aaye to entry pehle se hai — Student 360 → Receipts dekhiye.'],
  SC('STUDENTS', 'ALL_FORMS', 'All Forms'), { audience: 'ALL' });
S('FEE-22', 'Fees', 'Recurring expense (rent, bill) kaise dekhein', 'recurring expense, rent, electricity bill, monthly bill, fixed expense',
  ['Accounts → "Recurring Expenses" kholiye.', 'Har month ke fixed kharche (rent, bijli, internet) wahan list hain.', 'Naya recurring kharcha Accounts add karte hain.'],
  SC('ACCOUNTS', 'RECURRING_EXPENSES', 'Recurring Expenses'), { audience: 'ADMIN' });
S('FEE-23', 'Fees', 'Fee receipt ka record kaise check karein', 'receipt record, receipt check, receipt number, receipt dhundhna, old receipt',
  ['Students → Directory → student kholiye → "Receipts".', 'Har payment ka date, mode, UTR aur receipt no. dikhta hai.'],
  SC('STUDENTS', 'DIRECTORY', 'Student Directory'), { audience: 'ALL' });
S('FEE-24', 'Fees', 'Branch risk scorecard kya hai', 'branch risk, risk scorecard, branch score, risk score',
  ['Accounts → "Branch Risk Scorecard" kholiye.', 'Har branch ke dues, cash delay aur audit flags ka score dikhta hai.', 'Lal score wali branch par pehle dhyan dijiye.'],
  SC('ACCOUNTS', 'BRANCH_RISK_SCORECARD', 'Branch Risk'), { audience: 'ADMIN' });

// ---------------------------------------------------------------- Expenses (11)
S('EXP-01', 'Expenses', 'Branch expense kaise daalein', 'expense, kharcha, center expense, branch expense, expense form, kharcha entry, bill entry, expense daalna',
  ['Students → All Forms → "Center Expense" form kholiye.', 'Expense head (sahi category) chuniye, amount aur date bhariye.', 'Bill / slip ka saaf photo (8 KB+) lagaiye — ₹1 se bhi proof zaroori hai.', 'Submit kariye; bada amount approval mein jaata hai.'],
  SC('STUDENTS', 'ALL_FORMS', 'All Forms'), { form: 'CENTER_EXPENSE', audience: 'ALL' });
S('EXP-02', 'Expenses', 'Duplicate expense error', 'duplicate expense, expense already, same bill, expense pehle se, duplicate bill',
  ['Same amount + same date + same head ka expense pehle se hai.', 'Submitted Forms mein check kariye — pehle wala entry hai to dubara mat daaliye.', 'Sach mein alag bill hai to bill number / note alag likhiye.'],
  SC('STUDENTS', 'SUBMITTED_FORMS', 'Submitted Forms'), { audience: 'ALL' });
S('EXP-03', 'Expenses', 'Staff payment / reimbursement kaise maangein', 'reimbursement, staff payment, paise wapas staff, advance, petrol, travel bill, staff claim',
  ['Accounts → "Staff Payments" mein "New Request" kholiye.', 'Purpose, amount aur bill lagaiye.', 'Pehle Accounts (Shankar) check karte hain, phir CMD approve karte hain, phir payment hoti hai.'],
  SC('ACCOUNTS', 'STAFF_PAYMENTS', 'Staff Payments'));
S('EXP-04', 'Expenses', 'Expense approve kaise hota hai', 'expense approval, expense approve, kharcha approve, expense pending',
  ['Chhote expenses apne aap approve hote hain (working hours ke baad).', 'Bade ya sensitive expenses Approvals mein owner ke paas jaate hain.', 'Status: Tasks → Approvals → "Waiting on Others".'],
  SC('TASKS', 'DEFAULT', 'Tasks'));
S('EXP-05', 'Expenses', 'Expense head kaun sa chunein', 'expense head, category, kaun sa head, expense category, head chunna',
  ['Bill ke hisaab se sabse sahi head chuniye (rent, electricity, stationery, marketing, repair…).', '"Other" sirf tab jab koi head match na kare — note mein saaf likhiye.', 'Partner branches ke heads alag hain.'],
  null, { audience: 'ALL' });
S('EXP-06', 'Expenses', 'Expense bill ki photo kaise lagayein', 'bill photo, expense proof, bill upload, slip upload, receipt photo',
  ['Bill ko seedha rakh kar, achhi roshni mein poori photo lijiye.', 'File 8 KB se badi honi chahiye.', 'Form mein "Upload" dabakar photo chuniye.'],
  null, { audience: 'ALL' });
S('EXP-07', 'Expenses', 'Expense reject ho gaya — ab kya karein', 'expense rejected, kharcha reject, expense return, rejected expense',
  ['Submitted Forms mein rejected expense kholiye — reason padhiye.', 'Kami theek kariye (sahi bill / head) aur naya expense bhariye.'],
  SC('STUDENTS', 'SUBMITTED_FORMS', 'Submitted Forms'), { audience: 'ALL' });
S('EXP-08', 'Expenses', 'Marketing / event expense', 'marketing expense, event expense, seminar expense, pamphlet, banner',
  ['Center Expense form mein head "Marketing" chuniye.', 'Event / seminar ka naam note mein likhiye, bill lagaiye.'],
  SC('STUDENTS', 'ALL_FORMS', 'All Forms'), { form: 'CENTER_EXPENSE', audience: 'ALL' });
S('EXP-09', 'Expenses', 'Partner branch ka expense', 'partner expense, franchise expense, partner kharcha',
  ['Partner Hub mein apna expense form kholiye.', 'Sirf partner heads aur apna bank account chuniye; proof ₹1 se zaroori.', 'Brand-Owned heads partner ko nahi dikhte.'],
  SC('FRANCHISE', '', 'Partner Hub'), { audience: 'ALL' });
S('EXP-10', 'Expenses', 'Expense report kaise nikaalein', 'expense report, kharcha report, monthly expense, expense total',
  ['Branch Cash tab mein month chuniye — expense total dikhta hai.', 'Detail ke liye Submitted Forms ko "Center Expense" filter se dekhiye.'],
  SC('STUDENTS', 'CASH_HISAB', 'Cash & Hisab'));
S('EXP-11', 'Expenses', 'Advance salary / loan maangna', 'advance salary, salary advance, staff loan, udhaar',
  ['Yeh HR ka vishay hai — Pulse → HR Helpdesk mein ticket kholiye.', 'Rakesh (HR) aapse seedha baat karenge.'],
  null, { audience: 'INTERNAL' });

// ---------------------------------------------------------------- Corrections (13)
S('COR-01', 'Corrections', 'Student ka naam / mobile kaise theek karein', 'name correction, naam galat, spelling galat, mobile galat, number change, correction form, data theek, galti theek',
  ['Students → Corrections → "Raise Correction" kholiye.', 'Student ID daaliye, field chuniye (Name / Mobile / Email…).', 'Old Value apne aap aata hai; New Value likhiye aur reason likhiye.', 'Submit — Operations (Monika / Meghna) approve karke apply karti hain.'],
  SC('STUDENTS', 'CORRECTIONS', 'Corrections'), { audience: 'ALL' });
S('COR-02', 'Corrections', 'Correction ka status kaise dekhein', 'correction status, correction pending, meri correction, correction kahan, correction approved',
  ['Students → Corrections kholiye, apni request ID search kariye.', 'Ya Tasks → Approvals → "Waiting on Others" — wahan likha hota hai kis ke paas pending hai.'],
  SC('STUDENTS', 'CORRECTIONS', 'Corrections'), { audience: 'ALL' });
S('COR-03', 'Corrections', 'Correction approve kaise karein (Operations)', 'approve correction, correction approve karna, apply correction, approve and apply',
  ['Tasks → Approvals → "Act Now" kholiye.', 'Correction par Old → New dekhiye, "Approve & Apply" dabaiye.', 'Button "Working…" → "Done ✓" dikhayega aur item "Done" tab mein chala jaayega.', 'Apni khud ki request aap approve nahi kar sakte — koi aur karega.'],
  SC('TASKS', 'DEFAULT', 'Approvals'), { audience: 'ADMIN' });
S('COR-04', 'Corrections', 'Money / fee correction kaun approve karta hai', 'money correction, fee correction approve, paid correction, discount correction, financial correction',
  ['Money wali correction (fee, paid, discount, refund, cancel) sirf queue mein jaati hai.', 'Accounts (Shankar) verify karte hain; Partner branch par fee kam karna CMD decide karte hain.', 'Operations aur branch staff khud money nahi badalte.'],
  SC('STUDENTS', 'CORRECTIONS', 'Corrections'), { audience: 'ALL' });
S('COR-05', 'Corrections', 'Counselor / added by galat hai', 'added by, counselor galat, lead added by, counselling by, staff attribution, credit galat',
  ['Corrections → Raise Correction → field "Lead Added By / Counselor".', 'Sahi staff ka naam likhiye — yeh correction apne aap turant apply ho jaati hai.'],
  SC('STUDENTS', 'CORRECTIONS', 'Corrections'), { audience: 'ALL' });
S('COR-06', 'Corrections', 'Course galat select ho gaya', 'course galat, wrong course, course change, course badalna',
  ['Corrections → Raise Correction → field "Course".', 'Sahi course 399 ki list se likhiye. Agar fee bhi badalti hai to alag se fee correction bhariye.'],
  SC('STUDENTS', 'CORRECTIONS', 'Corrections'), { audience: 'ALL' });
S('COR-07', 'Corrections', 'Admission date galat hai', 'admission date, date galat, joining date, wrong date',
  ['Corrections → field "Admission Date", Old aur New date likhiye, reason dijiye.'],
  SC('STUDENTS', 'CORRECTIONS', 'Corrections'), { audience: 'ALL' });
S('COR-08', 'Corrections', 'Correction reject ho gayi', 'correction rejected, correction reject, return correction',
  ['Corrections mein request kholiye — reject reason padhiye.', 'Proof / sahi value ke saath nayi request bhariye.'],
  SC('STUDENTS', 'CORRECTIONS', 'Corrections'), { audience: 'ALL' });
S('COR-09', 'Corrections', 'Correction ke saath proof kaise lagayein', 'correction proof, proof attach, screenshot lagana, document lagana',
  ['Raise Correction form mein "Proof" par photo / PDF lagaiye (8 KB+).', 'Money correction mein receipt ka scan zaroori hai.'],
  SC('STUDENTS', 'CORRECTIONS', 'Corrections'), { audience: 'ALL' });
S('COR-10', 'Corrections', 'Duplicate student bana diya', 'duplicate student, do baar admission, double admission, same student twice, duplicate entry',
  ['Naya admission mat bhariye aur khud kuch delete mat kariye.', 'Dono Student ID likh kar Helpdesk ticket bhejiye (Category: Duplicate student).', 'Accounts / Admin team sahi record rakh kar doosra merge karte hain.'],
  null, { audience: 'ALL' });
S('COR-11', 'Corrections', 'Re-opened correction ka "Done" kya hai', 'reopened correction, done applied, correction reopen, applied by owner',
  ['Kuch purani corrections approve to hui thi par value apply nahi hui thi — woh re-open hain.', 'Student par value theek kariye, phir Approvals mein "Done — applied" dabaiye.'],
  SC('TASKS', 'DEFAULT', 'Approvals'), { audience: 'ADMIN' });
S('COR-12', 'Corrections', 'Batch / faculty galat hai', 'faculty galat, trainer galat, batch galat, wrong faculty',
  ['Corrections → field "Batch" ya "Faculty" chuniye, sahi value likhiye.', 'Batch badalna ho to Batch Transfer form behtar hai.'],
  SC('STUDENTS', 'CORRECTIONS', 'Corrections'), { audience: 'ALL' });
S('COR-13', 'Corrections', 'Email / address theek karna', 'email galat, address galat, address change, email change',
  ['Corrections → field "Email" ya "Address", New Value likhiye, submit.'],
  SC('STUDENTS', 'CORRECTIONS', 'Corrections'), { audience: 'ALL' });

// ---------------------------------------------------------------- Certificates (13)
S('CER-01', 'Certificates', 'Certificate kaise apply karein', 'certificate, certificate apply, ccf, certificate form, certificate banana, certificate request, praman patra',
  ['Students → All Forms → "Certificate (CCF)" form kholiye.', 'Student ID daaliye, course aur result / marks bhariye.', 'Fee poori clear honi chahiye; submit kariye.', 'Branch check → HQ approval → print. Status Students → Certificates mein.'],
  SC('STUDENTS', 'CERTIFICATES', 'Certificates'), { form: 'CERTIFICATE_CCF', audience: 'ALL' });
S('CER-02', 'Certificates', 'Certificate ka status kaise dekhein', 'certificate status, certificate kab milega, certificate pending, certificate ready, certificate kahan',
  ['Students → "Certificates" kholiye, student search kariye.', 'Stage dikhega: Branch Queue → Admin Queue → Printed / Dispatched, ya Hold (reason ke saath).'],
  SC('STUDENTS', 'CERTIFICATES', 'Certificates'), { audience: 'ALL' });
S('CER-03', 'Certificates', 'Certificate hold par kyun hai', 'certificate hold, hold certificate, certificate ruka, certificate stuck',
  ['Certificates desk mein student kholiye — hold reason likha hota hai (dues baaki, naam mismatch, exam pending).', 'Woh kami door kariye, phir "Re-submit".'],
  SC('STUDENTS', 'CERTIFICATES', 'Certificates'), { audience: 'ALL' });
S('CER-04', 'Certificates', 'Certificate par naam galat hai', 'certificate name wrong, certificate par naam galat, certificate correction',
  ['Pehle student ka naam Correction form se theek karwaiye.', 'Phir Certificates desk mein "Reprint request" bhejiye.'],
  SC('STUDENTS', 'CORRECTIONS', 'Corrections'), { audience: 'ALL' });
S('CER-05', 'Certificates', 'Certificate approve kaise karein (HQ)', 'certificate approve, approve certificate, print ok, certificate queue',
  ['Students → Certificates → Admin Queue kholiye.', 'Details aur dues check kariye, "Approve / Print OK" dabaiye.'],
  SC('STUDENTS', 'CERTIFICATES', 'Certificates'), { audience: 'ADMIN' });
S('CER-06', 'Certificates', 'Certificate verify kaise hota hai', 'verify certificate, certificate verification, certificate genuine, fake certificate check',
  ['Certificate par QR / number se verification hota hai.', 'Portal mein Students → Certificates mein number search kariye.'],
  SC('STUDENTS', 'CERTIFICATES', 'Certificates'), { audience: 'ALL' });
S('CER-07', 'Certificates', 'Exam date kaise set karein', 'exam date, exam schedule, exam kab, final exam',
  ['Faculty & LMS → "ERP MCQ Tests" ya batch screen mein exam date set kariye.', 'Exam ke baad result daal kar certificate apply hota hai.'],
  SC('FACULTY_LMS', 'ERP_MCQ_TESTS', 'Tests'));
S('CER-08', 'Certificates', 'Certificate dispatch / courier', 'certificate dispatch, courier, certificate bhejna, certificate delivery',
  ['Printed certificates HQ se branch ko jaate hain.', 'Certificates desk mein "Dispatched" stage aur date dikhti hai; branch "Received" mark kare.'],
  SC('STUDENTS', 'CERTIFICATES', 'Certificates'));
S('CER-09', 'Certificates', 'Partner branch certificate', 'partner certificate, franchise certificate, partner connect certificate',
  ['Partner Hub → "Partner Connect & Certs" kholiye.', 'Student ka certificate form wahi se bhejiye; status bhi wahi dikhega.'],
  SC('FRANCHISE', 'PARTNER_CONNECT_CERTS', 'Partner Certs'), { audience: 'ALL' });
S('CER-10', 'Certificates', 'Marks / result kaise daalein', 'marks, result, result daalna, marks entry, grade',
  ['Faculty & LMS → batch kholiye → student ke marks / result bhariye.', 'Result save hone par certificate form mein apne aap aata hai.'],
  SC('FACULTY_LMS', 'BATCHES_ROLLCALL_FIX', 'Batches'));
S('CER-11', 'Certificates', 'Duplicate certificate chahiye', 'duplicate certificate, certificate kho gaya, lost certificate, second copy',
  ['Students → All Forms → Certificate form mein "Duplicate copy" chuniye.', 'Reason likhiye; fee lagti ho to receipt lagaiye.'],
  SC('STUDENTS', 'CERTIFICATES', 'Certificates'), { audience: 'ALL' });
S('CER-12', 'Certificates', 'Certificate ke liye dues clear hone chahiye?', 'certificate dues, dues baaki certificate, fee pending certificate',
  ['Haan — dues baaki hone par certificate hold mein jaata hai.', 'Pehle Due Receipt se dues clear kariye, phir certificate apne aap aage badhta hai.'],
  SC('STUDENTS', 'DEFAULTERS', 'Defaulters'), { audience: 'ALL' });
S('CER-13', 'Certificates', 'Student career portal / placement', 'placement, job, career portal, placement cell, job help',
  ['Faculty & LMS → "Student Career Portal" kholiye.', 'Student ka resume aur placement status wahan update kariye.'],
  SC('FACULTY_LMS', 'STUDENT_CAREER_PORTAL', 'Career Portal'));

// ---------------------------------------------------------------- Leads (17)
S('LEA-01', 'Leads', 'Naya lead kaise daalein', 'new lead, naya lead, lead add, enquiry, inquiry, walk in, lead entry, lead daalna',
  ['Leads tab → "New Lead" kholiye (ya All Forms → New Lead Enquiry).', 'Naam, mobile, course interest aur source bhariye.', 'Save — lead aapke naam se "Leads Queue" mein aa jaata hai.'],
  SC('LEADS', 'NEW_LEAD', 'New Lead'), { form: 'NEW_LEAD_ENQUIRY', audience: 'ALL' });
S('LEA-02', 'Leads', 'Lead follow-up kaise karein', 'follow up, follow-up, lead follow, callback, lead call, call back, followup date',
  ['Leads → "Queue" kholiye — aaj ke follow-ups upar dikhte hain.', 'Call / WhatsApp button se baat kariye.', 'Result chuniye (Interested / Not now / Admission) aur agli follow-up date + time slot set kariye.'],
  SC('LEADS', 'QUEUE', 'Leads Queue'), { audience: 'ALL' });
S('LEA-03', 'Leads', 'Lead ko admission mein kaise badlein', 'convert lead, lead to admission, lead convert, admission from lead',
  ['Lead kholiye → "Convert to Admission".', 'Admission form lead ki details ke saath khulta hai — fee aur receipt bhar kar submit kariye.'],
  SC('LEADS', 'QUEUE', 'Leads Queue'), { audience: 'ALL' });
S('LEA-04', 'Leads', 'Lead ka stage kaise badlein', 'lead stage, stage change, hot lead, warm, cold, lead status',
  ['Lead kholiye → stage chuniye (Untouched / Average / Hot …) aur note likhiye.', 'Har call ke baad stage update rakhiye — team ko sahi picture milti hai.'],
  SC('LEADS', 'QUEUE', 'Leads Queue'), { audience: 'ALL' });
S('LEA-05', 'Leads', 'Franchise lead kahan hai', 'franchise lead, franchise enquiry, b2b lead, partner lead, franchise crm',
  ['Franchise tab → "Franchise Leads CRM" kholiye.', 'Franchise enquiry ke liye number: 74138.50777 / 74138.10777 (student number mix mat kariye).'],
  SC('FRANCHISE', 'FRANCHISE_LEADS_CRM', 'Franchise Leads'), { audience: 'FRANCHISE' }); // v12.1.75: CMD 18-Dec-2026 — Counselors do not see Franchise Leads
S('LEA-06', 'Leads', 'Lead kisi aur ko assign kaise karein', 'assign lead, lead transfer, lead handover, lead dusre ko, reassign',
  ['Lead kholiye → "Assign / Hand over" → staff chuniye.', 'Daytime mein ruke hue leads apne aap team ko hand over ho sakte hain (SLA board).'],
  SC('LEADS', 'QUEUE', 'Leads Queue'));
S('LEA-07', 'Leads', 'Lead ka call record / AI call dekhna', 'call record, call recording, ai call, bolna call, call history',
  ['Lead kholiye → "Calls" section — har call ka time, duration aur summary dikhta hai.', 'AI calls sirf Brand-Owned desks par hote hain.'],
  SC('LEADS', 'QUEUE', 'Leads Queue'));
S('LEA-08', 'Leads', 'Voice AI Studio mein practice', 'voice ai, voice studio, ai agent practice, practice call, ai agent',
  ['Right-edge dock par 🎙️ AI Agent dabaiye — Voice AI Studio khulta hai.', 'Agent chuniye aur text ya voice se practice kariye; feedback 👍/👎 dijiye.'],
  SC('LEADS', 'VOICE_STUDIO', 'Voice Studio'));
S('LEA-09', 'Leads', 'Duplicate lead aa gaya', 'duplicate lead, same lead, lead do baar, repeat lead',
  ['Mobile number se search kariye — purana lead kholiye aur wahi follow-up jaari rakhiye.', 'Naya duplicate lead mat banaiye.'],
  SC('LEADS', 'QUEUE', 'Leads Queue'), { audience: 'ALL' });
S('LEA-10', 'Leads', 'Lead filter / search kaise karein', 'lead filter, lead search, filter leads, find lead, lead dhundhna',
  ['Leads → Queue mein upar filter strip: stage, date, source, "only mine".', 'Right-edge Smart Filter se aur detail filter lagaiye; view save kar sakte hain.'],
  SC('LEADS', 'QUEUE', 'Leads Queue'), { audience: 'ALL' });
S('LEA-11', 'Leads', 'Follow-up date filter presets', 'follow up date filter, today follow up, overdue follow up, followup filter, aaj ke follow up',
  ['Leads Queue ki filter strip mein "Follow-up: Today / Overdue / Tomorrow" chuniye.', 'Overdue wale pehle call kariye.'],
  SC('LEADS', 'QUEUE', 'Leads Queue'), { audience: 'ALL' });
S('LEA-12', 'Leads', 'Lead ko consultation book karna', 'consultation, career consultation, counselling book, appointment, visit book',
  ['Lead kholiye → stage "Consultation booked", date / time likhiye.', 'Yaad rakhiye: demo nahi — 1-on-1 Expert Career Consultation.'],
  SC('LEADS', 'QUEUE', 'Leads Queue'), { audience: 'ALL' });
S('LEA-13', 'Leads', 'WhatsApp par lead ko message', 'whatsapp lead, message lead, wa message, whatsapp bhejna',
  ['Lead kholiye → WhatsApp button — template message chuniye.', 'Students ke liye Retail number, Franchise ke liye 10777 number hi use hota hai.'],
  SC('LEADS', 'QUEUE', 'Leads Queue'), { audience: 'ALL' });
S('LEA-14', 'Leads', 'Lead source kaise likhein', 'lead source, source, kahan se aaya, walk in, facebook lead, google lead',
  ['New Lead form mein "Source" chuniye: Walk-in, Call, Google, Facebook / Instagram, Reference.', 'Sahi source se marketing ka ROI pata chalta hai.'],
  SC('LEADS', 'NEW_LEAD', 'New Lead'), { audience: 'ALL' });
S('LEA-15', 'Leads', 'Lost lead kaise close karein', 'lost lead, lead close, not interested, lead band, junk lead',
  ['Lead kholiye → stage "Lost / Not interested", reason chuniye.', 'Junk / galat number ho to "Invalid" mark kariye.'],
  SC('LEADS', 'QUEUE', 'Leads Queue'), { audience: 'ALL' });
S('LEA-16', 'Leads', 'Sales performance kaise dekhein', 'sales performance, conversion report, my performance, target, mera target',
  ['Tasks / Home par "My Progress" card dekhiye.', 'Team ke liye Franchise → Sales Performance ya Admissions Intel.'],
  SC('STUDENTS', 'ADMISSIONS_INTEL', 'Admissions Intel'));
S('LEA-17', 'Leads', 'Google review / GMB request', 'google review, review mangna, gmb, rating, review link',
  ['Reviews & DM tab → "Reviews" kholiye.', 'Student ko review link WhatsApp par bhejiye; leaderboard wahin dikhta hai.'],
  SC('DM', 'REVIEWS', 'Reviews'));

// ---------------------------------------------------------------- Attendance / Pulse / Leave (20)
S('PUL-01', 'Pulse', 'Attendance punch kaise karein', 'punch, punch in, punch out, attendance lagana, hajri, haziri, check in, check out, attendance kaise, pulse punch',
  ['Portal mein apne normal login se hi kholiye — alag Employee Code / DOB login ki zaroorat nahi.', 'Mobile par neeche "Quick Punch" bar dabaiye (laptop par Samyak Pulse card).', 'Kanha ki camera screen par jo bola jaaye (palak jhapkaiye / sir ghumaiye) kariye — 2–3 second.', '"Punched In ✓" dikhega. Time server ka IST time hota hai.'],
  null, { audience: 'INTERNAL', pulse: true });
S('PUL-02', 'Pulse', 'Pehli baar face scan / consent', 'face scan, face enroll, face register, consent, face kyun, chehra, face recognition',
  ['Pehli punch par ek consent screen aati hai: face sirf Samyak Pulse attendance ke liye match hota hai.', 'Photo save nahi hoti — sirf ek encrypted number-code (embedding) rakha jaata hai.', '"I Agree" dabaiye, phir 3 second camera ki taraf dekhiye — enrollment ho jaata hai.'],
  null, { audience: 'INTERNAL', pulse: true });
S('PUL-03', 'Pulse', 'Location / GPS error aa raha hai', 'gps error, location error, location nahi, outside geofence, bahar ho, location accuracy, gps weak',
  ['Phone ki Location ON kariye aur browser ko location permission dijiye.', 'Branch ke andar / gate ke paas 25–30 m ke andar rahiye; khidki ke paas GPS achha milta hai.', 'Accuracy 35 m se kam hone tak 5–10 second rukiye, phir punch.', 'Fake / mock location app band kariye — woh pakda jaata hai.'],
  null, { audience: 'INTERNAL', pulse: true });
S('PUL-04', 'Pulse', 'Laptop se punch kaise karein', 'laptop punch, computer se punch, desktop punch, wifi punch, office wifi',
  ['Branch office ke Wi-Fi / internet se portal kholiye.', 'Samyak Pulse card mein "Punch" dabaiye — laptop camera se face check hota hai.', 'Ghar ya bahar ke internet se laptop punch nahi hota (office IP allowlist).'],
  null, { audience: 'INTERNAL', pulse: true });
S('PUL-05', 'Pulse', 'Field / travel mein punch', 'travel mode, field mode, field work, bahar kaam, client visit, bank kaam, travel punch',
  ['Quick Punch bar mein "🚗 Travel" ON kariye.', 'Purpose chuniye (Bank, Client visit, Govt office, Event, Branch visit, Other).', 'Punch par "Travel" badge lagta hai aur HR ko dikhta hai. Field mode HR (Rakesh) aapke liye ON karte hain.'],
  null, { audience: 'INTERNAL', pulse: true });
S('PUL-06', 'Pulse', 'Din mein kitni baar punch kar sakte hain', 'multiple punch, lunch break punch, bahar jaana, in out, kitni baar punch, break punch',
  ['Din mein jitni baar chahiye In → Out pairs kar sakte hain (lunch, bank, branch visit).', 'Sirf ek hi button dobara 60–120 second mein dabane par rok hai (double-tap shield).'],
  null, { audience: 'INTERNAL', pulse: true });
S('PUL-07', 'Pulse', 'Network weak hai — punch ka kya hoga', 'network weak, no internet punch, signal nahi, offline punch, punch fail network',
  ['Weak signal par punch phone mein queue ho jaata hai aur network aate hi apne aap bhej diya jaata hai.', 'Bar par "1 punch queued" dikhega — app band mat kariye.', 'Record server ke IST time par hota hai; HR ko queue ka time bhi dikhta hai.'],
  null, { audience: 'INTERNAL', pulse: true });
S('PUL-08', 'Pulse', 'Face match fail ho raha hai', 'face fail, face not matching, face match nahi, liveness fail, camera error, blink nahi',
  ['Seedhi roshni mein, chashma / mask hata kar camera ki taraf dekhiye.', 'Jo challenge aaye wahi kariye (palak jhapkana / sir left-right).', 'Photo, screen ya gallery se kaam nahi chalega. Baar-baar fail ho to HR (Rakesh) se re-enroll karwaiye.'],
  null, { audience: 'INTERNAL', pulse: true });
S('PUL-09', 'Pulse', 'Chutti (leave) kaise apply karein', 'leave, chutti, leave apply, holiday apply, sick leave, casual leave, leave request, chhutti',
  ['Samyak Pulse → "Leaves" kholiye.', 'Leave type, date(s) aur reason likhiye; zaroorat ho to document lagaiye.', 'Submit — manager / HR approve karte hain; status wahi dikhta hai.'],
  SC('HR', 'LEAVE_SHIFT_DESK', 'Leave & Shift'), { audience: 'INTERNAL' });
S('PUL-10', 'Pulse', 'Leave cancel kaise karein', 'leave cancel, chutti cancel, cancel leave',
  ['Pulse → Leaves mein apni pending leave kholiye → "Cancel".', 'Approved leave cancel karne ke liye HR ko ticket bhejiye.'],
  SC('HR', 'LEAVE_SHIFT_DESK', 'Leave & Shift'), { audience: 'INTERNAL' });
S('PUL-11', 'Pulse', 'Punch miss ho gaya — regularization', 'punch miss, bhool gaya punch, missed punch, regularization, regularize, attendance correction',
  ['Pulse → "Regularization" kholiye.', 'Date, sahi In / Out time aur reason likhiye.', 'HR approve kare to attendance theek ho jaati hai (purana record mitaya nahi jaata).'],
  SC('HR', 'ATTENDANCE', 'Attendance'), { audience: 'INTERNAL' });
S('PUL-12', 'Pulse', 'Apni attendance / calendar kaise dekhein', 'my attendance, attendance dekhna, calendar, present absent, mera attendance, late mark',
  ['Samyak Pulse → "Calendar" kholiye.', 'Har din ka status: P / HD / A / L / WO, first In aur last Out dikhta hai.'],
  SC('HR', 'ATTENDANCE_PULSE', 'Attendance Pulse'), { audience: 'INTERNAL' });
S('PUL-13', 'Pulse', 'Shift / timing kaise pata karein', 'shift, timing, office time, duty time, shift kya hai, duty slot',
  ['Pulse home par aaj ki shift aur duty slots dikhte hain.', 'Shift badalni ho to HR ko ticket bhejiye.'],
  SC('HR', 'LEAVE_SHIFT_DESK', 'Leave & Shift'), { audience: 'INTERNAL' });
S('PUL-14', 'Pulse', 'Students ki attendance kaise lagayein', 'student attendance, batch attendance, roll call, class attendance, students ki hajri',
  ['Faculty & LMS → "Batches / Roll Call" kholiye (mobile par Batch Attendance).', 'Batch chuniye, present students tick kariye, save.'],
  SC('FACULTY_LMS', 'BATCHES_ROLLCALL_FIX', 'Batches'), { audience: 'INTERNAL' });
S('PUL-15', 'Pulse', 'Student attendance report', 'student attendance report, attendance pulse, kaun nahi aa raha, absent students',
  ['Faculty & LMS → "Student Attendance Pulse" kholiye.', 'Lagatar absent students upar dikhte hain — unhe call kariye.'],
  SC('FACULTY_LMS', 'STUDENT_ATTENDANCE_PULSE', 'Student Attendance'));
S('PUL-16', 'Pulse', 'Pulse policy / modes (HR & Admin)', 'pulse policy, geofence setting, ip allowlist, attendance policy, strict mode, practice mode, pulse settings',
  ['HR & Payroll → Live Attendance → "Pulse Policy" panel kholiye (CMD, Rakesh, Admins).', 'Har employee ka mode: Office (mobile geofence), Laptop (office IP), Field (travel), Exempt.', 'Branch ka radius (25–30 m) aur office IP / Wi-Fi list wahi set hoti hai. Practice → Strict switch sirf CMD ke paas hai.'],
  SC('HR', 'ATTENDANCE', 'Attendance'), { audience: 'ADMIN' });
S('PUL-17', 'Pulse', 'Attendance flags / buddy punch HR review', 'attendance flags, hr flags, punch flags, buddy punch, proxy attendance, suspicious punch',
  ['HR & Payroll → Attendance → "Pulse Flags" mein Practice Mode ke fail checks dikhte hain.', 'Har flag ka reason (face, location, device) dekhiye aur "Reviewed" mark kariye.'],
  SC('HR', 'ATTENDANCE', 'Attendance'), { audience: 'ADMIN' });
S('PUL-18', 'Pulse', 'Purana Employee Code / DOB login', 'employee code login, dob login, ess login, pulse login, purana login, ess password',
  ['Samyak Pulse ab portal ke normal login se chalta hai — alag Employee Code / DOB login band hai.', 'Agar aapka portal login nahi hai to HR (Rakesh) se apna email Pulse mein link karwaiye.'],
  null, { audience: 'INTERNAL', pulse: true });
S('PUL-19', 'Pulse', 'Office activity pulse', 'office activity, activity pulse, kaun kya kar raha, team activity',
  ['Faculty & LMS → "Office Activity Pulse" ya Activity Pulse page.', 'Team ki live activity (I / We) dikhti hai.'],
  SC('FACULTY_LMS', 'OFFICE_ACTIVITY_PULSE', 'Activity Pulse'));
S('PUL-20', 'Pulse', 'Night curfew mein portal kyun band hai', 'night curfew, raat ko portal, portal band raat, 9 pm, login nahi raat',
  ['Raat 9 baje se subah 7 baje (IST) tak zyaadatar roles ke liye portal band rehta hai — Night Curfew.', 'Subah 7 baje ke baad login kariye. Zaroori kaam ho to apne manager se baat kariye.'],
  null, { audience: 'ALL' });

// ---------------------------------------------------------------- Partner Support (11)
S('PRT-01', 'Partner Support', 'Partner support ticket kaise kholein', 'partner ticket, partner support, partner query, franchise support, partner problem, support ticket partner',
  ['Partner Hub → "Partner Support" kholiye.', '"New ticket" — category (policy, billing, software, certificate) aur problem likhiye.', 'L1 Priyanka 24 ghante mein, L2 Girish 48 ghante mein jawab dete hain.'],
  SC('FRANCHISE', 'PARTNER_SUPPORT', 'Partner Support'), { audience: 'ALL' });
S('PRT-02', 'Partner Support', 'Royalty kaise calculate hoti hai', 'royalty, royalty calculation, royalty kitni, monthly royalty, royalty bill',
  ['Royalty = mahine ki revenue ka 11% + royalty par 18% GST + ₹354 SIM charge har active center.', 'Partner Hub → Royalty Status mein bill aur due date dikhti hai.'],
  SC('FRANCHISE', 'ROYALTY_AUTO', 'Royalty'), { audience: 'ALL' });
S('PRT-03', 'Partner Support', 'Royalty hold kya hai', 'royalty hold, royalty pending, hold lag gaya, royalty unpaid',
  ['Royalty bill 15 tareekh tak unpaid ho to kuch partner forms hold ho jaate hain.', 'Royalty pay karke UTR Partner Hub mein daaliye — hold hat jaata hai.'],
  SC('FRANCHISE', 'ROYALTY_AUTO', 'Royalty'), { audience: 'ALL' });
S('PRT-04', 'Partner Support', 'Partner fee kam karna / waiver', 'partner discount, partner fee waiver, partner fee reduce, franchise fee kam',
  ['Partner branch par fee kam karna, waiver ya refund sirf CMD decide karte hain.', 'Partner Support ticket mein request likhiye; Girish / Priyanka recommendation ke saath CMD ko bhejte hain.'],
  SC('FRANCHISE', 'PARTNER_SUPPORT', 'Partner Support'), { audience: 'ALL' });
S('PRT-05', 'Partner Support', 'Partner 360 / center details', 'partner 360, partner details, center details, franchise center, all branches',
  ['Franchise → "Partner 360 & Centers" kholiye.', 'Center ka status, contact, royalty aur students wahi dikhte hain.'],
  SC('FRANCHISE', 'PARTNER_360', 'Partner 360'));
S('PRT-06', 'Partner Support', 'Partner onboarding', 'partner onboarding, new franchise, franchise onboarding, naya partner',
  ['Franchise → "Onboarding" kholiye.', 'Har step (agreement, fee, setup, training) tick hota hai; installments Fee & Installments mein.'],
  SC('FRANCHISE', 'ONBOARDING_EXCEL_30', 'Onboarding'));
S('PRT-07', 'Partner Support', 'Partner meeting notes (MoM)', 'mom, meeting notes, partner meeting, minutes of meeting',
  ['Franchise → "MoM Meetings" kholiye → New meeting.', 'Points aur action items likhiye; partner ko bhi dikhte hain.'],
  SC('FRANCHISE', 'MOM_MEETINGS', 'Meetings'));
S('PRT-08', 'Partner Support', 'Partner trainer request', 'trainer request, faculty request partner, partner trainer, request trainer',
  ['Hiring → "Request Trainer" form (partners ke liye eligibility check hota hai).', 'Subject, timing aur budget likhiye, submit.'],
  SC('HIRING', 'REQUEST_TRAINER', 'Request Trainer'), { audience: 'ALL' });
S('PRT-09', 'Partner Support', 'Partner ka software / login issue', 'partner login, partner password, partner software issue, partner portal problem',
  ['Partner Support ticket kholiye, category "Software / Login".', 'Screenshot lagaiye; L1 team 24 ghante mein theek karti hai.'],
  SC('FRANCHISE', 'PARTNER_SUPPORT', 'Partner Support'), { audience: 'ALL' });
S('PRT-10', 'Partner Support', 'Partner ticket kaise close hota hai', 'partner ticket close, ticket resolve, decide and close',
  ['Partner Support team decision likh kar "Decide & close" dabati hai.', 'Partner ko decision note dikhta hai; zaroorat ho to reopen kar sakte hain.'],
  SC('FRANCHISE', 'PARTNER_SUPPORT', 'Partner Support'), { audience: 'ALL' });
S('PRT-11', 'Partner Support', 'Franchise helpline number', 'franchise number, partner helpline, franchise contact, 10777, 50777',
  ['Franchise / partner ke liye: 74138.50777 aur 74138.10777.', 'Students ke liye alag Retail number 9.105.106.105 hai — dono mix mat kariye.'],
  null, { audience: 'ALL' });

// ---------------------------------------------------------------- Inventory (8)
S('INV-01', 'Inventory', 'Branch stock / kit kaise dekhein', 'stock, inventory, kit stock, books stock, stock kitna, branch kit',
  ['Reviews & DM → "Branch Kit" (ya Operations → Inventory) kholiye.', 'Branch ka stock aur issue history dikhta hai.'],
  SC('DM', 'BRANCH_KIT', 'Branch Kit'));
S('INV-02', 'Inventory', 'Student ko kit / book issue', 'kit issue, book issue, kit dena, material issue',
  ['Student 360 kholiye → "Kit / Books" → issue mark kariye.', 'Kit fee alag receipt hai — course dues mein mat jodiye.'],
  SC('STUDENTS', 'DIRECTORY', 'Student Directory'), { audience: 'ALL' });
S('INV-03', 'Inventory', 'Stock khatam — naya kaise mangayein', 'stock request, kit mangana, stock order, books mangana, refill stock',
  ['Helpdesk / Tasks mein "Stock request" ticket kholiye — item aur quantity likhiye.', 'HO godown team dispatch karti hai; aane par "Received" mark kariye.'],
  SC('TASKS', 'DEFAULT', 'Tasks'));
S('INV-04', 'Inventory', 'Company stock / assets kaun dekh sakta hai', 'company stock, assets, company assets, godown',
  ['Company Stock / Assets: CMD, Sub-Admins, Rakesh, Mahip aur godown team.', 'Baaki staff apni branch ka stock hi dekhte hain.'],
  null, { audience: 'INTERNAL' });
S('INV-05', 'Inventory', 'Computer / asset kharab hai', 'computer kharab, system kharab, asset repair, pc repair, laptop kharab, projector',
  ['Helpdesk ticket kholiye — category "Asset / Repair", asset ka naam aur problem.', 'Repair ka bill Center Expense mein head "Repair" se daaliye.'],
  null, { audience: 'INTERNAL' });
S('INV-06', 'Inventory', 'Voucher kaise issue karein', 'voucher, exam voucher, voucher issue, voucher code',
  ['Student 360 → Vouchers → issue; voucher fee alag receipt hai.'],
  SC('STUDENTS', 'DIRECTORY', 'Student Directory'));
S('INV-07', 'Inventory', 'Stock audit', 'stock audit, inventory audit, stock count, physical count',
  ['Mahine ke end par branch stock count kariye.', 'Branch Kit screen mein physical count bhariye — mismatch Operations ko jaata hai.'],
  SC('DM', 'BRANCH_KIT', 'Branch Kit'));
S('INV-08', 'Inventory', 'Branch marketing material', 'pamphlet, banner, standee, marketing material, branding material',
  ['Reviews & DM → Branch Kit mein marketing kit list hai.', 'Naya material chahiye to DM team ko ticket bhejiye.'],
  SC('DM', 'BRANCH_KIT', 'Branch Kit'));

// ---------------------------------------------------------------- HR (13)
S('HRM-01', 'HR', 'Naya staff onboarding', 'staff onboarding, new staff, naya staff, joining, new joiner, employee add',
  ['HR & Payroll → "Staff Onboarding" kholiye.', 'Joiner ki details, role aur branch bhariye, documents lagaiye.', 'Gate-1 (portal login) Sub-Admin approve karte hain; Gate-2 (attendance & payroll) Rakesh.'],
  SC('HR', 'STAFF_ONBOARDING', 'Staff Onboarding'), { audience: 'ADMIN' });
S('HRM-02', 'HR', 'Salary slip kaise dekhein', 'salary slip, payslip, pay slip, salary slip download',
  ['Samyak Pulse → "Slips" mein apni salary slip PDF milti hai (jab HR publish kare).', 'Salary se jude sawal sirf HR (Rakesh) ko Pulse Helpdesk ticket se bhejiye.'],
  null, { audience: 'INTERNAL' });
S('HRM-03', 'HR', 'HR helpdesk ticket', 'hr ticket, hr problem, hr query, hr helpdesk, hr se baat',
  ['Samyak Pulse → "HR Helpdesk" → New ticket.', 'Category aur sawal likhiye; reply wahin aata hai.'],
  null, { audience: 'INTERNAL' });
S('HRM-04', 'HR', 'Hiring request kaise bhejein', 'hiring request, staff chahiye, new hiring, vacancy, requirement',
  ['Hiring → "Request Form" kholiye.', 'Role, branch, timing aur reason likhiye; submit.', 'Status Hiring → Open Reqs aur Hiring Tasks mein.'],
  SC('HIRING', 'REQUEST_FORM', 'Hiring Request'));
S('HRM-05', 'HR', 'Ready bench / candidates', 'ready bench, candidates, bench, cv, resumes',
  ['Hiring → "Bench" kholiye — ready candidates aur unke notes.'],
  SC('HIRING', 'BENCH', 'Ready Bench'));
S('HRM-06', 'HR', 'Open hiring requests', 'open reqs, open requirements, hiring status, hiring pending',
  ['Hiring → "Open Reqs" kholiye — har request ka stage aur owner.'],
  SC('HIRING', 'OPEN_REQS', 'Open Reqs'));
S('HRM-07', 'HR', 'Compliance (PF / ESI) kahan', 'compliance, pf, esi, statutory, compliances',
  ['HR & Payroll → "Compliances" (HR / CMD).'],
  SC('HR', 'COMPLIANCES', 'Compliances'), { audience: 'ADMIN' });
S('HRM-08', 'HR', 'Staff ka role / access badalna', 'access change, role change, permission, portal access, user access',
  ['Admin → "Users Directory" (CMD / Sub-Admins).', 'Role aur branches badaliye; har change audit mein likha jaata hai.'],
  SC('ADMIN', 'USERS_DIRECTORY', 'Users'), { audience: 'ADMIN' });
S('HRM-09', 'HR', 'Staff exit / resignation', 'resignation, exit, staff chhod raha, relieving, last day',
  ['HR ko Pulse Helpdesk ticket se resignation bhejiye.', 'HR access band karta hai aur full & final process karta hai.'],
  null, { audience: 'INTERNAL' });
S('HRM-10', 'HR', 'Login 1 desktop + 1 mobile limit', 'device limit, login limit, logout ho gaya, dusre device, session limit',
  ['Har user ek desktop aur ek mobile par hi login reh sakta hai.', 'Naye device par login karne se purana session band ho jaata hai — yeh suraksha ke liye hai.'],
  null, { audience: 'ALL' });
S('HRM-11', 'HR', 'HR letters (offer / experience)', 'offer letter, experience letter, hr letter, appointment letter',
  ['HR & Payroll → Letters (HR / CMD).', 'Template chuniye, details bhariye, PDF banaiye.'],
  SC('HR', 'ONBOARDING', 'HR'), { audience: 'ADMIN' });
S('HRM-12', 'HR', 'Week off / holiday list', 'holiday list, week off, chhuttiyan, holidays, off day',
  ['Samyak Pulse → Calendar mein holidays aur weekly off dikhte hain.'],
  null, { audience: 'INTERNAL' });
S('HRM-13', 'HR', 'Payroll kab finalize hota hai', 'payroll, salary kab, salary date, month lock',
  ['HR mahine ke end mein attendance lock karta hai, phir payroll.', 'Salary amounts sirf HR / CMD dekhte hain — sawal Pulse Helpdesk se bhejiye.'],
  null, { audience: 'INTERNAL' });

// ---------------------------------------------------------------- Approvals (11)
S('APR-01', 'Approvals', 'Mere approvals kahan hain', 'approvals, my approvals, pending approval, approval kahan, mere approval, act now',
  ['Tasks → Approvals kholiye.', '"Act Now" mein sirf woh items hain jinka faisla aapko karna hai.', '"Waiting on Others" mein aapke bheje hue items, "Done & Auto-Approved" mein history.'],
  SC('TASKS', 'DEFAULT', 'Approvals'));
S('APR-02', 'Approvals', 'Approve button kaam nahi kar raha', 'approve not working, button kaam nahi, approve nahi ho raha, button dead, nothing happens',
  ['Button dabane par "Working…" aur phir "Done ✓" dikhna chahiye.', 'Error aaye to wahi item ke neeche likha hota hai (jaise "yeh Shankar ka item hai").', 'Kuch na ho to page refresh karke dobara; phir bhi ho to Helpdesk ticket bhejiye.'],
  SC('TASKS', 'DEFAULT', 'Approvals'));
S('APR-03', 'Approvals', 'Reject kaise karein', 'reject, reject karna, approval reject, deny',
  ['Item ke "Reason" box mein kam se kam 5 akshar ka reason likhiye.', '"Reject" dabaiye — bhejne wale ko reason dikhta hai.'],
  SC('TASKS', 'DEFAULT', 'Approvals'));
S('APR-04', 'Approvals', 'Auto-approval kya hai', 'auto approve, auto approved, apne aap approve, auto approval',
  ['Chhote, safe items 6 working hours ke baad apne aap approve hote hain (sirf Tier 1).', 'Partner fee reduction kabhi auto-approve nahi hota.', 'Done & Auto-Approved tab mein dikhte hain; galat lage to "Reverse".'],
  SC('TASKS', 'DEFAULT', 'Approvals'));
S('APR-05', 'Approvals', 'Maine request bheji — kiske paas hai', 'waiting on others, kiske paas pending, request kahan, who approves',
  ['Tasks → Approvals → "Waiting on Others".', 'Har item par owner ka naam aur kab se pending hai likha hota hai.'],
  SC('TASKS', 'DEFAULT', 'Approvals'));
S('APR-06', 'Approvals', 'Red / 🔴 item ka matlab', 'red item, red approval, careful look, risk red, 🔴',
  ['🔴 = zyada risk: Partner fee reduction, salary, Tier-3, bada amount.', 'Inhe dhyan se padh kar reason ke saath decide kariye.'],
  SC('TASKS', 'DEFAULT', 'Approvals'));
S('APR-07', 'Approvals', 'Department inbox', 'department inbox, dept issues, issues inbox, department queue',
  ['Accounts → "Dept Issues Inbox" — fee / money approvals tier-wise.'],
  SC('ACCOUNTS', 'DEPT_ISSUES_INBOX', 'Dept Inbox'), { audience: 'ADMIN' });
S('APR-08', 'Approvals', 'Onboarding Gate-1 approve', 'gate 1, gate-1, login approve, new staff approve, onboarding approve',
  ['Tasks → Onboarding (Gate-1) kholiye.', 'Joiner check kariye → "Approve" — unka portal login turant chalu.'],
  SC('TASKS', 'ADMIN_PENDING', 'Onboarding'), { audience: 'ADMIN' });
S('APR-09', 'Approvals', 'Approval history', 'approval history, done approvals, approved list, history',
  ['Tasks → Approvals → "Done & Auto-Approved" — pichhle 7 din ke faisle, kisne aur kab.'],
  SC('TASKS', 'DEFAULT', 'Approvals'));
S('APR-10', 'Approvals', 'Hold kaise karein', 'hold, approval hold, ruko, pause approval',
  ['Department item par "✋ Hold" dabaiye — auto-approval ruk jaata hai.', 'Baad mein Approve / Reject kariye.'],
  SC('TASKS', 'DEFAULT', 'Approvals'), { audience: 'ADMIN' });
S('APR-11', 'Approvals', 'Staff payment approval stages', 'staff payment approval, payment request approve, reimbursement approve',
  ['Stage 1: Accounts (Shankar) check → Stage 2: CMD approve → Stage 3: Accounts pay + proof.'],
  SC('ACCOUNTS', 'STAFF_PAYMENTS', 'Staff Payments'), { audience: 'ADMIN' });

// ---------------------------------------------------------------- Tasks, Helpdesk, Portal basics (14)
S('GEN-01', 'Portal', 'Helpdesk ticket kaise kholein', 'ticket, helpdesk, complaint, problem, issue report, shikayat, bug, portal issue',
  ['Right-edge dock par Helpdesk / "Report issue" dabaiye.', 'Problem, screen aur screenshot lagaiye.', 'Ticket number milta hai; status Tasks mein dikhta hai.'],
  SC('TASKS', 'DEFAULT', 'Tasks'), { audience: 'ALL' });
S('GEN-02', 'Portal', 'Tasks kahan hain', 'tasks, my tasks, to do, kaam, pending kaam',
  ['Tasks tab kholiye — "I" (mere) aur "We" (team) lens upar se chuniye.'],
  SC('TASKS', 'DEFAULT', 'Tasks'), { audience: 'ALL' });
S('GEN-03', 'Portal', 'Layout badalna (sidebar / top bar)', 'layout, sidebar, top bar, classic, pro layout, menu change',
  ['Profile menu → Layout → "Pro Sidebar" ya "Classic Top-Bar" chuniye. Aapki choice yaad rehti hai.'],
  null, { audience: 'ALL' });
S('GEN-04', 'Portal', 'I aur We lens kya hai', 'i we, lens, mine all, i lens, we lens',
  ['"I" = sirf mere items, "We" = meri team / branch ke items. Header ke pill se switch kariye.'],
  null, { audience: 'ALL' });
S('GEN-05', 'Portal', 'Portal app phone par kaise lagayein', 'install app, pwa, home screen, app download, mobile app',
  ['Phone ke Chrome mein portal kholiye → menu → "Add to Home screen".', 'Icon long-press karke "Quick Punch" shortcut bhi milta hai.'],
  null, { audience: 'ALL' });
S('GEN-06', 'Portal', 'Ask Kanha kaise use karein', 'kanha, ask kanha, kanha kaise, voice, kanha se poochna',
  ['Kanha button dabaiye, Hinglish / Hindi / English mein seedha poochiye ("UTR kahan milega?").', 'Steps ke neeche "Open Screen" aur "Show Me How" buttons hote hain.', '"Didn\'t Answer" dabane se team ko pata chalta hai kya sikhana hai.'],
  null, { audience: 'ALL' });
S('GEN-07', 'Portal', 'Filter drawer / smart filter', 'smart filter, filter drawer, advanced filter, saved view',
  ['Right edge par Filter button — branch, date, stage jaise filters; "Save view" se dobara use.'],
  null, { audience: 'ALL' });
S('GEN-08', 'Portal', 'Rules / validations kahan likhe hain', 'rules, validation rules, portal rules, policy, sop list',
  ['Admin → "Rules Audit" mein portal ke saare rules hain (Admins).', 'Staff: Kanha se seedha rule poochiye.'],
  SC('ADMIN', 'RULES_AUDIT', 'Rules'), { audience: 'INTERNAL' });
S('GEN-09', 'Portal', 'Notifications / bell', 'notification, bell, alerts, alert kahan',
  ['Header ka 🔔 bell — naye approvals, tickets aur reminders.'],
  null, { audience: 'ALL' });
S('GEN-10', 'Portal', 'Logout kaise karein', 'logout, sign out, log out, bahar nikalna',
  ['Profile menu → "Sign out". Shared computer par hamesha sign out kariye.'],
  null, { audience: 'ALL' });
S('GEN-11', 'Portal', 'Search everywhere (Cmd+K)', 'search, cmd k, ctrl k, global search, kuch bhi dhundhna',
  ['Keyboard par Ctrl+K (Mac par Cmd+K) dabaiye — students, leads, forms sab ek jagah search.'],
  null, { audience: 'ALL' });
S('GEN-12', 'Portal', 'Faculty free slots', 'free slots, faculty slots, trainer free, faculty availability',
  ['Faculty & LMS → "Free Faculty Slots" — kaun sa trainer kab free hai.'],
  SC('FACULTY_LMS', 'FREE_FACULTY_SLOTS', 'Free Slots'));
S('GEN-13', 'Portal', 'Notes / labs / brochures', 'notes, labs, brochure, study material, pdf notes',
  ['Faculty & LMS → "Notes & Labs" (students ke liye material) aur "Brochures".'],
  SC('FACULTY_LMS', 'NOTES_AND_LABS', 'Notes & Labs'), { audience: 'ALL' });
S('GEN-14', 'Portal', 'MCQ test kaise banayein', 'mcq, test banana, online test, quiz',
  ['Faculty & LMS → "ERP MCQ Tests" → New test; questions add kariye aur batch ko assign kariye.'],
  SC('FACULTY_LMS', 'ERP_MCQ_TESTS', 'Tests'));

// ---------------------------------------------------------------- Matching
const SYNONYMS_V12173 = [
  [/\b(kaise|kese|kaisey|kaise karu|kaise karein|kaise kare|how do i|how to|how can i|tarika|process|procedure|steps)\b/g, ' howto '],
  [/\b(rasid|raseed|raseedh|reciept|receit)\b/g, ' receipt '],
  [/\b(chhutti|chutti|chuttee|chhuti)\b/g, ' leave '],
  [/\b(hajri|haziri|hajiri|attendence|atendance)\b/g, ' attendance '],
  [/\b(paisa|paise|rupaye|rupees)\b/g, ' money '],
  [/\b(galat|galti|wrong|mistake|incorrect)\b/g, ' galat '],
  [/\b(kharcha|kharche|kharch)\b/g, ' expense '],
  [/\b(certi|certificat|certifcate|sertificate)\b/g, ' certificate '],
  [/\b(enquiry|inquiry|enquery)\b/g, ' enquiry lead '],
  [/\b(punching|punched)\b/g, ' punch '],
  [/\b(admision|admisson|admissn)\b/g, ' admission '],
  [/\b(approvel|aproval|approvl)\b/g, ' approval ']
];
function normV12173(s) {
  let t = String(s == null ? '' : s).toLowerCase().replace(/[“”"'`’?!.,;:()[\]{}|\\/]+/g, ' ');
  for (const [re, rep] of SYNONYMS_V12173) t = t.replace(re, rep);
  return ` ${t.replace(/\s+/g, ' ').trim()} `;
}
const HOWTO_RE_V12173 = /\b(howto|kya karu|kya karun|kya karna|kya karein|kahan|kaha|kidhar|where|which form|kaun sa|kaunsa|kab|kyun|kyu|why|karna hai|karna h|batao|bataiye|samjhao|help|madad|sop|error|nahi ho|nahi hota|nahi aa|nahi kar|kaam nahi|not working|sakte|sakta|can i|ban gaya|ban gayi|ho gaya|ho gayi|aa raha|aa rahi)\b/;
function isHowToV12173(q) { return HOWTO_RE_V12173.test(normV12173(q)); }

function audienceOkV12173(sop, viewer) {
  const v = viewer || {};
  if (v.isPartner) return sop.audience === 'ALL';
  if (sop.audience === 'ADMIN') return Boolean(v.isCmd || v.isSubAdmin || v.isHr || v.isAccounts || v.isAudit);
  if (sop.audience === 'FRANCHISE') return Boolean(v.isCmd || v.isSubAdmin || (typeof v.canSeeFranchiseB2bLeads === 'boolean' ? v.canSeeFranchiseB2bLeads : v.isFranchiseTeam));
  return true;
}

/** Best SOP for a question: { sop, score, runnerUp } or null. Phrase hits weigh 3 (multi-word) / 2 (one word); title words 1. */
function matchSopV12173(question, viewer) {
  const nq = normV12173(question);
  const words = new Set(nq.trim().split(' ').filter((w) => w.length > 2));
  let best = null; let second = null;
  for (const sop of SOPS_V12173) {
    if (!audienceOkV12173(sop, viewer)) continue;
    let score = 0;
    for (const k of sop.keys) {
      if (!k) continue;
      const nk = normV12173(k).trim();
      if (!nk) continue;
      if (nk.includes(' ')) { if (nq.includes(` ${nk} `) || nq.includes(nk)) score += 3 + nk.split(' ').length - 2; }
      else if (words.has(nk)) score += 2;
    }
    for (const w of normV12173(sop.title).trim().split(' ')) if (w.length > 3 && w !== 'howto' && words.has(w)) score += 1;
    if (!best || score > best.score) { second = best; best = { sop, score }; } else if (!second || score > second.score) second = { sop, score };
  }
  if (!best || best.score < 2) return null;
  return { sop: best.sop, score: best.score, runnerUp: second && second.score > 0 ? { id: second.sop.id, title: second.sop.title, score: second.score } : null };
}

function formatSopReplyV12173(sop) {
  return `${sop.title}:\n${sop.steps.map((s, i) => `${i + 1}. ${s}`).join('\n')}`;
}

function sopCountsV12173() {
  const byDomain = {};
  for (const s of SOPS_V12173) byDomain[s.domain] = (byDomain[s.domain] || 0) + 1;
  return { total: SOPS_V12173.length, byDomain };
}

module.exports = { SOPS_V12173, normV12173, isHowToV12173, matchSopV12173, formatSopReplyV12173, audienceOkV12173, sopCountsV12173 };
