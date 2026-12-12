'use strict';
const BRANCH_PREFIXES_V772 = {"AP - Anantpur - Ashok Nagar": "ANA", "AR - Aalo - Bazoo Gumin": "ALO", "AS - Guwahati - Paltan Bazaar": "GHY", "BR - Munger - Pipal Pati Road": "MGR", "BR - Patna - Hazipur": "PAT", "BR - Patna - Kankarbagh": "PAT", "BR - Patna - Khazanchi Rd": "PAT", "CG - Raipur - Tatibandh": "RPR", "DL - Delhi - Badarpur": "DL", "DL - Delhi - Bindapur": "DL", "DL - Delhi - Dashrathpuri": "DL", "DL - Delhi - Dwarka": "DL", "DL - Delhi - Dwarka Mode": "DL", "DL - Delhi - GTB": "DL", "DL - Delhi - GTB New": "DL", "DL - Delhi - Janakpuri": "DL", "DL - Delhi - KalkaJi": "DL", "DL - Delhi - Krishan Vihar": "DL", "DL - Delhi - Laxmi Nagar": "DL", "DL - Delhi - Nangal Raya": "DL", "DL - Delhi - Rajouri Garden": "DL", "DL - Delhi - Rohini Sec 8": "DL", "DL - Delhi - Shahdara": "DL", "DL - Delhi - Uttam Nagar": "DL", "DL - Nangloi - Nazafgarh RD": "NAN", "DL - New Delhi - Kamla Nagar": "DL", "DL - New Delhi - Shakarpur": "DL", "GJ - Ahmedabad - Maninagar": "AMD", "GJ - Ahmedabad - CG Road": "AMD", "GJ - Ahmedabad - Navrangpura": "AMD", "GJ - Ahmedabad - South Bopal": "AMD", "GJ - Ahmedabad - Thaltej": "AMD", "GJ - Ahmedabad - Thaltej New": "AMD", "GJ - Gandhinagar - Kudasan": "GNR", "GJ - Rajkot - Raval Nagar": "RJT", "GJ - Surat - Mota Varachha": "SRT", "GJ - Vadodara - Manjalpur": "BRC", "GJ - Vadodara - Raopura": "BRC", "HP - Mandi - Padhar": "MND", "HR - Faridabad - Sec7": "FBD", "HR - Gurugram - Badshahpur": "GGN", "HR - Gurugram - Farrukhnagar": "GGN", "HR - Gurugram - Manesar": "GGN", "HR - Gurugram - New Colony": "GGN", "HR - Gurugram - Sector-31": "GGN", "HR - Gurugram - Sector-56": "GGN", "HR - Gurugram - Sector-66": "GGN", "HR - Gurugram - Sector-14": "GGN", "HR - Rohtak - Model Town": "RTK", "JK - Kathua - Shivpora Lane": "KTH", "JK - Srinagar - Chinar Bagh": "SXR", "JK - Udhampur - Jamwal Market": "UDH", "KA - Bangalore - Kengeri": "BLR", "MH - Ahmednagar - Savedi": "ANG", "MH - Akola - Bhandaraj Bk": "AKL", "MH - Akola - Yamuna Sankul": "AKL", "MH - Dhule - Sakri": "DHL", "MH - Kolhapur - Rajarampuri": "KOP", "MH - Mumbai - Andheri": "MUM", "MH - Mumbai - Bhayandar": "MUM", "MH - Mumbai - Ghatkopar": "MUM", "MH - Mumbai - Kandivali West": "MUM", "MH - Mumbai - Mira Road": "MUM", "MH - Mumbai - Naigaon": "MUM", "MH - Mumbai - Nerul East": "MUM", "MH - Mumbai - Sion": "MUM", "MH - Mumbai - Thane": "MUM", "MH - Mumbai - Vasai Road": "MUM", "MH - Nagpur - Gokulpeth": "NGP", "MH - Nagpur - Sadar": "NGP", "MH - Nashik - Smaratha Nagar": "NSK", "MH - Pune - Chinchwad Station": "PUN", "MH - Pune - FC Road": "PUN", "MH - Pune - Kondhwa": "PUN", "MH - Pune - Lohegaon": "PUN", "MH - Satara - Kesarkar Peth": "SAT", "MH - Wardha - Arvi Naka": "WAR", "MN - Imphal - Sangaiprou": "IMP", "MP - Bhopal - Indrapuri": "BPL", "MP - Bhopal - MP Nagar": "BPL", "MP - Indore - Bhanwarkua": "IND", "MP - Indore - Vijay Nagar": "IND", "MP - Itarsi - Ayudh Nirmani": "ITS", "MP - Jabalpur - Napier Town": "JBP", "MP - Mandsaur - BPL Chouraha": "MDS", "MP - Ujjain - Freeganj": "UJN", "OD - Sambalpur - Modipada": "SBP", "PB - Dhuri - Sherpur Rd": "DHR", "RJ - Ajmer - Vaishali Nagar": "AJM", "RJ - Alwar - Manu Marg": "ALW", "RJ - Alwar - Scheme 3": "ALW", "RJ - Baran - Deendayal Park Rd": "BRN", "RJ - Beawar - Chang Gate": "BEA", "RJ - Bhilwara - Sindu Nagar": "BHL", "RJ - Churu - Sardar Shahar": "CHU", "RJ - Dausa - Agra Road": "DSA", "RJ - Hanumangarh - Bypass Rd": "HMG", "RJ - Jaipur - Bagru": "JP", "RJ - Jaipur - Banipark": "JP", "RJ - Jaipur - Bhankrota": "JP", "RJ - Jaipur - Brahmpuri": "JP", "RJ - Jaipur - C Scheme": "JP", "RJ - Jaipur - Chomu": "JP", "RJ - Jaipur - Corporate Office": "JP", "RJ - Jaipur - DCM Ajmer RD": "JP", "RJ - Jaipur - Gopalpura": "JP", "RJ - Jaipur - Hathoj": "JP", "RJ - Jaipur - Jagatpura": "JP", "RJ - Jaipur - Jhotwara": "JP", "RJ - Jaipur - Malviya Nagar": "JP", "RJ - Jaipur - Mansarovar": "JP", "RJ - Jaipur - Muhana": "JP", "RJ - Jaipur - Murlipura": "JP", "RJ - Jaipur - Niwaru Road": "JP", "RJ - Jaipur - Patrakar": "JP", "RJ - Jaipur - Pratap Nagar": "JP", "RJ - Jaipur - Raja Park": "JP", "RJ - Jaipur - Sanganer": "JP", "RJ - Jaipur - Sirsi Road": "JP", "RJ - Jaipur - Sodala": "JP", "RJ - Jaipur - Vaishali Nagar": "JP", "RJ - Jaipur - Vatika": "JP", "RJ - Jaipur - Vidhyadhar Nagar": "JP", "RJ - Jodhpur - Kudi-Bhagtasni": "JD", "RJ - Jodhpur - Ratanada": "JD", "RJ - Kota - Borkheda": "KT", "RJ - Kota - Gumanpura": "KT", "RJ - Kota - Station Road": "KT", "RJ - Kota - Talwandi": "KT", "RJ - Kotpulti - Behror": "KOT", "RJ - KuchamanCity - Mirdha Nagar": "KCM", "RJ - Ladnun - Shubham Plaza": "LAD", "RJ - Neem Ka Thana - Abhay Colony": "NEE", "RJ - Sikar - Piprali Road": "SKR", "RJ - Udaipur - HM Sec 4": "UDP", "RJ - Udaipur - University Road": "UDP", "TG - Hyderabad - Kothapet": "HYD", "TN - Chennai - T-Nagar": "CHE", "TN - Coimbatore - Hope College": "CBE", "TN - Coimbatore - RS Puram": "CBE", "UK - Dehradun - Dharampur Chowk": "DDN", "UP - Agra - Khandari": "AGR", "UP - Aligarh - Janakpuri": "ALG", "UP - Aligarh - Laxmi Bai Marg": "ALG", "UP - Azamgarh - Raidopur": "AZM", "UP - Ghaziabad - Surya Nagar": "GZB", "UP - Greater Noida - Alpha2": "GND", "UP - Greater Noida - West": "GND", "UP - Kanpur - Barra": "KNP", "UP - Kanpur - Kakadeo": "KNP", "UP - Lucknow - Alambagh": "LKO", "UP - Lucknow - Aliganj": "LKO", "UP - Lucknow - Arjunganj": "LKO", "UP - Lucknow - Gomti Nagar": "LKO", "UP - Lucknow - Hazratganj": "LKO", "UP - Lucknow - Jankipuram": "LKO", "UP - Lucknow - Krishna Nagar": "LKO", "UP - Lucknow - LDA Colony": "LKO", "UP - Lucknow - Manas City": "LKO", "GJ - Ahemdabad - Maninagar": "AMD", "MH - Satara - kesarkar peth": "STR", "ALL": "JP", "Head Office": "JP", "RJ - Jaipur - Corporate Office (Sodala)": "JP", "RJ - Jaipur - Vatika Road": "JP", "HR - Faridabad - Sec 51": "FBD", "GJ - Ahmedabad - South Bopal (Expansion)": "AMD", "MH - Thane - Dombivli East": "THN"};
const PREFIX_REMAP_V772 = { GG:'GGN', GJ:'AMD', MH:'MUM', RJ:'JP', UK:'DDN', DS:'DSA', DAU:'DSA', JPR:'JP', DLH:'DL', JDP:'JD', UJJ:'UJN' };
const VALID_PFX_V772 = new Set(Object.values(BRANCH_PREFIXES_V772).concat(['JP','KT','JD','UDR','DSA','DL','GGN','FBD','DDN','AMD','GNR','RJT','SRT','BRC','MUM','PUN','KOP','ANG','AKL','DHL','STR','NSK','THN','LKO','AGR','ALG','AZM','KNP','BPL','IND','ITS','JBP','MDS','UJN','PAT','MGR','RPR','SBP','DHR','MND','KTH','SXR','UDH','GHY','IMP','ALO','CBE','BRN','BHL','HMG','KCM']));
const HONORIFICS_V772 = new Set(['sir','mam',"ma'am",'maam','madam','ji','mr','ms','mrs','dr','ho']);

function inferCityPrefixV772(branchOrList, existingPfx) {
  const firstB = String(Array.isArray(branchOrList) ? (branchOrList[0] || '') : String(branchOrList || '').split(',')[0]).trim();
  if (firstB && BRANCH_PREFIXES_V772[firstB]) {
    const c = BRANCH_PREFIXES_V772[firstB];
    return PREFIX_REMAP_V772[c] || c;
  }
  const low = firstB.toLowerCase();
  if (low.includes('pune') || low.includes('lohegaon') || low.includes('chinchwad') || low.includes('kondhwa')) return 'PUN';
  if (low.includes('mumbai') || low.includes('mira road') || low.includes('vasai') || low.includes('ghatkopar')) return 'MUM';
  if (low.includes('ahmedabad') || low.includes('ahemdabad') || low.includes('south bopal')) return 'AMD';
  if (low.includes('gurugram')) return 'GGN';
  if (low.includes('faridabad')) return 'FBD';
  if (low.includes('delhi')) return 'DL';
  if (low.includes('kota')) return 'KT';
  if (low.includes('dausa')) return 'DSA';
  if (low.includes('jodhpur')) return 'JD';
  if (low.includes('dehradun')) return 'DDN';
  if (low.includes('jaipur') || low.includes('head office') || low.includes('corporate office') || low === 'all') return 'JP';
  const ep = PREFIX_REMAP_V772[String(existingPfx || '').toUpperCase()] || String(existingPfx || '').toUpperCase();
  return VALID_PFX_V772.has(ep) ? ep : 'JP';
}

function enforceCityStaffNameV772(rawName, branchOrList, fallbackEmail = '') {
  let s = String(rawName || '').trim();
  if (/^(?:[A-Z]{2,4}\s*-\s*)?staff\s+member$/i.test(s)) s = '';
  if (!s && fallbackEmail) {
    const emLow = String(fallbackEmail || '').trim().toLowerCase();
    if (emLow.includes('nishaarathore706')) return 'JBP - Kajal Rathore';
    if (emLow.includes('ansheeupadhyay')) return 'JP - Anshee Upadhyay';
    const local = emLow.split('@')[0].replace(/[._0-9\-]+/g, ' ').trim();
    if (local.length >= 3) {
      s = local.split(/\s+/).map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
    }
  }
  if (!s) return 'JP - Staff Member';
  if (s.includes('@')) s = s.split('@')[0].replace(/[._0-9]+/g, ' ').trim();
  let exPfx = '';
  const m = s.match(/^([A-Za-z]{2,4})\s*-\s*(.+)$/);
  if (m && (VALID_PFX_V772.has(m[1].toUpperCase()) || PREFIX_REMAP_V772[m[1].toUpperCase()])) {
    exPfx = m[1].toUpperCase();
    s = m[2].trim();
  } else {
    const mCamel = s.match(/^([A-Z]{2,4})-([A-Z][a-z]+)([A-Z][A-Za-z]+)$/);
    if (mCamel && (VALID_PFX_V772.has(mCamel[1]) || PREFIX_REMAP_V772[mCamel[1]])) {
      exPfx = mCamel[1];
      s = mCamel[2] + ' ' + mCamel[3];
    }
  }
  s = s.replace(/\([^)]*\)/g, ' ');
  const parts = s.split(/[\s_]+/).filter(p => p && p !== '-');
  const cleaned = [];
  for (const p of parts) {
    const pl = p.toLowerCase().replace(/\./g, '');
    if (HONORIFICS_V772.has(pl)) continue;
    if (p.toUpperCase() === 'PN') cleaned.push('PN');
    else if (p === p.toUpperCase() && p.length <= 3 && /^[A-Z]+$/.test(p)) cleaned.push(p);
    else cleaned.push(p.length > 1 ? (p[0].toUpperCase() + p.slice(1).toLowerCase()) : p.toUpperCase());
  }
  const dedup = [];
  for (const w of cleaned) {
    if (!dedup.length || dedup[dedup.length - 1].toLowerCase() !== w.toLowerCase()) dedup.push(w);
  }
  const city = inferCityPrefixV772(branchOrList, exPfx);
  return city + ' - ' + (dedup.length ? dedup.join(' ') : 'Staff Member');
}

module.exports = { enforceCityStaffNameV772, inferCityPrefixV772, BRANCH_PREFIXES_V772 };
