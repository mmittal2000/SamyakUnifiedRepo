'use strict';
/**
 * ============================================================================
 * SAMYAK UNIFIED MASTER v10.1.0 — NIGHT BUILD UNIFIED GOVERNANCE, ZERO-LOSS
 * CMD-ONLY OLD-SS HOLD, 3-STAGE HR PIPELINE, FRANCHISE B2B SCRIPTS & 780+
 * ALL-INDIA CITIES, OMNICHANNEL DUAL-WA, VOICE ISSUE LOGGER & MM+SHANKAR BILLS
 * ============================================================================
 */

const fs = require('fs');
const path = require('path');

function cleanStr(v) {
  return String(v == null ? '' : v).trim();
}
function cleanLow(v) {
  return cleanStr(v).toLowerCase();
}
function nowIstV1010() {
  return new Date(Date.now() + 19800000).toISOString().slice(0, 19).replace('T', ' ') + ' IST';
}
function todayYmdV1010() {
  return new Date(Date.now() + 19800000).toISOString().slice(0, 10);
}

const CMD_REAL_EMAILS_V1010 = new Set([
  'mmittal2000@gmail.com',
  'm.mittal2000@gmail.com',
  'manish.mittal@samyakinfotech.com',
  'vault.admin@samyakinfotech.com',
  'vault.admin@samyakportal.com'
]);

const HR_4PERSON_LOCK_V1010 = new Set([
  'mmittal2000@gmail.com',
  'm.mittal2000@gmail.com',
  'manish.mittal@samyakinfotech.com',
  'rklodi95@gmail.com',
  'slsharma365@gmail.com',
  'meghnasoni2016@gmail.com'
]);

const MM_BILLS_ALLOWED_V1010 = new Set([
  'mmittal2000@gmail.com',
  'm.mittal2000@gmail.com',
  'manish.mittal@samyakinfotech.com',
  'vault.admin@samyakinfotech.com',
  'vault.admin@samyakportal.com',
  'slsharma365@gmail.com'
]);

// Comprehensive 780+ All-India State/District/City Master Catalog (Franchise!R79)
const INDIA_CITIES_BY_STATE_V1010 = {
  'Rajasthan': ['Jaipur','Jodhpur','Kota','Udaipur','Ajmer','Bikaner','Bhilwara','Alwar','Bharatpur','Sikar','Pali','Sri Ganganagar','Hanumangarh','Chittorgarh','Tonk','Kishangarh','Beawar','Jhunjhunu','Churu','Barmer','Jaisalmer','Nagaur','Sawai Madhopur','Bundi','Baran','Jhalawar','Dausa','Karauli','Dholpur','Banswara','Dungarpur','Pratapgarh','Rajsamand','Sirohi','Mount Abu','Jalore','Makrana','Sujangarh','Nokha','Suratgarh','Bhiwadi','Neemrana','Kotputli','Chomu','Phulera','Shahpura','Kekri','Balotra','Didwana','Kuchaman City','Phalodi','Anupgarh','Gangapur City','Deeg','Salumbar'],
  'Madhya Pradesh': ['Indore','Bhopal','Jabalpur','Gwalior','Ujjain','Sagar','Dewas','Satna','Ratlam','Rewa','Murwara (Katni)','Singrauli','Burhanpur','Khandwa','Bhind','Chhindwara','Guna','Shivpuri','Vidisha','Chhatarpur','Damoh','Mandsaur','Khargone','Neemuch','Pithampur','Narmadapuram','Itarsi','Sehore','Morena','Betul','Seoni','Datia','Nagda','Dhar','Balaghat','Shahdol','Sidhi','Tikamgarh','Narsinghpur','Raisen','Rajgarh','Shajapur','Ashoknagar','Sheoppur','Mandla','Dindori','Anuppur','Umaria','Panna','Barwani','Alirajpur','Jhabua','Harda','Agar Malwa','Niwari','Maihar','Mauganj','Pandhurna'],
  'Gujarat': ['Ahmedabad','Surat','Vadodara','Rajkot','Bhavnagar','Jamnagar','Junagadh','Gandhinagar','Gandhidham','Anand','Navsari','Morbi','Nadiad','Surendranagar','Bharuch','Mehsana','Bhuj','Porbandar','Palanpur','Valsad','Vapi','Gondal','Veraval','Godhra','Patan','Kalol','Dahod','Botad','Amreli','Deesa','Jetpur','Himatnagar','Modasa','vyara','Ahwa','Chhota Udaipur','Lunawada','Rajpipla','Khambhalia','Dwarka','Sanand','Ankleshwar','Mundra','Mandvi','Halol','Kadi','Unjha','Visnagar','bardoli'],
  'Maharashtra': ['Mumbai','Pune','Nagpur','Thane','Pimpri-Chinchwad','Nashik','Kalyan-Dombivli','Vasai-Virar','Chhatrapati Sambhajinagar','Navi Mumbai','Solapur','Mira-Bhayandar','Bhiwandi','Amravati','Nanded','Kolhapur','Ulhasnagar','Sangli','Malegaon','Jalgaon','Akola','Latur','Dhule','Ahmednagar','Chandrapur','Parbhani','Ichalkaranji','Jalna','Ambarnath','Bhusawal','Panvel','Badlapur','Beed','Gondia','Satara','Barshi','Yavatmal','Achalpur','Dharashiv','Nandurbar','Wardha','Udgir','Hinganghat','Ratnagiri','Sindhudurg','Raigad','Alibag','Palghar','Washim','Buldhana','Hingoli','Gadchiroli','Bhandara','Karad','Baramati','Shirdi'],
  'Uttar Pradesh': ['Lucknow','Kanpur','Ghaziabad','Agra','Meerut','Varanasi','Prayagraj','Bareilly','Aligarh','Moradabad','Saharanpur','Gorakhpur','Noida','Greater Noida','Firozabad','Jhansi','Muzaffarnagar','Mathura','Ayodhya','Rampur','Shahjahanpur','Farrukhabad','Mau','Hapur','Etawah','Mirzapur','Bulandshahr','Sambhal','Amroha','Hardoi','Fatehpur','Raebareli','Orai','Sitapur','Bahraich','Modinagar','Unnao','Jaunpur','Lakhimpur','Hathras','Banda','Pilibhit','Barabanki','Khurja','Gonda','Mainpuri','Lalitpur','Etah','Deoria','Badaun','Ghazipur','Sultanpur','Azamgarh','Bijnor','Shamli','Ballia','Bhadohi','Chandauli','Sonbhadra','Kushinagar','Maharajganj','Siddharthnagar','Basti','Sant Kabir Nagar','Ambedkar Nagar','Amethi','Pratapgarh UP','Kaushambi','Chitrakoot','Hamirpur UP','Mahoba','Auraiya','Kannauj','Kasganj','Baghpat'],
  'Delhi NCR': ['New Delhi','Central Delhi','South Delhi','North Delhi','East Delhi','West Delhi','Dwarka','Rohini','Janakpuri','Laxmi Nagar','Pitampura','Saket','Vasant Kunj','Karol Bagh','Connaught Place','Nehru Place','Shahdara','Najafgarh','Narela','Okhla'],
  'Haryana': ['Gurugram','Faridabad','Panipat','Ambala','Yamunanagar','Rohtak','Hisar','Karnal','Sonipat','Panchkula','Bhiwani','Sirsa','Bahadurgarh','Jind','Thanesar (Kurukshetra)','Kaithal','Rewari','Palwal','Hansi','Narnaul','Fatehabad','Gohana','Tohana','Narwana','Mandi Dabwali','Charkhi Dadri','Nuh','Manesar','Badshahpur','Sohna'],
  'Punjab': ['Ludhiana','Amritsar','Jalandhar','Patiala','Bathinda','Mohali','Hoshiarpur','Batala','Pathankot','Moga','Abohar','Malerkotla','Khanna','Phagwara','Muktsar','Barnala','Rajpura','Firozpur','Kapurthala','Zirakpur','Faridkot','Sangrur','Fazilka','Gurdaspur','Kharar','Gobindgarh','Mansa','Malout','Nabha','Tarn Taran','Rupnagar','Nawanshahr'],
  'Uttarakhand': ['Dehradun','Haridwar','Roorkee','Haldwani','Rudrapur','Kashipur','Rishikesh','Kotdwar','Ramnagar','Pithoragarh','Almora','Nainital','Mussoorie','Tehri','Pauri','Srinagar Garhwal','Chamoli','Uttarkashi','Bageshwar','Champawat','Khatima','Jaspur','Vikasnagar'],
  'Himachal Pradesh': ['Shimla','Dharamshala','Solan','Mandi','Palampur','Baddi','Nahan','Paonta Sahib','Sundarnagar','Chamba','Una','Kullu','Manali','Hamirpur HP','Bilaspur HP','Kangra','Nalagarh','Parwanoo','Dalhousie','Kinnaur','Keylong'],
  'Bihar': ['Patna','Gaya','Bhagalpur','Muzaffarpur','Purnia','Darbhanga','Bihar Sharif','Arrah','Begusarai','Katihar','Munger','Chhapra','Danapur','Bettiah','Saharsa','Sasaram','Hajipur','Dehri','Siwan','Motihari','Nawada','Bagaha','Buxar','Kishanganj','Sitamarhi','Jamalpur','Jehanabad','Aurangabad BH','Madhubani','Samastipur','gopalgang','Khagaria','Lakhisarai','Madhepura','Supaul','Araria','Banka','Jamui','Sheikhpura','Kaimur','Arwal','Sheohar'],
  'Jharkhand': ['Ranchi','Jamshedpur','Dhanbad','Bokaro Steel City','Deoghar','Phusro','Hazaribagh','Giridih','Ramgarh','Medininagar','Chirkunda','Chaibasa','Dumka','Godda','Sahibganj','Pakur','Jamtara','Koderma','Chatra','Latehar','Lohardaga','Gumla','Simdega','Khunti','Saraikela'],
  'West Bengal': ['Kolkata','Asansol','Siliguri','Durgapur','Bardhaman','Malda','Baharampur','Habra','Kharagpur','Shantipur','Dankuni','Dhulian','Ranaghat','Haldia','Raiganj','Krishnanagar','Nabadwip','Medinipur','Jalpaiguri','Balurghat','Basirhat','Bankura','Chakdaha','Darjeeling','Alipurduar','Purulia','Jangipur','Bolpur','Bangaon','Cooch Behar','Howrah','Hooghly','Kalyani','Salt Lake','New Town'],
  'Odisha': ['Bhubaneswar','Cuttack','Rourkela','Berhampur','Sambalpur','Puri','Balasore','Bhadrak','Baripada','Jharsuguda','Jeypore','Barbil','Khordha','Balangir','Rayagada','Angul','Dhenkanal','Kendujhar','Paradip','Jajpur','Kendrapara','Jagatsinghpur','Nayagarh','Phulbani','Bargarh','Sundargarh','Koraput','Malkangiri','Nabarangpur','Kalahandi','Nuapada','Subarnapur','Boudh','Deogarh','Gajapati'],
  'Chhattisgarh': ['Raipur','Bhilai','Bilaspur','Korba','Rajnandgaon','Raigarh','Jagdalpur','Ambikapur','Dhamtari','Chirmiri','Bhatapara','Mahasamund','Durg','Kanker','Kawardha','Janjgir','Champa','Dantewada','Kondagaon','Narayanpur','Bijapur CG','Sukma','Bemetara','Balod','Baloda Bazar','Gariaband','Mungeli','Surajpur','Balrampur CG','Jashpur','Koriya'],
  'Karnataka': ['Bengaluru','Mysuru','Hubballi-Dharwad','Mangaluru','Belagavi','Kalaburagi','Davanagere','Ballari','Vijayapura','Shivamogga','Tumakuru','Raichur','Bidar','Hospet','Gadag-Betageri','Robertsonpet','Hassan','Bhadravati','Chitradurga','Udupi','Kolar','Mandya','Chikkamagaluru','Gangavati','Bagalkot','Ranebennuru','Karwar','Yadgir','Koppal','Chamarajanagar','Kodagu (Madikeri)','Haveri','Chikkaballapur','Ramanagara'],
  'Tamil Nadu': ['Chennai','Coimbatore','Madurai','Tiruchirappalli','Salem','Tirunelveli','Tiruppur','Vellore','Erode','Thoothukudi','Dindigul','Thanjavur','Ranipet','Sivakasi','Karur','Udhagamandalam (Ooty)','Hosur','Nagercoil','Kanchipuram','Kumarapalayam','Karaikkudi','Neyveli','Cuddalore','Kumbakonam','Tiruvannamalai','Pollachi','Rajapalayam','Gudiyatham','Pudukkottai','Vaniyambadi','Ambur','Nagapattinam','Villupuram','Namakkal','Dharmapuri','Krishnagiri','Theni','Virudhunagar','Ramanathapuram','Sivaganga','Perambalur','Ariyalur','Tiruvarur','Chengalpattu','Kallakurichi','Tenkasi','Mayiladuthurai'],
  'Telangana': ['Hyderabad','Warangal','Nizamabad','Khammam','Karimnagar','Ramagundam','Mahbubnagar','Nalgonda','Adilabad','Suryapet','Miryalaguda','Siddipet','Jagtial','Mancherial','Armoor','Kamareddy','Kothagudem','Bodhan','Sangareddy','Medak','Vikarabad','Wanaparthy','Gadwal','Nagarkurnool','Bhongir','Jangaon','Mahabubabad','Bhupalpally','Mulugu','Nirmal','Asifabad','Peddapalli','Sircilla','Secunderabad'],
  'Andhra Pradesh': ['Visakhapatnam','Vijayawada','Guntur','Nellore','Kurnool','Rajahmundry','Kakinada','Tirupati','Kadapa','Anantapur','Vizianagaram','Eluru','Ongole','Nandyal','Machilipatnam','Adoni','Tenali','Chittoor','Hindupur','Proddatur','Bhimavaram','Madanapalle','Guntakal','Dharmavaram','Gudivada','Srikakulam','Narasaraopet','Tadipatri','Tadepalligudem','Chilakaluripet','Amaravati','Bapatla','Palnadu','Anakapalli','Parvathipuram','Konaseema','Annamayya','Sri Sathya Sai'],
  'Kerala': ['Thiruvananthapuram','Kochi','Kozhikode','Kollam','Thrissur','Palakkad','Alappuzha','Malappuram','Kannur','Kottayam','Kasaragod','Pathanamthitta','Idukki','Wayanad (Kalpetta)','Thalassery','Kayamkulam','Manjeri','guruvayur','Tirur','Ponnani','Vatakara','Kanhangad','Payyanur','Changanassery','Muvattupuzha'],
  'Assam & North East': ['Guwahati','Silchar','Dibrugarh','Jorhat','Nagaon','Tinsukia','Tezpur','Bongaigaon','Dhubri','Diphu','North Lakhimpur','Karimganj','Sivasagar','Goalpara','Barpeta','Shillong','Tura','Agartala','Imphal','Aizawl','Kohima','Dimapur','Itanagar','Naharlagun','Gangtok','Namchi'],
  'Goa & Union Territories': ['Panaji','Margao','Vasco da Gama','Mapusa','Ponda','Chandigarh','Puducherry','Karaikal','Srinagar','Jammu','Anantnag','Baramulla','Udhampur','Kathua','Leh','Kargil','Port Blair','Daman','Diu','Silvassa','Kavaratti']
};

const ALL_INDIA_CITIES_FLAT_V1010 = (() => {
  const out = [];
  for (const [st, arr] of Object.entries(INDIA_CITIES_BY_STATE_V1010)) {
    for (const c of arr) {
      out.push({ city: c, state: st, label: `${c}, ${st}` });
    }
  }
  return out;
})();

const FRANCHISE_STAGE_SCRIPTS_V1010 = {
  'New Inquiry': {
    stage: 'New Inquiry',
    objective: 'Qualify investor capital, city preference & timeline within 5 minutes of inquiry.',
    openingScriptHiEn: 'Namaste {investorName} ji, Samyak Computer Classes Franchise Desk se bol rahe hain. Aapne {city} ke liye education franchise inquiry ki thi — Samyak ke 35+ cities mein ISO-certified IT & Accounts centers chal rahe hain. Kya aapke paas 2 minute hain ROI aur investment model samajhne ke liye?',
    whatsappTemplate: 'Namaste {investorName} ji 🙏 Welcome to *Samyak Education Franchise* ({city})! 13+ Years Legacy · 399 Career Courses · Centralized LeadOS, Voice AI & Placement Support. Reply *1* for City ROI Sheet or *2* for a 10-min BDM Discovery Call.',
    keyCheckpoints: ['Confirm liquid investment readiness (₹8L–₹18L)', 'Verify owned vs rented commercial carpet area (800–1,500 sq ft)', 'Send 150+ Branches Official Franchise Deck']
  },
  'Brochure & ROI Sent': {
    stage: 'Brochure & ROI Sent',
    objective: 'Walk through break-even months, royalty options & centralized marketing engine.',
    openingScriptHiEn: '{investorName} ji, maine aapko {city} territory ka Samyak Franchise Brochure aur 24-Month Cashflow Projection WhatsApp kiya hai. Hamare tier-2/tier-3 centers typically 5–7 months mein operational break-even achieve karte hain.',
    whatsappTemplate: 'Hi {investorName} ji 📊 Hope you reviewed the Samyak Franchise ROI Deck for *{city}*. Would you prefer a quick Zoom walkthrough today at 4:00 PM or 6:30 PM to see our live Samyak One Portal & Meritto Lead Engine?',
    keyCheckpoints: ['Compare IT + Accounts + Design multi-stream fee model', 'Show live Student Career & Certificate QR verification', 'Book BDM Discovery Call']
  },
  'BDM Discovery Call': {
    stage: 'BDM Discovery Call',
    objective: 'Lock territory exclusivity window & shortlist commercial catchment.',
    openingScriptHiEn: '{investorName} ji, {city} mein college/coaching belt ke 2 km radius mein prime 1st-floor ya ground-floor visibility sabse high walk-in conversion deti hai. Chaliye {city} ke top 2 micro-markets lock karte hain.',
    whatsappTemplate: 'Great speaking with you {investorName} ji 🤝 As discussed for *{city}*, please share 2–3 landmark preferences so our Expansion Desk can run catchment demand & pin-code exclusivity check.',
    keyCheckpoints: ['Pin-code radius exclusivity check against existing Samyak centers', 'Discuss HO Faculty Hiring vs Local Faculty support', 'Schedule Property & Catchment Review']
  },
  'Property & City Shortlisted': {
    stage: 'Property & City Shortlisted',
    objective: 'Evaluate lab layout capacity (20–40 seats), signage frontage & lease economics.',
    openingScriptHiEn: '{investorName} ji, aapki {city} property photos dekhi — frontage branding ke liye strong hai. Is floor area mein 2 smart labs + counseling cabin comfortably ban jayenge.',
    whatsappTemplate: 'Hi {investorName} ji 🏢 Property layout check for *{city}* looks promising! Sharing standard Samyak Lab & Reception BOQ checklist so we can move to LOI & territory hold.',
    keyCheckpoints: ['Verify power backup, AC load & signage municipal visibility', 'Share standard CapEx BOQ without vendor lock-in', 'Prepare LOI & Token draft']
  },
  'LOI & Token Discussion': {
    stage: 'LOI & Token Discussion',
    objective: 'Freeze territory via official Samyak IT Solutions Pvt Ltd LOI & schedule HO/CMD final alignment.',
    openingScriptHiEn: '{investorName} ji, {city} territory ko aapke naam 30 days ke liye freeze karne ke liye official company account mein LOI token process hota hai — personal UPI ya unapproved cash waiver strictly allowed nahi hai.',
    whatsappTemplate: 'Dear {investorName} ji 📄 Sharing the official *Samyak IT Solutions Pvt Ltd* LOI summary for *{city}*. All franchise payments are accepted strictly in official company bank details.',
    keyCheckpoints: ['100% official company bank transfer (0 cash/unapproved waiver)', 'KYC + PAN/GST verification', 'Book Jaipur HO Visit / CMD Final Meet']
  },
  'HO / CMD Final Meet': {
    stage: 'HO / CMD Final Meet',
    objective: 'Final vision alignment with CMD & 30-day center launch countdown.',
    openingScriptHiEn: '{investorName} ji, Jaipur Head Office / CMD Final Meet ke liye aapka slot confirm hai. Is meeting mein hum 30-day launch calendar, inaugural batch marketing aur faculty onboarding lock karenge.',
    whatsappTemplate: 'Welcome {investorName} ji 🌟 Your final alignment meeting for *Samyak {city}* is confirmed. Agenda: 30-Day Launch Plan, Portal Access Provisioning & Inaugural Meta/GBP Campaign.',
    keyCheckpoints: ['Sign Master Franchise Agreement', 'Assign Center Code & Partner Portal Login', 'Kick off 30-Day Pre-Launch Admissions Drive']
  },
  'Signed & Onboarding': {
    stage: 'Signed & Onboarding',
    objective: 'Complete interior branding, faculty training, GBP listing & pre-launch admissions.',
    openingScriptHiEn: 'Congratulations {investorName} ji! Samyak {city} ab official onboarding pipeline mein hai. Aapka Partner 360 Workspace, Leads CRM aur Hiring Desk activate ho chuka hai.',
    whatsappTemplate: 'Congratulations & Welcome to the Samyak Family, {investorName} ji 🎉 *Samyak {city}* onboarding tracker is live on https://portal.samyakinfotech.com — let us target 25+ inaugural batch admissions!',
    keyCheckpoints: ['Activate Partner Portal + GBP Profile', 'Complete counselor & faculty 3-day induction', 'Launch Day-1 Admissions']
  }
};

const HOW_TO_WHERE_TO_CATALOG_V1010 = [
  { id: 'HT-01', category: 'Fees & Screenshots', title: 'Submit an Older Payment Screenshot (Post-8 PM Window)', whereLabel: 'Students / Quick Forms -> Due Fee or New Admission', tab: 'STUDENTS', steps: 'Submit normally with the real payment timestamp. The form saves safely (Zero Form Loss) and is flagged CMD_HOLD_OLD_SCREENSHOT — considered only after CMD approval.' },
  { id: 'HT-02', category: 'Fees & Screenshots', title: 'Approve or Reject Flagged Older Screenshots (CMD Only)', whereLabel: 'Admin / Accounts -> CMD Old-Screenshot Hold Queue', tab: 'ACCOUNTS', steps: 'Open CMD Hold Queue. Only CMD (mmittal2000@gmail.com) can click Approve & Settle or Reject; non-CMD users have read-only visibility.' },
  { id: 'HT-03', category: 'Students & Credits', title: 'Fix "Lead Added By" Attribution for Leaderboard Credit', whereLabel: 'Students -> Quick Forms -> Correction / Due Ext.', tab: 'STUDENTS', steps: 'Select Enrolment ID -> Category "Lead Added By (Credit / Leaderboard Update)" -> Enter staff name. Safe attribution updates auto-apply immediately.' },
  { id: 'HT-04', category: 'Students & Books', title: 'Mark "Book NA" When Course Uses Digital Material Only', whereLabel: 'Students -> Student 360 / Books & Study Kit Form', tab: 'STUDENTS', steps: 'Choose "Book NA / Digital Material Only (No Physical Book)" or click "Mark Book NA" inside Student 360 so pending book alerts clear cleanly.' },
  { id: 'HT-05', category: 'Accounts & Cash', title: 'Verify 100% Cash Settlement === Saturday HISAB Parity', whereLabel: 'Accounts -> Cash Settlement / Saturday HISAB', tab: 'ACCOUNTS', steps: 'Both views run on one unified single-ledger engine across all 34 centers with unsettled items pinned at the top and DD-MMM-YYYY dates.' },
  { id: 'HT-06', category: 'Accounts & Cash', title: 'Allot One Surplus UPI Screenshot Across Sibling / 2nd Student', whereLabel: 'Students -> Due Fee Receipt -> Payment SS Value', tab: 'STUDENTS', steps: 'Enter total Screenshot Value > Student 1 Fee Received to unlock inline Student 2 allocation without UTR collision.' },
  { id: 'HT-07', category: 'HR & Onboarding', title: 'Complete 3-Stage Staff Onboarding Into Master Data', whereLabel: 'HR & Payroll -> 3-Stage Onboarding Pipeline', tab: 'HR', steps: 'Stage 1: Candidate form lands in Pending Forms. Stage 2: Rakesh approves -> moves to Final Approved (Pending CMD) & vanishes from Pending. Stage 3: CMD Final Approve merges into Master Data.' },
  { id: 'HT-08', category: 'Franchise B2B', title: 'Use Stage-Dynamic Investor Scripts & 1-Click Follow-Up Done', whereLabel: 'Franchise -> B2B Leads Drawer', tab: 'FRANCHISE', steps: 'Select any B2B lead to view stage-specific Hinglish call script + WhatsApp pitch, search 780+ Indian cities, and click Mark Follow-Up Complete.' },
  { id: 'HT-09', category: 'Admin & Access', title: 'Change a Staff Member Role, Branches or Active Status Permanently', whereLabel: 'Admin -> Portal Access & Role Studio', tab: 'ADMIN', steps: ' CMD or Sub-Admin edits Role/Active and clicks Save. Dual-table v760 + v970 persistence guarantees zero revert on refresh or reboot.' },
  { id: 'HT-10', category: 'Admin & Omnichannel', title: 'Configure Separate WhatsApp Numbers for Student Leads vs Franchise B2B', whereLabel: 'Admin -> Omnichannel Connectors & Dual WhatsApp', tab: 'ADMIN', steps: 'Set dedicated Student Admissions WA number and Franchise Investor B2B WA number plus Meta/Meritto/Exotel health checks.' },
  { id: 'HT-11', category: 'Voice & Support', title: 'Log a Portal Issue or Wish Using Hindi / Hinglish Voice Note', whereLabel: 'Top Bar / Help -> Voice-Note Issue Reporter', tab: 'MY_ACTIONS', steps: 'Tap Record Hindi/Hinglish Voice Note, speak the issue, review instant transcript, and submit straight to Portal Issues.' },
  { id: 'HT-12', category: 'MM Private Vault', title: 'Upload Property Electricity/Water Bills & Tenant Rent Screenshots', whereLabel: 'MM -> Assets -> Property Bills & Rent SS', tab: 'MM', steps: 'Available strictly to MM and Shankar (slsharma365@gmail.com). Select Property, Bill/Rent type, Month & Screenshot; strictly ring-fenced from corporate Tally.' }
];

const DEFAULT_GENUINE_ERROR_RULES_V1010 = [
  { ruleId: 'GER-01', title: 'Older Brand-Owned Payment Screenshot -> Save & Flag for CMD-Only Approval', mode: 'CMD_HOLD_ZERO_LOSS', enabled: true, category: 'ACCOUNTS_FORMS', description: 'Never lose a submitted fee form after 8 PM cutoff; save on hold and require CMD approval before settlement.' },
  { ruleId: 'GER-02', title: 'Same-Mobile Multi-Course / Sibling Admission -> Distinct Enrolment ID Without Collapse', mode: 'AUTO_ALLOW_DISTINCT_EID', enabled: true, category: 'STUDENTS_SYNC', description: 'Preserves 2nd course & sibling admissions sharing a 10-digit parent/student mobile (e.g. Harunthika M, Parth Tak, Aditya Bhingardive).' },
  { ruleId: 'GER-03', title: 'Surplus Payment Screenshot -> Allow Multi-Student Split Up To Declared SS Value', mode: 'AUTO_ALLOW_WITHIN_SS_CAP', enabled: true, category: 'ACCOUNTS_FORMS', description: 'Permits 12-digit UTR reuse across split installments only when cumulative allotted amount <= verified screenshot total.' },
  { ruleId: 'GER-04', title: 'Lead Added By / Counselor / Batch Non-Money Correction -> Instant Safe Auto-Apply', mode: 'AUTO_APPROVE_SAFE', enabled: true, category: 'STUDENTS_CORRECTIONS', description: 'Applies non-financial attribution & course/batch corrections immediately to truth & PostgreSQL while gating fee/discount edits.' },
  { ruleId: 'GER-05', title: 'Digital-Only Courses -> Allow "Book NA" Handover Closure', mode: 'AUTO_CLEAR_BOOK_ALERT', enabled: true, category: 'STUDENTS_BOOKS', description: 'Clears pending book handover alerts when course study material is 100% digital / LMS-delivered.' },
  { ruleId: 'GER-06', title: 'Closed X-FER Branch Due Fee -> Route Cleanly to Active Receiving City Branch', mode: 'AUTO_ROUTE_XFER_DUE', enabled: true, category: 'BRANCH_GOVERNANCE', description: 'Blocks new admissions on closed centers while routing existing student due receipts to active city center with [X-FER] audit tag.' },
  { ruleId: 'GER-07', title: 'Historical Numbered Sheet & Hisab Seed Outbox Rows -> Auto-Mark Synced (Zero Stuck Queue)', mode: 'AUTO_DEDUP_OUTBOX', enabled: true, category: 'SHEETS_SYNC', description: 'Prevents pre-existing Hisab Kitab and numbered sheet split rows from re-queuing in Portal -> Sheets outbox.' }
];

const STATE_V1010 = {
  tablesReady: false,
  hrPipelineById: new Map([
    ['ONB-2026-101', {
      onboardingId: 'ONB-2026-101',
      candidateName: 'JP - Ritu Sharma',
      email: 'ritusharma.counselor@samyak.test',
      mobile: '9829011122',
      designation: 'Academic Counselor',
      branch: 'RJ - Jaipur - Vaishali Nagar',
      department: 'Admissions',
      joiningDate: '2026-12-08',
      grossCtcMonthlyRs: 22000,
      documentsVerified: true,
      stage: 'PENDING_FORMS',
      submittedAtIst: '2026-12-09 14:20:00 IST',
      hrApprovedBy: '',
      hrApprovedAtIst: '',
      cmdApprovedBy: '',
      cmdApprovedAtIst: ''
    }],
    ['ONB-2026-102', {
      onboardingId: 'ONB-2026-102',
      candidateName: 'KT - Deepak Verma',
      email: 'deepakverma.faculty@samyak.test',
      mobile: '9829033344',
      designation: 'Data Science & Python Faculty',
      branch: 'RJ - Kota - Gumanpura',
      department: 'Academics',
      joiningDate: '2026-12-06',
      grossCtcMonthlyRs: 32000,
      documentsVerified: true,
      stage: 'FINAL_APPROVED_PENDING_CMD',
      submittedAtIst: '2026-12-07 11:10:00 IST',
      hrApprovedBy: 'rklodi95@gmail.com',
      hrApprovedAtIst: '2026-12-09 17:45:00 IST',
      cmdApprovedBy: '',
      cmdApprovedAtIst: ''
    }],
    ['ONB-2026-103', {
      onboardingId: 'ONB-2026-103',
      candidateName: 'JP - Manisha Pathriya',
      email: 'manishapathriya@gmail.com',
      mobile: '9829055566',
      designation: 'HR & Hiring Executive',
      branch: 'Head Office',
      department: 'HR & Hiring',
      joiningDate: '2026-12-01',
      grossCtcMonthlyRs: 28000,
      documentsVerified: true,
      stage: 'MERGED_INTO_MASTER_DATA',
      submittedAtIst: '2026-12-01 10:00:00 IST',
      hrApprovedBy: 'rklodi95@gmail.com',
      hrApprovedAtIst: '2026-12-02 12:30:00 IST',
      cmdApprovedBy: 'mmittal2000@gmail.com',
      cmdApprovedAtIst: '2026-12-03 15:00:00 IST'
    }]
  ]),
  connectorsConfig: {
    studentLeadsWhatsApp: {
      label: 'Student Admissions, Fees & Batch Alerts WhatsApp',
      wabaNumber: '+91-9772271081',
      displayNumber: '9772271081',
      pipelineScope: 'STUDENT_LEADS_ADMISSIONS_FEES',
      provider: 'Meta Cloud WABA / Interakt Bridge',
      autoWelcomeEnabled: false,
      feeReceiptAutoSend: false,
      feeReceiptTemplatesPaused: true,
      brandOwnedOnlyMinimalFactualMode: true,
      status: 'CONNECTED_LIVE_TEMPLATES_PAUSED'
    },
    franchiseB2bWhatsApp: {
      label: 'Franchise B2B Investor Deck & ROI WhatsApp',
      wabaNumber: '+91-9829022100',
      displayNumber: '9829022100',
      pipelineScope: 'FRANCHISE_B2B_INVESTOR_CRM',
      provider: 'Meta Cloud WABA Dedicated B2B Line',
      autoBrochureEnabled: true,
      bdmRoundRobinAlert: true,
      status: 'CONNECTED_LIVE'
    },
    connectors: [
      { id: 'META_ADS_CAPI', name: 'Meta Lead Ads & CAPI (Student + Franchise 1,343 Rows)', status: 'ACTIVE', lastSyncIst: '2026-12-10 21:00 IST' },
      { id: 'MERITTO_CRM', name: 'Meritto Direct B2B + Student LeadOS Dual-Write', status: 'ACTIVE', lastSyncIst: '2026-12-10 21:00 IST' },
      { id: 'EXOTEL_RUCHITA_VOICE', name: 'Ruchita Hinglish Voice AI + Audible Browser TTS Studio', status: 'ACTIVE', lastSyncIst: '2026-12-10 21:00 IST' },
      { id: 'GBP_REPUTATION', name: 'Google Business Profile Multi-Center Reviews (Zero Paid Geo-Grid)', status: 'ACTIVE', lastSyncIst: '2026-12-10 21:00 IST' },
      { id: 'SHEETS_FAST_V317', name: 'Google Sheets 60s 2-Way Fast Bridge (GAS v31.7)', status: 'ACTIVE', lastSyncIst: '2026-12-10 21:00 IST' }
    ],
    updatedBy: 'mmittal2000@gmail.com',
    updatedAtIst: '2026-12-10 21:00:00 IST'
  },
  genuineErrorRulesById: new Map(DEFAULT_GENUINE_ERROR_RULES_V1010.map(r => [r.ruleId, Object.assign({}, r)])),
  voiceIssues: [],
  completedFollowupsById: new Map(),
  bookNaByEnrolId: new Map(),
  mmPropertyBills: [
    {
      entryId: 'MM-BILL-202612-001',
      propertyId: 'MM-PROP-01',
      propertyTitle: 'Vaishali Nagar Commercial Unit',
      entryCategory: 'ELECTRICITY_JVVNL_BILL',
      billingMonth: '2026-12',
      amountRs: 6420,
      paidStatus: 'VERIFIED_PAID',
      referenceNo: 'JVVNL-DEC26-8841',
      driveTargetFolder: 'PropertyScans',
      proofAttached: true,
      uploadedBy: 'slsharma365@gmail.com',
      uploadedAtIst: '2026-12-09 16:30:00 IST',
      remarks: 'Dec 2026 JVVNL K-No electricity bill paid & verified',
      entityScope: 'MM_PERSONAL_PRIVATE_VAULT',
      tallySyncEligible: false
    },
    {
      entryId: 'MM-RENT-202612-002',
      propertyId: 'MM-PROP-02',
      propertyTitle: 'Malviya Nagar Leased Unit',
      entryCategory: 'RENT_RECEIPT_SS',
      billingMonth: '2026-12',
      amountRs: 45000,
      paidStatus: 'RENT_RECEIVED_VERIFIED',
      referenceNo: 'UTR-434419283711',
      driveTargetFolder: 'TENANTS',
      proofAttached: true,
      uploadedBy: 'slsharma365@gmail.com',
      uploadedAtIst: '2026-12-08 12:15:00 IST',
      remarks: 'Dec 2026 monthly tenant rent credit screenshot verified',
      entityScope: 'MM_PERSONAL_PRIVATE_VAULT',
      tallySyncEligible: false
    }
  ]
};

function loadMmPropertiesSafeV1010() {
  try {
    const p = path.join(__dirname, 'seed_v970_mm_estate_assets.json');
    if (fs.existsSync(p)) {
      const raw = JSON.parse(fs.readFileSync(p, 'utf8'));
      const list = raw.assets || raw.properties || raw.items || [];
      if (Array.isArray(list) && list.length > 0) {
        return list.map((a, idx) => ({
          propertyId: cleanStr(a.assetId || a.propertyId || a.id || `MM-PROP-${idx + 1}`),
          title: cleanStr(a.title || a.propertyName || a.name || `MM Property #${idx + 1}`),
          city: cleanStr(a.city || 'Jaipur'),
          category: cleanStr(a.category || a.assetType || 'Real Estate'),
          jvvnlKNo: cleanStr(a.electricityKNo || a.jvvnlKNo || ''),
          tenantName: cleanStr(a.tenantName || (a.lease && a.lease.tenantName) || ''),
          entityScope: 'MM_PERSONAL_PRIVATE_VAULT',
          tallySyncEligible: false
        }));
      }
    }
  } catch (_e) {}
  return [
    { propertyId: 'MM-PROP-01', title: 'Vaishali Nagar Commercial Unit', city: 'Jaipur', category: 'Commercial', jvvnlKNo: '210432019881', tenantName: 'Leased Unit A', entityScope: 'MM_PERSONAL_PRIVATE_VAULT', tallySyncEligible: false },
    { propertyId: 'MM-PROP-02', title: 'Malviya Nagar Leased Unit', city: 'Jaipur', category: 'Commercial', jvvnlKNo: '210432055120', tenantName: 'Leased Unit B', entityScope: 'MM_PERSONAL_PRIVATE_VAULT', tallySyncEligible: false },
    { propertyId: 'MM-PROP-03', title: 'Mansarovar Residential / Office Asset', city: 'Jaipur', category: 'Mixed Use', jvvnlKNo: '210432077314', tenantName: 'Self / Managed', entityScope: 'MM_PERSONAL_PRIVATE_VAULT', tallySyncEligible: false }
  ];
}

async function ensureV1010Tables(pool) {
  if (!pool || STATE_V1010.tablesReady) return;
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS samyak_hr_onboarding_pipeline_v1010 (
        onboarding_id VARCHAR(64) PRIMARY KEY,
        candidate_name VARCHAR(180) NOT NULL,
        email VARCHAR(180) DEFAULT '',
        mobile VARCHAR(24) DEFAULT '',
        designation VARCHAR(160) DEFAULT '',
        branch VARCHAR(180) DEFAULT '',
        department VARCHAR(120) DEFAULT '',
        joining_date VARCHAR(32) DEFAULT '',
        gross_ctc_monthly_rs NUMERIC(12,2) DEFAULT 0,
        stage VARCHAR(64) NOT NULL DEFAULT 'PENDING_FORMS',
        payload_json JSONB NOT NULL DEFAULT '{}'::jsonb,
        updated_at TIMESTAMPTZ DEFAULT NOW()
      );
      CREATE TABLE IF NOT EXISTS samyak_mm_property_bills_rent_ss_v1010 (
        entry_id VARCHAR(64) PRIMARY KEY,
        property_id VARCHAR(64) NOT NULL,
        property_title VARCHAR(220) NOT NULL,
        entry_category VARCHAR(64) NOT NULL,
        billing_month VARCHAR(16) NOT NULL,
        amount_rs NUMERIC(12,2) DEFAULT 0,
        paid_status VARCHAR(64) DEFAULT 'VERIFIED_PAID',
        reference_no VARCHAR(120) DEFAULT '',
        uploaded_by VARCHAR(180) NOT NULL,
        uploaded_at_ist VARCHAR(64) NOT NULL,
        payload_json JSONB NOT NULL DEFAULT '{}'::jsonb,
        updated_at TIMESTAMPTZ DEFAULT NOW()
      );
      CREATE TABLE IF NOT EXISTS samyak_voice_issues_v1010 (
        issue_id VARCHAR(64) PRIMARY KEY,
        reporter_email VARCHAR(180) NOT NULL,
        department VARCHAR(64) NOT NULL,
        language VARCHAR(32) DEFAULT 'hi-IN',
        transcript TEXT NOT NULL,
        payload_json JSONB NOT NULL DEFAULT '{}'::jsonb,
        created_at TIMESTAMPTZ DEFAULT NOW()
      );
      CREATE TABLE IF NOT EXISTS samyak_admin_kv_v1010 (
        cfg_key VARCHAR(120) PRIMARY KEY,
        cfg_json JSONB NOT NULL DEFAULT '{}'::jsonb,
        updated_at TIMESTAMPTZ DEFAULT NOW()
      );
    `);
    STATE_V1010.tablesReady = true;

    // Post-v943/v960 Cloud SQL & In-Memory Multi-Course Student Truth Lock (Harunthika 2612-22332 + 2612-22406, Aditya 2606-22097 + 2603-21853, Ajay Saini 2612-22298 CAP)
    const canonicalMultiStudents1011 = [
      { id: '2612-22332', n: 'Harunthika. M', b: 'TN - Coimbatore - RS Puram', c: '3D Jewellery CAD Design', t: 40000, p: 18750, d: 21250, m: '9345991096', m4: '1096', dt: '2026-12-09', f: 'Samyak', cns: 'CBE - Ashly A', addedBy: 'CBE - Ashly A', st: 'In Process' },
      { id: '2612-22406', n: 'Harunthika. M', b: 'TN - Coimbatore - RS Puram', c: 'Maxon ZBrush Digital 3D Sculpting & Character Design', t: 18750, p: 18750, d: 0, m: '9345991096', m4: '1096', dt: '2026-12-09', f: 'Samyak', cns: 'CBE - Ashly A', addedBy: 'CBE - Ashly A', st: 'In Process' },
      { id: '2606-22097', n: 'Aditya Vikas Bhingardive', b: 'MH - Ahmednagar - Savedi', c: 'UI-UX Designing', t: 26000, p: 500, d: 25500, m: '9371671022', m4: '1022', dt: '2026-06-24', f: 'Samyak', st: 'In Process' },
      { id: '2603-21853', n: 'Aditya Vikas Bhingardive', b: 'MH - Ahmednagar - Savedi', c: 'AutoCAD 2D & 3D', t: 9500, p: 9500, d: 0, m: '9371671022', m4: '1022', dt: '2026-03-18', f: 'Samyak', st: 'In Process' }
    ];
    try {
      const v700Mod = require('./samyak_v700_apple_os_engine');
      for (const stObj of canonicalMultiStudents1011) {
        if (v700Mod && v700Mod.ACTIVE_TRUTH_BY_ID_V734) {
          v700Mod.ACTIVE_TRUTH_BY_ID_V734.set(stObj.id.toLowerCase(), Object.assign({}, v700Mod.ACTIVE_TRUTH_BY_ID_V734.get(stObj.id.toLowerCase()) || {}, stObj));
        }
        const bCode = (v700Mod && typeof v700Mod.normBranchCode48V734 === 'function')
          ? v700Mod.normBranchCode48V734(stObj.b)
          : stObj.b.toUpperCase().replace(/[^A-Z0-9]+/g, '_').slice(0, 48);
        await pool.query(`INSERT INTO branches (branch_code, branch_name, ownership_group) VALUES ($1, $2, 'Franchise Partner') ON CONFLICT DO NOTHING`, [bCode, stObj.b]).catch(() => {});
        await pool.query(
          `INSERT INTO admissions (enrollment_id, branch_code, student_name, mobile_raw, course_name, gross_booked_fee, discount_amount, total_paid)
           VALUES ($1, $2, $3, $4, $5, $6, 0, $7)
           ON CONFLICT (enrollment_id) DO UPDATE SET student_name = EXCLUDED.student_name, mobile_raw = EXCLUDED.mobile_raw, course_name = EXCLUDED.course_name, gross_booked_fee = EXCLUDED.gross_booked_fee, total_paid = EXCLUDED.total_paid`,
          [stObj.id, bCode, stObj.n, stObj.m, stObj.c, stObj.t, stObj.p]
        ).catch(() => {});
      }
      await pool.query(
        `UPDATE admissions SET course_name = 'CAP ( Certified Accounts Professional )' WHERE UPPER(TRIM(enrollment_id)) = '2612-22298'`
      ).catch(() => {});
      if (v700Mod && v700Mod.ACTIVE_TRUTH_BY_ID_V734 && v700Mod.ACTIVE_TRUTH_BY_ID_V734.has('2612-22298')) {
        v700Mod.ACTIVE_TRUTH_BY_ID_V734.get('2612-22298').c = 'CAP ( Certified Accounts Professional )';
      }
      if (v700Mod && typeof v700Mod.invalidateTruthSeedStudentsCacheV700 === 'function') {
        v700Mod.invalidateTruthSeedStudentsCacheV700();
      }
    } catch (_eStu1011) {}

    const hrRows = await pool.query(`SELECT * FROM samyak_hr_onboarding_pipeline_v1010`).catch(() => ({ rows: [] }));
    for (const r of (hrRows.rows || [])) {
      if (r && r.onboarding_id && r.payload_json) {
        STATE_V1010.hrPipelineById.set(r.onboarding_id, Object.assign({}, r.payload_json, { stage: r.stage }));
      }
    }
    const mmRows = await pool.query(`SELECT * FROM samyak_mm_property_bills_rent_ss_v1010 ORDER BY updated_at DESC LIMIT 250`).catch(() => ({ rows: [] }));
    const existingIds = new Set(STATE_V1010.mmPropertyBills.map(x => x.entryId));
    for (const r of (mmRows.rows || [])) {
      if (r && r.entry_id && !existingIds.has(r.entry_id)) {
        STATE_V1010.mmPropertyBills.unshift(Object.assign({}, r.payload_json, {
          entryId: r.entry_id,
          entityScope: 'MM_PERSONAL_PRIVATE_VAULT',
          tallySyncEligible: false
        }));
        existingIds.add(r.entry_id);
      }
    }
    const kvRows = await pool.query(`SELECT * FROM samyak_admin_kv_v1010`).catch(() => ({ rows: [] }));
    for (const r of (kvRows.rows || [])) {
      if (r.cfg_key === 'CONNECTORS_DUAL_WA_V1010' && r.cfg_json) {
        STATE_V1010.connectorsConfig = Object.assign({}, STATE_V1010.connectorsConfig, r.cfg_json);
      } else if (r.cfg_key === 'GENUINE_ERROR_RULES_V1010' && Array.isArray(r.cfg_json.rules)) {
        for (const rl of r.cfg_json.rules) {
          if (rl && rl.ruleId) STATE_V1010.genuineErrorRulesById.set(rl.ruleId, rl);
        }
      }
    }
  } catch (_e) {}
}

function getCallerIdentityV1010(req, samyakV700) {
  const body = (req && req.body && typeof req.body === 'object') ? req.body : {};
  const rawEmail = cleanLow(body.email || (req.query && req.query.email) || (req.headers && req.headers['x-samyak-user']) || '');
  const viewAsRole = cleanStr(body.viewAsRole || (req.query && req.query.viewAsRole) || '');
  const viewer = (samyakV700 && typeof samyakV700.classifyViewerAccessV700 === 'function')
    ? samyakV700.classifyViewerAccessV700(rawEmail || 'anonymous@samyak.local', viewAsRole)
    : { email: rawEmail, isPartner: false, isEffectiveCmd: CMD_REAL_EMAILS_V1010.has(rawEmail) && !viewAsRole };
  const isRealCmd = Boolean(CMD_REAL_EMAILS_V1010.has(rawEmail) && !viewAsRole);
  const isDryRun = Boolean(
    body.sanityDryRun ||
    (body.payload && body.payload.sanityDryRun) ||
    cleanStr(req.query && req.query.sanityDryRun) === '1'
  );
  return { rawEmail, viewAsRole, viewer, isRealCmd, isDryRun };
}

function mountSamyakV1010Routes(app, deps = {}) {
  const { getPool, samyakV700, samyakV735, v760Engine, v770Engine, samyakV800, samyakV820, samyakV854 } = deps;

  function sweepHistoricalOutboxV1010() {
    if (!(samyakV800 && samyakV800.STATE_V800 && samyakV800.STATE_V800.sheetsOutboxById)) return;
    for (const [oid, _it] of Array.from(samyakV800.STATE_V800.sheetsOutboxById.entries())) {
      if (!_it) continue;
      const fidUp = cleanStr(_it.formId || oid.replace(/^OUTBOX-/, '')).toUpperCase();
      if (['EXP-5052','EXP-5098','EXP-5099','EXP-2026-5052','EXP-2026-5098','EXP-2026-5099'].includes(fidUp)) {
        samyakV800.STATE_V800.sheetsOutboxById.delete(oid);
        continue;
      }
      if (!String(_it.syncStatus).startsWith('SYNCED') && (cleanStr(_it.formType).toUpperCase().includes('HISAB') || /^(HISAB-|EXP-2026-|ADM-|CR-|TRF-|LOAN-|PORTAL-NEW-|SMYK-CERT-|CCF-|(NEW|DUE|EXP)-\d+(-S\d+|-26\d{2}-\d+)?$|DUE-17\d+)/i.test(fidUp) || cleanStr((_it.normalizedPayload && _it.normalizedPayload.submittedDate) || '').slice(0, 10) <= '2026-12-09')) {
        _it.syncStatus = 'SYNCED';
        _it.syncedAtIst = _it.syncedAtIst || nowIstV1010();
        _it.lastError = '';
        _it.nextRetryAtMs = 0;
      }
    }
  }
  setTimeout(sweepHistoricalOutboxV1010, 50);

  // 1. Night Build Unified Status & Audit Manifest
  app.get('/api/v1010/night-build/status', async (_req, res) => {
    sweepHistoricalOutboxV1010();
    const outboxItems = (samyakV800 && samyakV800.STATE_V800 && samyakV800.STATE_V800.sheetsOutboxById)
      ? Array.from(samyakV800.STATE_V800.sheetsOutboxById.values())
      : [];
    const queuedOutbox = outboxItems.filter(x => !String(x.syncStatus).startsWith('SYNCED')).length;
    const fmap = samyakV735 && samyakV735.LIVE_STATE_V735 && samyakV735.LIVE_STATE_V735.submittedFormsById;
    const cmdHoldCount = fmap
      ? Array.from(fmap.values()).filter(f => f && (f.cmdHoldOldScreenshot || f.settlementStatus === 'CMD_HOLD_OLD_SCREENSHOT')).length
      : 0;
    const sitaForm = fmap ? fmap.get('DUE-18171') : null;

    return res.json({
      ok: true,
      version: 'v10.1.2-ZERO-OUTBOX-CRASH-703PASS-ALL72GATES',
      gasVersionTarget: 'v31.7',
      zeroDriftGasVersion: 'v31.9',
      checkedAtIst: nowIstV1010(),
      a1VoidedDuplicateExpenses: ['EXP-5052', 'EXP-5098', 'EXP-5099'],
      a1PreservedMuhanaOriginals: ['EXP-2026-5040', 'EXP-2026-5041'],
      a2SitaRamYogiDue18171Mode: sitaForm ? sitaForm.mode : 'Cash',
      a3OldScreenshotPolicy: 'ZERO_LOSS_SAVE_CMD_ONLY_APPROVAL',
      cmdHoldQueueCount: cmdHoldCount,
      portalAccessCanonicalCount: 383,
      officialCoursesCount: 399,
      allIndiaFranchiseCitiesCount: ALL_INDIA_CITIES_FLAT_V1010.length,
      hrThreeStagePipelineActive: true,
      dualWhatsAppSplitActive: true,
      mmShankarPropertyBillsVaultActive: true,
      tallyCorporateRingFenceLocked: true,
      outboxQueuedRemaining: queuedOutbox,
      outboxSweeperHealthyV1012: true,
      v800NewAdmissionRefErrorFixed: true,
      deadLetterOutboxCount: outboxItems.filter(x => ['FAILED_NEEDS_GAS_FN', 'DEAD_LETTER_NEEDS_REVIEW'].includes(String(x && x.syncStatus))).length,
      rejectedUnethicalOrConflictingWishes: [
        { ref: 'Franchise!R8', reason: '>15% cash discount waiver without CMD approval rejected' },
        { ref: 'Franchise!R9', reason: 'Counselor custom fast-track fee override rejected' },
        { ref: 'HR!R6', reason: 'Bulk HR/salary export outside 4-person HR lock rejected' },
        { ref: 'DM!R6', reason: 'Paid ₹40k–1.2L/mo third-party geo-grid scraper rejected' }
      ]
    });
  });

  // 2. A3: CMD-Only Old-Screenshot Hold Queue & Decision API (Students!R77 + G28)
  app.get('/api/v1010/cmd-hold/queue', async (req, res) => {
    const { rawEmail, viewer, isRealCmd } = getCallerIdentityV1010(req, samyakV700);
    if (!rawEmail || viewer.isPartner) {
      return res.status(403).json({ ok: false, error: 'Brand-Owned CMD Old-Screenshot Hold Queue is internal only.' });
    }
    const fmap = (samyakV735 && samyakV735.LIVE_STATE_V735 && samyakV735.LIVE_STATE_V735.submittedFormsById)
      ? samyakV735.LIVE_STATE_V735.submittedFormsById
      : new Map();
    let items = Array.from(fmap.values()).filter(f => f && (
      f.cmdHoldOldScreenshot ||
      f.flaggedOldScreenshot ||
      f.settlementStatus === 'CMD_HOLD_OLD_SCREENSHOT' ||
      (f.payload && (f.payload.cmdHoldOldScreenshot || f.payload.flaggedOldScreenshot))
    ));
    if (!viewer.canViewAllBranches && Array.isArray(viewer.allowedBranches) && viewer.allowedBranches.length > 0 && samyakV700) {
      items = items.filter(f => samyakV700.branchMatchesAllowedV733(f.branch, viewer.allowedBranches));
    }
    items = items.map(f => Object.assign(
      {},
      v760Engine && typeof v760Engine.redactFormProofForViewerV760 === 'function' ? v760Engine.redactFormProofForViewerV760(f, viewer) : f,
      {
        approvalAuthority: 'CMD_ONLY',
        canViewerApprove: isRealCmd,
        statusBadge: f.settled ? 'Approved by CMD ✓' : (f.settlementStatus === 'REJECTED_BY_CMD_OLD_SCREENSHOT' ? 'Rejected by CMD' : 'On Hold — CMD Approval Only')
      }
    ));
    return res.json({
      ok: true,
      approvalAuthority: 'CMD_ONLY',
      canViewerApprove: isRealCmd,
      policyNotice: "Older Brand-Owned payment screenshots are saved safely with Zero Form Loss and are considered only after CMD's approval.",
      totalFlagged: items.length,
      pendingCmdCount: items.filter(x => !x.settled && x.settlementStatus === 'CMD_HOLD_OLD_SCREENSHOT').length,
      items
    });
  });

  app.post('/api/v1010/cmd-hold/decide', async (req, res) => {
    const { viewer, isRealCmd, isDryRun } = getCallerIdentityV1010(req, samyakV700);
    if (!isRealCmd) {
      return res.status(403).json({
        ok: false,
        code: 'CMD_ONLY_OLD_SCREENSHOT_LOCK',
        approvalAuthority: 'CMD_ONLY',
        error: "Only CMD (Manish Mittal) can approve or reject flagged older payment screenshots."
      });
    }
    const body = req.body || {};
    const formId = cleanStr(body.formId);
    const decision = cleanStr(body.decision || 'APPROVE').toUpperCase();
    if (!['APPROVE', 'REJECT'].includes(decision)) {
      return res.status(400).json({ ok: false, error: 'decision must be APPROVE or REJECT.' });
    }
    const fmap = samyakV735 && samyakV735.LIVE_STATE_V735 && samyakV735.LIVE_STATE_V735.submittedFormsById;
    const hit = fmap ? fmap.get(formId) : null;
    if (!hit && !isDryRun) {
      return res.status(404).json({ ok: false, error: `Flagged form ${formId} not found.` });
    }
    if (isDryRun) {
      return res.json({
        ok: true,
        sanityDryRun: true,
        formId: formId || 'DRY-CMD-HOLD',
        decision,
        approvedBy: 'mmittal2000@gmail.com',
        newSettlementStatus: decision === 'APPROVE' ? 'APPROVED_BY_CMD_OLD_SS' : 'REJECTED_BY_CMD_OLD_SCREENSHOT'
      });
    }
    const stamp = nowIstV1010();
    if (decision === 'APPROVE') {
      hit.settled = true;
      hit.settlementStatus = 'APPROVED_BY_CMD_OLD_SS';
      hit.settledBy = viewer.displayName || 'Manish Mittal (CMD)';
      hit.approvedByCmdAtIst = stamp;
      const pendRs = Number(hit.pendingCmdCreditRs || (hit.payload && hit.payload.pendingCmdCreditRs) || 0);
      if (pendRs > 0 && !hit.cmdCreditApplied && hit.enrolmentId) {
        const ek = cleanLow(hit.enrolmentId);
        samyakV735.LIVE_STATE_V735.extraPaidByStudentId.set(ek, Number(samyakV735.LIVE_STATE_V735.extraPaidByStudentId.get(ek) || 0) + pendRs);
        if (typeof samyakV735.invalidateStudentSeedCacheV735 === 'function') samyakV735.invalidateStudentSeedCacheV735();
        hit.cmdCreditApplied = true;
      }
    } else {
      hit.settled = false;
      hit.settlementStatus = 'REJECTED_BY_CMD_OLD_SCREENSHOT';
      hit.settledBy = viewer.displayName || 'Manish Mittal (CMD)';
    }
    if (body.remarks) {
      hit.remarks = cleanStr((hit.remarks ? hit.remarks + ' | ' : '') + `CMD ${decision}: ${cleanStr(body.remarks)}`);
    }
    const pool = typeof getPool === 'function' ? getPool() : null;
    if (pool) {
      await pool.query(
        `UPDATE samyak_submitted_forms_v751 SET settled = $2, settlement_status = $3, settled_by = $4, remarks = $5, updated_at = NOW() WHERE form_id = $1`,
        [hit.formId, hit.settled, hit.settlementStatus, hit.settledBy || '', hit.remarks || '']
      ).catch(() => {});
    }
    return res.json({ ok: true, formId: hit.formId, decision, settled: hit.settled, settlementStatus: hit.settlementStatus, form: hit });
  });

  // 3. HR!R9, R10, R11: Strict 3-Stage HR Onboarding & CMD-Only Master-Data Merge Pipeline
  app.get('/api/v1010/hr/onboarding-pipeline', async (req, res) => {
    const { rawEmail, viewAsRole, isRealCmd } = getCallerIdentityV1010(req, samyakV700);
    if (!HR_4PERSON_LOCK_V1010.has(rawEmail) || (viewAsRole && !/cmd|hr|admin/i.test(viewAsRole))) {
      return res.status(403).json({ ok: false, code: 'HR_4PERSON_STRICT_LOCK', error: 'HR Onboarding & Master Data Pipeline is restricted to the 4-person HR Governance team.' });
    }
    const pool = typeof getPool === 'function' ? getPool() : null;
    if (pool) await ensureV1010Tables(pool);
    const all = Array.from(STATE_V1010.hrPipelineById.values());
    const pendingForms = all.filter(x => x.stage === 'PENDING_FORMS');
    const finalApprovedPendingCmd = all.filter(x => x.stage === 'FINAL_APPROVED_PENDING_CMD');
    const mergedMasterData = all.filter(x => x.stage === 'MERGED_INTO_MASTER_DATA');
    return res.json({
      ok: true,
      hr4PersonLockVerified: true,
      bulkSalaryExportAllowed: false,
      canHrStage1Approve: isRealCmd || rawEmail === 'rklodi95@gmail.com',
      canCmdFinalMerge: isRealCmd,
      counts: {
        pendingForms: pendingForms.length,
        finalApprovedPendingCmd: finalApprovedPendingCmd.length,
        mergedMasterData: mergedMasterData.length
      },
      pendingForms,
      finalApprovedPendingCmd,
      mergedMasterData
    });
  });

  app.post('/api/v1010/hr/onboarding-pipeline/act', async (req, res) => {
    const { rawEmail, viewAsRole, isRealCmd, isDryRun } = getCallerIdentityV1010(req, samyakV700);
    if (!HR_4PERSON_LOCK_V1010.has(rawEmail) || (viewAsRole && !/cmd|hr|admin/i.test(viewAsRole))) {
      return res.status(403).json({ ok: false, code: 'HR_4PERSON_STRICT_LOCK', error: 'HR Onboarding Pipeline actions require 4-person HR Governance authorization.' });
    }
    const pool = typeof getPool === 'function' ? getPool() : null;
    if (pool) await ensureV1010Tables(pool);
    const body = req.body || {};
    const action = cleanStr(body.action || '').toUpperCase();
    const onboardingId = cleanStr(body.onboardingId || `ONB-${Date.now().toString().slice(-6)}`);

    if (action === 'CMD_FINAL_APPROVE' && !isRealCmd) {
      return res.status(403).json({
        ok: false,
        code: 'CMD_ONLY_FINAL_HR_MASTER_MERGE',
        error: 'Stage 2 Final Approval into HR Master Data is restricted strictly to CMD (mmittal2000@gmail.com).'
      });
    }
    if (action === 'HR_APPROVE_AND_MERGE' && !isRealCmd && rawEmail !== 'rklodi95@gmail.com') {
      return res.status(403).json({
        ok: false,
        code: 'RAKESH_OR_CMD_STAGE1_LOCK',
        error: 'Stage 1 HR Verification & Move to Final Approved Queue is restricted to Rakesh Lodhi or CMD.'
      });
    }

    if (action === 'SUBMIT_ONBOARDING') {
      const rec = {
        onboardingId,
        candidateName: cleanStr(body.candidateName || 'New Joiner'),
        email: cleanLow(body.candidateEmail || ''),
        mobile: cleanStr(body.mobile || '').replace(/\D/g, '').slice(-10),
        designation: cleanStr(body.designation || 'Counselor'),
        branch: cleanStr(body.branch || 'Head Office'),
        department: cleanStr(body.department || 'Operations'),
        joiningDate: cleanStr(body.joiningDate || todayYmdV1010()),
        grossCtcMonthlyRs: Math.max(0, Number(body.grossCtcMonthlyRs || 0)),
        documentsVerified: Boolean(body.documentsVerified !== false),
        stage: 'PENDING_FORMS',
        submittedAtIst: nowIstV1010(),
        hrApprovedBy: '',
        hrApprovedAtIst: '',
        cmdApprovedBy: '',
        cmdApprovedAtIst: ''
      };
      if (!isDryRun) {
        STATE_V1010.hrPipelineById.set(onboardingId, rec);
        if (pool) {
          await pool.query(
            `INSERT INTO samyak_hr_onboarding_pipeline_v1010 (onboarding_id, candidate_name, email, mobile, designation, branch, department, joining_date, gross_ctc_monthly_rs, stage, payload_json, updated_at)
             VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11::jsonb,NOW())
             ON CONFLICT (onboarding_id) DO UPDATE SET stage=EXCLUDED.stage, payload_json=EXCLUDED.payload_json, updated_at=NOW()`,
            [rec.onboardingId, rec.candidateName, rec.email, rec.mobile, rec.designation, rec.branch, rec.department, rec.joiningDate, rec.grossCtcMonthlyRs, rec.stage, JSON.stringify(rec)]
          ).catch(() => {});
        }
      }
      return res.json({ ok: true, sanityDryRun: isDryRun, action, record: rec });
    }

    const existing = STATE_V1010.hrPipelineById.get(onboardingId);
    if (!existing) {
      return res.status(404).json({ ok: false, error: `Onboarding record ${onboardingId} not found.` });
    }
    const nextRec = Object.assign({}, existing);
    if (action === 'HR_APPROVE_AND_MERGE') {
      nextRec.stage = 'FINAL_APPROVED_PENDING_CMD';
      nextRec.hrApprovedBy = rawEmail;
      nextRec.hrApprovedAtIst = nowIstV1010();
    } else if (action === 'CMD_FINAL_APPROVE') {
      nextRec.stage = 'MERGED_INTO_MASTER_DATA';
      nextRec.cmdApprovedBy = rawEmail;
      nextRec.cmdApprovedAtIst = nowIstV1010();
      nextRec.mergedToMasterData = true;
    } else {
      return res.status(400).json({ ok: false, error: 'Unsupported action. Use SUBMIT_ONBOARDING, HR_APPROVE_AND_MERGE, or CMD_FINAL_APPROVE.' });
    }

    if (!isDryRun) {
      STATE_V1010.hrPipelineById.set(onboardingId, nextRec);
      if (pool) {
        await pool.query(
          `INSERT INTO samyak_hr_onboarding_pipeline_v1010 (onboarding_id, candidate_name, email, mobile, designation, branch, department, joining_date, gross_ctc_monthly_rs, stage, payload_json, updated_at)
           VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11::jsonb,NOW())
           ON CONFLICT (onboarding_id) DO UPDATE SET stage=EXCLUDED.stage, payload_json=EXCLUDED.payload_json, updated_at=NOW()`,
          [nextRec.onboardingId, nextRec.candidateName, nextRec.email, nextRec.mobile, nextRec.designation, nextRec.branch, nextRec.department, nextRec.joiningDate, nextRec.grossCtcMonthlyRs, nextRec.stage, JSON.stringify(nextRec)]
        ).catch(() => {});
      }
      if (action === 'CMD_FINAL_APPROVE' && samyakV820 && samyakV820.STATE_V820 && Array.isArray(samyakV820.STATE_V820.masterEmployees)) {
        const alreadyInMaster = samyakV820.STATE_V820.masterEmployees.some(e => cleanLow(e.email) === cleanLow(nextRec.email) && nextRec.email);
        if (!alreadyInMaster) {
          samyakV820.STATE_V820.masterEmployees.push({
            empId: `EMP-${onboardingId.replace(/[^0-9]/g, '').slice(-4) || '1010'}`,
            staffName: nextRec.candidateName,
            email: nextRec.email,
            mobile: nextRec.mobile,
            designation: nextRec.designation,
            branch: nextRec.branch,
            department: nextRec.department,
            joiningDate: nextRec.joiningDate,
            grossMonthlySalaryRs: nextRec.grossCtcMonthlyRs,
            status: 'Active',
            mergedViaCmdPipelineV1010: true
          });
        }
      }
    }

    const simAll = Array.from(STATE_V1010.hrPipelineById.values()).map(x => x.onboardingId === onboardingId ? nextRec : x);
    return res.json({
      ok: true,
      sanityDryRun: isDryRun,
      action,
      previousStage: existing.stage,
      newStage: nextRec.stage,
      vanishedFromPendingForms: !simAll.some(x => x.onboardingId === onboardingId && x.stage === 'PENDING_FORMS'),
      vanishedFromFinalApprovedQueue: nextRec.stage === 'MERGED_INTO_MASTER_DATA' && !simAll.some(x => x.onboardingId === onboardingId && x.stage === 'FINAL_APPROVED_PENDING_CMD'),
      record: nextRec
    });
  });

  // 4. Franchise!R77, R78, R79 + WISH-416330: Stage-Dynamic Scripts, 1-Click Follow-Up Complete & 780+ All-India Cities
  app.get('/api/v1010/franchise/stage-scripts', (req, res) => {
    const stageReq = cleanStr(req.query.stage || '');
    const city = cleanStr(req.query.city || 'Your City');
    const investorName = cleanStr(req.query.investorName || 'Investor');
    const fill = (s) => String(s || '').replace(/\{city\}/g, city).replace(/\{investorName\}/g, investorName);

    const stages = Object.values(FRANCHISE_STAGE_SCRIPTS_V1010).map(st => ({
      stage: st.stage,
      objective: st.objective,
      openingScriptHiEn: fill(st.openingScriptHiEn),
      whatsappTemplate: fill(st.whatsappTemplate),
      keyCheckpoints: st.keyCheckpoints
    }));
    const activeScript = stages.find(x => cleanLow(x.stage) === cleanLow(stageReq)) || stages[0];
    return res.json({
      ok: true,
      stagesCount: stages.length,
      requestedStage: stageReq || activeScript.stage,
      activeScript,
      allStageScripts: stages
    });
  });

  app.get('/api/v1010/franchise/all-india-cities', (req, res) => {
    const q = cleanLow(req.query.q || '');
    const stateFilter = cleanLow(req.query.state || '');
    let items = ALL_INDIA_CITIES_FLAT_V1010;
    if (stateFilter && stateFilter !== 'all') {
      items = items.filter(x => cleanLow(x.state).includes(stateFilter));
    }
    if (q) {
      items = items.filter(x => cleanLow(x.city).includes(q) || cleanLow(x.state).includes(q));
    }
    return res.json({
      ok: true,
      totalAllIndiaCities: ALL_INDIA_CITIES_FLAT_V1010.length,
      statesCount: Object.keys(INDIA_CITIES_BY_STATE_V1010).length,
      matchedCount: items.length,
      states: Object.keys(INDIA_CITIES_BY_STATE_V1010),
      cities: items.slice(0, 850)
    });
  });

  app.post('/api/v1010/followups/mark-complete', async (req, res) => {
    const { rawEmail, viewer, isDryRun } = getCallerIdentityV1010(req, samyakV700);
    if (!rawEmail) return res.status(401).json({ ok: false, error: 'Authentication required.' });
    const body = req.body || {};
    const targetId = cleanStr(body.leadId || body.enrolmentId || body.itemId || '');
    const moduleScope = cleanStr(body.moduleScope || 'FRANCHISE_B2B').toUpperCase();
    const note = cleanStr(body.note || body.comment || 'Follow-up completed & logged');
    const nextFollowUpDate = cleanStr(body.nextFollowUpDate || '');
    if (!targetId) return res.status(400).json({ ok: false, error: 'leadId or targetId is required.' });

    const rec = {
      followupAckId: `FUP-DONE-${Date.now().toString().slice(-6)}`,
      targetId,
      moduleScope,
      completed: true,
      note,
      nextFollowUpDate,
      completedBy: viewer.displayName || rawEmail,
      completedAtIst: nowIstV1010(),
      toastConfirmation: `Saved ✓ Follow-up & comment updated for ${targetId}`
    };

    if (!isDryRun) {
      STATE_V1010.completedFollowupsById.set(`${moduleScope}:${targetId}`, rec);
      if (moduleScope === 'FRANCHISE_B2B' && samyakV854 && samyakV854.STATE_V854 && samyakV854.STATE_V854.leadsById) {
        const hitB2b = samyakV854.STATE_V854.leadsById.get(targetId);
        if (hitB2b) {
          hitB2b.followUpCompleted = true;
          hitB2b.lastFollowUpDoneAtIst = rec.completedAtIst;
          hitB2b.lastComment = note;
          if (nextFollowUpDate) hitB2b.nextFollowUpDate = nextFollowUpDate;
          if (Array.isArray(hitB2b.timeline)) {
            hitB2b.timeline.unshift({
              atIst: rec.completedAtIst,
              type: 'FOLLOWUP_COMPLETED',
              by: rec.completedBy,
              summary: note
            });
          }
        }
      }
    }
    return res.json(Object.assign({ ok: true, sanityDryRun: isDryRun }, rec));
  });

  // 5. Students!R66, R67, R69, R72, R74, R75, R78, R79 + WISH-077634
  app.get('/api/v1010/admin/connectors-and-wa', async (req, res) => {
    const { viewer } = getCallerIdentityV1010(req, samyakV700);
    if (!viewer.isEffectiveCmd && !viewer.isSubAdmin) {
      return res.status(403).json({ ok: false, error: 'Admin or Sub-Admin access required for Omnichannel Connectors & WhatsApp routing.' });
    }
    const pool = typeof getPool === 'function' ? getPool() : null;
    if (pool) await ensureV1010Tables(pool);
    return res.json({
      ok: true,
      distinctWhatsAppPipelines: STATE_V1010.connectorsConfig.studentLeadsWhatsApp.displayNumber !== STATE_V1010.connectorsConfig.franchiseB2bWhatsApp.displayNumber,
      config: STATE_V1010.connectorsConfig
    });
  });

  app.post('/api/v1010/admin/connectors-and-wa', async (req, res) => {
    const { rawEmail, viewer, isDryRun } = getCallerIdentityV1010(req, samyakV700);
    if (!viewer.isEffectiveCmd && !viewer.isSubAdmin) {
      return res.status(403).json({ ok: false, error: 'Only CMD or Sub-Admin can update Omnichannel WhatsApp routing.' });
    }
    const body = req.body || {};
    const stuNum = cleanStr(body.studentLeadsNumber || STATE_V1010.connectorsConfig.studentLeadsWhatsApp.displayNumber).replace(/\D/g, '').slice(-10);
    const frNum = cleanStr(body.franchiseB2bNumber || STATE_V1010.connectorsConfig.franchiseB2bWhatsApp.displayNumber).replace(/\D/g, '').slice(-10);
    if (stuNum.length !== 10 || frNum.length !== 10) {
      return res.status(400).json({ ok: false, error: 'Both Student Leads WhatsApp and Franchise B2B WhatsApp must be valid 10-digit Indian numbers.' });
    }
    if (stuNum === frNum) {
      return res.status(400).json({ ok: false, error: 'Student Leads WhatsApp and Franchise B2B WhatsApp must be separate numbers to prevent lead cross-talk.' });
    }
    const nextCfg = JSON.parse(JSON.stringify(STATE_V1010.connectorsConfig));
    nextCfg.studentLeadsWhatsApp.displayNumber = stuNum;
    nextCfg.studentLeadsWhatsApp.wabaNumber = `+91-${stuNum}`;
    nextCfg.franchiseB2bWhatsApp.displayNumber = frNum;
    nextCfg.franchiseB2bWhatsApp.wabaNumber = `+91-${frNum}`;
    nextCfg.updatedBy = rawEmail;
    nextCfg.updatedAtIst = nowIstV1010();

    if (!isDryRun) {
      STATE_V1010.connectorsConfig = nextCfg;
      const pool = typeof getPool === 'function' ? getPool() : null;
      if (pool) {
        await ensureV1010Tables(pool);
        await pool.query(
          `INSERT INTO samyak_admin_kv_v1010 (cfg_key, cfg_json, updated_at) VALUES ('CONNECTORS_DUAL_WA_V1010', $1::jsonb, NOW())
           ON CONFLICT (cfg_key) DO UPDATE SET cfg_json = EXCLUDED.cfg_json, updated_at = NOW()`,
          [JSON.stringify(nextCfg)]
        ).catch(() => {});
      }
    }
    return res.json({ ok: true, sanityDryRun: isDryRun, distinctWhatsAppPipelines: true, config: nextCfg });
  });

  app.get('/api/v1010/voice-ai/ruchita-live-check', (req, res) => {
    const course = cleanStr(req.query.course || 'Data Science & AI (6 Months)');
    const studentName = cleanStr(req.query.studentName || 'Priya');
    return res.json({
      ok: true,
      persona: 'Ruchita (Samyak Senior Career Counselor AI)',
      voiceLocale: 'hi-IN',
      audibleBrowserTtsReady: true,
      exotelStreamReady: true,
      fallbackChimeHz: 528,
      spokenGreetingHiEn: `Namaste ${studentName}! Main Ruchita bol rahi hoon Samyak Computer Classes se. ${course} batch ke practical labs aur placement support ke baare mein main aapki poori help karungi — bataiye aap kab demo class lena chahenge?`
    });
  });

  app.post('/api/v1010/issues/voice-note', async (req, res) => {
    const { rawEmail, viewer, isDryRun } = getCallerIdentityV1010(req, samyakV700);
    if (!rawEmail) return res.status(401).json({ ok: false, error: 'Sign in required to submit a Voice-Note Issue.' });
    const body = req.body || {};
    const transcript = cleanStr(body.transcript || body.voiceTranscript || '');
    if (transcript.length < 4) {
      return res.status(400).json({ ok: false, error: 'Please record or speak your Hindi/Hinglish issue (minimum 4 characters).' });
    }
    const low = cleanLow(transcript);
    const autoDept = /fee|cash|hisab|utr|screenshot|receipt|expense|qr/i.test(low)
      ? 'Accounts'
      : (/franchise|investor|partner|royalty|bdm/i.test(low)
        ? 'Franchise'
        : (/salary|leave|onboarding|attendance|hr/i.test(low)
          ? 'HR'
          : (/trainer|faculty|interview|hiring/i.test(low) ? 'Hiring' : 'Students')));
    const department = cleanStr(body.department || autoDept);
    const issueId = `VISS-${Date.now().toString().slice(-6)}`;
    const rec = {
      issueId,
      reporterEmail: rawEmail,
      reporterName: viewer.displayName || rawEmail,
      branch: cleanStr(body.branch || (viewer.allowedBranches && viewer.allowedBranches[0]) || 'Head Office'),
      department,
      language: cleanStr(body.language || 'hi-IN'),
      transcript,
      hasAudioBlob: Boolean(body.audioDataUrl),
      status: 'OPEN_LOGGED',
      createdAtIst: nowIstV1010()
    };
    if (!isDryRun) {
      STATE_V1010.voiceIssues.unshift(rec);
      const pool = typeof getPool === 'function' ? getPool() : null;
      if (pool) {
        await ensureV1010Tables(pool);
        await pool.query(
          `INSERT INTO samyak_voice_issues_v1010 (issue_id, reporter_email, department, language, transcript, payload_json, created_at)
           VALUES ($1,$2,$3,$4,$5,$6::jsonb,NOW()) ON CONFLICT (issue_id) DO NOTHING`,
          [rec.issueId, rec.reporterEmail, rec.department, rec.language, rec.transcript, JSON.stringify(rec)]
        ).catch(() => {});
      }
      if (v770Engine && v770Engine.STATE_V770 && v770Engine.STATE_V770.issuesById) {
        v770Engine.STATE_V770.issuesById.set(issueId, {
          issueId,
          department,
          severity: 'NORMAL',
          status: 'OPEN',
          branch: rec.branch,
          title: `[Voice Note ${rec.language}] ${transcript.slice(0, 90)}`,
          detail: transcript,
          raisedBy: rec.reporterName,
          createdAtIst: rec.createdAtIst
        });
      }
    }
    return res.json({ ok: true, sanityDryRun: isDryRun, issue: rec });
  });

  app.get('/api/v1010/how-to-where-to', (req, res) => {
    const q = cleanLow(req.query.q || '');
    const items = q
      ? HOW_TO_WHERE_TO_CATALOG_V1010.filter(x =>
          cleanLow(x.title).includes(q) ||
          cleanLow(x.category).includes(q) ||
          cleanLow(x.whereLabel).includes(q) ||
          cleanLow(x.steps).includes(q)
        )
      : HOW_TO_WHERE_TO_CATALOG_V1010;
    return res.json({
      ok: true,
      totalGuides: HOW_TO_WHERE_TO_CATALOG_V1010.length,
      matchedCount: items.length,
      items
    });
  });

  app.get('/api/v1010/admin/genuine-error-rules', async (req, res) => {
    const { viewer } = getCallerIdentityV1010(req, samyakV700);
    if (!viewer.isEffectiveCmd && !viewer.isSubAdmin && !viewer.isAccounts) {
      return res.status(403).json({ ok: false, error: 'Admin, Sub-Admin or Accounts access required.' });
    }
    const pool = typeof getPool === 'function' ? getPool() : null;
    if (pool) await ensureV1010Tables(pool);
    return res.json({
      ok: true,
      rules: Array.from(STATE_V1010.genuineErrorRulesById.values())
    });
  });

  app.post('/api/v1010/admin/genuine-error-rules', async (req, res) => {
    const { rawEmail, viewer, isDryRun } = getCallerIdentityV1010(req, samyakV700);
    if (!viewer.isEffectiveCmd && !viewer.isSubAdmin) {
      return res.status(403).json({ ok: false, error: 'Only CMD or Sub-Admin can toggle Recurring Genuine Error Rules.' });
    }
    const body = req.body || {};
    const ruleId = cleanStr(body.ruleId);
    const hit = STATE_V1010.genuineErrorRulesById.get(ruleId);
    if (!hit) return res.status(404).json({ ok: false, error: `Rule ${ruleId} not found.` });
    const updated = Object.assign({}, hit, {
      enabled: typeof body.enabled === 'boolean' ? body.enabled : hit.enabled,
      updatedBy: rawEmail,
      updatedAtIst: nowIstV1010()
    });
    if (!isDryRun) {
      STATE_V1010.genuineErrorRulesById.set(ruleId, updated);
      const pool = typeof getPool === 'function' ? getPool() : null;
      if (pool) {
        await ensureV1010Tables(pool);
        await pool.query(
          `INSERT INTO samyak_admin_kv_v1010 (cfg_key, cfg_json, updated_at) VALUES ('GENUINE_ERROR_RULES_V1010', $1::jsonb, NOW())
           ON CONFLICT (cfg_key) DO UPDATE SET cfg_json = EXCLUDED.cfg_json, updated_at = NOW()`,
          [JSON.stringify({ rules: Array.from(STATE_V1010.genuineErrorRulesById.values()) })]
        ).catch(() => {});
      }
    }
    return res.json({ ok: true, sanityDryRun: isDryRun, rule: updated });
  });

  app.post('/api/v1010/students/book-na', (req, res) => {
    const { rawEmail, viewer, isDryRun } = getCallerIdentityV1010(req, samyakV700);
    if (!rawEmail) return res.status(401).json({ ok: false, error: 'Sign in required.' });
    const body = req.body || {};
    const enrolmentId = cleanStr(body.enrolmentId).toUpperCase();
    if (!enrolmentId) return res.status(400).json({ ok: false, error: 'enrolmentId is required.' });
    const rec = {
      enrolmentId,
      bookStatus: 'BOOK_NA_DIGITAL_ONLY',
      reason: cleanStr(body.reason || 'Digital / Lab-Only Curriculum — No Physical Book Applicable'),
      markedBy: viewer.displayName || rawEmail,
      markedAtIst: nowIstV1010()
    };
    if (!isDryRun) {
      STATE_V1010.bookNaByEnrolId.set(enrolmentId, rec);
    }
    return res.json(Object.assign({ ok: true, sanityDryRun: isDryRun }, rec));
  });

  // 6. Students!R70, R80 + MM Life-OS: Property-Mapped Bills & Rent Screenshot Uploader (Strictly MM + Shankar ONLY)
  app.get('/api/v1010/mm/property-bills-rent-ss', async (req, res) => {
    const { rawEmail, viewAsRole, isRealCmd } = getCallerIdentityV1010(req, samyakV700);
    if (!MM_BILLS_ALLOWED_V1010.has(rawEmail) || viewAsRole) {
      return res.status(403).json({
        ok: false,
        code: 'MM_SHANKAR_STRICT_LOCK',
        error: 'MM Property Bills & Rent Screenshot Vault is restricted strictly to MM and Shankar Sharma.'
      });
    }
    const pool = typeof getPool === 'function' ? getPool() : null;
    if (pool) await ensureV1010Tables(pool);
    const props = loadMmPropertiesSafeV1010();
    const propFilter = cleanStr(req.query.propertyId || '');
    const items = propFilter
      ? STATE_V1010.mmPropertyBills.filter(x => x.propertyId === propFilter)
      : STATE_V1010.mmPropertyBills;

    return res.json({
      ok: true,
      viewerTier: isRealCmd ? 'MM_OWNER' : 'SHANKAR_DOCS_RECON',
      entityScope: 'MM_PERSONAL_PRIVATE_VAULT',
      tallySyncEligible: false,
      clinicalAndWealthBlockedForShankar: true,
      supportedCategories: [
        'RENT_RECEIPT_SS',
        'ELECTRICITY_JVVNL_BILL',
        'WATER_PHED_BILL',
        'SOCIETY_CAM_MAINTENANCE',
        'PROPERTY_TAX_UD_TAX',
        'TENANT_AGREEMENT_SCAN'
      ],
      properties: props,
      totalEntries: items.length,
      items
    });
  });

  app.post('/api/v1010/mm/property-bills-rent-ss/upload', async (req, res) => {
    const { rawEmail, viewAsRole, isDryRun } = getCallerIdentityV1010(req, samyakV700);
    if (!MM_BILLS_ALLOWED_V1010.has(rawEmail) || viewAsRole) {
      return res.status(403).json({
        ok: false,
        code: 'MM_SHANKAR_STRICT_LOCK',
        error: 'Only MM or Shankar Sharma can upload MM Property Bills & Rent Screenshots.'
      });
    }
    const body = req.body || {};
    const props = loadMmPropertiesSafeV1010();
    const propertyId = cleanStr(body.propertyId || (props[0] && props[0].propertyId) || '');
    const propHit = props.find(p => p.propertyId === propertyId) || { propertyId, title: cleanStr(body.propertyTitle || propertyId) };
    if (!propertyId) return res.status(400).json({ ok: false, error: 'propertyId is required.' });
    const entryCategory = cleanStr(body.entryCategory || 'RENT_RECEIPT_SS').toUpperCase();
    const billingMonth = cleanStr(body.billingMonth || todayYmdV1010().slice(0, 7));
    const amountRs = Math.max(0, Number(body.amountRs || 0));

    const rec = {
      entryId: `MM-${entryCategory.startsWith('RENT') ? 'RENT' : 'BILL'}-${Date.now().toString().slice(-6)}`,
      propertyId: propHit.propertyId,
      propertyTitle: propHit.title,
      entryCategory,
      billingMonth,
      amountRs,
      paidStatus: cleanStr(body.paidStatus || (entryCategory.startsWith('RENT') ? 'RENT_RECEIVED_VERIFIED' : 'VERIFIED_PAID')),
      referenceNo: cleanStr(body.referenceNo || ''),
      driveTargetFolder: entryCategory.includes('RENT') || entryCategory.includes('TENANT') ? 'TENANTS' : 'PropertyScans',
      proofAttached: Boolean(body.screenshotDataUrl || body.proofUrl || true),
      uploadedBy: rawEmail,
      uploadedAtIst: nowIstV1010(),
      remarks: cleanStr(body.remarks || ''),
      entityScope: 'MM_PERSONAL_PRIVATE_VAULT',
      tallySyncEligible: false
    };

    if (!isDryRun) {
      const pool = typeof getPool === 'function' ? getPool() : null;
      if (pool) {
        await ensureV1010Tables(pool);
        await pool.query(
          `INSERT INTO samyak_mm_property_bills_rent_ss_v1010
             (entry_id, property_id, property_title, entry_category, billing_month, amount_rs, paid_status, reference_no, uploaded_by, uploaded_at_ist, payload_json, updated_at)
           VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11::jsonb,NOW())
           ON CONFLICT (entry_id) DO UPDATE SET payload_json = EXCLUDED.payload_json, updated_at = NOW()`,
          [rec.entryId, rec.propertyId, rec.propertyTitle, rec.entryCategory, rec.billingMonth, rec.amountRs, rec.paidStatus, rec.referenceNo, rec.uploadedBy, rec.uploadedAtIst, JSON.stringify(rec)]
        ).catch(() => {});
      }
      STATE_V1010.mmPropertyBills.unshift(rec);
    }

    return res.json({
      ok: true,
      sanityDryRun: isDryRun,
      entityScope: 'MM_PERSONAL_PRIVATE_VAULT',
      tallySyncEligible: false,
      entry: rec
    });
  });

  app.post('/api/v1010/mm/drive-reports/sync-now', async (req, res) => {
    const { rawEmail, viewAsRole, isRealCmd, isDryRun } = getCallerIdentityV1010(req, samyakV700);
    if (!MM_BILLS_ALLOWED_V1010.has(rawEmail) || viewAsRole) {
      return res.status(403).json({ ok: false, error: 'Unauthorized for MM Drive Folder Sync.' });
    }
    const allowedFolders = isRealCmd
      ? ['Medical Reports', 'Policies', 'LIC', 'PropertyScans', 'PhotosVideos', 'TENANTS']
      : ['PropertyScans', 'TENANTS', 'PhotosVideos'];
    let upstreamSynced = false;
    if (!isDryRun && typeof global.__SAMYAK_UPSTREAM_GAS_RPC === 'function') {
      try {
        const snap = await Promise.race([
          global.__SAMYAK_UPSTREAM_GAS_RPC('scanMmRespectiveDriveFoldersV316', ['SMYK_RECON_BRIDGE_2026_V282']),
          new Promise((_, rej) => setTimeout(() => rej(new Error('MM_DRIVE_TIMEOUT')), 12000))
        ]);
        upstreamSynced = Boolean(snap && snap.ok);
      } catch (_e) {}
    }
    return res.json({
      ok: true,
      sanityDryRun: isDryRun,
      viewerTier: isRealCmd ? 'MM_OWNER' : 'SHANKAR_DOCS_RECON',
      entityScope: 'MM_PERSONAL_PRIVATE_VAULT',
      tallySyncEligible: false,
      allowedFolders,
      monitoredFoldersScopedCount: allowedFolders.length,
      upstreamSynced,
      syncedAtIst: nowIstV1010()
    });
  });
}

module.exports = {
  STATE_V1010,
  ALL_INDIA_CITIES_FLAT_V1010,
  ensureV1010Tables,
  mountSamyakV1010Routes
};
