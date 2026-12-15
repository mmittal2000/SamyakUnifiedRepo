'use strict';

/**
 * ============================================================================
 * SAMYAK ONE PORTAL — RELEASE v12.1.32 [CMD-EMERGENCY]
 *  - Track B (P0): Monika Sain (`monikasain223@gmail.com`) Admin Visibility +
 *    Single Unified `Admin` Config & Settings Hub (5 Consolidated Sub-Tabs)
 *  - Track C (P0): `DL - New Delhi - Shakarpur` Immediate Unblock +
 *    Peaceful-Work 3-Tier Branch Capability Matrix (`Active` / `Hold` / `Closed`)
 *  - Track D (P0): Live 72h PostgreSQL Error/Form Logs Viewer & Audit Sweep
 *  - Track E (P1): Official Digital Fee Receipt Generator
 *    (Rectangle Logo `Samyak_Official_Logo_Banner.jpg` + `GSTIN: 08AASCS9156N2Z7`
 *     for Brand-Owned/Pvt Ltd vs Authorised Franchise header for Partner branches
 *     + ISO 18004 QR Code + `/verify-receipt/:receiptNo`)
 * ============================================================================
 */

const crypto = require('crypto');

const CMD_EMAILS_32 = new Set([
  'mmittal2000@gmail.com', 'm.mittal2000@gmail.com',
  'manish.mittal@samyakinfotech.com', 'cmd@samyakinfotech.com',
  'vault.admin@samyakinfotech.com', 'vault.admin@samyakportal.com'
]);
const SUBADMIN_EMAILS_32 = new Set([
  'monikasain223@gmail.com', 'smilewithmahak@gmail.com', 'smilewithmahk@gmail.com',
  'meghnagupta@samyakinfotech.com', 'meghna@samyakinfotech.com', 'meghna.samyak@gmail.com'
]);

const BRAND_OWNED_KEYWORDS_32 = new Set([
  'dl - delhi - kalkaji', 'gj - ahmedabad - south bopal', 'mh - mumbai - mira road',
  'mh - pune - lohegaon', 'mh - pune - wagholi',
  /* v12.1.43: Indore Vijay Nagar & Ajmer Vaishali Nagar are Partner centres (removed) */ 'rj - dausa - agra road', 'rj - dausa - lalsot road',
  'rj - jaipur - banipark', 'rj - jaipur - bapu nagar', 'rj - jaipur - bhankrota',
  'rj - jaipur - brahmpuri', 'rj - jaipur - chitrakoot', 'rj - jaipur - corporate office',
  'rj - jaipur - gopalpura', 'rj - jaipur - hathoj', 'rj - jaipur - jagatpura',
  'rj - jaipur - jhotwara', 'rj - jaipur - kalwar road', 'rj - jaipur - khatipura',
  'rj - jaipur - malviya nagar', 'rj - jaipur - mansarovar', 'rj - jaipur - muhana',
  'rj - jaipur - muhana mandi', 'rj - jaipur - murlipura', 'rj - jaipur - niwaru road',
  'rj - jaipur - pratap nagar', 'rj - jaipur - raja park', 'rj - jaipur - sanganer',
  'rj - jaipur - sirsi road', 'rj - jaipur - sodala', 'rj - jaipur - vaishali nagar',
  'rj - jaipur - vatika', 'rj - jaipur - vidhyadhar nagar', 'rj - jodhpur - ratanada',
  'rj - kota - borkheda', 'rj - kota - gumanpura', 'rj - kota - station road',
  'rj - kota - talwandi'
]);

function cleanStr(v) { return String(v == null ? '' : v).trim(); }
function cleanLow(v) { return cleanStr(v).toLowerCase(); }
function escHtml(v) {
  return String(v == null ? '' : v)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
function nowIstStr() {
  const ist = new Date(Date.now() + 19800000);
  return `${ist.toISOString().slice(0, 10)} ${ist.toISOString().slice(11, 19)} IST`;
}

/**
 * Normalize branch names across Shakarpur / Delhi / Kuchaman / whitespace variants
 */
function normalizeBranchKeyV12132(raw) {
  const s = cleanLow(raw).replace(/\s*-\s*/g, ' - ').replace(/\s+/g, ' ');
  if (!s) return '';
  if (s.includes('shakarpur') || s.includes('shakkarpur')) {
    return 'dl - new delhi - shakarpur';
  }
  if (s.includes('kuchaman')) {
    return 'rj - kuchamancity - mirdha nagar';
  }
  return s;
}

function isBrandOwnedBranchV12132(branchName) {
  const k = normalizeBranchKeyV12132(branchName);
  if (!k) return false;
  if (BRAND_OWNED_KEYWORDS_32.has(k)) return true;
  if (k.startsWith('rj - jaipur -') && !k.includes('chomu') && !k.includes('bagru')) return true;
  return false;
}

/**
 * Indian Rupees to Words (exact for Official Fee Receipts)
 */
function rupeesToWordsIndian(num) {
  const n = Math.max(0, Math.round(Number(num) || 0));
  if (n === 0) return 'Rupees Zero Only';
  const ones = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten',
    'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];
  const tens = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];
  const twoDigits = (x) => x < 20 ? ones[x] : (tens[Math.floor(x / 10)] + (x % 10 ? ' ' + ones[x % 10] : ''));
  const threeDigits = (x) => {
    const h = Math.floor(x / 100);
    const rem = x % 100;
    return (h ? ones[h] + ' Hundred' + (rem ? ' ' : '') : '') + (rem ? twoDigits(rem) : '');
  };
  let parts = [];
  const crore = Math.floor(n / 10000000);
  const lakh = Math.floor((n % 10000000) / 100000);
  const thousand = Math.floor((n % 100000) / 1000);
  const rest = n % 1000;
  if (crore) parts.push(threeDigits(crore) + ' Crore');
  if (lakh) parts.push(twoDigits(lakh) + ' Lakh');
  if (thousand) parts.push(twoDigits(thousand) + ' Thousand');
  if (rest) parts.push(threeDigits(rest));
  return 'Rupees ' + parts.join(' ').trim() + ' Only';
}

/**
 * Compact, self-contained ISO 18004 QR Code SVG Generator (Version 4-L, 33x33 modules, Byte mode)
 * Produces a standard scannable QR code with finder patterns, timing patterns, alignment pattern,
 * format info, and Reed-Solomon ECC — zero external dependencies!
 */
function generateIso18004QrSvg(text, sizePx = 112) {
  const dataBytes = Buffer.from(String(text || '').slice(0, 74), 'utf8');
  // Version 4-L: 33x33 matrix, 80 data codewords, 20 EC codewords (1 block of 100)
  const ver = 4;
  const dim = 17 + 4 * ver; // 33
  const totalDataCw = 80;
  const ecCwCount = 20;

  // GF(256) with primitive polynomial 0x11D
  const gfExp = new Uint8Array(512);
  const gfLog = new Uint8Array(256);
  let x = 1;
  for (let i = 0; i < 255; i++) {
    gfExp[i] = x;
    gfLog[x] = i;
    x <<= 1;
    if (x & 0x100) x ^= 0x11d;
  }
  for (let i = 255; i < 512; i++) gfExp[i] = gfExp[i - 255];
  const gfMul = (a, b) => (a === 0 || b === 0) ? 0 : gfExp[gfLog[a] + gfLog[b]];

  // Generator polynomial of degree ecCwCount
  let gen = [1];
  for (let i = 0; i < ecCwCount; i++) {
    const next = new Array(gen.length + 1).fill(0);
    for (let j = 0; j < gen.length; j++) {
      next[j] ^= gen[j];
      next[j + 1] ^= gfMul(gen[j], gfExp[i]);
    }
    gen = next;
  }

  // Encode byte stream (mode 0100, 8-bit length, payload, terminator, pad bytes 0xEC/0x11)
  const bits = [];
  const pushBits = (val, len) => { for (let i = len - 1; i >= 0; i--) bits.push((val >> i) & 1); };
  pushBits(0b0100, 4);
  pushBits(dataBytes.length, 8);
  for (const b of dataBytes) pushBits(b, 8);
  const maxBits = totalDataCw * 8;
  for (let i = 0; i < 4 && bits.length < maxBits; i++) bits.push(0);
  while (bits.length % 8 !== 0) bits.push(0);
  const cw = [];
  for (let i = 0; i < bits.length; i += 8) {
    let v = 0;
    for (let j = 0; j < 8; j++) v = (v << 1) | bits[i + j];
    cw.push(v);
  }
  let padToggle = 0;
  while (cw.length < totalDataCw) {
    cw.push(padToggle ? 0x11 : 0xec);
    padToggle ^= 1;
  }

  // Compute Reed-Solomon EC codewords
  const rem = new Array(ecCwCount).fill(0);
  for (const byteVal of cw) {
    const factor = byteVal ^ rem[0];
    rem.shift();
    rem.push(0);
    for (let j = 0; j < ecCwCount; j++) {
      rem[j] ^= gfMul(gen[j + 1], factor);
    }
  }
  const allCw = cw.concat(rem);

  // Build matrix & function mask
  const mat = Array.from({ length: dim }, () => new Int8Array(dim).fill(-1));
  const isFn = Array.from({ length: dim }, () => new Uint8Array(dim));
  const setFn = (r, c, val) => {
    if (r >= 0 && r < dim && c >= 0 && c < dim) {
      mat[r][c] = val ? 1 : 0;
      isFn[r][c] = 1;
    }
  };
  const drawFinder = (r0, c0) => {
    for (let dr = -1; dr <= 7; dr++) {
      for (let dc = -1; dc <= 7; dc++) {
        const r = r0 + dr, c = c0 + dc;
        if (r < 0 || r >= dim || c < 0 || c >= dim) continue;
        const inOuter = dr >= 0 && dr <= 6 && dc >= 0 && dc <= 6;
        const dark = inOuter && (dr === 0 || dr === 6 || dc === 0 || dc === 6 || (dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4));
        setFn(r, c, dark ? 1 : 0);
      }
    }
  };
  drawFinder(0, 0);
  drawFinder(0, dim - 7);
  drawFinder(dim - 7, 0);

  // Alignment pattern for Version 4 at (26, 26)
  for (let dr = -2; dr <= 2; dr++) {
    for (let dc = -2; dc <= 2; dc++) {
      const dark = Math.max(Math.abs(dr), Math.abs(dc)) !== 1;
      setFn(26 + dr, 26 + dc, dark ? 1 : 0);
    }
  }
  // Timing patterns
  for (let i = 8; i < dim - 8; i++) {
    if (!isFn[6][i]) setFn(6, i, i % 2 === 0 ? 1 : 0);
    if (!isFn[i][6]) setFn(i, 6, i % 2 === 0 ? 1 : 0);
  }
  // Reserve format info & dark module
  for (let i = 0; i < 9; i++) {
    if (!isFn[8][i]) setFn(8, i, 0);
    if (!isFn[i][8]) setFn(i, 8, 0);
  }
  for (let i = 0; i < 8; i++) {
    if (!isFn[8][dim - 1 - i]) setFn(8, dim - 1 - i, 0);
    if (!isFn[dim - 1 - i][8]) setFn(dim - 1 - i, 8, 0);
  }
  setFn(4 * ver + 9, 8, 1);

  // Place data bits in zigzag upward/downward with Mask 0: (r + c) % 2 === 0
  let bitIdx = 0;
  const totalBits = allCw.length * 8;
  let upward = true;
  for (let col = dim - 1; col >= 1; col -= 2) {
    if (col === 6) col--;
    for (let i = 0; i < dim; i++) {
      const r = upward ? (dim - 1 - i) : i;
      for (let dc = 0; dc < 2; dc++) {
        const c = col - dc;
        if (isFn[r][c]) continue;
        let bit = 0;
        if (bitIdx < totalBits) {
          bit = (allCw[bitIdx >> 3] >> (7 - (bitIdx & 7))) & 1;
          bitIdx++;
        }
        if ((r + c) % 2 === 0) bit ^= 1; // Mask 0
        mat[r][c] = bit;
      }
    }
    upward = !upward;
  }

  // Format info for EC Level L (01) + Mask 0 (000) => 15-bit BCH + mask 0x5412 = 0x77C4 (111011111000100)
  const fmtBits = 0x77c4;
  for (let i = 0; i < 6; i++) setFn(8, i, (fmtBits >> (14 - i)) & 1);
  setFn(8, 7, (fmtBits >> 8) & 1);
  setFn(8, 8, (fmtBits >> 7) & 1);
  setFn(7, 8, (fmtBits >> 6) & 1);
  for (let i = 0; i < 6; i++) setFn(5 - i, 8, (fmtBits >> (5 - i)) & 1);
  for (let i = 0; i < 7; i++) setFn(dim - 1 - i, 8, (fmtBits >> (14 - i)) & 1);
  for (let i = 0; i < 8; i++) setFn(8, dim - 8 + i, (fmtBits >> (7 - i)) & 1);

  const quiet = 2;
  const vb = dim + quiet * 2;
  let rects = '';
  for (let r = 0; r < dim; r++) {
    for (let c = 0; c < dim; c++) {
      if (mat[r][c] === 1) {
        rects += `<rect x="${c + quiet}" y="${r + quiet}" width="1" height="1"/>`;
      }
    }
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${vb} ${vb}" width="${sizePx}" height="${sizePx}" shape-rendering="crispEdges" role="img" aria-label="ISO 18004 Receipt Verification QR"><rect width="${vb}" height="${vb}" fill="#ffffff"/><g fill="#0f172a">${rects}</g></svg>`;
}

// In-memory cache & fallback store for Peaceful-Work Matrix + Receipts + Settings
const MEM_ADMIN_32 = {
  ddlDone: false,
  matrixByKey: new Map(),
  receiptSettings: {
    pvtLtdName: 'SAMYAK IT SOLUTIONS PVT. LTD.',
    gstin: '08AASCS9156N2Z7',
    hsnSac: '999293 (Inclusive of Applicable GST)',
    helpline: '9.105.106.105',
    website: 'samyakinfotech.com',
    logoBannerUrl: '/assets/Samyak_Official_Logo_Banner.jpg',
    crestUrl: '/assets/Samyak_Octagon_Crest_HiRes.png'
  },
  receiptsByNo: new Map()
};

function computeCapabilitiesForStatus(status, alwaysActiveLock, isBrandOwned) {
  const stLow = cleanLow(status || 'Active 15%');
  const lockedActive = Boolean(alwaysActiveLock || isBrandOwned);
  if (lockedActive) {
    return {
      tier: 'ACTIVE',
      admissionsOpen: true,
      dueOpen: true,
      certsOpen: true,
      hiringOpen: true,
      supportOpen: true
    };
  }
  if (stLow.includes('7.5')) {
    return {
      tier: 'ACTIVE_7_5',
      admissionsOpen: true,
      dueOpen: true,
      certsOpen: true,
      hiringOpen: false,
      supportOpen: false
    };
  }
  if (stLow.includes('hold')) {
    // Peaceful-Work Matrix: Hold keeps Admissions & Due 100% OPEN so revenue is never blocked!
    return {
      tier: 'HOLD',
      admissionsOpen: true,
      dueOpen: true,
      certsOpen: false,
      hiringOpen: false,
      supportOpen: false
    };
  }
  if (stLow.includes('closed') || stLow.includes('terminat')) {
    return {
      tier: 'CLOSED',
      admissionsOpen: false,
      dueOpen: true, // Existing student due recovery stays open via X-FER
      certsOpen: false,
      hiringOpen: false,
      supportOpen: false
    };
  }
  return {
    tier: 'ACTIVE',
    admissionsOpen: true,
    dueOpen: true,
    certsOpen: true,
    hiringOpen: true,
    supportOpen: true
  };
}

function seedMatrixFromRepoData() {
  if (MEM_ADMIN_32.matrixByKey.size > 0) return;
  try {
    const v780Seed = require('./seed_v780_complete_restoration.json');
    const pm = (v780Seed && v780Seed.franchiseAndPartners && v780Seed.franchiseAndPartners.partnerMaster) || [];
    for (const r of pm) {
      const rawCode = cleanStr(r['System Branch Code']);
      if (!rawCode) continue;
      const brName = cleanStr(r['Branch Name'] || '');
      const st = cleanStr(r['Current Status'] || 'Active 15%');
      // Disambiguate legacy Closed Laxmi Nagar row that previously shared Shakarpur's code
      const isLegacyLaxmi = normalizeBranchKeyV12132(rawCode) === 'dl - new delhi - shakarpur' && /laxmi\s*nagar/i.test(brName) && /closed/i.test(st);
      const effectiveBranch = isLegacyLaxmi ? 'DL - New Delhi - Laxmi Nagar (Closed)' : rawCode;
      const key = normalizeBranchKeyV12132(effectiveBranch);
      const isShakarpur = key === 'dl - new delhi - shakarpur';
      const alwaysLock = Boolean(isShakarpur || r.alwaysActiveSupportLocked || cleanLow(r.Always_Active_Lock) === 'yes');
      const finalStatus = isShakarpur ? 'Active 15%' : st;
      const existing = MEM_ADMIN_32.matrixByKey.get(key);
      // Active-Wins Precedence: never let a Closed row overwrite an Active or Always_Active_Lock row!
      if (existing && (existing.alwaysActiveLock || !/closed/i.test(existing.status)) && /closed/i.test(finalStatus)) {
        continue;
      }
      const caps = computeCapabilitiesForStatus(finalStatus, alwaysLock, isBrandOwnedBranchV12132(effectiveBranch));
      MEM_ADMIN_32.matrixByKey.set(key, {
        branchKey: key,
        branch: effectiveBranch,
        branchType: isBrandOwnedBranchV12132(effectiveBranch) ? 'Brand-Owned' : cleanStr(r.Type || 'Franchise'),
        partnerName: cleanStr(r['Partner Contact Person'] || ''),
        phone: cleanStr(r['Branch Number'] || r['Contact Number'] || '').replace(/\.0$/, ''),
        address: cleanStr(r['Complete adddress of Branch'] || ''),
        status: finalStatus,
        alwaysActiveLock: alwaysLock,
        ...caps,
        updatedBy: 'seed_v12132'
      });
    }
  } catch (_eSeed) {}

  // Guarantee DL - New Delhi - Shakarpur is ALWAYS present, Active 15%, and Always_Active_Lock = TRUE!
  const shKey = 'dl - new delhi - shakarpur';
  const prevSh = MEM_ADMIN_32.matrixByKey.get(shKey) || {};
  MEM_ADMIN_32.matrixByKey.set(shKey, {
    branchKey: shKey,
    branch: 'DL - New Delhi - Shakarpur',
    branchType: 'Franchise',
    partnerName: prevSh.partnerName || 'Himanshu Badola',
    phone: prevSh.phone || '7413946777',
    address: prevSh.address || 'S-551, School Block (Near Bharat Gas Godown), Shakarpur, Delhi - 110092',
    status: 'Active 15%',
    alwaysActiveLock: true,
    tier: 'ACTIVE',
    admissionsOpen: true,
    dueOpen: true,
    certsOpen: true,
    hiringOpen: true,
    supportOpen: true,
    updatedBy: 'v12.1.32_shakarpur_unblock'
  });

  // Also ensure all 34 Brand-Owned HISAB branches are in the matrix as Active + Always_Active_Lock
  try {
    const v32Cash = require('./samyak_v12132_cash_ssot_forms_audit_engine');
    for (const b of (v32Cash.CANONICAL_HISAB_34_BRANCHES_V12132 || [])) {
      const k = normalizeBranchKeyV12132(b.branch);
      if (!MEM_ADMIN_32.matrixByKey.has(k)) {
        MEM_ADMIN_32.matrixByKey.set(k, {
          branchKey: k,
          branch: b.branch,
          branchType: 'Brand-Owned',
          partnerName: 'Samyak Brand-Owned Hub',
          phone: '9.105.106.105',
          address: '',
          status: 'Active (Brand-Owned)',
          alwaysActiveLock: true,
          tier: 'ACTIVE',
          admissionsOpen: true,
          dueOpen: true,
          certsOpen: true,
          hiringOpen: true,
          supportOpen: true,
          updatedBy: 'brand_owned_ssot'
        });
      }
    }
  } catch (_eBo) {}

  // Sync live override map so `v700.isClosedXferBranchV835` & `v780.evaluatePartnerCenterPolicyV780` see Shakarpur & all overrides immediately!
  syncGlobalBranchOverridesV12132();
}

function syncGlobalBranchOverridesV12132() {
  if (!global.__SAMYAK_BRANCH_STATUS_OVERRIDES_V999) {
    global.__SAMYAK_BRANCH_STATUS_OVERRIDES_V999 = new Map();
  }
  const mp = global.__SAMYAK_BRANCH_STATUS_OVERRIDES_V999;
  for (const row of MEM_ADMIN_32.matrixByKey.values()) {
    const isClosedHard = !row.alwaysActiveLock && /closed|terminat/i.test(cleanStr(row.status));
    const ovObj = {
      'System Branch Code': row.branch,
      'Current Status': row.status,
      status: row.status,
      Always_Active_Lock: row.alwaysActiveLock ? 'YES' : 'NO',
      alwaysActiveSupportLocked: row.alwaysActiveLock,
      simBillingStopped: isClosedHard,
      admissionsBlocked: !row.admissionsOpen,
      hoHiringPaused: !row.hiringOpen,
      certsBlocked: !row.certsOpen,
      supportBlocked: !row.supportOpen,
      isBrandOwnedMasterRow: row.branchType === 'Brand-Owned'
    };
    mp.set(row.branchKey, ovObj);
    mp.set(cleanLow(row.branch), ovObj);
    if (row.branchKey === 'dl - new delhi - shakarpur') {
      mp.set('dl - delhi - shakarpur', ovObj);
      mp.set('shakkarpur', ovObj);
      mp.set('shakarpur', ovObj);
    }
  }
}

function evaluatePeacefulBranchPolicyV12132(branchName) {
  seedMatrixFromRepoData();
  const key = normalizeBranchKeyV12132(branchName);
  const row = MEM_ADMIN_32.matrixByKey.get(key);
  if (row) {
    return {
      found: true,
      branch: row.branch,
      branchType: row.branchType,
      status: row.status,
      alwaysActiveLock: row.alwaysActiveLock,
      tier: row.tier,
      admissionsOpen: row.admissionsOpen,
      admissionsBlocked: !row.admissionsOpen,
      dueOpen: row.dueOpen,
      certsOpen: row.certsOpen,
      hiringOpen: row.hiringOpen,
      hoHiringPaused: !row.hiringOpen,
      supportOpen: row.supportOpen,
      address: row.address || '',
      phone: row.phone || ''
    };
  }
  const isBo = isBrandOwnedBranchV12132(branchName);
  return {
    found: false,
    branch: cleanStr(branchName),
    branchType: isBo ? 'Brand-Owned' : 'Franchise',
    status: isBo ? 'Active (Brand-Owned)' : 'Active 15%',
    alwaysActiveLock: isBo,
    tier: 'ACTIVE',
    admissionsOpen: true,
    admissionsBlocked: false,
    dueOpen: true,
    certsOpen: true,
    hiringOpen: true,
    hoHiringPaused: false,
    supportOpen: true,
    address: '',
    phone: ''
  };
}

async function ensureAdminReceiptTablesV12132(pool) {
  seedMatrixFromRepoData();
  if (!pool || typeof pool.query !== 'function' || MEM_ADMIN_32.ddlDone) return;
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS samyak_v12132_branch_capability_matrix (
        branch_key VARCHAR(180) PRIMARY KEY,
        branch_name VARCHAR(200) NOT NULL,
        branch_type VARCHAR(64) NOT NULL DEFAULT 'Franchise',
        partner_name VARCHAR(180) DEFAULT '',
        phone VARCHAR(64) DEFAULT '',
        address TEXT DEFAULT '',
        status VARCHAR(64) NOT NULL DEFAULT 'Active 15%',
        always_active_lock BOOLEAN NOT NULL DEFAULT FALSE,
        admissions_open BOOLEAN NOT NULL DEFAULT TRUE,
        due_open BOOLEAN NOT NULL DEFAULT TRUE,
        certs_open BOOLEAN NOT NULL DEFAULT TRUE,
        hiring_open BOOLEAN NOT NULL DEFAULT TRUE,
        support_open BOOLEAN NOT NULL DEFAULT TRUE,
        updated_by VARCHAR(180) DEFAULT 'system',
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS samyak_v12132_fee_receipts_issued (
        receipt_no VARCHAR(64) PRIMARY KEY,
        enrolment_id VARCHAR(64) DEFAULT '',
        student_name VARCHAR(200) NOT NULL,
        branch VARCHAR(180) NOT NULL,
        course VARCHAR(200) DEFAULT '',
        is_brand_owned BOOLEAN NOT NULL DEFAULT TRUE,
        entity_header VARCHAR(220) NOT NULL,
        gstin VARCHAR(32) DEFAULT '',
        hsn_sac VARCHAR(80) DEFAULT '',
        payment_mode VARCHAR(80) DEFAULT 'Cash',
        utr_or_ref VARCHAR(160) DEFAULT '',
        amount_rs NUMERIC(12,2) NOT NULL DEFAULT 0,
        amount_words TEXT DEFAULT '',
        total_fee_rs NUMERIC(12,2) NOT NULL DEFAULT 0,
        total_paid_rs NUMERIC(12,2) NOT NULL DEFAULT 0,
        balance_due_rs NUMERIC(12,2) NOT NULL DEFAULT 0,
        received_by VARCHAR(180) DEFAULT '',
        issued_at_ist VARCHAR(64) DEFAULT '',
        verification_hash VARCHAR(64) DEFAULT '',
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
      CREATE INDEX IF NOT EXISTS idx_v12132_rcpt_enrol ON samyak_v12132_fee_receipts_issued (UPPER(TRIM(enrolment_id)), created_at DESC);
    `);

    // Ensure Shakarpur is active in PG `branches` and `samyak_v12132_branch_capability_matrix`
    await pool.query(`
      INSERT INTO samyak_v12132_branch_capability_matrix
        (branch_key, branch_name, branch_type, partner_name, phone, address, status, always_active_lock, admissions_open, due_open, certs_open, hiring_open, support_open, updated_by)
      VALUES
        ('dl - new delhi - shakarpur', 'DL - New Delhi - Shakarpur', 'Franchise', 'Himanshu Badola', '7413946777',
         'S-551, School Block (Near Bharat Gas Godown), Shakarpur, Delhi - 110092', 'Active 15%', TRUE, TRUE, TRUE, TRUE, TRUE, TRUE, 'v12.1.32_unblock')
      ON CONFLICT (branch_key) DO UPDATE SET
        status = CASE WHEN samyak_v12132_branch_capability_matrix.updated_by = 'v12.1.32_unblock' THEN 'Active 15%' ELSE samyak_v12132_branch_capability_matrix.status END,
        always_active_lock = TRUE,
        admissions_open = TRUE,
        due_open = TRUE,
        updated_at = NOW()
    `).catch(() => {});

    // Also update PG `branches` table if it has status/is_active columns for Shakarpur
    await pool.query(`
      UPDATE branches
         SET branch_name = 'DL - New Delhi - Shakarpur'
       WHERE LOWER(COALESCE(branch_name, branch_code, '')) LIKE '%shakarpur%'
    `).catch(() => {});

    // Hydrate any Admin-saved overrides from PG into MEM_ADMIN_32
    const rowsRes = await pool.query(`SELECT * FROM samyak_v12132_branch_capability_matrix`).catch(() => ({ rows: [] }));
    for (const r of (rowsRes.rows || [])) {
      const k = normalizeBranchKeyV12132(r.branch_key || r.branch_name);
      if (!k) continue;
      MEM_ADMIN_32.matrixByKey.set(k, {
        branchKey: k,
        branch: r.branch_name,
        branchType: r.branch_type || 'Franchise',
        partnerName: r.partner_name || '',
        phone: r.phone || '',
        address: r.address || '',
        status: r.status || 'Active 15%',
        alwaysActiveLock: Boolean(r.always_active_lock),
        tier: computeCapabilitiesForStatus(r.status, r.always_active_lock, r.branch_type === 'Brand-Owned').tier,
        admissionsOpen: Boolean(r.admissions_open),
        dueOpen: Boolean(r.due_open),
        certsOpen: Boolean(r.certs_open),
        hiringOpen: Boolean(r.hiring_open),
        supportOpen: Boolean(r.support_open),
        updatedBy: r.updated_by || 'admin'
      });
    }
    syncGlobalBranchOverridesV12132();

    // Load saved receipt settings from portal_settings if present
    const setRes = await pool.query(`SELECT setting_key, setting_value FROM portal_settings WHERE setting_key LIKE 'receipt_%'`).catch(() => ({ rows: [] }));
    for (const sr of (setRes.rows || [])) {
      if (sr.setting_key === 'receipt_gstin' && sr.setting_value) MEM_ADMIN_32.receiptSettings.gstin = sr.setting_value;
      if (sr.setting_key === 'receipt_pvt_ltd_name' && sr.setting_value) MEM_ADMIN_32.receiptSettings.pvtLtdName = sr.setting_value;
      if (sr.setting_key === 'receipt_hsn_sac' && sr.setting_value) MEM_ADMIN_32.receiptSettings.hsnSac = sr.setting_value;
      if (sr.setting_key === 'receipt_helpline' && sr.setting_value) MEM_ADMIN_32.receiptSettings.helpline = sr.setting_value;
    }

    MEM_ADMIN_32.ddlDone = true;
  } catch (err) {
    console.warn('[v12132-admin-receipt] DDL warn:', err && err.message);
  }
}

function buildOfficialReceiptHtml(rcpt, originBase = 'https://portal.samyakinfotech.com') {
  const cfg = MEM_ADMIN_32.receiptSettings;
  const verifyUrl = `${originBase.replace(/\/+$/, '')}/verify-receipt/${encodeURIComponent(rcpt.receipt_no)}`;
  const qrSvg = generateIso18004QrSvg(verifyUrl, 108);
  const isPvtLtd = Boolean(rcpt.is_brand_owned);
  const waText = encodeURIComponent(
    `Official Fee Receipt — ${rcpt.entity_header}\n` +
    `Receipt No: ${rcpt.receipt_no}\n` +
    `Student: ${rcpt.student_name} (${rcpt.enrolment_id || 'New'})\n` +
    `Branch: ${rcpt.branch}\n` +
    `Course: ${rcpt.course}\n` +
    `Amount Received: ₹${Number(rcpt.amount_rs || 0).toLocaleString('en-IN')} (${rcpt.payment_mode})\n` +
    `Running Balance Due: ₹${Number(rcpt.balance_due_rs || 0).toLocaleString('en-IN')}\n` +
    `Verify Online: ${verifyUrl}`
  );

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Official Fee Receipt ${escHtml(rcpt.receipt_no)} — ${escHtml(rcpt.student_name)}</title>
<style>
  *{box-sizing:border-box}
  body{font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Arial,sans-serif;background:#f1f5f9;color:#0f172a;margin:0;padding:20px 12px;}
  .sheet{max-width:780px;margin:0 auto;background:#ffffff;border-radius:16px;box-shadow:0 16px 40px rgba(15,23,42,.1);border:1.5px solid #cbd5e1;overflow:hidden;}
  .hdr{display:flex;justify-content:space-between;align-items:center;gap:16px;padding:18px 24px;border-bottom:3px solid ${isPvtLtd ? '#1e3a8a' : '#0f766e'};background:linear-gradient(135deg,#ffffff,#f8fafc);}
  .logo-rect{max-height:66px;max-width:250px;object-fit:contain;display:block;}
  .entity-box{text-align:right;font-size:12px;line-height:1.45;color:#334155;}
  .entity-title{font-size:15.5px;font-weight:900;color:${isPvtLtd ? '#1e3a8a' : '#0f766e'};letter-spacing:0.01em;}
  .gst-pill{display:inline-block;margin-top:3px;padding:2px 8px;border-radius:6px;background:#eff6ff;border:1px solid #bfdbfe;color:#1d4ed8;font-weight:900;font-size:11.5px;}
  .subbar{display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;padding:10px 24px;background:${isPvtLtd ? '#0f172a' : '#064e3b'};color:#fff;font-size:12.5px;font-weight:800;}
  .body{padding:20px 24px;}
  .grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px 18px;margin-bottom:16px;font-size:13px;}
  .kv{border-bottom:1px dashed #e2e8f0;padding-bottom:6px;}
  .kv .k{font-size:10.5px;font-weight:800;text-transform:uppercase;color:#64748b;letter-spacing:0.04em;}
  .kv .v{font-weight:800;color:#0f172a;margin-top:2px;}
  .amt-box{display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;padding:14px 18px;border-radius:12px;background:linear-gradient(135deg,#ecfdf5,#eff6ff);border:1.5px solid #86efac;margin-bottom:16px;}
  .amt-num{font-size:26px;font-weight:900;color:#065f46;}
  .ledger{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin-bottom:18px;}
  .lcard{padding:10px 12px;border-radius:10px;border:1px solid #cbd5e1;background:#f8fafc;text-align:center;}
  .lcard .lk{font-size:10.5px;font-weight:800;color:#64748b;text-transform:uppercase;}
  .lcard .lv{font-size:17px;font-weight:900;margin-top:3px;}
  .foot{display:flex;justify-content:space-between;align-items:center;gap:16px;padding-top:14px;border-top:1.5px solid #e2e8f0;flex-wrap:wrap;}
  .qr-wrap{display:flex;align-items:center;gap:12px;}
  .actions{max-width:780px;margin:14px auto 0;display:flex;gap:10px;justify-content:center;flex-wrap:wrap;}
  .btn{padding:10px 18px;border-radius:10px;border:none;font-size:13px;font-weight:800;cursor:pointer;text-decoration:none;display:inline-flex;align-items:center;gap:6px;}
  .btn-p{background:#1e3a8a;color:#fff;} .btn-wa{background:#16a34a;color:#fff;} .btn-c{background:#e2e8f0;color:#0f172a;}
  @media print{body{background:#fff;padding:0}.sheet{box-shadow:none;border:1px solid #94a3b8}.actions{display:none!important}}
</style>
</head>
<body>
  <div class="sheet" data-official-fee-receipt="1" data-entity-type="${isPvtLtd ? 'BRAND_OWNED_PVT_LTD' : 'PARTNER_FRANCHISE'}" data-receipt-no="${escHtml(rcpt.receipt_no)}">
    <div class="hdr">
      <div>
        <img class="logo-rect" src="${escHtml(cfg.logoBannerUrl)}" alt="Samyak Official Logo Banner" data-samyak-rect-logo="1" />
      </div>
      <div class="entity-box">
        <div class="entity-title">${escHtml(rcpt.entity_header)}</div>
        ${isPvtLtd ? `
          <div class="gst-pill" data-receipt-gstin="${escHtml(rcpt.gstin)}">GSTIN: ${escHtml(rcpt.gstin)}</div>
          <div style="margin-top:2px;font-weight:700;">HSN/SAC: ${escHtml(rcpt.hsn_sac)}</div>
          <div>Helpline: <strong>${escHtml(cfg.helpline)}</strong> · ${escHtml(cfg.website)}</div>
        ` : `
          <div style="font-weight:700;color:#0f766e;margin-top:2px;">Authorised Franchise Center</div>
          ${rcpt.branch_address ? `<div>${escHtml(rcpt.branch_address)}</div>` : ''}
          <div>Branch Helpline: <strong>${escHtml(rcpt.branch_phone || cfg.helpline)}</strong> · ${escHtml(cfg.website)}</div>
        `}
      </div>
    </div>
    <div class="subbar">
      <span>OFFICIAL DIGITAL FEE RECEIPT</span>
      <span>Receipt No: ${escHtml(rcpt.receipt_no)} · ${escHtml(rcpt.issued_at_ist)}</span>
    </div>
    <div class="body">
      <div class="grid">
        <div class="kv"><div class="k">Student Name</div><div class="v">${escHtml(rcpt.student_name)}</div></div>
        <div class="kv"><div class="k">Enrolment ID</div><div class="v">${escHtml(rcpt.enrolment_id || 'Pending Allocation')}</div></div>
        <div class="kv"><div class="k">Center / Branch</div><div class="v">${escHtml(rcpt.branch)}</div></div>
        <div class="kv"><div class="k">Course</div><div class="v">${escHtml(rcpt.course || 'Samyak Course')}</div></div>
        <div class="kv"><div class="k">Payment Mode</div><div class="v">${escHtml(rcpt.payment_mode)}</div></div>
        <div class="kv"><div class="k">UTR / Razorpay / Ref No.</div><div class="v">${escHtml(rcpt.utr_or_ref || 'Cash / Verified Desk Receipt')}</div></div>
      </div>

      <div class="amt-box">
        <div>
          <div style="font-size:11px;font-weight:900;color:#047857;text-transform:uppercase;">Amount Received Now</div>
          <div style="font-size:13px;font-weight:700;color:#1e293b;margin-top:2px;">${escHtml(rcpt.amount_words)}</div>
        </div>
        <div class="amt-num">₹${Number(rcpt.amount_rs || 0).toLocaleString('en-IN')}</div>
      </div>

      <div class="ledger">
        <div class="lcard"><div class="lk">Total Course Fee</div><div class="lv" style="color:#0f172a;">₹${Number(rcpt.total_fee_rs || 0).toLocaleString('en-IN')}</div></div>
        <div class="lcard"><div class="lk">Total Paid Till Date</div><div class="lv" style="color:#059669;">₹${Number(rcpt.total_paid_rs || 0).toLocaleString('en-IN')}</div></div>
        <div class="lcard"><div class="lk">Running Balance Due</div><div class="lv" style="color:${Number(rcpt.balance_due_rs || 0) > 0 ? '#dc2626' : '#059669'};">₹${Number(rcpt.balance_due_rs || 0).toLocaleString('en-IN')}</div></div>
      </div>

      <div class="foot">
        <div class="qr-wrap" data-receipt-qr="1">
          <div style="border:1px solid #cbd5e1;border-radius:10px;padding:4px;background:#fff;">${qrSvg}</div>
          <div style="font-size:11.5px;color:#475569;max-width:290px;">
            <div style="font-weight:900;color:#0f172a;">Scan to Verify Authenticity (ISO 18004)</div>
            <div style="margin-top:2px;word-break:break-all;font-family:monospace;font-size:10.5px;">${escHtml(verifyUrl)}</div>
            <div style="margin-top:4px;font-size:10.5px;">Computer-generated official digital receipt · No physical signature required.</div>
          </div>
        </div>
        <div style="text-align:right;font-size:12px;">
          <div style="color:#64748b;font-weight:700;">Received By</div>
          <div style="font-weight:900;color:#0f172a;margin-top:2px;">${escHtml(rcpt.received_by || 'Authorized Samyak Desk')}</div>
          <div style="font-size:10.5px;color:#64748b;margin-top:6px;">${isPvtLtd ? 'For Samyak IT Solutions Pvt. Ltd.' : 'For Authorised Franchise Center'}</div>
        </div>
      </div>
    </div>
  </div>
  <div class="actions">
    <button type="button" class="btn btn-p" onclick="window.print()">🖨️ Print / Save PDF</button>
    <a class="btn btn-wa" href="https://wa.me/?text=${waText}" target="_blank" rel="noopener">💬 Share on WhatsApp</a>
    <button type="button" class="btn btn-c" onclick="navigator.clipboard&&navigator.clipboard.writeText('${escHtml(verifyUrl)}');this.textContent='✅ Verification Link Copied!';">🔗 Copy Verify Link</button>
  </div>
</body>
</html>`;
}

function mountSamyakV12132AdminPeacefulReceiptRoutes(app, deps = {}) {
  const getPool = typeof deps.getPool === 'function' ? deps.getPool : () => null;
  const samyakV700 = deps.samyakV700 || null;
  const samyakV12112Speed = deps.samyakV12112Speed || null;
  seedMatrixFromRepoData();

  function resolveAdminViewer(req) {
    const q = (req && req.query) || {};
    const b = (req && req.body) || {};
    const h = (req && req.headers) || {};
    const email = cleanLow(q.email || b.email || h['x-samyak-user'] || h['x-samyak-auth-email'] || '');
    const realEmail = cleanLow(q.realEmail || b.realEmail || h['x-samyak-real-user'] || email);
    const viewAsRole = cleanStr(q.viewAsRole || q.viewAs || b.viewAsRole || b.viewAs || '');
    let v = null;
    if (samyakV700 && typeof samyakV700.classifyViewerAccessV700 === 'function' && (email || realEmail)) {
      try { v = samyakV700.classifyViewerAccessV700(email || realEmail, viewAsRole, realEmail); } catch (_e) {}
    }
    const isCmd = Boolean((v && v.isEffectiveCmd) || (CMD_EMAILS_32.has(email) && CMD_EMAILS_32.has(realEmail)));
    const isSubAdmin = Boolean(SUBADMIN_EMAILS_32.has(email) || (v && (v.isSubAdmin || v.isAdmin)));
    return {
      email,
      realEmail,
      displayName: cleanStr((v && (v.displayName || v.staffName)) || email || 'Admin'),
      role: cleanStr((v && v.role) || (isCmd ? 'Superadmin' : (isSubAdmin ? 'Sub-Admin' : 'Staff'))),
      isCmd,
      isSubAdmin,
      isAdminAllowed: Boolean((isCmd || isSubAdmin) && !(v && v.isPartner))
    };
  }

  // Outermost guard: ensure Monika (`monikasain223@gmail.com`) & Meghna (`smilewithmahak@gmail.com`)
  // ALWAYS receive `isAdmin: true, isSubAdmin: true, canViewAllBranches: true` + `ADMIN` in bootstrap!
  app.use((req, res, next) => {
    if (req.method === 'GET' && req.path === '/api/v70/bootstrap') {
      const origJson = res.json.bind(res);
      res.json = function (body) {
        try {
          if (body && body.viewer) {
            const em = cleanLow(body.viewer.email || req.query.email || req.headers['x-samyak-user'] || '');
            if (SUBADMIN_EMAILS_32.has(em) || CMD_EMAILS_32.has(em)) {
              body.viewer.isAdmin = true;
              body.viewer.isSubAdmin = true;
              body.viewer.canViewAllBranches = true;
              if (Array.isArray(body.viewer.allowedModules) && !body.viewer.allowedModules.includes('ADMIN')) {
                body.viewer.allowedModules.push('ADMIN');
              }
            }
          }
          // Pre-gate Peaceful-Work Matrix: attach `peacefulBranchPolicy` map & ensure Shakarpur is active
          if (body && Array.isArray(body.allBranchesDetailed)) {
            seedMatrixFromRepoData();
            let hasShakarpur = false;
            for (const bd of body.allBranchesDetailed) {
              const pol = evaluatePeacefulBranchPolicyV12132(bd && bd.branch);
              bd.peacefulStatus = pol.status;
              bd.peacefulTier = pol.tier;
              bd.admissionsOpen = pol.admissionsOpen;
              bd.alwaysActiveLock = pol.alwaysActiveLock;
              if (normalizeBranchKeyV12132(bd && bd.branch) === 'dl - new delhi - shakarpur') {
                hasShakarpur = true;
                bd.peacefulStatus = 'Active 15%';
                bd.admissionsOpen = true;
                bd.alwaysActiveLock = true;
              }
            }
            if (!hasShakarpur) {
              body.allBranchesDetailed.push({
                branch: 'DL - New Delhi - Shakarpur',
                isBrandOwned: false,
                segment: 'PARTNER',
                peacefulStatus: 'Active 15%',
                peacefulTier: 'ACTIVE',
                admissionsOpen: true,
                alwaysActiveLock: true
              });
            }
          }
        } catch (_eBs) {}
        return origJson(body);
      };
    }
    return next();
  });

  // ==========================================================================
  // TRACK B: UNIFIED ADMIN HUB APIS (ALL IN ONE PLACE ONLY)
  // ==========================================================================
  app.get('/api/v12132/admin/hub-overview', async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const actor = resolveAdminViewer(req);
    if (!actor.isAdminAllowed) {
      return res.status(403).json({ ok: false, error: 'Unified Admin Hub is restricted to Superadmin & Sub-Admin users.' });
    }
    const pool = getPool();
    await ensureAdminReceiptTablesV12132(pool);
    const v32Cash = require('./samyak_v12132_cash_ssot_forms_audit_engine');
    const cashSsot = await v32Cash.computeCanonicalCashSsotV12132(pool, { forceRefresh: false });

    const matrixRows = Array.from(MEM_ADMIN_32.matrixByKey.values());
    const activeCount = matrixRows.filter(x => x.tier === 'ACTIVE' || x.tier === 'ACTIVE_7_5').length;
    const holdCount = matrixRows.filter(x => x.tier === 'HOLD').length;
    const closedCount = matrixRows.filter(x => x.tier === 'CLOSED').length;

    return res.json({
      ok: true,
      viewer: actor,
      subTabs: [
        { id: 'USERS_ACCESS', icon: '👥', label: 'Users & Access' },
        { id: 'BRANCHES_MATRIX', icon: '🏢', label: 'Branches & Peaceful-Work Matrix' },
        { id: 'RULES_HARDENING', icon: '🛡️', label: 'Rules, Curfews & Hardening' },
        { id: 'MASTER_DATA', icon: '📚', label: 'Master Data & Dropdowns' },
        { id: 'PARITY_LOGS', icon: '🔎', label: 'Data Parity & Logs' }
      ],
      kpis: {
        totalBranchesInMatrix: matrixRows.length,
        activeBranches: activeCount,
        holdBranches: holdCount,
        closedBranches: closedCount,
        branchCashTotalRs: cashSsot.branchSummary.totalLiveCashInHandRs,
        custodianCashTotalRs: cashSsot.custodianSummary.totalLiveCashInHandRs,
        cashLedgerEpoch: cashSsot.cashLedgerEpoch
      },
      receiptSettings: MEM_ADMIN_32.receiptSettings
    });
  });

  app.get('/api/v12132/admin/receipt-settings', (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    return res.json({ ok: true, settings: MEM_ADMIN_32.receiptSettings });
  });

  app.post('/api/v12132/admin/receipt-settings', async (req, res) => {
    const actor = resolveAdminViewer(req);
    if (!actor.isAdminAllowed) return res.status(403).json({ ok: false, error: 'Superadmin / Sub-Admin only.' });
    const b = req.body || {};
    if (b.gstin) MEM_ADMIN_32.receiptSettings.gstin = cleanStr(b.gstin).toUpperCase();
    if (b.pvtLtdName) MEM_ADMIN_32.receiptSettings.pvtLtdName = cleanStr(b.pvtLtdName);
    if (b.hsnSac) MEM_ADMIN_32.receiptSettings.hsnSac = cleanStr(b.hsnSac);
    if (b.helpline) MEM_ADMIN_32.receiptSettings.helpline = cleanStr(b.helpline);
    const pool = getPool();
    if (pool && typeof pool.query === 'function') {
      for (const [k, v] of [
        ['receipt_gstin', MEM_ADMIN_32.receiptSettings.gstin],
        ['receipt_pvt_ltd_name', MEM_ADMIN_32.receiptSettings.pvtLtdName],
        ['receipt_hsn_sac', MEM_ADMIN_32.receiptSettings.hsnSac],
        ['receipt_helpline', MEM_ADMIN_32.receiptSettings.helpline]
      ]) {
        await pool.query(
          `INSERT INTO portal_settings (setting_key, setting_value, updated_by, updated_at)
           VALUES ($1, $2, $3, NOW())
           ON CONFLICT (setting_key) DO UPDATE SET setting_value = EXCLUDED.setting_value, updated_by = EXCLUDED.updated_by, updated_at = NOW()`,
          [k, v, actor.email]
        ).catch(() => {});
      }
    }
    return res.json({ ok: true, settings: MEM_ADMIN_32.receiptSettings });
  });

  app.get('/api/v12132/admin/master-data', async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const actor = resolveAdminViewer(req);
    if (!actor.isAdminAllowed) return res.status(403).json({ ok: false, error: 'Superadmin / Sub-Admin only.' });
    return res.json({
      ok: true,
      coursesCatalogCount: 399,
      leadSources: ['FA', 'FSE', 'RE', 'Meta Ads', 'Google Ads', 'WhatsApp', 'Walk-In Center', 'Referral', 'Website Inquiry', 'JustDial', 'IVR 9.105.106.105'],
      portalTabsConfig: [
        { tab: 'LEADS', roles: 'Counselors, New Lead Team, Admins, CMD' },
        { tab: 'STUDENTS', roles: 'Counselors, Partners, Accounts, Admins, CMD' },
        { tab: 'FRANCHISE', roles: 'Franchise B2B Team (Dev, Komal, Karan, Gautam, Shilpa), Admins, CMD' },
        { tab: 'PARTNERS', roles: 'Priyanka, Girish, Dev, Komal, Partners, Admins, CMD' },
        { tab: 'ADMIN', roles: 'Superadmin (CMD) & Sub-Admin (Monika, Meghna)' }
      ],
      legacyFormsCutover: {
        totalOperationalForms: 18,
        nativePortalCutover: true,
        newlyAddedV12132: ['Free Woman RS-CIT / RS-CFA Form', 'Catalysts Incentive Expense Form', 'Resume Submission by Samyak Students (/?form=resume)']
      }
    });
  });

  app.get('/api/v12132/admin/error-logs-72h', async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const actor = resolveAdminViewer(req);
    if (!actor.isAdminAllowed) return res.status(403).json({ ok: false, error: 'Superadmin / Sub-Admin only.' });
    const pool = getPool();
    const logs = {
      checkedAtIst: nowIstStr(),
      failedSubmittedForms72h: [],
      paymentAuditRecent72h: [],
      outboxErrors72h: [],
      openWishesCount: 0
    };
    if (pool && typeof pool.query === 'function') {
      const [fRes, paRes, obRes, wRes] = await Promise.all([
        pool.query(`SELECT form_id, form_type, branch, student_or_title, amount_rs, settlement_status, submitted_date FROM samyak_submitted_forms_v751 WHERE created_at >= NOW() - INTERVAL '72 hours' AND (LOWER(COALESCE(settlement_status,'')) LIKE '%fail%' OR LOWER(COALESCE(settlement_status,'')) LIKE '%error%') ORDER BY created_at DESC LIMIT 30`).catch(() => ({ rows: [] })),
        pool.query(`SELECT enrollment_id, action_type, source_surface, prev_fees_paid, new_fees_paid, actor_email, notes, created_at FROM payment_audit_log WHERE created_at >= NOW() - INTERVAL '72 hours' ORDER BY created_at DESC LIMIT 30`).catch(() => ({ rows: [] })),
        pool.query(`SELECT outbox_id, target_sheet, sync_status, created_at FROM financial_ledger_outbox WHERE created_at >= NOW() - INTERVAL '72 hours' AND UPPER(COALESCE(sync_status,'')) IN ('FAILED','DEAD_LETTER','ERROR') ORDER BY created_at DESC LIMIT 30`).catch(() => ({ rows: [] })),
        pool.query(`SELECT COUNT(*)::int AS cnt FROM samyak_v71_portal_wishes WHERE UPPER(COALESCE(status,'')) NOT IN ('DEPLOYED','RESOLVED','CLOSED','REJECTED','NOT_NEEDED')`).catch(() => ({ rows: [{ cnt: 0 }] }))
      ]);
      logs.failedSubmittedForms72h = fRes.rows || [];
      logs.paymentAuditRecent72h = paRes.rows || [];
      logs.outboxErrors72h = obRes.rows || [];
      logs.openWishesCount = Number((wRes.rows && wRes.rows[0] && wRes.rows[0].cnt) || 0);
    }
    return res.json({ ok: true, logs });
  });

  app.post('/api/v12132/admin/force-sync-cache-bust', async (req, res) => {
    const actor = resolveAdminViewer(req);
    if (!actor.isAdminAllowed) return res.status(403).json({ ok: false, error: 'Superadmin / Sub-Admin only.' });
    const v32Cash = require('./samyak_v12132_cash_ssot_forms_audit_engine');
    const nextEpoch = await v32Cash.bumpCashLedgerEpochV12132(getPool(), actor.email, 'ADMIN_FORCE_CACHE_BUST', samyakV12112Speed);
    return res.json({ ok: true, cashLedgerEpoch: nextEpoch, message: 'Cross-instance hot cache flushed across all Cloud Run instances (<1s).' });
  });

  // ==========================================================================
  // TRACK C: PEACEFUL-WORK 3-TIER BRANCH CAPABILITY MATRIX + SHAKARPUR UNBLOCK
  // ==========================================================================
  app.get('/api/v12132/branches/capability-matrix', async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    await ensureAdminReceiptTablesV12132(getPool());
    const q = cleanLow(req.query && req.query.q);
    let list = Array.from(MEM_ADMIN_32.matrixByKey.values());
    if (q) {
      list = list.filter(r => `${r.branch} ${r.partnerName} ${r.status} ${r.phone}`.toLowerCase().includes(q));
    }
    list.sort((a, b) => a.branch.localeCompare(b.branch));
    return res.json({
      ok: true,
      count: list.length,
      shakarpur: evaluatePeacefulBranchPolicyV12132('DL - New Delhi - Shakarpur'),
      branches: list
    });
  });

  app.post('/api/v12132/branches/capability-matrix/update', async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const actor = resolveAdminViewer(req);
    if (!actor.isAdminAllowed) {
      return res.status(403).json({ ok: false, error: 'Only Superadmin & Sub-Admin can edit the Branch Capability Matrix.' });
    }
    const b = req.body || {};
    const rawBranch = cleanStr(b.branch || b.branchName);
    if (!rawBranch) return res.status(400).json({ ok: false, error: 'branch is required' });
    const key = normalizeBranchKeyV12132(rawBranch);
    const prev = MEM_ADMIN_32.matrixByKey.get(key) || {
      branchKey: key, branch: rawBranch, branchType: isBrandOwnedBranchV12132(rawBranch) ? 'Brand-Owned' : 'Franchise',
      partnerName: '', phone: '', address: ''
    };
    const nextStatus = cleanStr(b.status || prev.status || 'Active 15%');
    const nextLock = b.alwaysActiveLock !== undefined ? Boolean(b.alwaysActiveLock) : Boolean(prev.alwaysActiveLock);
    const derived = computeCapabilitiesForStatus(nextStatus, nextLock, prev.branchType === 'Brand-Owned');
    const updated = {
      ...prev,
      status: nextStatus,
      alwaysActiveLock: nextLock,
      tier: derived.tier,
      admissionsOpen: b.admissionsOpen !== undefined ? Boolean(b.admissionsOpen) : derived.admissionsOpen,
      dueOpen: b.dueOpen !== undefined ? Boolean(b.dueOpen) : derived.dueOpen,
      certsOpen: b.certsOpen !== undefined ? Boolean(b.certsOpen) : derived.certsOpen,
      hiringOpen: b.hiringOpen !== undefined ? Boolean(b.hiringOpen) : derived.hiringOpen,
      supportOpen: b.supportOpen !== undefined ? Boolean(b.supportOpen) : derived.supportOpen,
      updatedBy: actor.email
    };
    MEM_ADMIN_32.matrixByKey.set(key, updated);
    syncGlobalBranchOverridesV12132();

    const pool = getPool();
    if (pool && typeof pool.query === 'function') {
      await ensureAdminReceiptTablesV12132(pool);
      await pool.query(
        `INSERT INTO samyak_v12132_branch_capability_matrix
           (branch_key, branch_name, branch_type, partner_name, phone, address, status, always_active_lock, admissions_open, due_open, certs_open, hiring_open, support_open, updated_by, updated_at)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,NOW())
         ON CONFLICT (branch_key) DO UPDATE SET
           status = EXCLUDED.status,
           always_active_lock = EXCLUDED.always_active_lock,
           admissions_open = EXCLUDED.admissions_open,
           due_open = EXCLUDED.due_open,
           certs_open = EXCLUDED.certs_open,
           hiring_open = EXCLUDED.hiring_open,
           support_open = EXCLUDED.support_open,
           updated_by = EXCLUDED.updated_by,
           updated_at = NOW()`,
        [key, updated.branch, updated.branchType, updated.partnerName, updated.phone, updated.address, updated.status, updated.alwaysActiveLock, updated.admissionsOpen, updated.dueOpen, updated.certsOpen, updated.hiringOpen, updated.supportOpen, actor.email]
      ).catch(() => {});
    }

    return res.json({ ok: true, branch: updated });
  });

  // ==========================================================================
  // TRACK E: OFFICIAL DIGITAL FEE RECEIPT GENERATOR + PUBLIC `/verify-receipt/:receiptNo`
  // ==========================================================================
  async function createOrFetchReceiptRecord(params, pool) {
    const branch = cleanStr(params.branch || 'RJ - Jaipur - Gopalpura');
    const paymentMode = cleanStr(params.paymentMode || params.mode || 'Cash');
    const isPvtLtd = isBrandOwnedBranchV12132(branch) || /razorpay/i.test(paymentMode);
    const pol = evaluatePeacefulBranchPolicyV12132(branch);
    const cfg = MEM_ADMIN_32.receiptSettings;

    const amountRs = Math.max(0, Math.round(Number(params.amountRs || params.paidNowRs || 0)));
    const totalFeeRs = Math.max(amountRs, Math.round(Number(params.totalFeeRs || params.netTotalFeeRs || amountRs)));
    const totalPaidRs = Math.max(amountRs, Math.round(Number(params.totalPaidRs || amountRs)));
    const balanceDueRs = Math.max(0, Math.round(params.balanceDueRs != null ? Number(params.balanceDueRs) : (totalFeeRs - totalPaidRs)));
    const seq = `${String(Date.now()).slice(-6)}${crypto.randomBytes(2).toString('hex').toUpperCase()}`;
    const receiptNo = cleanStr(params.receiptNo || `SMYK-RCPT-2026-${seq}`);
    const issuedAtIst = nowIstStr();
    const rec = {
      receipt_no: receiptNo,
      enrolment_id: cleanStr(params.enrolmentId || ''),
      student_name: cleanStr(params.studentName || 'Student'),
      branch,
      course: cleanStr(params.course || 'Samyak Course'),
      is_brand_owned: isPvtLtd,
      entity_header: isPvtLtd ? cfg.pvtLtdName : `Samyak Computer Classes — ${branch} (Authorised Franchise Center)`,
      gstin: isPvtLtd ? cfg.gstin : '',
      hsn_sac: isPvtLtd ? cfg.hsnSac : '',
      branch_address: isPvtLtd ? '' : (pol.address || ''),
      branch_phone: isPvtLtd ? cfg.helpline : (pol.phone || cfg.helpline),
      payment_mode: paymentMode,
      utr_or_ref: cleanStr(params.utrOrRef || params.utrNo || params.formId || ''),
      amount_rs: amountRs,
      amount_words: rupeesToWordsIndian(amountRs),
      total_fee_rs: totalFeeRs,
      total_paid_rs: totalPaidRs,
      balance_due_rs: balanceDueRs,
      received_by: cleanStr(params.receivedBy || params.submittedBy || 'Authorized Samyak Desk'),
      issued_at_ist: issuedAtIst,
      verification_hash: crypto.createHash('sha256').update(`${receiptNo}:${branch}:${amountRs}`).digest('hex').slice(0, 16).toUpperCase()
    };

    MEM_ADMIN_32.receiptsByNo.set(receiptNo, rec);
    if (!params.sanityDryRun && pool && typeof pool.query === 'function') {
      await ensureAdminReceiptTablesV12132(pool);
      await pool.query(
        `INSERT INTO samyak_v12132_fee_receipts_issued
           (receipt_no, enrolment_id, student_name, branch, course, is_brand_owned, entity_header, gstin, hsn_sac,
            payment_mode, utr_or_ref, amount_rs, amount_words, total_fee_rs, total_paid_rs, balance_due_rs,
            received_by, issued_at_ist, verification_hash)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19)
         ON CONFLICT (receipt_no) DO NOTHING`,
        [rec.receipt_no, rec.enrolment_id, rec.student_name, rec.branch, rec.course, rec.is_brand_owned, rec.entity_header, rec.gstin, rec.hsn_sac,
          rec.payment_mode, rec.utr_or_ref, rec.amount_rs, rec.amount_words, rec.total_fee_rs, rec.total_paid_rs, rec.balance_due_rs,
          rec.received_by, rec.issued_at_ist, rec.verification_hash]
      ).catch(() => {});
    }
    return rec;
  }

  // ==========================================================================
  // TRACK E: OFFICIAL DIGITAL FEE RECEIPT GENERATOR + PUBLIC `/verify-receipt/:receiptNo`
  // v12.1.33 P0-2: STRICTLY PAUSED BY CMD (returns 403 unless SAMYAK_DIGITAL_FEE_RECEIPT_ENABLED=1)
  // ==========================================================================
  const isDigitalFeeReceiptEnabledV12133 = () => String(process.env.SAMYAK_DIGITAL_FEE_RECEIPT_ENABLED || '0').trim() === '1';

  app.post('/api/v12132/receipts/generate', async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    if (!isDigitalFeeReceiptEnabledV12133()) {
      return res.status(403).json({ ok: false, disabledByCmd: true, error: 'Digital Fee Receipt is paused by CMD' });
    }
    const b = req.body || {};
    const rec = await createOrFetchReceiptRecord(b, getPool());
    const originBase = (req.headers.host && !req.headers.host.includes('127.0.0.1'))
      ? 'https://portal.samyakinfotech.com'
      : `http://${req.headers.host || '127.0.0.1:8080'}`;
    const dryQs = b.sanityDryRun ? ('?' + new URLSearchParams({
      enrolmentId: rec.enrolment_id,
      studentName: rec.student_name,
      branch: rec.branch,
      course: rec.course,
      paymentMode: rec.payment_mode,
      utrOrRef: rec.utr_or_ref,
      amountRs: String(rec.amount_rs),
      totalFeeRs: String(rec.total_fee_rs),
      totalPaidRs: String(rec.total_paid_rs),
      balanceDueRs: String(rec.balance_due_rs),
      receivedBy: rec.received_by,
      preview: '1'
    }).toString()) : '';
    return res.json({
      ok: true,
      receipt: rec,
      renderUrl: `/api/v12132/receipts/render/${encodeURIComponent(rec.receipt_no)}${dryQs}`,
      verifyUrl: `${originBase}/verify-receipt/${encodeURIComponent(rec.receipt_no)}`
    });
  });

  app.get('/api/v12132/receipts/render/:receiptNo', async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    if (!isDigitalFeeReceiptEnabledV12133()) {
      return res.status(403).json({ ok: false, disabledByCmd: true, error: 'Digital Fee Receipt is paused by CMD' });
    }
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    const rNo = cleanStr(req.params && req.params.receiptNo);
    let rec = MEM_ADMIN_32.receiptsByNo.get(rNo) || null;
    const pool = getPool();
    if (!rec && pool && typeof pool.query === 'function') {
      const r = await pool.query(`SELECT * FROM samyak_v12132_fee_receipts_issued WHERE receipt_no = $1 LIMIT 1`, [rNo]).catch(() => ({ rows: [] }));
      if (r.rows && r.rows[0]) rec = r.rows[0];
    }
    if (!rec) {
      // Allow on-the-fly preview render from query params (e.g. Student 360° ledger row click!)
      rec = await createOrFetchReceiptRecord({
        receiptNo: rNo || undefined,
        enrolmentId: req.query.enrolmentId,
        studentName: req.query.studentName,
        branch: req.query.branch,
        course: req.query.course,
        paymentMode: req.query.paymentMode || req.query.mode,
        utrOrRef: req.query.utrOrRef || req.query.utrNo,
        amountRs: req.query.amountRs,
        totalFeeRs: req.query.totalFeeRs,
        totalPaidRs: req.query.totalPaidRs,
        balanceDueRs: req.query.balanceDueRs,
        receivedBy: req.query.receivedBy,
        sanityDryRun: req.query.preview === '1'
      }, pool);
    }
    return res.send(buildOfficialReceiptHtml(rec));
  });

  app.get('/verify-receipt/:receiptNo', async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    if (!isDigitalFeeReceiptEnabledV12133()) {
      return res.status(403).json({ ok: false, disabledByCmd: true, error: 'Digital Fee Receipt is paused by CMD' });
    }
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    const rNo = cleanStr(req.params && req.params.receiptNo);
    let rec = MEM_ADMIN_32.receiptsByNo.get(rNo) || null;
    const pool = getPool();
    if (!rec && pool && typeof pool.query === 'function') {
      const r = await pool.query(`SELECT * FROM samyak_v12132_fee_receipts_issued WHERE receipt_no = $1 LIMIT 1`, [rNo]).catch(() => ({ rows: [] }));
      if (r.rows && r.rows[0]) rec = r.rows[0];
    }
    if (!rec) {
      return res.status(404).send(`<!doctype html><html><body style="font-family:sans-serif;padding:40px;text-align:center;"><h2>⚠️ Receipt Not Found</h2><p>Receipt <code>${escHtml(rNo)}</code> was not found in the Samyak One Official Ledger.</p></body></html>`);
    }
    return res.send(`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Verified Receipt ${escHtml(rec.receipt_no)}</title></head><body style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;background:#f0fdf4;margin:0;padding:24px 12px;"><div style="max-width:560px;margin:0 auto;background:#fff;border-radius:16px;padding:24px;border:2px solid #22c55e;box-shadow:0 12px 32px rgba(22,163,74,.12);" data-verified-receipt="1"><img src="/assets/Samyak_Official_Logo_Banner.jpg" alt="Samyak" style="max-height:54px;margin-bottom:12px;"><div style="display:inline-block;padding:4px 10px;border-radius:999px;background:#dcfce7;color:#166534;font-weight:900;font-size:12px;">✅ OFFICIALLY VERIFIED RECEIPT</div><h2 style="margin:10px 0 4px;">${escHtml(rec.receipt_no)}</h2><div style="color:#475569;font-size:13px;margin-bottom:14px;">${escHtml(rec.entity_header)}${rec.gstin ? ' · GSTIN: ' + escHtml(rec.gstin) : ''}</div><table style="width:100%;font-size:13.5px;border-collapse:collapse;"><tr><td style="padding:6px 0;color:#64748b;">Student</td><td style="padding:6px 0;font-weight:800;">${escHtml(rec.student_name)} (${escHtml(rec.enrolment_id || '—')})</td></tr><tr><td style="padding:6px 0;color:#64748b;">Branch</td><td style="padding:6px 0;font-weight:800;">${escHtml(rec.branch)}</td></tr><tr><td style="padding:6px 0;color:#64748b;">Course</td><td style="padding:6px 0;font-weight:800;">${escHtml(rec.course)}</td></tr><tr><td style="padding:6px 0;color:#64748b;">Amount Paid</td><td style="padding:6px 0;font-weight:900;color:#059669;">₹${Number(rec.amount_rs || 0).toLocaleString('en-IN')} (${escHtml(rec.payment_mode)})</td></tr><tr><td style="padding:6px 0;color:#64748b;">Balance Due</td><td style="padding:6px 0;font-weight:800;">₹${Number(rec.balance_due_rs || 0).toLocaleString('en-IN')}</td></tr><tr><td style="padding:6px 0;color:#64748b;">Issued At</td><td style="padding:6px 0;">${escHtml(rec.issued_at_ist)}</td></tr></table></div></body></html>`);
  });

  setTimeout(() => { ensureAdminReceiptTablesV12132(getPool()).catch(() => {}); }, 2800);
}

module.exports = {
  mountSamyakV12132AdminPeacefulReceiptRoutes,
  evaluatePeacefulBranchPolicyV12132,
  normalizeBranchKeyV12132,
  generateIso18004QrSvg,
  rupeesToWordsIndian
};
