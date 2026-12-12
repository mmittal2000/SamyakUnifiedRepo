/**
 * ============================================================================
 * SAMYAK ONE PORTAL & SHEETS — NATIVE STAFF ATTENDANCE & INSTANT PAYROLL ENGINE
 * File: StaffAttendancePayroll.gs (v1.1 Production — 100m Google Maps Edition)
 * ============================================================================
 * Confirmed Samyak Policy Rules:
 *   1. Late Penalty: 5 Lates = 1 Absent (Math.floor(totalLates / 5))
 *   2. Statutory PF/ESI: Computed cleanly in data & exported as Partner-Ready
 *      CSV + Sheet tab (PF_ESI_Partner_<Mon-YY>) for external PF/ESI partner
 *   3. Multi-Branch Roaming Faculty: Hour-weighted Present rollup across all
 *      assigned branch slots -> 1 clean payout row per employee (0 Duplicates)
 *   4. Dual Deployment: Plugs directly into Samyak One Portal (with Faculty/Staff
 *      GPS + 60s Rotating Reception QR Punch + Live Salary Passbook + HQ Console)
 *      AND works standalone via custom menu if pasted into Attendance/Salary Sheet
 *   5. Strictly ZERO backtick template literals for clean Apps Script copy-paste
 * ============================================================================
 */

var HR_CFG = {
  ATTENDANCE_SS_ID: '1M-vfGWLFitj0FCazXYh8DfJhjt6uSeavRSJwGXJpQt4',
  SALARY_SS_ID: '15fxArKpZCR_x2sG3r3OkWsFhtOKYOEtHz7PypYbGGI0',
  STAFF_DATA_SS_ID: '1pqs_In3X9nIzaBtNMMFy0SAkmiCgAJr9Ni1NuS8qqls',
  TIMEZONE: 'Asia/Kolkata',
  LATES_PER_ABSENT: 5,
  PAID_OFF_DIVISOR: 4.5,
  MIN_DAYS_FOR_AUTO_RELEASE: 12,
  PROBATION_HOLD_DAYS: 45,
  GRACE_MINUTES: 10,
  MAX_LATE_MINUTES: 60,
  DEFAULT_GEOFENCE_METERS: 100,
  VALID_ATT_CODES: ['P', 'A', 'L', 'E', 'B', '1H', '2H', 'D', 'UP', 'G'],
  PUNCH_LOG_TAB: '_HR_Punch_Logs',
  GEO_MASTER_TAB: '_HR_Branch_Geo',
  SHIFT_REV_TAB: '_HR_Shift_Revisions',
  DISPUTE_TAB: '_HR_Passbook_Queries',
  WEBHOOK_SECRET_PROP: 'SAMYAK_ESSL_WEBHOOK_SECRET',
  QR_SECRET_PROP: 'SAMYAK_BRANCH_QR_SECRET'
};

/* Pre-seeded 39 Branch Google Maps & Locations GPS Master (100m Relaxed Error-Free Geofence) */
var HR_SEEDED_LOCATIONS = [
  { alias: 'CO', canonical: 'RJ - Jaipur - Corporate Office', city: 'Jaipur', lat: 26.890343, lng: 75.770260, radiusM: 100, placeId: 'ChIJseW9byu1bTkRrpNtOLwhkSA', pinSource: 'Locations + Google Maps', address: 'C-23, 24, 1st Floor, Sundaram Mansion, Bhagwan Marg, Swej Farm Rd, near Vivek Vihar Metro Station, Sodala, Jaipur 302019', gmapsQuery: 'Samyak IT Solutions Pvt. Ltd, C-24 Sundaram Mansion, Swej Farm Rd, Vivek Vihar, Sodala, Jaipur 302019' },
  { alias: 'Sodala', canonical: 'RJ - Jaipur - Sodala', city: 'Jaipur', lat: 26.890343, lng: 75.770260, radiusM: 100, placeId: 'ChIJmeH0nDa1bTkRE8I0daRHDMs', pinSource: 'Locations + Google Maps', address: '1st Floor, C-24, Bhagwan Marg, Swage Farm Rd, near Vivek Vihar Metro Station, Sodala, Jaipur 302019', gmapsQuery: 'Samyak Computer Classes, C-24 Swage Farm Rd, Vivek Vihar, Sodala, Jaipur 302019' },
  { alias: 'Gopalpura', canonical: 'RJ - Jaipur - Gopalpura', city: 'Jaipur', lat: 26.862785, lng: 75.795187, radiusM: 100, placeId: 'ChIJpWNoIay1bTkRRWqdaNJyEg4', pinSource: 'Locations + Google Maps', address: 'Tonk Rd, Puliya, opp. Falhari Kota Kachori, near Gopalpura, New Light Colony, Jaipur 302018', gmapsQuery: 'Samyak Computer Classes, Tonk Rd, Gopalpura Puliya, New Light Colony, Jaipur 302018' },
  { alias: 'Vaishali', canonical: 'RJ - Jaipur - Vaishali Nagar', city: 'Jaipur', lat: 26.916246, lng: 75.743858, radiusM: 100, placeId: 'ChIJjdxqCGKzbTkRpoy_TQsws_M', pinSource: 'Locations + Google Maps', address: '2nd Floor, 5A-5B, Gautam Marg, RSEB Colony, D-Block, Vaishali Nagar, Jaipur 302021', gmapsQuery: 'Samyak Computer Classes, 5A-5B Gautam Marg, Vaishali Nagar, Jaipur 302021' },
  { alias: 'MN', canonical: 'RJ - Jaipur - Malviya Nagar', city: 'Jaipur', lat: 26.848122, lng: 75.808490, radiusM: 100, placeId: 'ChIJIc05yp22bTkRRtj8-vKNGvA', pinSource: 'Locations + Google Maps', address: 'A-416, Shivanand Marg, near Satkar Shopping Center, Block-B, Sector 4, Malviya Nagar, Jaipur 302017', gmapsQuery: 'Samyak Computer Classes, A-416 Shivanand Marg, Sector 4, Malviya Nagar, Jaipur 302017' },
  { alias: 'PN', canonical: 'RJ - Jaipur - Pratap Nagar', city: 'Jaipur', lat: 26.797319, lng: 75.814655, radiusM: 100, placeId: 'ChIJSblmEI7JbTkRCVXZ2zY9obo', pinSource: 'Locations + Google Maps', address: '80/1, 1st Floor, opp. Bus Stand, above Mukesh Pan Bhandar, Sector 8, Pratap Nagar, Jaipur 302033', gmapsQuery: 'Samyak Computer Classes, 80/1 Sector 8, Pratap Nagar, Jaipur 302033' },
  { alias: 'RP', canonical: 'RJ - Jaipur - Raja Park', city: 'Jaipur', lat: 26.893222, lng: 75.825314, radiusM: 100, placeId: 'ChIJPxKqd6a1bTkRaflP9guw6dg', pinSource: 'Locations + Google Maps', address: '301/5, Shanti Path, near Jawahar Nagar Police Thana, Raja Park, Jaipur 302004', gmapsQuery: 'Samyak Computer Classes, 301/5 Shanti Path, Raja Park, Jaipur 302004' },
  { alias: 'Mansarovar', canonical: 'RJ - Jaipur - Mansarovar', city: 'Jaipur', lat: 26.868341, lng: 75.756488, radiusM: 100, placeId: 'ChIJN_Fn9_21bTkRgIBWwzfR_8Y', pinSource: 'Locations + Google Maps', address: '1st Floor, 71/7, Madhyam Marg, near KV 5, Sector 7, Agarwal Farm, Mansarovar, Jaipur 302020', gmapsQuery: 'Samyak Computer Classes, 71/7 Madhyam Marg, Sector 7, Mansarovar, Jaipur 302020' },
  { alias: 'VDN', canonical: 'RJ - Jaipur - Vidhyadhar Nagar', city: 'Jaipur', lat: 26.960841, lng: 75.779868, radiusM: 100, placeId: 'ChIJCz6XAuazbTkRoU1PQp4GkC4', pinSource: 'Locations + Google Maps', address: 'Galaxy Star Building, F-11, 1st Floor, Sector 2 Rd, Central Spine, Vidyadhar Nagar, Jaipur 302039', gmapsQuery: 'Samyak Computer Classes, F-11 Galaxy Star Building, Central Spine, Vidyadhar Nagar, Jaipur 302039' },
  { alias: 'Jwara', canonical: 'RJ - Jaipur - Jhotwara', city: 'Jaipur', lat: 26.942887, lng: 75.750562, radiusM: 100, placeId: 'ChIJ5w72fPiybTkRb5EVIfD-dV4', pinSource: 'Locations + Google Maps', address: 'Kanta Chouraha, Kalwar Rd, near Bank of Maharashtra, Agrasen Nagar, Sindhi Colony, Jhotwara, Jaipur 302012', gmapsQuery: 'Samyak Computer Classes, Kanta Chouraha, Kalwar Rd, Jhotwara, Jaipur 302012' },
  { alias: 'MP', canonical: 'RJ - Jaipur - Murlipura', city: 'Jaipur', lat: 26.970113, lng: 75.759858, radiusM: 100, placeId: 'ChIJpR3GYYOzbTkRDgmZoc4HDUY', pinSource: 'Locations + Google Maps', address: 'C-35, near Shani Dev Mandir, Bank Colony, Murlipura Scheme, Murlipura, Jaipur 302039', gmapsQuery: 'Samyak Computer Classes, C-35 Bank Colony, Murlipura, Jaipur 302039' },
  { alias: 'Jagatpura', canonical: 'RJ - Jaipur - Jagatpura', city: 'Jaipur', lat: 26.805112, lng: 75.855734, radiusM: 100, placeId: 'ChIJYa2GIaXJbTkREKls4fN51O8', pinSource: 'Google Maps (7JRQRV44+27X)', address: 'F-12 & F-12A, 1st Floor, R-Tech Capital High Street Mall, Mahal Rd, near Akshay Patra, Jagatpura, Jaipur 302017', gmapsQuery: 'Samyak Computer Classes, Capital High Street Mall, Mahal Rd, Jagatpura, Jaipur 302017' },
  { alias: 'C Scheme', canonical: 'RJ - Jaipur - C Scheme', city: 'Jaipur', lat: 26.915499, lng: 75.810164, radiusM: 100, placeId: 'ChIJjcb-WSG3bTkRHbcCV3mEhlY', pinSource: 'Google Maps (Bhagwan Das Rd)', address: 'C-22A, Rajput Sabha Bhavan, Bhagwan Das Rd, near Rajmandir Cinema, C Scheme, Jaipur 302001', gmapsQuery: 'Samyak Computer Classes, C-22A Rajput Sabha Bhavan, Bhagwan Das Rd, C Scheme, Jaipur 302001' },
  { alias: 'Banipark', canonical: 'RJ - Jaipur - Banipark', city: 'Jaipur', lat: 26.932400, lng: 75.791500, radiusM: 100, placeId: 'ChIJHeFxtbK3bTkRg2yXKYMnNkE', pinSource: 'Google Maps (Sindhi Colony)', address: 'D13, D14, Jhotwara Rd, near Space Cinema, Sindhi Colony, Bani Park, Jaipur 302016', gmapsQuery: 'Samyak Computer Classes, D13 D14 Jhotwara Rd, near Space Cinema, Bani Park, Jaipur 302016' },
  { alias: 'Sanganer', canonical: 'RJ - Jaipur - Sanganer', city: 'Jaipur', lat: 26.816987, lng: 75.781797, radiusM: 100, placeId: 'ChIJiRrcGbjLbTkRC8SOeexwyRA', pinSource: 'Google Maps (7JRQRQ8J+QPV)', address: '80, Above Bank of India, Printers Colony, Diggi Malpura Rd, Dada Gurudev Nagar, Sanganer, Jaipur 302029', gmapsQuery: 'Samyak Computer Classes, 80 Printers Colony, Diggi Malpura Rd, Sanganer, Jaipur 302029' },
  { alias: 'Patrakar', canonical: 'RJ - Jaipur - Patrakar', city: 'Jaipur', lat: 26.842587, lng: 75.735266, radiusM: 100, placeId: 'ChIJE-ZH8Qa1bTkR0LWqk9S00pg', pinSource: 'Google Maps (7JRQRPVP+24J)', address: 'Patrakar Colony, Mansarovar, Jaipur 302020', gmapsQuery: 'Samyak Computer Classes, Patrakar Colony, Mansarovar, Jaipur 302020' },
  { alias: 'Muhana', canonical: 'RJ - Jaipur - Muhana', city: 'Jaipur', lat: 26.823037, lng: 75.751047, radiusM: 100, placeId: 'ChIJIxvZwIu1bTkR6gKTKhZO3TI', pinSource: 'Google Maps (7JRQRQF2+6C7)', address: '1st Floor, 1-A, opp. Siyaram Caters, Kesar Chouraha, Iskon Temple / Muhana Mandi Rd, Mansarovar, Jaipur 302020', gmapsQuery: 'Samyak Computer Classes, 1-A Kesar Chouraha, Iskon Temple Rd, Mansarovar, Jaipur 302020' },
  { alias: 'Niwaru', canonical: 'RJ - Jaipur - Niwaru Road', city: 'Jaipur', lat: 26.948817, lng: 75.744539, radiusM: 100, placeId: 'ChIJN9_oKiyzbTkR5zRS9d8nZOY', pinSource: 'Google Maps (Niwaru Rd)', address: '1st Floor, Ved Ji Ka Chouraha, Niwaru Rd, near Shree Krishna Sweets, Ganesh Nagar Vistar, Jhotwara, Jaipur 302012', gmapsQuery: 'Samyak Computer Classes, Ved Ji Ka Chouraha, Niwaru Rd, Jhotwara, Jaipur 302012' },
  { alias: 'Sirsi', canonical: 'RJ - Jaipur - Sirsi Road', city: 'Jaipur', lat: 26.923688, lng: 75.722078, radiusM: 100, placeId: 'ChIJs_KGdECzbTkRH7Rc3WAgIN8', pinSource: 'Google Maps (7JRQWPFC+FRG)', address: 'Sirsi Rd, near Alankar Mahila B.Ed. College, Panchyawala, Jaipur 302034', gmapsQuery: 'Samyak Computer Classes, Sirsi Rd, near Alankar Mahila College, Panchyawala, Jaipur 302034' },
  { alias: 'Bhankrota', canonical: 'RJ - Jaipur - Bhankrota', city: 'Jaipur', lat: 26.870170, lng: 75.693590, radiusM: 100, placeId: 'ChIJzcblNVpLbDkRjXVTY9rSUBY', pinSource: 'Google Maps (7JRQVMCV+3C)', address: 'Shop No. 51-52, Ajmer Rd, Neer Sagar Market, near HDFC Bank, Bhankrota, Jaipur 302026', gmapsQuery: 'Samyak Computer Classes, Shop 51 52 Neer Sagar Market, Ajmer Rd, Bhankrota, Jaipur 302026' },
  { alias: 'DCM', canonical: 'RJ - Jaipur - DCM Ajmer RD', city: 'Jaipur', lat: 26.894162, lng: 75.741797, radiusM: 100, placeId: 'ChIJo0rr3wO1bTkRuPcQSbpXzBI', pinSource: 'Google Maps (7JRQVPVR+MP7)', address: '1st Floor, Sharma Tower, Tagore Nagar Square, Ajmer Rd, near DCM, Jaipur 302021', gmapsQuery: 'Samyak Computer Classes, Sharma Tower, Tagore Nagar Square, DCM Ajmer Rd, Jaipur 302021' },
  { alias: 'Brahmpuri', canonical: 'RJ - Jaipur - Brahmpuri', city: 'Jaipur', lat: 26.939612, lng: 75.828766, radiusM: 100, placeId: 'ChIJ_UgfIGexbTkR6LX_sU6V48Q', pinSource: 'Google Maps (7JRQWRQH+RGR)', address: '1st Floor, Shop No. 21, above Om Collection, near Thandi Pyau, Brahmpuri Khurra, Brahampuri, Jaipur 302002', gmapsQuery: 'Samyak Computer Classes, Shop 21 Brahmpuri Khurra, Brahampuri, Jaipur 302002' },
  { alias: 'Hathoj', canonical: 'RJ - Jaipur - Hathoj', city: 'Jaipur', lat: 26.956412, lng: 75.681141, radiusM: 100, placeId: 'ChIJuT40WddNbDkRvurT4FNeX3Q', pinSource: 'Google Maps (7JRQXM4J+HF6)', address: 'Bus Stand, Shop No. S 09-10, Kalu Baba Plaza, Janakpuri Yojna, Kalwar Rd, Hathoj, Jaipur 302044', gmapsQuery: 'Samyak Computer Classes, Kalu Baba Plaza, Kalwar Rd, Hathoj, Jaipur 302044' },
  { alias: 'Vatika', canonical: 'RJ - Jaipur - Vatika Road', city: 'Jaipur', lat: 26.756612, lng: 75.847328, radiusM: 100, placeId: 'ChIJHRy-u7PNbTkRyaiQPf3L53k', pinSource: 'Google Maps (7JRQQR4W+JWW)', address: '2nd Floor, Sagar Chambers, Vatika Rd, Shyam Vatika, Chokhi Dhani, Sukhdeopura Nohara, Jaipur 302022', gmapsQuery: 'Samyak Computer Classes, Sagar Chambers, Vatika Rd, Sukhdeopura Nohara, Jaipur 302022' },
  { alias: 'Bagru', canonical: 'RJ - Jaipur - Bagru', city: 'Jaipur', lat: 26.808262, lng: 75.545859, radiusM: 100, placeId: 'ChIJTVM-p-hJbDkR0zdcxXUdjk0', pinSource: 'Google Maps (7JRQRG5W+885)', address: '2nd Floor, S-5, Main Road, near Kotak Mahindra Bank, Adarsh Colony, Bagru, Rajasthan 303007', gmapsQuery: 'Samyak Computer Classes, S-5 Adarsh Colony Main Rd, Bagru, Rajasthan 303007' },
  { alias: 'Chomu', canonical: 'RJ - Jaipur - Chomu', city: 'Jaipur', lat: 27.164902, lng: 75.723148, radiusM: 100, placeId: 'ChIJARRXB5qrbTkR165ndjRsLwo', pinSource: 'Google Maps (Chomu Pin)', address: 'Thana Mode, opp. HDFC Bank, Naya Bajar, Chomu, Rajasthan 303702', gmapsQuery: 'Samyak Computer Classes, Thana Mode, opp HDFC Bank, Chomu, Rajasthan 303702' },
  { alias: 'Lal Kothi', canonical: 'RJ - Jaipur - Lal Kothi', city: 'Jaipur', lat: 26.887180, lng: 75.802386, radiusM: 100, placeId: '', pinSource: 'Locations Sheet', address: 'Lal Kothi, Tonk Road Area, Jaipur 302015', gmapsQuery: 'Lal Kothi, Jaipur, Rajasthan 302015' },
  { alias: 'Kota Talwandi', canonical: 'RJ - Kota - Talwandi', city: 'Kota', lat: 25.146716, lng: 75.840176, radiusM: 100, placeId: 'ChIJUfEXXyKFbzkRxQjFBUy6mqo', pinSource: 'Locations + Google Maps', address: '4-B-1, Commerce College Rd, opp. BMB Chouraha, Sector 4, Talwandi, Kota 324005', gmapsQuery: 'Samyak Computer Classes, 4-B-1 Commerce College Rd, Talwandi, Kota 324005' },
  { alias: 'Kota Station Rd', canonical: 'RJ - Kota - Station Road', city: 'Kota', lat: 25.222762, lng: 75.875984, radiusM: 100, placeId: 'ChIJ9Q1RoOCbbzkRxmIIHRBjXVs', pinSource: 'Google Maps (7JQQ6VFG+495)', address: 'Gayatri Niketan, 135, Station Main Rd, opp. Petrol Pump, Bhimganj Mandi, Kota 324002', gmapsQuery: 'Samyak Computer Classes, 135 Gayatri Niketan, Station Main Rd, Kota 324002' },
  { alias: 'Kota Gumanpura', canonical: 'RJ - Kota - Gumanpura', city: 'Kota', lat: 25.169813, lng: 75.848766, radiusM: 100, placeId: 'ChIJT28YjsSbbzkRC5ZPeKc7BXQ', pinSource: 'Google Maps (7JQQ5R9X+WGC)', address: 'GLS Tower, 1st Floor, Premier Hotel Building Shopping Center, 94, Gumanpura, Kota 324007', gmapsQuery: 'Samyak Computer Classes, GLS Tower, 94 Shopping Center, Gumanpura, Kota 324007' },
  { alias: 'Kota Borkheda', canonical: 'RJ - Kota - Borkheda', city: 'Kota', lat: 25.181088, lng: 75.872016, radiusM: 100, placeId: 'ChIJHWUAZsGbbzkRNcS0Q216wDI', pinSource: 'Google Maps (7JQQ5VJC+CRJ)', address: '1st Floor, Borkheda Landmark, 80 Feet Link Rd, opp. Saini Market, Gopal Vihar 2, Borkheda, Kota 324001', gmapsQuery: 'Samyak Computer Classes, Borkheda Landmark, 80 Feet Link Rd, Borkheda, Kota 324001' },
  { alias: 'Kalkaji', canonical: 'DL - Delhi - KalkaJi', city: 'Delhi', lat: 28.541587, lng: 77.256453, radiusM: 100, placeId: 'ChIJ1bBMdOXjDDkRcJrpn0O4h5c', pinSource: 'Google Maps (7JWVG7R4+JHP)', address: '2nd Floor, Entry From Backside, H-11, near McDonald\'s, Block H, Kalkaji, New Delhi 110019', gmapsQuery: 'Samyak Computer Classes, H 11 Block H, near McDonald\'s, Kalkaji, New Delhi 110019' },
  { alias: 'Dausa', canonical: 'RJ - Dausa - Agra Road', city: 'Dausa', lat: 26.902587, lng: 76.348734, radiusM: 100, placeId: 'ChIJn7tVNTONbTkRO-djeplbyx4', pinSource: 'Google Maps (7JRRW83X+2FQ)', address: '1st Floor, Agra Rd, opp. Roadways Bus Stand, Agarsen Colony, Dausa, Rajasthan 303303', gmapsQuery: 'Samyak Computer Classes, Agra Rd, opp Roadways Bus Stand, Agarsen Colony, Dausa 303303' },
  { alias: 'Ajmer', canonical: 'RJ - Ajmer - Vaishali Nagar', city: 'Ajmer', lat: 26.476042, lng: 74.633311, radiusM: 100, placeId: '', pinSource: 'Locations Sheet', address: 'Vaishali Nagar, Ajmer, Rajasthan', gmapsQuery: 'Samyak Computer Classes, Vaishali Nagar, Ajmer, Rajasthan' },
  { alias: 'Sec-14', canonical: 'HR - Gurugram - Sector-14', city: 'Gurugram', lat: 28.470698, lng: 77.044805, radiusM: 100, placeId: '', pinSource: 'Locations Sheet', address: 'Sector 14, Gurugram, Haryana', gmapsQuery: 'Samyak Computer Classes, Sector 14, Gurugram, Haryana' },
  { alias: 'Sec-24', canonical: 'HR - Gurugram - Sector-24', city: 'Gurugram', lat: 28.491672, lng: 77.093887, radiusM: 100, placeId: '', pinSource: 'Locations Sheet', address: 'Sector 24, Gurugram, Haryana', gmapsQuery: 'Sector 24, Gurugram, Haryana' },
  { alias: 'Sec-47', canonical: 'HR - Gurugram - Sector-47', city: 'Gurugram', lat: 28.420048, lng: 77.047361, radiusM: 100, placeId: '', pinSource: 'Locations Sheet', address: 'Sector 47, Gurugram, Haryana', gmapsQuery: 'Sector 47, Gurugram, Haryana' },
  { alias: 'Vijay Nagar', canonical: 'MP - Indore - Vijay Nagar', city: 'Indore', lat: 22.749770, lng: 75.895447, radiusM: 100, placeId: '', pinSource: 'Locations Sheet', address: 'Vijay Nagar, Indore, Madhya Pradesh', gmapsQuery: 'Samyak Computer Classes, Vijay Nagar, Indore, Madhya Pradesh' },
  { alias: 'Bhawar Kua', canonical: 'MP - Indore - Bhawarkua', city: 'Indore', lat: 22.695366, lng: 75.866035, radiusM: 100, placeId: '', pinSource: 'Locations Sheet', address: 'Bhawarkua, Indore, Madhya Pradesh', gmapsQuery: 'Samyak Computer Classes, Bhawarkua, Indore, Madhya Pradesh' }
];

/* ===================== 1. STANDALONE SHEET MENU & PORTAL AUTH BRIDGE ===================== */

function onOpen() {
  try {
    SpreadsheetApp.getUi()
      .createMenu('Samyak Instant Payroll')
      .addItem('1. Repair & Clean Active Month Attendance', 'hrMenuSanitizeCurrentMonth')
      .addItem('2. Generate Instant Monthly Payroll (Salary - 2026)', 'hrMenuRunCurrentPayroll')
      .addItem('3. Build PF / ESI Partner Data Tab', 'hrMenuBuildPfEsiPartnerTab')
      .addSeparator()
      .addItem('4. Auto-Assign Missing SMYK Emp Codes', 'hrMenuAssignMissingCodes')
      .addItem('5. Sync 39 Branch Google Maps GPS (100m Geofence)', 'hrMenuSyncGoogleMaps100m')
      .addItem('6. Initialize HR Operational Tabs (_HR_*)', 'hrEnsureOperationalTabs_')
      .addToUi();
  } catch (e) {}
}

function hrMenuSanitizeCurrentMonth(optCreds) {
  if (typeof assertEditorTriggerOrTrueAdminV11_ === 'function') assertEditorTriggerOrTrueAdminV11_(optCreds);
  var tag = hrGetDefaultMonthTagIst_();
  var res = hrSanitizeAttendanceMonthCore_(tag, 'SheetMenuAdmin');
  SpreadsheetApp.getUi().alert(
    'Attendance Sanitized (' + tag + ')\n\n' +
    'Dirty cells fixed: ' + res.repairedCells + '\n' +
    'Active staff rows repaired: ' + res.activeRows + '\n' +
    'Row-1 SUM & Dropdown Guard: Active'
  );
}

function hrMenuRunCurrentPayroll(optCreds) {
  if (typeof assertEditorTriggerOrTrueAdminV11_ === 'function') assertEditorTriggerOrTrueAdminV11_(optCreds);
  var tag = hrGetDefaultMonthTagIst_();
  var res = hrGenerateMonthlyPayrollCore_(tag, { writeToSalarySheet: true, actorEmail: 'SheetMenuAdmin' });
  SpreadsheetApp.getUi().alert(
    'Instant Payroll Generated (' + tag + ')\n\n' +
    'Raw Branch-Shift Rows: ' + res.rawRows + '\n' +
    'Unique Staff Rolled Up: ' + res.uniqueStaff + ' (' + res.duplicatesEliminated + ' duplicates eliminated)\n' +
    'Total Net Payable (Pre-PF): Rs. ' + Math.round(res.totalGrossPayable).toLocaleString('en-IN') + '\n' +
    'Partner PF/ESI Total: Rs. ' + Math.round(res.totalPfEsi).toLocaleString('en-IN') + '\n' +
    'Tab Updated in Salary - 2026: ' + res.salaryTabName
  );
}

function hrMenuBuildPfEsiPartnerTab(optCreds) {
  if (typeof assertEditorTriggerOrTrueAdminV11_ === 'function') assertEditorTriggerOrTrueAdminV11_(optCreds);
  var tag = hrGetDefaultMonthTagIst_();
  var res = hrGeneratePfEsiPartnerPackCore_(tag, true);
  SpreadsheetApp.getUi().alert(
    'PF/ESI Partner Tab Ready: ' + res.partnerTabName + '\n' +
    'Statutory Rows Exported: ' + res.rowCount + '\n' +
    'Total Deduction (Col AC): Rs. ' + Math.round(res.totalDeduction).toLocaleString('en-IN')
  );
}

function hrMenuAssignMissingCodes(optCreds) {
  if (typeof assertEditorTriggerOrTrueAdminV11_ === 'function') assertEditorTriggerOrTrueAdminV11_(optCreds);
  var tag = hrGetDefaultMonthTagIst_();
  var res = hrAutoAssignMissingEmpCodesCore_(tag);
  SpreadsheetApp.getUi().alert('Assigned ' + res.assignedCount + ' new SMYK Employee Codes in ' + tag + '.');
}

function hrMenuSyncGoogleMaps100m(optCreds) {
  if (typeof assertEditorTriggerOrTrueAdminV11_ === 'function') assertEditorTriggerOrTrueAdminV11_(optCreds);
  var res = hrSyncGoogleMapsPinsToSheets_(true, 'SheetMenuAdmin');
  SpreadsheetApp.getUi().alert(
    'Google Maps 100m Geofence Synced!\n\n' +
    'Total Branches Synced: ' + res.totalBranches + ' (All set to 100m radius)\n' +
    'Rooftop Pins Refined via Google Maps Geocoder: ' + res.geocodedCount + '\n' +
    'Saved to _HR_Branch_Geo & Salary - 2026 -> Google_Maps_100m'
  );
}

function hrCleanText_(v) {
  return v === null || v === undefined ? '' : String(v).replace(/\s+/g, ' ').trim();
}

function hrCleanEmail_(v) {
  return hrCleanText_(v).toLowerCase();
}

function hrNormNameKey_(v) {
  return hrCleanText_(v).toLowerCase().replace(/[^a-z0-9 ]/g, '').replace(/\s+/g, ' ').trim();
}

function hrAuthenticatePortalUser_(creds) {
  if (typeof authenticateUser_ === 'function') {
    var u = authenticateUser_(creds);
    if (typeof getScopedUserForModuleV196_ === 'function') {
      return getScopedUserForModuleV196_(u, 'ATTENDANCE_PAYROLL');
    }
    if (typeof canUserAccessModuleV98_ === 'function' && !canUserAccessModuleV98_(u, 'ATTENDANCE_PAYROLL')) {
      throw new Error('HR (Attendance & Pay) module is currently visible to Administrators only until launch.');
    }
    return u;
  }
  var em = '';
  try { em = hrCleanEmail_(Session.getActiveUser().getEmail()); } catch (e) {}
  if (!em || (em !== 'mmittal2000@gmail.com' && em !== 'vault.admin@samyakinfotech.com' && em !== 'vault.admin@samyakportal.com' && em !== 'smilewithmahak@gmail.com' && em !== 'monikasain223@gmail.com')) {
    throw new Error('Security Block (v19.3): Sign in with an authorized Administrator Google account.');
  }
  return {
    email: em,
    staffName: em,
    role: 'SUPERADMIN',
    branch: 'RJ - Jaipur - Corporate Office',
    canViewAllBranches: true
  };
}

function hrIsHqPayrollAdmin_(user) {
  if (!user) return false;
  if (user.moduleScopeV196 === 'FULL') return true;
  if (user.moduleScopeV196 === 'BRANCH') return false;
  var em = hrCleanEmail_(user.email);
  if (em === 'mmittal2000@gmail.com' || em === 'vault.admin@samyakinfotech.com' || em === 'vault.admin@samyakportal.com' || em === 'smilewithmahak@gmail.com' || em === 'monikasain223@gmail.com') {
    return true;
  }
  if (typeof isFounderEmail_ === 'function' && isFounderEmail_(em)) return true;
  var r = hrCleanText_(user.role).toUpperCase();
  return r === 'SUPERADMIN' || r === 'SUB-ADMIN' || r === 'SUBADMIN' || r === 'ADMIN' || r === 'HQ' || r === 'HEAD OFFICE';
}

function hrIsBranchReceptionOrManager_(user) {
  if (!user) return false;
  if (hrIsHqPayrollAdmin_(user)) return true;
  var r = hrCleanText_(user.role).toUpperCase();
  return r.indexOf('COUNSEL') !== -1 || r.indexOf('MANAGER') !== -1 || r.indexOf('BRANCH') !== -1 || r.indexOf('SUPPORT') !== -1;
}

function hrAcquireFastLock_(scopeKey, waitMs) {
  if (typeof acquireScopedFastLock_ === 'function') {
    try { return acquireScopedFastLock_('HR_' + scopeKey, waitMs || 5000, 6); } catch (e) {}
  }
  var cache = CacheService.getScriptCache();
  var key = 'SMYK_HRLK_' + String(scopeKey).replace(/[^A-Za-z0-9_-]/g, '_');
  var token = Utilities.getUuid();
  var deadline = Date.now() + (waitMs || 5000);
  while (Date.now() < deadline) {
    if (!cache.get(key)) {
      cache.put(key, token, 25);
      return {
        releaseLock: function() {
          try { if (cache.get(key) === token) cache.remove(key); } catch (eR) {}
        }
      };
    }
    Utilities.sleep(90 + Math.floor(Math.random() * 80));
  }
  return { releaseLock: function() {} };
}

function hrOpenWorkbook_(slot) {
  var props = PropertiesService.getScriptProperties();
  var id = '';
  if (slot === 'ATTENDANCE') id = hrCleanText_(props.getProperty('HR_ATTENDANCE_SS_ID')) || HR_CFG.ATTENDANCE_SS_ID;
  else if (slot === 'SALARY') id = hrCleanText_(props.getProperty('HR_SALARY_SS_ID')) || HR_CFG.SALARY_SS_ID;
  else if (slot === 'STAFF_DATA') id = hrCleanText_(props.getProperty('HR_STAFF_DATA_SS_ID')) || HR_CFG.STAFF_DATA_SS_ID;
  return SpreadsheetApp.openById(id);
}

/* ===================== 2. DATE, MONTH TAG & TIMING PARSERS ===================== */

var HR_MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function hrGetNowIstParts_() {
  var now = new Date();
  var fmt = Utilities.formatDate(now, HR_CFG.TIMEZONE, 'yyyy-MM-dd HH:mm:ss');
  var p = fmt.split(' ');
  var dParts = p[0].split('-');
  var tParts = p[1].split(':');
  return {
    isoDate: p[0],
    year: parseInt(dParts[0], 10),
    month: parseInt(dParts[1], 10),
    day: parseInt(dParts[2], 10),
    hour: parseInt(tParts[0], 10),
    minute: parseInt(tParts[1], 10),
    minutesOfDay: parseInt(tParts[0], 10) * 60 + parseInt(tParts[1], 10),
    stamp: Utilities.formatDate(now, HR_CFG.TIMEZONE, 'dd-MMM-yyyy hh:mm a')
  };
}

function hrGetDefaultMonthTagIst_() {
  var p = hrGetNowIstParts_();
  return HR_MONTHS_SHORT[p.month - 1] + '-' + String(p.year).slice(-2);
}

function hrParseMonthTagMeta_(monthTag) {
  var clean = hrCleanText_(monthTag);
  var m = clean.match(/^([A-Za-z]{3})-(\d{2})$/);
  if (!m) {
    var def = hrGetNowIstParts_();
    return { tag: hrGetDefaultMonthTagIst_(), year: def.year, month: def.month, daysInMonth: new Date(def.year, def.month, 0).getDate(), sundays: hrCountSundays_(def.year, def.month) };
  }
  var mIdx = -1;
  for (var i = 0; i < HR_MONTHS_SHORT.length; i++) {
    if (HR_MONTHS_SHORT[i].toLowerCase() === m[1].toLowerCase()) { mIdx = i + 1; break; }
  }
  if (mIdx === -1) mIdx = 11;
  var yr = 2000 + parseInt(m[2], 10);
  var dim = new Date(yr, mIdx, 0).getDate();
  return {
    tag: HR_MONTHS_SHORT[mIdx - 1] + '-' + m[2],
    year: yr,
    month: mIdx,
    daysInMonth: dim,
    sundays: hrCountSundays_(yr, mIdx)
  };
}

function hrCountSundays_(year, month1Based) {
  var dim = new Date(year, month1Based, 0).getDate();
  var cnt = 0;
  for (var d = 1; d <= dim; d++) {
    if (new Date(year, month1Based - 1, d).getDay() === 0) cnt++;
  }
  return cnt;
}

function hrParseSlotWindowsMinutes_(timingStr) {
  var raw = String(timingStr || '').replace(/\r/g, '\n');
  var segments = raw.split(/[\n,&]+/);
  var windows = [];
  for (var i = 0; i < segments.length; i++) {
    var seg = hrCleanText_(segments[i]);
    var m = seg.match(/(\d{1,2})(?::(\d{2}))?\s*(AM|PM)?\s*(?:to|-)\s*(\d{1,2})(?::(\d{2}))?\s*(AM|PM)?/i);
    if (m) {
      var sh = parseInt(m[1], 10);
      var sm = m[2] ? parseInt(m[2], 10) : 0;
      var sap = (m[3] || '').toUpperCase();
      var eh = parseInt(m[4], 10);
      var em = m[5] ? parseInt(m[5], 10) : 0;
      var eap = (m[6] || '').toUpperCase();
      if (!sap && (eap === 'PM' || eap === 'AM') && sh >= 7 && sh <= 11) sap = 'AM';
      if (sap === 'PM' && sh < 12) sh += 12;
      if (sap === 'AM' && sh === 12) sh = 0;
      if (eap === 'PM' && eh < 12) eh += 12;
      if (eap === 'AM' && eh === 12) eh = 0;
      if (!eap && eh < sh && eh <= 9) eh += 12;
      windows.push({ startMin: sh * 60 + sm, endMin: eh * 60 + em, label: seg });
    }
  }
  return windows;
}

/* ===================== 3. OPERATIONAL TABS & BRANCH GEOFENCE MASTER ===================== */

function hrEnsureOperationalTabs_() {
  var attSs = hrOpenWorkbook_('ATTENDANCE');
  var punchSh = attSs.getSheetByName(HR_CFG.PUNCH_LOG_TAB);
  if (!punchSh) {
    punchSh = attSs.insertSheet(HR_CFG.PUNCH_LOG_TAB);
    punchSh.appendRow(['Punch_ID', 'Timestamp_IST', 'ISO_Date', 'Emp_Code', 'Staff_Name', 'Branch', 'Slot_Row', 'Timing', 'Punch_Mode', 'Latitude', 'Longitude', 'Distance_M', 'Marked_Code', 'Actor_Email', 'Device_Or_Note']);
    punchSh.setFrozenRows(1);
  }
  var geoSh = attSs.getSheetByName(HR_CFG.GEO_MASTER_TAB);
  if (!geoSh) {
    geoSh = attSs.insertSheet(HR_CFG.GEO_MASTER_TAB);
    var geoRows = [['Branch_Canonical', 'Alias_Short', 'Latitude', 'Longitude', 'Radius_Meters', 'Updated_By', 'Updated_At', 'Google_Place_ID', 'Google_Maps_URL', 'Verified_Address']];
    for (var i = 0; i < HR_SEEDED_LOCATIONS.length; i++) {
      var g = HR_SEEDED_LOCATIONS[i];
      var gUrl = g.placeId ? ('https://www.google.com/maps/search/?api=1&query=Samyak+Computer+Classes&query_place_id=' + g.placeId) : '';
      geoRows.push([g.canonical, g.alias, g.lat, g.lng, 100, g.pinSource || 'Google_Maps_100m', '2026-11-25', g.placeId || '', gUrl, g.address || '']);
    }
    geoSh.getRange(1, 1, geoRows.length, geoRows[0].length).setValues(geoRows);
    geoSh.setFrozenRows(1);
  }
  var revSh = attSs.getSheetByName(HR_CFG.SHIFT_REV_TAB);
  if (!revSh) {
    revSh = attSs.insertSheet(HR_CFG.SHIFT_REV_TAB);
    revSh.appendRow(['Rev_ID', 'Created_At', 'Emp_Code', 'Staff_Name', 'Branch', 'Effective_Date', 'Old_Timing', 'Old_Hrs', 'New_Timing', 'New_Hrs', 'Old_Monthly_Salary', 'New_Monthly_Salary', 'Status', 'Requested_By', 'Approved_By', 'Approved_At']);
    revSh.setFrozenRows(1);
  }
  var dispSh = attSs.getSheetByName(HR_CFG.DISPUTE_TAB);
  if (!dispSh) {
    dispSh = attSs.insertSheet(HR_CFG.DISPUTE_TAB);
    dispSh.appendRow(['Query_ID', 'Created_At', 'Month_Tag', 'Emp_Code', 'Staff_Name', 'Branch', 'Day_Of_Month', 'Current_Code', 'Requested_Code', 'Reason', 'Status', 'Resolved_By']);
    dispSh.setFrozenRows(1);
  }
  return { attSs: attSs, punchSh: punchSh, geoSh: geoSh, revSh: revSh, dispSh: dispSh };
}

function hrLoadBranchGeoMap_() {
  var cache = CacheService.getScriptCache();
  try {
    var c = cache.get('SMYK_HR_GEO_MAP_V2_100M');
    if (c) return JSON.parse(c);
  } catch (e) {}

  var map = {};
  for (var i = 0; i < HR_SEEDED_LOCATIONS.length; i++) {
    var g = HR_SEEDED_LOCATIONS[i];
    map[hrCleanText_(g.canonical).toLowerCase()] = g;
    if (g.alias) map[hrCleanText_(g.alias).toLowerCase()] = g;
  }

  try {
    var ops = hrEnsureOperationalTabs_();
    var vals = ops.geoSh.getDataRange().getValues();
    for (var r = 1; r < vals.length; r++) {
      var can = hrCleanText_(vals[r][0]);
      var al = hrCleanText_(vals[r][1]);
      var lat = parseFloat(vals[r][2]);
      var lng = parseFloat(vals[r][3]);
      var updBy = hrCleanText_(vals[r][5]);
      /* Ignore legacy v1.0 Seeded_From_Locations rows that had 150-180m or Lal Kothi Corporate Office mapping */
      if (updBy === 'Seeded_From_Locations') continue;
      var rad = parseFloat(vals[r][4]) || HR_CFG.DEFAULT_GEOFENCE_METERS;
      if (can && !isNaN(lat) && !isNaN(lng)) {
        var baseSeed = map[can.toLowerCase()] || {};
        var entry = {
          canonical: can,
          alias: al || baseSeed.alias || can,
          city: baseSeed.city || '',
          lat: lat,
          lng: lng,
          radiusM: rad,
          placeId: hrCleanText_(vals[r][7]) || baseSeed.placeId || '',
          address: hrCleanText_(vals[r][9]) || baseSeed.address || ''
        };
        map[can.toLowerCase()] = entry;
        if (al) map[al.toLowerCase()] = entry;
      }
    }
  } catch (eG) {}

  try { cache.put('SMYK_HR_GEO_MAP_V2_100M', JSON.stringify(map), 3600); } catch (eP) {}
  return map;
}

function hrResolveBranchGeo_(branchName, geoMap) {
  var b = hrCleanText_(branchName).toLowerCase();
  if (!b) return null;
  if (geoMap[b]) return geoMap[b];
  var keys = Object.keys(geoMap);
  keys.sort(function(x, y) { return y.length - x.length; });
  for (var i = 0; i < keys.length; i++) {
    var k = keys[i];
    if (k.length >= 4 && b.indexOf(k) !== -1) return geoMap[k];
  }
  return null;
}

/* 1-Click Official Google Maps Rooftop Pin & 100m Geofence Sync */
function hrSyncGoogleMapsPinsToSheets_(useLiveGeocoder, actorEmail) {
  var ops = hrEnsureOperationalTabs_();
  var nowStamp = hrGetNowIstParts_().stamp;
  var rows = [['Branch_Canonical', 'Alias_Short', 'Latitude', 'Longitude', 'Radius_Meters', 'Updated_By', 'Updated_At', 'Google_Place_ID', 'Google_Maps_URL', 'Verified_Address']];
  var geocodedCount = 0;
  var geocoder = null;
  if (useLiveGeocoder) {
    try { geocoder = Maps.newGeocoder().setRegion('in'); } catch (eM) { geocoder = null; }
  }

  for (var i = 0; i < HR_SEEDED_LOCATIONS.length; i++) {
    var b = HR_SEEDED_LOCATIONS[i];
    var lat = b.lat;
    var lng = b.lng;
    var srcLabel = b.pinSource || 'Google_Maps_100m';

    /* Refine rooftop pin via built-in Google Maps Geocoder when not already locked in Salary -> Locations */
    if (geocoder && b.gmapsQuery && String(b.pinSource || '').indexOf('Locations') === -1) {
      try {
        var geoRes = geocoder.geocode(b.gmapsQuery);
        if (geoRes && geoRes.status === 'OK' && geoRes.results && geoRes.results.length > 0) {
          var loc = geoRes.results[0].geometry && geoRes.results[0].geometry.location;
          if (loc && typeof loc.lat === 'number' && typeof loc.lng === 'number') {
            var drift = hrHaversineMeters_(b.lat, b.lng, loc.lat, loc.lng);
            if (drift <= 2500) {
              lat = Math.round(loc.lat * 1000000) / 1000000;
              lng = Math.round(loc.lng * 1000000) / 1000000;
              srcLabel = 'Maps_Geocoder_Rooftop (' + (actorEmail || 'HQ') + ')';
              geocodedCount++;
            }
          }
        }
        Utilities.sleep(80);
      } catch (eGeo) {}
    }

    var gUrl = b.placeId
      ? ('https://www.google.com/maps/search/?api=1&query=Samyak+Computer+Classes&query_place_id=' + b.placeId)
      : ('https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(lat + ',' + lng));
    rows.push([b.canonical, b.alias, lat, lng, 100, srcLabel, nowStamp, b.placeId || '', gUrl, b.address || '']);
  }

  ops.geoSh.clearContents();
  ops.geoSh.getRange(1, 1, rows.length, rows[0].length).setValues(rows);
  ops.geoSh.setFrozenRows(1);

  /* Also mirror clean 100m Google Maps directory into Salary - 2026 -> Google_Maps_100m without breaking legacy Locations cells */
  try {
    var salSs = hrOpenWorkbook_('SALARY');
    var salGeoSh = salSs.getSheetByName('Google_Maps_100m');
    if (!salGeoSh) salGeoSh = salSs.insertSheet('Google_Maps_100m');
    salGeoSh.clearContents();
    salGeoSh.getRange(1, 1, rows.length, rows[0].length).setValues(rows);
    salGeoSh.setFrozenRows(1);
  } catch (eSal) {}

  try { CacheService.getScriptCache().remove('SMYK_HR_GEO_MAP_V2_100M'); } catch (eC) {}
  return {
    ok: true,
    totalBranches: HR_SEEDED_LOCATIONS.length,
    geocodedCount: geocodedCount,
    radiusMeters: 100,
    message: 'Synced all ' + HR_SEEDED_LOCATIONS.length + ' branch Google Maps pins at 100m geofence (' + geocodedCount + ' rooftop-refined via Google Maps).'
  };
}

function hrHaversineMeters_(lat1, lng1, lat2, lng2) {
  var R = 6371000;
  var toRad = Math.PI / 180;
  var dLat = (lat2 - lat1) * toRad;
  var dLng = (lng2 - lng1) * toRad;
  var a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
          Math.cos(lat1 * toRad) * Math.cos(lat2 * toRad) *
          Math.sin(dLng / 2) * Math.sin(dLng / 2);
  return Math.round(R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
}

/* ===================== 4. ROTATING 60s BRANCH RECEPTION QR / PIN ENGINE ===================== */

function hrGetQrSecret_() {
  var props = PropertiesService.getScriptProperties();
  var s = props.getProperty(HR_CFG.QR_SECRET_PROP);
  if (!s) {
    s = 'SMYK_QR_' + Utilities.getUuid().replace(/-/g, '');
    props.setProperty(HR_CFG.QR_SECRET_PROP, s);
  }
  return s;
}

function hrComputeBranchPinForWindow_(branchName, minuteBucket) {
  var raw = hrCleanText_(branchName).toUpperCase() + '|' + String(minuteBucket);
  var sig = Utilities.computeHmacSha256Signature(raw, hrGetQrSecret_());
  var num = ((sig[0] & 0x7f) << 24) | ((sig[1] & 0xff) << 16) | ((sig[2] & 0xff) << 8) | (sig[3] & 0xff);
  var pin = String(Math.abs(num) % 1000000);
  while (pin.length < 6) pin = '0' + pin;
  return pin;
}

function hrVerifyBranchPin_(branchName, enteredPin) {
  var cleanPin = hrCleanText_(enteredPin).replace(/\s+/g, '');
  if (!/^\d{6}$/.test(cleanPin)) return false;
  var bucketNow = Math.floor(Date.now() / 60000);
  /* Accept current 60s window and immediate previous 60s window to prevent clock-edge failures */
  return cleanPin === hrComputeBranchPinForWindow_(branchName, bucketNow) ||
         cleanPin === hrComputeBranchPinForWindow_(branchName, bucketNow - 1);
}

function hrGetBranchLiveQrCode(creds, branchName) {
  var user = hrAuthenticatePortalUser_(creds);
  if (!hrIsBranchReceptionOrManager_(user)) {
    throw new Error('Only Branch Reception, Counselors, Managers, or HQ Admins can display the Branch Presence Code.');
  }
  var targetBranch = hrCleanText_(branchName) || hrCleanText_(user.branch) || 'RJ - Jaipur - Corporate Office';
  var nowMs = Date.now();
  var bucket = Math.floor(nowMs / 60000);
  var secondsLeft = 60 - Math.floor((nowMs % 60000) / 1000);
  var pin = hrComputeBranchPinForWindow_(targetBranch, bucket);
  return {
    ok: true,
    branch: targetBranch,
    pin: pin,
    secondsLeft: secondsLeft,
    generatedAtIst: hrGetNowIstParts_().stamp
  };
}

/* ===================== 5. ATTENDANCE CODE SANITIZER & SHEET BUG REPAIR ===================== */

function hrNormalizeAttendanceCell_(rawVal) {
  if (rawVal === null || rawVal === undefined) return '';
  var s = String(rawVal).trim().toUpperCase();
  if (!s) return '';
  if (HR_CFG.VALID_ATT_CODES.indexOf(s) !== -1) return s;
  /* Fix Google Sheets horizontal drag-fill bug: 'P 2'..'P 31', 'A 2'..'A 31', 'L 2', '1H 2', etc. */
  var m = s.match(/^(1H|2H|UP|[PALEBDG])\s*\d+$/);
  if (m) return m[1];
  if (s === 'PRESENT') return 'P';
  if (s === 'ABSENT') return 'A';
  if (s === 'LATE') return 'L';
  if (s === 'HALF' || s === 'HD') return '1H';
  return s;
}

function hrSanitizeAttendanceMonthCore_(monthTag, actorEmail) {
  var meta = hrParseMonthTagMeta_(monthTag);
  var lk = hrAcquireFastLock_('SANITIZE_' + meta.tag, 8000);
  try {
    var attSs = hrOpenWorkbook_('ATTENDANCE');
    var sh = attSs.getSheetByName(meta.tag);
    if (!sh) throw new Error('Month tab "' + meta.tag + '" not found in Samyak Staff Attendance.');

    var lastRow = Math.max(4, sh.getLastRow());
    var maxDayCol = 12 + meta.daysInMonth; /* Col M (13) = Day 1 */
    if (sh.getMaxColumns() < maxDayCol) {
      sh.insertColumnsAfter(sh.getMaxColumns(), maxDayCol - sh.getMaxColumns());
    }

    var idNameVals = sh.getRange(4, 1, lastRow - 3, 8).getValues();
    var dayRange = sh.getRange(4, 13, lastRow - 3, meta.daysInMonth);
    var dayVals = dayRange.getValues();

    var repairedCells = 0;
    var activeRows = 0;
    var dirtyDirtyFlag = false;

    for (var i = 0; i < dayVals.length; i++) {
      var hasIdentity = hrCleanText_(idNameVals[i][0]) || hrCleanText_(idNameVals[i][3]);
      if (hasIdentity) activeRows++;
      for (var d = 0; d < meta.daysInMonth; d++) {
        var orig = dayVals[i][d];
        if (orig !== null && orig !== undefined && String(orig).trim() !== '') {
          var clean = hrNormalizeAttendanceCell_(orig);
          if (clean !== String(orig)) {
            dayVals[i][d] = clean;
            repairedCells++;
            dirtyDirtyFlag = true;
          }
        }
      }
    }

    if (dirtyDirtyFlag) {
      dayRange.setValues(dayVals);
    }

    /* Repair Row-1 Sundays cap ($I$1) & truncated SUM formulas (J1 & L1 must start at Row 4, NOT Row 54!) */
    sh.getRange('I1').setValue(meta.sundays);
    sh.getRange('J1').setFormula('=SUM(J4:J' + lastRow + ')');
    sh.getRange('L1').setFormula('=SUM(L4:L' + lastRow + ')');

    /* Repair Cols I..L row formulas across all active rows */
    var lastDayColLetter = hrColToLetter_(maxDayCol);
    var formulasIL = [];
    for (var idx = 0; idx < lastRow - 3; idx++) {
      var rNum = idx + 4;
      var rng = '$M' + rNum + ':$' + lastDayColLetter + rNum;
      formulasIL.push([
        '=MIN($I$1,INT(J' + rNum + '/4.5))',
        '=COUNTIFS(' + rng + ',"D")+COUNTIFS(' + rng + ',"1H")*0.5+COUNTIFS(' + rng + ',"2H")*0.5+COUNTIFS(' + rng + ',"P")+COUNTIFS(' + rng + ',"E")+COUNTIFS(' + rng + ',"L")+COUNTIFS(' + rng + ',"B")-COUNTIFS(' + rng + ',"UP")',
        '=COUNTIFS(' + rng + ',"1H")*0.5+COUNTIFS(' + rng + ',"2H")*0.5+COUNTIFS(' + rng + ',"A")+2*COUNTIFS(' + rng + ',"UP")+COUNTIFS(' + rng + ',"G")',
        '=COUNTIFS(' + rng + ',"L")+COUNTIFS(' + rng + ',"B")+COUNTIFS(' + rng + ',"E")'
      ]);
    }
    sh.getRange(4, 9, formulasIL.length, 4).setFormulas(formulasIL);

    /* Enforce strict Dropdown Data Validation on M4:<lastDayCol><lastRow> */
    var rule = SpreadsheetApp.newDataValidation()
      .requireValueInList(HR_CFG.VALID_ATT_CODES, true)
      .setAllowInvalid(false)
      .setHelpText('Allowed Samyak Attendance Codes: P, A, L, E, B, 1H, 2H, D, UP, G')
      .build();
    dayRange.setDataValidation(rule);

    SpreadsheetApp.flush();
    return {
      ok: true,
      monthTag: meta.tag,
      activeRows: activeRows,
      repairedCells: repairedCells,
      sundaysCap: meta.sundays,
      repairedBy: actorEmail || 'System'
    };
  } finally {
    lk.releaseLock();
  }
}

function hrColToLetter_(colNum) {
  var temp = 0;
  var letter = '';
  while (colNum > 0) {
    temp = (colNum - 1) % 26;
    letter = String.fromCharCode(temp + 65) + letter;
    colNum = (colNum - temp - 1) / 26;
  }
  return letter;
}

/* ===================== 6. AUTO-ASSIGN MISSING SMYK EMP CODES ===================== */

function hrAutoAssignMissingEmpCodesCore_(monthTag) {
  hrBumpCacheEpochV159_();
  var meta = hrParseMonthTagMeta_(monthTag);
  var lk = hrAcquireFastLock_('ASSIGN_CODES_' + meta.tag, 6000);
  try {
    var attSs = hrOpenWorkbook_('ATTENDANCE');
    var sh = attSs.getSheetByName(meta.tag);
    if (!sh) throw new Error('Tab ' + meta.tag + ' not found.');
    var lastRow = Math.max(4, sh.getLastRow());
    var vals = sh.getRange(4, 1, lastRow - 3, 5).getValues();

    var maxNum = 750;
    var byNameCode = {};
    for (var i = 0; i < vals.length; i++) {
      var code = hrCleanText_(vals[i][0]).toUpperCase();
      var nm = hrNormNameKey_(vals[i][3]);
      var m = code.match(/^SMYK0*(\d+)$/);
      if (m) {
        var n = parseInt(m[1], 10);
        if (n > maxNum) maxNum = n;
        if (nm && !byNameCode[nm]) byNameCode[nm] = code;
      }
    }

    var assignedCount = 0;
    var outCodeCol = [];
    for (var j = 0; j < vals.length; j++) {
      var cur = hrCleanText_(vals[j][0]).toUpperCase();
      var fullNm = hrNormNameKey_(vals[j][3]);
      if (!cur && fullNm) {
        if (!byNameCode[fullNm]) {
          maxNum++;
          var pad = String(maxNum);
          while (pad.length < 5) pad = '0' + pad;
          byNameCode[fullNm] = 'SMYK' + pad;
        }
        outCodeCol.push([byNameCode[fullNm]]);
        assignedCount++;
      } else {
        outCodeCol.push([vals[j][0]]);
      }
    }
    if (assignedCount > 0 && outCodeCol.length > 0) {
      sh.getRange(4, 1, outCodeCol.length, 1).setValues(outCodeCol);
    }
    SpreadsheetApp.flush();
    return { ok: true, monthTag: meta.tag, assignedCount: assignedCount, highestCode: 'SMYK' + String(maxNum) };
  } finally {
    lk.releaseLock();
  }
}

/* ===================== 7. MASTER SALARY, STAFF KYC & SHIFT REVISION LOADERS ===================== */

function hrGetCacheEpochV159_() {
  try { return CacheService.getScriptCache().get('SMYK_HR_EPOCH_V159') || '0'; } catch (e) { return '0'; }
}

function hrBumpCacheEpochV159_() {
  try { CacheService.getScriptCache().put('SMYK_HR_EPOCH_V159', String(Date.now()), 21600); } catch (e) {}
}

function hrLoadStaffKycBankMap_() {
  if (typeof getGzipChunkedCacheV130_ === 'function') {
    var kHit = getGzipChunkedCacheV130_('SMYK_HR_KYCMAP_V159');
    if (kHit && kHit.text) {
      try { return JSON.parse(kHit.text); } catch (eKp) {}
    }
  }
  var mapByName = {};
  var mapByEmail = {};
  try {
    var sdSs = hrOpenWorkbook_('STAFF_DATA');
    var sh1 = sdSs.getSheetByName('Form responses 1');
    if (sh1 && sh1.getLastRow() >= 2) {
      var v1 = sh1.getDataRange().getValues();
      for (var r = 1; r < v1.length; r++) {
        var full = hrCleanText_([v1[r][1], v1[r][2], v1[r][3]].join(' '));
        var nKey = hrNormNameKey_(full);
        var em = hrCleanEmail_(v1[r][35]);
        var rec = {
          fullName: full,
          fatherOrSpouse: hrCleanText_(v1[r][13]) || hrCleanText_(v1[r][14]),
          dob: v1[r][15] || v1[r][9] || '',
          doj: v1[r][5] || '',
          offeredSalary: parseFloat(v1[r][6]) || 0,
          mobile: hrCleanText_(v1[r][10]),
          aadhaar: hrCleanText_(v1[r][18]),
          pan: '',
          bankName: hrCleanText_(v1[r][40]),
          accountNo: hrCleanText_(v1[r][41]),
          ifsc: hrCleanText_(v1[r][42]).toUpperCase(),
          email: em
        };
        if (nKey) mapByName[nKey] = rec;
        if (em) mapByEmail[em] = rec;
      }
    }
    var sh2 = sdSs.getSheetByName('Form responses 2');
    if (sh2 && sh2.getLastRow() >= 2) {
      var v2 = sh2.getDataRange().getValues();
      for (var r2 = 1; r2 < v2.length; r2++) {
        var full2 = hrCleanText_(v2[r2][1]);
        var nKey2 = hrNormNameKey_(full2);
        var em2 = hrCleanEmail_(v2[r2][34]);
        var existing = mapByName[nKey2] || {};
        var rec2 = {
          fullName: full2 || existing.fullName || '',
          fatherOrSpouse: hrCleanText_(v2[r2][2]) || existing.fatherOrSpouse || '',
          dob: v2[r2][6] || existing.dob || '',
          doj: v2[r2][15] || existing.doj || '',
          offeredSalary: parseFloat(v2[r2][36]) || existing.offeredSalary || 0,
          mobile: hrCleanText_(v2[r2][7]) || existing.mobile || '',
          aadhaar: hrCleanText_(v2[r2][18]) || existing.aadhaar || '',
          pan: hrCleanText_(v2[r2][17]) || existing.pan || '',
          bankName: hrCleanText_(v2[r2][27]) || existing.bankName || '',
          accountNo: hrCleanText_(v2[r2][29]) || existing.accountNo || '',
          ifsc: hrCleanText_(v2[r2][30]).toUpperCase() || existing.ifsc || '',
          email: em2 || existing.email || ''
        };
        if (nKey2) mapByName[nKey2] = rec2;
        if (em2) mapByEmail[em2] = rec2;
      }
    }
  } catch (eKyc) {}
  var kycOut = { byName: mapByName, byEmail: mapByEmail };
  if (typeof putGzipChunkedCacheV130_ === 'function') {
    try { putGzipChunkedCacheV130_('SMYK_HR_KYCMAP_V159', JSON.stringify(kycOut), 900); } catch (eKw) {}
  }
  return kycOut;
}

function hrLoadLatestSalaryMaster_(salSs, targetMonthTag) {
  var sheets = salSs.getSheets();
  var candidateTabs = [];
  for (var i = 0; i < sheets.length; i++) {
    var nm = sheets[i].getName();
    if (/^[A-Za-z]{3}-\d{2}$/.test(nm) && nm !== targetMonthTag) {
      var m = hrParseMonthTagMeta_(nm);
      candidateTabs.push({ name: nm, sortKey: m.year * 100 + m.month });
    }
  }
  candidateTabs.sort(function(a, b) { return b.sortKey - a.sortKey; });

  var master = {};
  /* Scan up to 2 latest prior monthly salary tabs (e.g., Oct-26, Sep-26) */
  for (var t = 0; t < Math.min(2, candidateTabs.length); t++) {
    var sh = salSs.getSheetByName(candidateTabs[t].name);
    if (!sh || sh.getLastRow() < 3) continue;
    var vals = sh.getRange(3, 1, sh.getLastRow() - 2, Math.min(37, sh.getLastColumn())).getValues();
    for (var r = 0; r < vals.length; r++) {
      var payFlag = hrCleanText_(vals[r][0]);
      var eid = hrCleanText_(vals[r][3]).toUpperCase();
      var empName = hrCleanText_(vals[r][6]);
      var nKey = hrNormNameKey_(empName);
      if (!eid && !nKey) continue;
      var key = eid.indexOf('SMYK') === 0 ? eid : ('NAME:' + nKey);
      var baseW = parseFloat(vals[r][22]) || 0;
      var petrolY = parseFloat(vals[r][24]) || 0;
      var pfAc = parseFloat(vals[r][28]) || 0;
      var netZ = parseFloat(vals[r][25]) || 0;
      var onRolls = hrCleanText_(vals[r][4]);

      if (!master[key] || (master[key].baseSalary === 0 && baseW > 0)) {
        var earnedExPetrol = Math.max(0, netZ - petrolY);
        var pfRatio = (pfAc > 0 && earnedExPetrol > 0) ? (pfAc / earnedExPetrol) : 0;
        master[key] = {
          empCode: eid,
          name: empName,
          onRolls: onRolls || 'A',
          baseSalary: baseW,
          petrolAllowance: petrolY,
          hasPfEsi: pfAc > 0,
          priorPfAmount: pfAc,
          pfEffectiveRatio: pfRatio > 0 ? Math.min(0.165, pfRatio) : 0,
          isCappedPf: pfAc > 0 && pfRatio > 0 && pfRatio < 0.105,
          sourceTab: candidateTabs[t].name
        };
      }
      /* Also index by normalized name so newly coded staff inherit their prior base salary */
      if (nKey && baseW > 0 && !master['NAME:' + nKey]) {
        master['NAME:' + nKey] = master[key];
      }
    }
  }

  /* Cross-check PF Employee tab for any newly enrolled PF members ('Agree') */
  var pfSh = salSs.getSheetByName('PF Employee');
  if (pfSh && pfSh.getLastRow() >= 2) {
    var pfVals = pfSh.getRange(2, 1, pfSh.getLastRow() - 1, 16).getValues();
    for (var p = 0; p < pfVals.length; p++) {
      var pName = hrNormNameKey_(pfVals[p][1]);
      var pStatus = hrCleanText_(pfVals[p][14]).toLowerCase();
      var pSal = parseFloat(pfVals[p][3]) || 0;
      if (pName && pStatus === 'agree') {
        var mEntry = master['NAME:' + pName];
        if (mEntry && !mEntry.hasPfEsi) {
          mEntry.hasPfEsi = true;
          mEntry.pfEffectiveRatio = 0.125; /* 25% of 50% Basic = 12.5% */
          if (!mEntry.baseSalary && pSal > 0) mEntry.baseSalary = pSal;
        }
      }
    }
  }
  return master;
}

function hrLoadApprovedShiftRevisions_(monthMeta) {
  var map = {};
  try {
    var ops = hrEnsureOperationalTabs_();
    if (ops.revSh.getLastRow() < 2) return map;
    var vals = ops.revSh.getDataRange().getValues();
    for (var r = 1; r < vals.length; r++) {
      var st = hrCleanText_(vals[r][12]).toUpperCase();
      if (st !== 'APPROVED') continue;
      var code = hrCleanText_(vals[r][2]).toUpperCase();
      var effDate = vals[r][5] ? new Date(vals[r][5]) : null;
      if (!code || !effDate || isNaN(effDate.getTime())) continue;
      if (effDate.getFullYear() === monthMeta.year && (effDate.getMonth() + 1) === monthMeta.month) {
        map[code] = {
          effectiveDay: effDate.getDate(),
          oldSalary: parseFloat(vals[r][10]) || 0,
          newSalary: parseFloat(vals[r][11]) || 0,
          newHrs: parseFloat(vals[r][9]) || 0,
          newTiming: hrCleanText_(vals[r][8])
        };
      }
    }
  } catch (eRev) {}
  return map;
}

/* ===================== 8. CORE INSTANT MONTHLY PAYROLL ROLLUP ENGINE ===================== */

function hrGenerateMonthlyPayrollCore_(monthTag, options) {
  var opts = options || {};
  var meta = hrParseMonthTagMeta_(monthTag);
  var lk = hrAcquireFastLock_('PAYROLL_GEN_' + meta.tag, 9000);
  try {
    var attSs = hrOpenWorkbook_('ATTENDANCE');
    var salSs = hrOpenWorkbook_('SALARY');
    var attSh = attSs.getSheetByName(meta.tag);
    if (!attSh) throw new Error('Attendance tab "' + meta.tag + '" does not exist in Samyak Staff Attendance.');

    var lastRow = Math.max(4, attSh.getLastRow());
    var totalCols = 12 + meta.daysInMonth;
    var rawGrid = attSh.getRange(4, 1, lastRow - 3, totalCols).getValues();

    var salMaster = hrLoadLatestSalaryMaster_(salSs, meta.tag);
    var kycMaps = hrLoadStaffKycBankMap_();
    var revMap = hrLoadApprovedShiftRevisions_(meta);

    var groups = {};
    var groupOrder = [];
    var rawRowsCount = 0;
    var repairedCellsCount = 0;

    for (var i = 0; i < rawGrid.length; i++) {
      var row = rawGrid[i];
      var empCode = hrCleanText_(row[0]).toUpperCase();
      var empType = hrCleanText_(row[1]);
      var statusFlag = hrCleanText_(row[2]);
      var fullName = hrCleanText_(row[3]);
      var branch = hrCleanText_(row[4]);
      var role = hrCleanText_(row[5]);
      var timing = hrCleanText_(row[6]);
      var hrs = parseFloat(row[7]) || 0;
      if (!empCode && !fullName) continue;
      if (hrs <= 0) hrs = 1.0;

      rawRowsCount++;
      var counts = { P: 0, A: 0, L: 0, E: 0, B: 0, '1H': 0, '2H': 0, D: 0, UP: 0, G: 0 };
      for (var d = 0; d < meta.daysInMonth; d++) {
        var cellRaw = row[12 + d];
        if (cellRaw !== null && cellRaw !== undefined && String(cellRaw).trim() !== '') {
          var clean = hrNormalizeAttendanceCell_(cellRaw);
          if (clean !== String(cellRaw)) repairedCellsCount++;
          if (counts.hasOwnProperty(clean)) counts[clean]++;
        }
      }

      var slotPresent = counts.D + 0.5 * counts['1H'] + 0.5 * counts['2H'] + counts.P + counts.E + counts.L + counts.B - counts.UP;
      var slotAbsent = 0.5 * counts['1H'] + 0.5 * counts['2H'] + counts.A + 2 * counts.UP + counts.G;
      var slotLates = counts.L + counts.B + counts.E;

      var nKey = hrNormNameKey_(fullName);
      var gKey = empCode.indexOf('SMYK') === 0 ? empCode : ('NAME:' + nKey);
      if (!groups[gKey]) {
        groups[gKey] = {
          key: gKey,
          empCode: empCode,
          fullName: fullName,
          normName: nKey,
          empType: empType,
          statusFlag: statusFlag,
          slots: []
        };
        groupOrder.push(gKey);
      }
      if (!groups[gKey].empType && empType) groups[gKey].empType = empType;
      groups[gKey].slots.push({
        sheetRow: i + 4,
        branch: branch,
        role: role,
        timing: timing,
        hrs: hrs,
        present: slotPresent,
        absent: slotAbsent,
        lates: slotLates,
        goneCount: counts.G
      });
    }

    var ledgerRows = [];
    var totalGrossPayable = 0;
    var totalPfEsi = 0;
    var totalPetrol = 0;
    var multiBranchCount = 0;

    for (var gIdx = 0; gIdx < groupOrder.length; gIdx++) {
      var grp = groups[groupOrder[gIdx]];
      var slots = grp.slots;
      if (slots.length > 1) multiBranchCount++;

      /* Pick primary branch = slot with highest hours (Corporate Office tie-breaker) */
      slots.sort(function(a, b) {
        if (b.hrs !== a.hrs) return b.hrs - a.hrs;
        var aCo = a.branch.indexOf('Corporate Office') !== -1 ? 1 : 0;
        var bCo = b.branch.indexOf('Corporate Office') !== -1 ? 1 : 0;
        return bCo - aCo;
      });
      var primary = slots[0];

      var totalHrs = 0;
      var weightedPresentSum = 0;
      var weightedAbsentSum = 0;
      var totalLates = 0;
      var totalGone = 0;
      var slotSummaryParts = [];

      for (var s = 0; s < slots.length; s++) {
        var sl = slots[s];
        totalHrs += sl.hrs;
        weightedPresentSum += sl.hrs * sl.present;
        weightedAbsentSum += sl.hrs * sl.absent;
        totalLates += sl.lates;
        totalGone += sl.goneCount;
        var shortBr = sl.branch.replace(/^RJ - Jaipur - /i, '').replace(/^[A-Z]{2} - /i, '');
        slotSummaryParts.push(shortBr + ' (' + sl.hrs + 'h: ' + sl.present + 'P/' + sl.lates + 'L)');
      }

      var weightedPresent = Math.round((weightedPresentSum / totalHrs) * 100) / 100;
      var weightedAbsent = Math.round((weightedAbsentSum / totalHrs) * 100) / 100;
      var earnedPaidOffs = Math.min(meta.sundays, Math.floor(Math.max(0, weightedPresent) / HR_CFG.PAID_OFF_DIVISOR));
      /* CONFIRMED POLICY: 5 Lates = 1 Absent */
      var lateAbsentDays = Math.floor(totalLates / HR_CFG.LATES_PER_ABSENT);
      var payableDays = Math.max(0, Math.min(meta.daysInMonth, earnedPaidOffs + weightedPresent - lateAbsentDays));

      var mInfo = salMaster[grp.key] || salMaster['NAME:' + grp.normName] || null;
      var kyc = kycMaps.byName[grp.normName] || null;

      var baseSalary = mInfo ? mInfo.baseSalary : (kyc ? kyc.offeredSalary : 0);
      var petrol = mInfo ? mInfo.petrolAllowance : 0;
      var onRolls = mInfo ? mInfo.onRolls : 'A';

      /* Mid-month approved timing/salary proration */
      var revNote = '';
      if (grp.empCode && revMap[grp.empCode]) {
        var rv = revMap[grp.empCode];
        var daysBefore = Math.max(0, rv.effectiveDay - 1);
        var daysFrom = Math.max(0, meta.daysInMonth - daysBefore);
        baseSalary = Math.round(((daysBefore * rv.oldSalary) + (daysFrom * rv.newSalary)) / meta.daysInMonth);
        revNote = 'Prorated Shift Change from Day ' + rv.effectiveDay;
      }

      var earnedExPetrol = Math.round((payableDays / meta.daysInMonth) * baseSalary);
      var grossNetBeforePf = earnedExPetrol + petrol;

      var pfDeduction = 0;
      if (mInfo && mInfo.hasPfEsi && earnedExPetrol > 0) {
        if (mInfo.isCappedPf && mInfo.priorPfAmount > 0) {
          pfDeduction = Math.round((payableDays / meta.daysInMonth) * mInfo.priorPfAmount);
        } else {
          var ratio = mInfo.pfEffectiveRatio > 0 ? mInfo.pfEffectiveRatio : 0.125;
          pfDeduction = Math.round(earnedExPetrol * ratio);
        }
      }
      var finalBankNet = grossNetBeforePf - pfDeduction;

      /* Determine Pay Flag ('Pay', 'FNF', 'HOLD_MIN_12D', 'RATE_MISSING') */
      var payStatus = 'Pay';
      if (totalGone > 0) payStatus = 'FNF';
      else if (baseSalary <= 0) payStatus = 'RATE_MISSING';
      else if (weightedPresent < HR_CFG.MIN_DAYS_FOR_AUTO_RELEASE) payStatus = 'HOLD_MIN_12D';

      if (kyc && kyc.doj) {
        var dojDt = new Date(kyc.doj);
        if (!isNaN(dojDt.getTime())) {
          var tenureDays = Math.floor((new Date(meta.year, meta.month - 1, meta.daysInMonth).getTime() - dojDt.getTime()) / 86400000);
          if (tenureDays >= 0 && tenureDays < HR_CFG.PROBATION_HOLD_DAYS && totalGone > 0) {
            payStatus = 'HOLD_45D_CLAUSE';
          }
        }
      }

      var remarkParts = [];
      if (slots.length > 1) remarkParts.push('Multi-Branch (' + slots.length + ' slots, ' + totalHrs + 'h): ' + slotSummaryParts.join(' | '));
      if (revNote) remarkParts.push(revNote);
      if (!grp.empCode) remarkParts.push('Assign SMYK Code');

      totalGrossPayable += grossNetBeforePf;
      totalPfEsi += pfDeduction;
      totalPetrol += petrol;

      ledgerRows.push({
        payStatus: payStatus,
        empCode: grp.empCode,
        onRolls: onRolls,
        fullName: grp.fullName,
        role: primary.role,
        branch: primary.branch,
        empType: grp.empType,
        timing: slots.length > 1 ? ('Multi-Slot (' + slots.length + ' Branches)') : primary.timing,
        totalHrs: totalHrs,
        paidOffs: earnedPaidOffs,
        weightedPresent: weightedPresent,
        weightedAbsent: weightedAbsent,
        totalLates: totalLates,
        lateAbsentDays: lateAbsentDays,
        payableDays: Math.round(payableDays * 100) / 100,
        baseSalary: baseSalary,
        overtimePay: 0,
        petrol: petrol,
        earnedExPetrol: earnedExPetrol,
        grossNetBeforePf: grossNetBeforePf,
        pfDeduction: pfDeduction,
        finalBankNet: finalBankNet,
        hasPfEsi: Boolean(mInfo && mInfo.hasPfEsi),
        isCappedPf: Boolean(mInfo && mInfo.isCappedPf),
        remark: remarkParts.join(' ; '),
        slotCount: slots.length,
        kyc: kyc
      });
    }

    if (opts.writeToSalarySheet) {
      hrWriteSalaryMonthTab_(salSs, meta, ledgerRows);
    }

    return {
      ok: true,
      monthTag: meta.tag,
      daysInMonth: meta.daysInMonth,
      sundaysCap: meta.sundays,
      rawRows: rawRowsCount,
      uniqueStaff: ledgerRows.length,
      multiBranchStaff: multiBranchCount,
      duplicatesEliminated: rawRowsCount - ledgerRows.length,
      repairedCells: repairedCellsCount,
      totalGrossPayable: Math.round(totalGrossPayable * 100) / 100,
      totalPetrol: Math.round(totalPetrol * 100) / 100,
      totalPfEsi: Math.round(totalPfEsi * 100) / 100,
      totalNetAfterPf: Math.round((totalGrossPayable - totalPfEsi) * 100) / 100,
      salaryTabName: opts.writeToSalarySheet ? meta.tag : '(Preview Only)',
      rows: ledgerRows
    };
  } finally {
    lk.releaseLock();
  }
}

function hrWriteSalaryMonthTab_(salSs, meta, ledgerRows) {
  var tabName = meta.tag;
  var sh = salSs.getSheetByName(tabName);
  if (!sh) {
    sh = salSs.insertSheet(tabName, 0);
  } else {
    sh.clearContents();
  }

  var lastDataRow = Math.max(3, ledgerRows.length + 2);
  /* Exact 37-Column Schema (Cols A..AK) matching Salary - 2026 -> Oct-26 */
  var row1 = [
    '', '', '', '', '', '', '', '',
    '=SUM(I3:I' + lastDataRow + ')', '', '=SUM(K3:K' + lastDataRow + ')', '', '', '', '', '', '', '',
    meta.sundays, meta.daysInMonth, '', '', 'Monthly', 'Over Time',
    '=SUM(Y3:Y' + lastDataRow + ')', '=SUM(Z3:Z' + lastDataRow + ')', '',
    '=SUM(AB3:AB' + lastDataRow + ')', '=SUM(AC3:AC' + lastDataRow + ')', '=SUM(AD3:AD' + lastDataRow + ')',
    0, 0, 0, '=SUM(AH3:AH' + lastDataRow + ')', '', '', 'Auto-Synced by Samyak Engine (5 Lates = 1 Absent)'
  ];
  var row2 = [
    'Pay', 'Verify', 'On Time', 'ID', 'On Rolls', 'Verified\n(Yes/No)', 'Name', 'Role',
    'Remaining', 'Amt Paid', 'Half Payment ', 'Balance', 'Verify', 'Paid By',
    'Branch', 'Type', 'Timing', 'Hrs', 'Paid Off', 'Present', 'Absent', 'Lates',
    'SALARY', 'Payment', 'Petrol', 'Net Salary', 'Adv Salary\n(If Any)',
    'Razor_Gross', 'PF & ESI', 'Razor_Net', 'Facto Attendance', 'Facto Salary',
    'Difference', 'Razor_Paid', 'Who Paid', 'How', 'Remark (If any)'
  ];

  var outGrid = [row1, row2];
  for (var i = 0; i < ledgerRows.length; i++) {
    var r = ledgerRows[i];
    var rNum = i + 3;
    /* Exact live formula matching Salary - 2026 -> Oct-26 with 5 Lates = 1 Absent */
    var zFormula = '=IF(A' + rNum + '="Duplicate",0,(((S' + rNum + '+T' + rNum + '-ROUNDDOWN(INT(V' + rNum + '/5),0)))/$T$1)*(W' + rNum + '+X' + rNum + ')+Y' + rNum + '-N(AA' + rNum + '))';
    var adFormula = '=Z' + rNum + '-AC' + rNum;
    var remFormula = '=IF(AC' + rNum + '>0,AD' + rNum + '-J' + rNum + ',Z' + rNum + '-J' + rNum + ')';

    outGrid.push([
      r.payStatus, '', '', r.empCode, r.onRolls, r.payStatus === 'Pay' ? 'Yes' : 'Hold',
      r.fullName, r.role, remFormula, 0, 0, 0, '', '',
      r.branch, r.empType, r.timing, r.totalHrs,
      r.paidOffs, r.weightedPresent, r.weightedAbsent, r.totalLates,
      r.baseSalary, r.overtimePay, r.petrol, zFormula, 0,
      r.pfDeduction > 0 ? r.earnedExPetrol : 0, r.pfDeduction, adFormula,
      '', '', '', 0, '', '', r.remark
    ]);
  }

  sh.getRange(1, 1, outGrid.length, 37).setValues(outGrid);
  sh.setFrozenRows(2);
  sh.getRange(1, 1, 2, 37).setFontWeight('bold').setBackground('#0b1f44').setFontColor('#ffffff');
  SpreadsheetApp.flush();
}

/* ===================== 9. EXTERNAL PARTNER PF/ESI DATA PACK & BANK NEFT EXPORTS ===================== */

function hrGeneratePfEsiPartnerPackCore_(monthTag, writeSheetTab) {
  var payroll = hrGenerateMonthlyPayrollCore_(monthTag, { writeToSalarySheet: false });
  var headers = [
    'Sr_No', 'Month', 'Emp_Code', 'Employee_Name', 'Father_Or_Spouse', 'DOB', 'DOJ',
    'Aadhaar_No', 'PAN_No', 'On_Rolls', 'Base_Monthly_Salary', 'Month_Days',
    'Payable_Days', 'NCP_Absent_Days', 'Earned_Gross_Ex_Conveyance',
    'Earned_Basic_50Pct', 'Earned_HRA_20Pct', 'Earned_Allowance_30Pct',
    'PF_Wage_Basis', 'Employee_PF_12Pct', 'Employer_PF_Plus_Admin_13Pct',
    'Employee_ESI_0_75Pct', 'Employer_ESI_3_25Pct',
    'Total_PF_ESI_Deduction_Col_AC', 'Net_Bank_Payable_Col_AD',
    'Bank_Account_No', 'IFSC_Code', 'Branch'
  ];

  var dataRows = [];
  var sr = 0;
  var totalDed = 0;

  for (var i = 0; i < payroll.rows.length; i++) {
    var r = payroll.rows[i];
    if (!r.hasPfEsi && r.pfDeduction <= 0) continue;
    sr++;
    var kyc = r.kyc || {};
    var ncpDays = Math.max(0, Math.round((payroll.daysInMonth - r.payableDays) * 100) / 100);
    var earnedBasic = Math.round(r.earnedExPetrol * 0.50);
    var earnedHra = Math.round(r.earnedExPetrol * 0.20);
    var earnedAllow = Math.max(0, r.earnedExPetrol - earnedBasic - earnedHra);
    var pfWage = r.isCappedPf ? Math.min(15000, earnedBasic) : earnedBasic;
    var empPf12 = Math.round(pfWage * 0.12);
    var emprPf13 = Math.max(0, r.pfDeduction - empPf12);
    var esiApplicable = (!r.isCappedPf && r.baseSalary <= 21000 && r.pfDeduction > Math.round(r.earnedExPetrol * 0.13));
    var empEsi = esiApplicable ? Math.ceil(r.earnedExPetrol * 0.0075) : 0;
    var emprEsi = esiApplicable ? Math.ceil(r.earnedExPetrol * 0.0325) : 0;

    totalDed += r.pfDeduction;
    dataRows.push([
      sr, payroll.monthTag, r.empCode, r.fullName, kyc.fatherOrSpouse || '',
      kyc.dob ? hrFormatDateSafe_(kyc.dob) : '', kyc.doj ? hrFormatDateSafe_(kyc.doj) : '',
      kyc.aadhaar || '', kyc.pan || '', r.onRolls, r.baseSalary, payroll.daysInMonth,
      r.payableDays, ncpDays, r.earnedExPetrol, earnedBasic, earnedHra, earnedAllow,
      pfWage, empPf12, emprPf13, empEsi, emprEsi, r.pfDeduction, r.finalBankNet,
      kyc.accountNo || '', kyc.ifsc || '', r.branch
    ]);
  }

  var partnerTabName = 'PF_ESI_Partner_' + payroll.monthTag;
  if (writeSheetTab) {
    var salSs = hrOpenWorkbook_('SALARY');
    var pSh = salSs.getSheetByName(partnerTabName);
    if (!pSh) pSh = salSs.insertSheet(partnerTabName, 1);
    else pSh.clearContents();
    var allRows = [headers].concat(dataRows);
    pSh.getRange(1, 1, allRows.length, headers.length).setValues(allRows);
    pSh.setFrozenRows(1);
    pSh.getRange(1, 1, 1, headers.length).setFontWeight('bold').setBackground('#14532d').setFontColor('#ffffff');
    SpreadsheetApp.flush();
  }

  return {
    ok: true,
    monthTag: payroll.monthTag,
    partnerTabName: partnerTabName,
    rowCount: dataRows.length,
    totalDeduction: totalDed,
    csvContent: hrArrayToCsv_([headers].concat(dataRows)),
    filename: 'Samyak_PF_ESI_Partner_' + payroll.monthTag + '.csv'
  };
}

function hrExportBankNeftCsvCore_(monthTag) {
  var payroll = hrGenerateMonthlyPayrollCore_(monthTag, { writeToSalarySheet: false });
  var headers = [
    'Emp_Code', 'Beneficiary_Name', 'Bank_Name', 'Account_Number', 'IFSC_Code',
    'Net_Transfer_Amount', 'Pay_Rail_OnRolls', 'Pay_Status', 'Mobile', 'Email',
    'Narration', 'Primary_Branch'
  ];
  var out = [headers];
  var readyCount = 0;
  var totalTransfer = 0;

  for (var i = 0; i < payroll.rows.length; i++) {
    var r = payroll.rows[i];
    if (r.payStatus !== 'Pay' || r.finalBankNet <= 0) continue;
    var kyc = r.kyc || {};
    readyCount++;
    totalTransfer += r.finalBankNet;
    out.push([
      r.empCode, r.fullName, kyc.bankName || '', kyc.accountNo || '', kyc.ifsc || '',
      Math.round(r.finalBankNet), r.onRolls, r.payStatus, kyc.mobile || '', kyc.email || '',
      'SAMYAK SALARY ' + payroll.monthTag + ' ' + (r.empCode || r.fullName), r.branch
    ]);
  }
  return {
    ok: true,
    monthTag: payroll.monthTag,
    readyCount: readyCount,
    totalTransfer: Math.round(totalTransfer),
    csvContent: hrArrayToCsv_(out),
    filename: 'Samyak_Bank_NEFT_' + payroll.monthTag + '.csv'
  };
}

function hrFormatDateSafe_(d) {
  try {
    var dt = new Date(d);
    if (!isNaN(dt.getTime())) return Utilities.formatDate(dt, HR_CFG.TIMEZONE, 'dd-MMM-yyyy');
  } catch (e) {}
  return hrCleanText_(d);
}

function hrArrayToCsv_(rows) {
  var lines = [];
  for (var i = 0; i < rows.length; i++) {
    var cells = [];
    for (var j = 0; j < rows[i].length; j++) {
      var s = rows[i][j] === null || rows[i][j] === undefined ? '' : String(rows[i][j]);
      if (s.indexOf(',') !== -1 || s.indexOf('"') !== -1 || s.indexOf('\n') !== -1) {
        s = '"' + s.replace(/"/g, '""') + '"';
      }
      cells.push(s);
    }
    lines.push(cells.join(','));
  }
  return lines.join('\r\n');
}

/* ===================== 10. LIVE STAFF PUNCH, PASSBOOK & WEBHOOK RPCs ===================== */

function getStaffAttendancePortalBootstrap(creds, requestedMonthTag) {
  var user = hrAuthenticatePortalUser_(creds);
  var isAdmin = hrIsHqPayrollAdmin_(user);
  var isReception = hrIsBranchReceptionOrManager_(user);
  var nowIst = hrGetNowIstParts_();
  var monthTag = hrCleanText_(requestedMonthTag) || hrGetDefaultMonthTagIst_();
  var meta = hrParseMonthTagMeta_(monthTag);
  var hrBootKey = 'SMYK_HR_BOOT159_' + hrCleanEmail_(user.email || '').replace(/[^a-z0-9]/g, '').slice(0, 22) + '_' + meta.tag.replace(/[^A-Za-z0-9]/g, '') + '_' + hrGetCacheEpochV159_();
  if (typeof getGzipChunkedCacheV130_ === 'function') {
    var hbHit = getGzipChunkedCacheV130_(hrBootKey);
    if (hbHit && hbHit.text) {
      try {
        var parsedHb = JSON.parse(hbHit.text);
        parsedHb.todayIst = nowIst;
        return parsedHb;
      } catch (eHbP) {}
    }
  }

  var attSs = hrOpenWorkbook_('ATTENDANCE');
  var sh = attSs.getSheetByName(meta.tag);
  var availableMonths = [];
  var allSheets = attSs.getSheets();
  for (var s = 0; s < allSheets.length; s++) {
    var sn = allSheets[s].getName();
    if (/^[A-Za-z]{3}-\d{2}$/.test(sn)) availableMonths.push(sn);
  }

  var geoMap = hrLoadBranchGeoMap_();
  var myNormName = hrNormNameKey_(user.staffName || '');
  var myEmail = hrCleanEmail_(user.email || '');
  var kycMaps = hrLoadStaffKycBankMap_();
  if (!myNormName && kycMaps.byEmail[myEmail]) {
    myNormName = hrNormNameKey_(kycMaps.byEmail[myEmail].fullName);
  }

  var mySlots = [];
  var allBranchesObj = {};

  if (sh && sh.getLastRow() >= 4) {
    var lastR = sh.getLastRow();
    var grid = sh.getRange(4, 1, lastR - 3, 12 + meta.daysInMonth).getValues();
    for (var i = 0; i < grid.length; i++) {
      var row = grid[i];
      var code = hrCleanText_(row[0]).toUpperCase();
      var nm = hrCleanText_(row[3]);
      var br = hrCleanText_(row[4]);
      if (br) allBranchesObj[br] = 1;
      if (!code && !nm) continue;
      var rowNorm = hrNormNameKey_(nm);
      var matchesMe = (myNormName && rowNorm === myNormName) ||
                      (user.empCode && code === hrCleanText_(user.empCode).toUpperCase());
      if (matchesMe) {
        var todayCode = (nowIst.month === meta.month && nowIst.year === meta.year)
          ? hrNormalizeAttendanceCell_(row[12 + nowIst.day - 1])
          : '';
        var geo = hrResolveBranchGeo_(br, geoMap);
        var dayHistory = [];
        for (var d = 0; d < meta.daysInMonth; d++) {
          dayHistory.push(hrNormalizeAttendanceCell_(row[12 + d]));
        }
        mySlots.push({
          sheetRow: i + 4,
          empCode: code,
          fullName: nm,
          branch: br,
          role: hrCleanText_(row[5]),
          timing: hrCleanText_(row[6]),
          hrs: parseFloat(row[7]) || 1,
          paidOffs: parseFloat(row[8]) || 0,
          present: parseFloat(row[9]) || 0,
          absent: parseFloat(row[10]) || 0,
          lates: parseFloat(row[11]) || 0,
          todayCode: todayCode,
          hasGeo: Boolean(geo),
          geoRadiusM: geo ? geo.radiusM : HR_CFG.DEFAULT_GEOFENCE_METERS,
          dayHistory: dayHistory
        });
      }
    }
  }

  /* Compute Live Salary Passbook summary for logged-in staff member */
  var passbook = null;
  if (mySlots.length > 0) {
    var salSs = hrOpenWorkbook_('SALARY');
    var salMaster = hrLoadLatestSalaryMaster_(salSs, meta.tag);
    var firstSlot = mySlots[0];
    var mKey = firstSlot.empCode || ('NAME:' + hrNormNameKey_(firstSlot.fullName));
    var mRec = salMaster[mKey] || salMaster['NAME:' + hrNormNameKey_(firstSlot.fullName)] || null;
    var totH = 0, wP = 0, totL = 0;
    for (var k = 0; k < mySlots.length; k++) {
      totH += mySlots[k].hrs;
      wP += mySlots[k].hrs * mySlots[k].present;
      totL += mySlots[k].lates;
    }
    var weightedPres = Math.round((wP / Math.max(1, totH)) * 100) / 100;
    var paidOffs = Math.min(meta.sundays, Math.floor(Math.max(0, weightedPres) / HR_CFG.PAID_OFF_DIVISOR));
    var latePen = Math.floor(totL / HR_CFG.LATES_PER_ABSENT);
    var payDays = Math.max(0, Math.min(meta.daysInMonth, paidOffs + weightedPres - latePen));
    var baseSal = mRec ? mRec.baseSalary : 0;
    var petrol = mRec ? mRec.petrolAllowance : 0;
    var earnedTillNow = baseSal > 0 ? Math.round((payDays / meta.daysInMonth) * baseSal) : 0;
    passbook = {
      empCode: firstSlot.empCode,
      fullName: firstSlot.fullName,
      totalDailyHrs: totH,
      slotCount: mySlots.length,
      weightedPresent: weightedPres,
      earnedPaidOffs: paidOffs,
      totalLates: totL,
      latesToNextAbsent: HR_CFG.LATES_PER_ABSENT - (totL % HR_CFG.LATES_PER_ABSENT),
      lateAbsentDays: latePen,
      payableDays: Math.round(payDays * 100) / 100,
      daysInMonth: meta.daysInMonth,
      baseSalary: baseSal,
      petrolAllowance: petrol,
      earnedTillToday: earnedTillNow
    };
  }

  var hrBootOutV159 = {
    ok: true,
    user: {
      email: user.email,
      staffName: user.staffName,
      role: user.role,
      branch: user.branch,
      isAdmin: isAdmin,
      isReception: isReception
    },
    monthTag: meta.tag,
    availableMonths: availableMonths.slice(0, 14),
    todayIst: nowIst,
    latesPerAbsent: HR_CFG.LATES_PER_ABSENT,
    mySlots: mySlots,
    passbook: passbook,
    branches: Object.keys(allBranchesObj).sort()
  };
  if (typeof putGzipChunkedCacheV130_ === 'function') {
    try { putGzipChunkedCacheV130_(hrBootKey, JSON.stringify(hrBootOutV159), 180); } catch (eHbW) {}
  }
  return hrBootOutV159;
}

function submitStaffSlotPunch(creds, payload) {
  hrBumpCacheEpochV159_();
  var user = hrAuthenticatePortalUser_(creds);
  if (!payload || !payload.sheetRow) throw new Error('Invalid slot punch request.');

  var nowIst = hrGetNowIstParts_();
  var monthTag = hrGetDefaultMonthTagIst_();
  var meta = hrParseMonthTagMeta_(monthTag);
  var lk = hrAcquireFastLock_('PUNCH_' + meta.tag + '_R' + payload.sheetRow, 5000);

  try {
    var ops = hrEnsureOperationalTabs_();
    var sh = ops.attSs.getSheetByName(meta.tag);
    if (!sh) throw new Error('Active month sheet "' + meta.tag + '" not found.');

    var rNum = parseInt(payload.sheetRow, 10);
    var rowMeta = sh.getRange(rNum, 1, 1, 8).getValues()[0];
    var empCode = hrCleanText_(rowMeta[0]).toUpperCase();
    var staffName = hrCleanText_(rowMeta[3]);
    var branch = hrCleanText_(rowMeta[4]);
    var timing = hrCleanText_(rowMeta[6]);

    if (!hrIsHqPayrollAdmin_(user)) {
      var myNorm = hrNormNameKey_(user.staffName || '');
      if (myNorm && hrNormNameKey_(staffName) !== myNorm) {
        throw new Error('Security block: You can only punch your own assigned attendance slot.');
      }
    }

    var geoMap = hrLoadBranchGeoMap_();
    var geo = hrResolveBranchGeo_(branch, geoMap);
    var lat = parseFloat(payload.lat);
    var lng = parseFloat(payload.lng);
    var distM = -1;
    var punchMode = '';

    var pinOk = payload.branchPin ? hrVerifyBranchPin_(branch, payload.branchPin) : false;
    var gpsOk = false;
    if (geo && !isNaN(lat) && !isNaN(lng)) {
      distM = hrHaversineMeters_(lat, lng, geo.lat, geo.lng);
      gpsOk = distM <= (geo.radiusM || HR_CFG.DEFAULT_GEOFENCE_METERS);
    }

    if (gpsOk && pinOk) punchMode = 'GPS+QR_VERIFIED';
    else if (gpsOk) punchMode = 'GPS_VERIFIED (' + distM + 'm)';
    else if (pinOk) punchMode = 'RECEPTION_QR_PIN';
    else {
      var msg = geo
        ? ('Outside branch geofence (' + (distM >= 0 ? (distM + 'm away, max ' + geo.radiusM + 'm') : 'GPS unavailable') + '). Enter the 6-digit Live Reception PIN displayed on the branch screen.')
        : 'GPS coordinates not yet registered for ' + branch + '. Please enter the 6-digit Live Reception PIN shown on the branch computer.';
      throw new Error(msg);
    }

    /* Classify P vs L vs 1H against scheduled slot start time */
    var markedCode = 'P';
    var windows = hrParseSlotWindowsMinutes_(timing);
    if (windows.length > 0) {
      var bestDiff = 99999;
      for (var w = 0; w < windows.length; w++) {
        var diff = nowIst.minutesOfDay - windows[w].startMin;
        if (Math.abs(diff) < Math.abs(bestDiff)) bestDiff = diff;
      }
      if (bestDiff > HR_CFG.MAX_LATE_MINUTES) markedCode = '1H';
      else if (bestDiff > HR_CFG.GRACE_MINUTES) markedCode = 'L';
    }

    var dayCol = 12 + nowIst.day;
    sh.getRange(rNum, dayCol).setValue(markedCode);

    ops.punchSh.appendRow([
      'PNC-' + Utilities.getUuid().slice(0, 8).toUpperCase(),
      nowIst.stamp, nowIst.isoDate, empCode, staffName, branch, rNum, timing,
      punchMode, isNaN(lat) ? '' : lat, isNaN(lng) ? '' : lng, distM >= 0 ? distM : '',
      markedCode, user.email, hrCleanText_(payload.note)
    ]);

    SpreadsheetApp.flush();
    return {
      ok: true,
      markedCode: markedCode,
      punchMode: punchMode,
      distanceMeters: distM,
      timestampIst: nowIst.stamp,
      message: 'Marked "' + markedCode + '" for ' + branch + ' (' + punchMode + ') at ' + nowIst.stamp
    };
  } finally {
    lk.releaseLock();
  }
}

/* HQ Admin RPC Wrappers for Samyak One Portal */
function runHqAttendanceSanitizerRpc(creds, monthTag) {
  hrBumpCacheEpochV159_();
  var user = hrAuthenticatePortalUser_(creds);
  if (!hrIsHqPayrollAdmin_(user)) throw new Error('HQ Admin access required.');
  return hrSanitizeAttendanceMonthCore_(monthTag, user.email);
}

function runHqInstantPayrollRpc(creds, monthTag, writeToSalarySheet) {
  hrBumpCacheEpochV159_();
  var user = hrAuthenticatePortalUser_(creds);
  if (!hrIsHqPayrollAdmin_(user)) throw new Error('HQ Admin access required.');
  var res = hrGenerateMonthlyPayrollCore_(monthTag, { writeToSalarySheet: Boolean(writeToSalarySheet), actorEmail: user.email });
  /* Trim KYC sub-objects from UI preview payload for fast serialization */
  var lightRows = [];
  for (var i = 0; i < res.rows.length; i++) {
    var r = res.rows[i];
    lightRows.push({
      payStatus: r.payStatus, empCode: r.empCode, onRolls: r.onRolls, fullName: r.fullName,
      role: r.role, branch: r.branch, totalHrs: r.totalHrs, slotCount: r.slotCount,
      paidOffs: r.paidOffs, weightedPresent: r.weightedPresent, totalLates: r.totalLates,
      lateAbsentDays: r.lateAbsentDays, payableDays: r.payableDays, baseSalary: r.baseSalary,
      petrol: r.petrol, grossNetBeforePf: r.grossNetBeforePf, pfDeduction: r.pfDeduction,
      finalBankNet: r.finalBankNet, remark: r.remark
    });
  }
  res.rows = lightRows;
  return res;
}

function exportHqPfEsiPartnerPackRpc(creds, monthTag) {
  var user = hrAuthenticatePortalUser_(creds);
  if (!hrIsHqPayrollAdmin_(user)) throw new Error('HQ Admin access required.');
  throw new Error('Security Policy (v18.4): Bulk CSV/data downloads are disabled. Review PF/ESI summaries directly inside the HR Portal.');
}

function exportHqBankNeftCsvRpc(creds, monthTag) {
  throw new Error('Security Policy (Zero Data Download): Bulk CSV/data downloads are disabled across Samyak One Portal.');
  var user = hrAuthenticatePortalUser_(creds);
  if (!hrIsHqPayrollAdmin_(user)) throw new Error('HQ Admin access required.');
  throw new Error('Security Policy (v18.4): Bulk Bank CSV downloads are disabled. Review verified payouts directly inside the HR Portal.');
}

function saveHqBranchGeoCoordinatesRpc(creds, payload) {
  hrBumpCacheEpochV159_();
  var user = hrAuthenticatePortalUser_(creds);
  if (!hrIsHqPayrollAdmin_(user)) throw new Error('HQ Admin access required.');
  var branch = hrCleanText_(payload && payload.branch);
  var lat = parseFloat(payload && payload.lat);
  var lng = parseFloat(payload && payload.lng);
  var radiusM = parseFloat(payload && payload.radiusM) || HR_CFG.DEFAULT_GEOFENCE_METERS;
  if (!branch || isNaN(lat) || isNaN(lng)) throw new Error('Valid branch name, latitude, and longitude required.');
  var ops = hrEnsureOperationalTabs_();
  ops.geoSh.appendRow([branch, hrCleanText_(payload.alias) || branch, lat, lng, radiusM, user.email, hrGetNowIstParts_().stamp, '', '', '']);
  try { CacheService.getScriptCache().remove('SMYK_HR_GEO_MAP_V2_100M'); } catch (e) {}
  return { ok: true, message: 'Saved GPS geofence (' + radiusM + 'm) for ' + branch };
}

function syncHqGoogleMapsLocationsRpc(creds) {
  var user = hrAuthenticatePortalUser_(creds);
  if (!hrIsHqPayrollAdmin_(user)) throw new Error('HQ Admin access required.');
  return hrSyncGoogleMapsPinsToSheets_(true, user.email);
}

function submitStructuredShiftRevisionRpc(creds, payload) {
  hrBumpCacheEpochV159_();
  var user = hrAuthenticatePortalUser_(creds);
  if (!payload || !payload.empCode || !payload.effectiveDate) {
    throw new Error('Employee Code and Effective Date are required.');
  }
  var ops = hrEnsureOperationalTabs_();
  var status = hrIsHqPayrollAdmin_(user) ? 'APPROVED' : 'PENDING';
  var nowStamp = hrGetNowIstParts_().stamp;
  ops.revSh.appendRow([
    'REV-' + Utilities.getUuid().slice(0, 8).toUpperCase(),
    nowStamp,
    hrCleanText_(payload.empCode).toUpperCase(),
    hrCleanText_(payload.staffName),
    hrCleanText_(payload.branch),
    hrCleanText_(payload.effectiveDate),
    hrCleanText_(payload.oldTiming),
    parseFloat(payload.oldHrs) || 0,
    hrCleanText_(payload.newTiming),
    parseFloat(payload.newHrs) || 0,
    parseFloat(payload.oldSalary) || 0,
    parseFloat(payload.newSalary) || 0,
    status,
    user.email,
    status === 'APPROVED' ? user.email : '',
    status === 'APPROVED' ? nowStamp : ''
  ]);
  return { ok: true, status: status, message: status === 'APPROVED' ? 'Shift & salary proration approved and active!' : 'Submitted to HQ Admin for 1-click approval.' };
}

/* Optional eSSL Cloud Biometric HTTPS Webhook Receiver (v11.0 Fail-Closed & Routed via Unified doPost) */
function handleHrBiometricWebhookPostV11_(e) {
  hrBumpCacheEpochV159_();
  try {
    var expectedSecret = String(PropertiesService.getScriptProperties().getProperty(HR_CFG.WEBHOOK_SECRET_PROP) || '').trim();
    var providedSecret = (e && e.parameter && e.parameter.secret) ? String(e.parameter.secret).trim() : '';
    if (!expectedSecret || !providedSecret || expectedSecret !== providedSecret) {
      return ContentService.createTextOutput(JSON.stringify({ ok: false, error: 'Unauthorized: Valid SAMYAK_ESSL_WEBHOOK_SECRET required.' }))
        .setMimeType(ContentService.MimeType.JSON);
    }
    var body = (e && e.postData && e.postData.contents) ? JSON.parse(e.postData.contents) : {};
    var logs = Array.isArray(body.logs) ? body.logs : [body];
    var ops = hrEnsureOperationalTabs_();
    var monthTag = hrGetDefaultMonthTagIst_();
    var sh = ops.attSs.getSheetByName(monthTag);
    var processed = 0;

    if (sh && sh.getLastRow() >= 4) {
      var codesCol = sh.getRange(4, 1, sh.getLastRow() - 3, 7).getValues();
      for (var i = 0; i < logs.length; i++) {
        var lg = logs[i] || {};
        var empCode = hrCleanText_(lg.EmpCode || lg.empCode).toUpperCase();
        var dtStr = hrCleanText_(lg.LogDateTime || lg.timestamp);
        if (!empCode) continue;
        var dt = dtStr ? new Date(dtStr) : new Date();
        var dayOfMonth = parseInt(Utilities.formatDate(dt, HR_CFG.TIMEZONE, 'dd'), 10);
        var minOfDay = parseInt(Utilities.formatDate(dt, HR_CFG.TIMEZONE, 'HH'), 10) * 60 +
                       parseInt(Utilities.formatDate(dt, HR_CFG.TIMEZONE, 'mm'), 10);
        for (var r = 0; r < codesCol.length; r++) {
          if (hrCleanText_(codesCol[r][0]).toUpperCase() === empCode) {
            var wins = hrParseSlotWindowsMinutes_(codesCol[r][6]);
            var codeMark = 'P';
            if (wins.length > 0 && (minOfDay - wins[0].startMin) > HR_CFG.GRACE_MINUTES) {
              codeMark = (minOfDay - wins[0].startMin) > HR_CFG.MAX_LATE_MINUTES ? '1H' : 'L';
            }
            sh.getRange(r + 4, 12 + dayOfMonth).setValue(codeMark);
            ops.punchSh.appendRow([
              'BIO-' + Utilities.getUuid().slice(0, 8).toUpperCase(),
              Utilities.formatDate(dt, HR_CFG.TIMEZONE, 'dd-MMM-yyyy hh:mm a'),
              Utilities.formatDate(dt, HR_CFG.TIMEZONE, 'yyyy-MM-dd'),
              empCode, hrCleanText_(codesCol[r][3]), hrCleanText_(codesCol[r][4]),
              r + 4, hrCleanText_(codesCol[r][6]), 'ESSL_BIOMETRIC', '', '', '',
              codeMark, 'eSSL_Webhook', hrCleanText_(lg.DeviceSerialNo || lg.deviceId)
            ]);
            processed++;
            break;
          }
        }
      }
    }
    return ContentService.createTextOutput(JSON.stringify({ ok: true, processed: processed }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(JSON.stringify({ ok: false, error: String(err) }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}