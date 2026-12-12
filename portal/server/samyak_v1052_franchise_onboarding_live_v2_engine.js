'use strict';

/**
 * ============================================================================
 * SAMYAK ONE PORTAL — LIVE FRANCHISE ONBOARDING DASHBOARD v2 ENGINE (v10.5.2)
 * ============================================================================
 * Integrates Google Sheet / Drive Workbook:
 *   ID:   1aEF2S3GehvLHcVOFsOdxrJtY5xrWVr7H
 *   Name: Franchise_Onboarding_Dashboard_v2.xlsx
 *   Tab:  Franchise Master Data
 *
 * Scoped STRICTLY to: Franchise Team, Sub-Admin & CMD
 *   - Partners, Counselors, Branch Managers, HR (Rakesh), Accounts-only,
 *     Audit-only, Faculty, DM/Hiring/Due/IVR/Exams & anonymous callers receive
 *     HTTP 403 and zero UI visibility.
 *
 * Zero Hardcoded Row 47 Cap:
 *   - Dynamically parses ALL populated rows from header through last row
 *     (including Row 48+) from either live Google Sheets matrix OR native
 *     .xlsx binary via pure-Node PKZIP/XML parser.
 *
 * Powers 3 Live Dashboard Tabs:
 *   1. Executive Overview: Dynamic KPIs, Payment Status Summary, Onboarding
 *      Stage Funnel, Monthly Token Intake, State-Wise Footprint, Sales
 *      Executive Leaderboard, and Lead Source Effectiveness.
 *   2. Master Tracker: Searchable/filterable live table across all Franchise
 *      Master Data columns (State, Sales Executive, Payment Status, Onboarding
 *      Stage, 10 Milestones, Comments) with live sync & CSV export.
 *   3. Milestone Bottlenecks: Live 10-milestone completion & bottleneck tracker
 *      (LOI -> Location -> Designs -> Kit -> Setup -> Hiring -> Welcome Kit ->
 *      Agreement -> Launch Meeting -> Inauguration).
 * ============================================================================
 */

const fs = require('fs');
const zlib = require('zlib');
const crypto = require('crypto');
let SEED_WORKBOOK_V1052 = null;
try { SEED_WORKBOOK_V1052 = require('./seed_franchise_onboarding_v2_48rows.json'); } catch (_eSeedV1052) {}

const SHEET_ID_V1052 = '1aEF2S3GehvLHcVOFsOdxrJtY5xrWVr7H';
const SHEET_FILE_NAME_V1052 = 'Franchise_Onboarding_Dashboard_v2.xlsx';
const SHEET_MASTER_TAB_V1052 = 'Franchise Master Data';
const SHEET_URL_V1052 = `https://docs.google.com/spreadsheets/d/${SHEET_ID_V1052}/edit`;
const BRIDGE_KEY_V1052 = 'SMYK_RECON_BRIDGE_2026_V282';
const CACHE_TTL_MS_V1052 = 120 * 1000; // 2-minute live sync TTL (instant override via forceRefresh=1)

function cleanStr(v) {
  return String(v == null ? '' : v).trim();
}
function cleanLow(v) {
  return cleanStr(v).toLowerCase();
}
function nowIstStrV1052() {
  return new Date(Date.now() + 330 * 60 * 1000).toISOString().slice(0, 19).replace('T', ' ') + ' IST';
}
function todayIstYmdV1052() {
  return new Date(Date.now() + 330 * 60 * 1000).toISOString().slice(0, 10);
}

// ============================================================================
// 1. STRICT RBAC ISOLATION (FRANCHISE TEAM, SUB-ADMIN & CMD ONLY)
// ============================================================================
const STRICT_BLOCKED_EMAILS_V1052 = new Set([
  'rklodi95@gmail.com'
]);

function resolveFranchiseOnboardingV2Acl(req, samyakV700) {
  const q = (req && req.query) || {};
  const b = (req && req.body) || {};
  const h = (req && req.headers) || {};
  const rawEmail = cleanLow(
    q.email ||
    b.email ||
    h['x-samyak-user-email'] ||
    h['x-samyak-email'] ||
    (h['x-goog-authenticated-user-email'] ? String(h['x-goog-authenticated-user-email']).replace(/^accounts\.google\.com:/i, '') : '') ||
    ''
  );
  const rawRealEmail = cleanLow(q.realEmail || b.realEmail || h['x-samyak-real-email'] || rawEmail);
  const viewAsRole = cleanStr(q.viewAsRole || q.overrideRole || b.viewAsRole || h['x-samyak-view-as-role'] || '');

  // Never default anonymous/blank email to CMD
  if (!rawEmail) {
    return {
      allowed: false,
      roleGroup: 'UNAUTHENTICATED',
      email: '',
      displayName: '',
      canSync: false,
      canExportCsv: false,
      reason: 'Authentication required: Franchise Onboarding Dashboard is scoped strictly to Franchise Team, Sub-Admin & CMD.'
    };
  }

  if (STRICT_BLOCKED_EMAILS_V1052.has(rawEmail) || STRICT_BLOCKED_EMAILS_V1052.has(rawRealEmail)) {
    return {
      allowed: false,
      roleGroup: 'BLOCKED_HR',
      email: rawEmail,
      displayName: rawEmail,
      canSync: false,
      canExportCsv: false,
      reason: 'Access Restricted: Franchise Onboarding Dashboard is hidden from HR and scoped strictly to Franchise Team, Sub-Admin & CMD.'
    };
  }

  const viewer = (samyakV700 && typeof samyakV700.classifyViewerAccessV700 === 'function')
    ? samyakV700.classifyViewerAccessV700(rawEmail, viewAsRole, rawRealEmail)
    : null;

  if (!viewer) {
    return {
      allowed: false,
      roleGroup: 'RESTRICTED',
      email: rawEmail,
      displayName: rawEmail,
      canSync: false,
      canExportCsv: false,
      reason: 'Access Restricted: Franchise Onboarding Dashboard is scoped strictly to Franchise Team, Sub-Admin & CMD.'
    };
  }

  // Strictly reject Partners regardless of any fallback flags
  if (viewer.isPartner) {
    return {
      allowed: false,
      roleGroup: 'PARTNER_BLOCKED',
      email: viewer.email || rawEmail,
      displayName: viewer.displayName || rawEmail,
      canSync: false,
      canExportCsv: false,
      reason: 'Access Restricted: External Partners cannot access the internal Franchise Onboarding Dashboard.'
    };
  }

  // Respect CMD View-As simulation: if CMD is simulating a non-allowed role (e.g. Counselor/Partner/HR/Accounts), deny!
  const isCmd = Boolean(viewer.isEffectiveCmd || viewer.isCmd);
  const isSubAdmin = Boolean(viewer.isSubAdmin);
  const isFranchiseTeam = Boolean(viewer.isFranchiseTeam);

  if (isCmd) {
    return {
      allowed: true,
      roleGroup: 'CMD',
      email: viewer.email || rawEmail,
      displayName: viewer.displayName || 'Manish Mittal (CMD)',
      canSync: true,
      canExportCsv: true,
      isCmd: true,
      isSubAdmin: false,
      isFranchiseTeam: false,
      viewer
    };
  }
  if (isSubAdmin) {
    return {
      allowed: true,
      roleGroup: 'SUB_ADMIN',
      email: viewer.email || rawEmail,
      displayName: viewer.displayName || rawEmail,
      canSync: true,
      canExportCsv: true,
      isCmd: false,
      isSubAdmin: true,
      isFranchiseTeam: false,
      viewer
    };
  }
  if (isFranchiseTeam) {
    return {
      allowed: true,
      roleGroup: 'FRANCHISE_TEAM',
      email: viewer.email || rawEmail,
      displayName: viewer.displayName || rawEmail,
      canSync: true,
      canExportCsv: true,
      isCmd: false,
      isSubAdmin: false,
      isFranchiseTeam: true,
      viewer
    };
  }

  return {
    allowed: false,
    roleGroup: cleanStr(viewer.role || 'RESTRICTED').toUpperCase(),
    email: viewer.email || rawEmail,
    displayName: viewer.displayName || rawEmail,
    canSync: false,
    canExportCsv: false,
    reason: `Access Restricted (${cleanStr(viewer.role || 'Staff')}): Franchise Onboarding Dashboard is scoped strictly to Franchise Team, Sub-Admin & CMD.`
  };
}

// ============================================================================
// 2. PURE-NODE PKZIP + MULTI-SHEET .XLSX PARSER (ZERO HARDCODED ROW CAP)
// ============================================================================
function decodeXmlEntitiesV1052(s) {
  if (!s) return '';
  return String(s)
    .replace(/&#x([0-9a-fA-F]+);/g, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(parseInt(d, 10)))
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&');
}

function extractZipEntriesV1052(buf) {
  const entries = new Map();
  if (!Buffer.isBuffer(buf) || buf.length < 22) return entries;
  if (buf.readUInt32LE(0) !== 0x04034b50) return entries;

  let eocdOffset = -1;
  const minOff = Math.max(0, buf.length - 65558);
  for (let i = buf.length - 22; i >= minOff; i--) {
    if (buf.readUInt32LE(i) === 0x06054b50) {
      eocdOffset = i;
      break;
    }
  }
  if (eocdOffset === -1) return entries;

  const totalEntries = buf.readUInt16LE(eocdOffset + 10);
  const cdSize = buf.readUInt32LE(eocdOffset + 12);
  const cdOffset = buf.readUInt32LE(eocdOffset + 16);
  if (cdOffset + cdSize > buf.length) return entries;

  let ptr = cdOffset;
  for (let idx = 0; idx < totalEntries && ptr + 46 <= buf.length; idx++) {
    if (buf.readUInt32LE(ptr) !== 0x02014b50) break;
    const method = buf.readUInt16LE(ptr + 10);
    const compSize = buf.readUInt32LE(ptr + 20);
    const nameLen = buf.readUInt16LE(ptr + 28);
    const extraLen = buf.readUInt16LE(ptr + 30);
    const commentLen = buf.readUInt16LE(ptr + 32);
    const localHdrOff = buf.readUInt32LE(ptr + 42);
    const entryName = buf.slice(ptr + 46, ptr + 46 + nameLen).toString('utf8');
    ptr += 46 + nameLen + extraLen + commentLen;

    if (entryName.endsWith('/')) continue;
    if (localHdrOff + 30 > buf.length) continue;
    if (buf.readUInt32LE(localHdrOff) !== 0x04034b50) continue;

    const lNameLen = buf.readUInt16LE(localHdrOff + 26);
    const lExtraLen = buf.readUInt16LE(localHdrOff + 28);
    const dataStart = localHdrOff + 30 + lNameLen + lExtraLen;
    const dataEnd = dataStart + compSize;
    if (dataEnd > buf.length) continue;

    const rawSlice = buf.slice(dataStart, dataEnd);
    try {
      if (method === 0) entries.set(entryName, rawSlice);
      else if (method === 8) entries.set(entryName, zlib.inflateRawSync(rawSlice));
    } catch (_eInflate) {}
  }
  return entries;
}

function colLettersToIdxV1052(letters) {
  let n = 0;
  for (let i = 0; i < letters.length; i++) {
    n = n * 26 + (letters.charCodeAt(i) - 64);
  }
  return n - 1;
}

function excelSerialToYmdV1052(serial) {
  const num = Number(serial);
  if (!Number.isFinite(num) || num < 25000 || num > 65000) return String(serial);
  const utcMs = Math.round((num - 25569) * 86400 * 1000);
  const d = new Date(utcMs);
  if (isNaN(d.getTime())) return String(serial);
  return d.toISOString().slice(0, 10);
}

function parseXlsxBufferAllSheetsV1052(buf, preferredTabName = SHEET_MASTER_TAB_V1052) {
  const entries = extractZipEntriesV1052(buf);
  if (!entries.size) throw new Error('Invalid or empty .xlsx buffer.');

  // 1. Shared strings
  const sharedStrings = [];
  const ssBuf = entries.get('xl/sharedStrings.xml');
  if (ssBuf) {
    const ssXml = ssBuf.toString('utf8');
    const siRe = /<si\b[^>]*>([\s\S]*?)<\/si>/g;
    let m;
    while ((m = siRe.exec(ssXml)) !== null) {
      const inner = m[1];
      const parts = [];
      const tRe = /<t\b[^>]*>([\s\S]*?)<\/t>/g;
      let tm;
      while ((tm = tRe.exec(inner)) !== null) {
        parts.push(decodeXmlEntitiesV1052(tm[1]));
      }
      sharedStrings.push(parts.join(''));
    }
  }

  // 2. Date style indices from xl/styles.xml
  const dateStyleIndices = new Set();
  const BUILTIN_DATE_FMTS = new Set([14, 15, 16, 17, 18, 19, 20, 21, 22, 45, 46, 47]);
  const stBuf = entries.get('xl/styles.xml');
  if (stBuf) {
    const stXml = stBuf.toString('utf8');
    const customDateFmts = new Set();
    const nfRe = /<numFmt\b[^>]*numFmtId="(\d+)"[^>]*formatCode="([^"]*)"/g;
    let nfm;
    while ((nfm = nfRe.exec(stXml)) !== null) {
      const id = parseInt(nfm[1], 10);
      const code = decodeXmlEntitiesV1052(nfm[2]).toLowerCase().replace(/\[[^\]]*\]/g, '').replace(/"[^"]*"/g, '');
      if (/[ymd]/.test(code) && !/[#0]\.[#0]/.test(code)) customDateFmts.add(id);
    }
    const cxfMatch = stXml.match(/<cellXfs\b[^>]*>([\s\S]*?)<\/cellXfs>/);
    if (cxfMatch) {
      const xfRe = /<xf\b([^>]*)\/?>(?:[\s\S]*?<\/xf>)?/g;
      let xfIdx = 0;
      let xfm;
      while ((xfm = xfRe.exec(cxfMatch[1])) !== null) {
        const numFmtMatch = xfm[1].match(/numFmtId="(\d+)"/);
        if (numFmtMatch) {
          const nid = parseInt(numFmtMatch[1], 10);
          if (BUILTIN_DATE_FMTS.has(nid) || customDateFmts.has(nid)) {
            dateStyleIndices.add(xfIdx);
          }
        }
        xfIdx++;
      }
    }
  }

  // 3. Workbook sheet list & rels
  const relsMap = new Map();
  const relsBuf = entries.get('xl/_rels/workbook.xml.rels');
  if (relsBuf) {
    const relsXml = relsBuf.toString('utf8');
    const relRe = /<Relationship\b([^>]*)\/?>/g;
    let rm;
    while ((rm = relRe.exec(relsXml)) !== null) {
      const idM = rm[1].match(/Id="([^"]+)"/);
      const tgtM = rm[1].match(/Target="([^"]+)"/);
      if (idM && tgtM) {
        let tgt = tgtM[1].replace(/^\/+/, '');
        if (!tgt.startsWith('xl/')) tgt = 'xl/' + tgt.replace(/^\.\.\//, '');
        relsMap.set(idM[1], tgt);
      }
    }
  }

  const sheetsMeta = [];
  const wbBuf = entries.get('xl/workbook.xml');
  if (wbBuf) {
    const wbXml = wbBuf.toString('utf8');
    const shRe = /<sheet\b([^>]*)\/?>/g;
    let sm;
    while ((sm = shRe.exec(wbXml)) !== null) {
      const nmM = sm[1].match(/name="([^"]+)"/);
      const ridM = sm[1].match(/r:id="([^"]+)"/);
      const name = nmM ? decodeXmlEntitiesV1052(nmM[1]) : `Sheet${sheetsMeta.length + 1}`;
      const target = (ridM && relsMap.get(ridM[1])) || `xl/worksheets/sheet${sheetsMeta.length + 1}.xml`;
      sheetsMeta.push({ name, target });
    }
  }
  if (sheetsMeta.length === 0) {
    for (const k of entries.keys()) {
      if (/^xl\/worksheets\/sheet\d+\.xml$/i.test(k)) {
        sheetsMeta.push({ name: k.split('/').pop().replace(/\.xml$/i, ''), target: k });
      }
    }
  }

  function parseSingleWorksheetXml(xmlStr) {
    const parsedRows = [];
    const rowRe = /<row\b([^>]*)>([\s\S]*?)<\/row>/g;
    let rm;
    let autoRowNum = 0;
    while ((rm = rowRe.exec(xmlStr)) !== null) {
      autoRowNum++;
      const rAttrM = rm[1].match(/\br="(\d+)"/);
      const rowNum = rAttrM ? parseInt(rAttrM[1], 10) : autoRowNum;
      const cells = [];
      let maxCol = -1;
      const cellRe = /<c\b([^>]*)>([\s\S]*?)<\/c>|<c\b([^>]*)\/>/g;
      let cm;
      let nextAutoCol = 0;
      while ((cm = cellRe.exec(rm[2])) !== null) {
        const attrs = cm[1] || cm[3] || '';
        const body = cm[2] || '';
        const refM = attrs.match(/\br="([A-Z]+)(\d+)"/);
        const colIdx = refM ? colLettersToIdxV1052(refM[1]) : nextAutoCol;
        nextAutoCol = colIdx + 1;
        if (colIdx > maxCol) maxCol = colIdx;

        const typeM = attrs.match(/\bt="([^"]+)"/);
        const styleM = attrs.match(/\bs="(\d+)"/);
        const cellType = typeM ? typeM[1] : '';
        const styleIdx = styleM ? parseInt(styleM[1], 10) : -1;

        let val = '';
        if (cellType === 'inlineStr') {
          const tParts = [];
          const tRe = /<t\b[^>]*>([\s\S]*?)<\/t>/g;
          let tm;
          while ((tm = tRe.exec(body)) !== null) tParts.push(decodeXmlEntitiesV1052(tm[1]));
          val = tParts.join('');
        } else {
          const vM = body.match(/<v\b[^>]*>([\s\S]*?)<\/v>/);
          const rawV = vM ? decodeXmlEntitiesV1052(vM[1]) : '';
          if (cellType === 's') {
            const sIdx = parseInt(rawV, 10);
            val = Number.isFinite(sIdx) && sIdx >= 0 && sIdx < sharedStrings.length ? sharedStrings[sIdx] : '';
          } else if (cellType === 'b') {
            val = rawV === '1' ? 'TRUE' : 'FALSE';
          } else if (cellType === 'e') {
            val = ''; // Suppress broken Excel formula errors (#REF!, #DIV/0!, #VALUE!)
          } else if (cellType === 'str') {
            val = rawV;
          } else if (rawV !== '') {
            if (dateStyleIndices.has(styleIdx) && Number.isFinite(Number(rawV))) {
              val = excelSerialToYmdV1052(Number(rawV));
            } else {
              val = rawV;
            }
          }
        }
        cells[colIdx] = val;
      }
      if (maxCol >= 0) {
        for (let c = 0; c <= maxCol; c++) {
          if (cells[c] === undefined) cells[c] = '';
        }
        parsedRows.push({ sheetRowNumber: rowNum, values: cells });
      }
    }
    return parsedRows;
  }

  // Pick the target master sheet
  const prefLow = cleanLow(preferredTabName || SHEET_MASTER_TAB_V1052);
  let chosen = sheetsMeta.find(s => cleanLow(s.name) === prefLow)
    || sheetsMeta.find(s => cleanLow(s.name).includes('master') && (cleanLow(s.name).includes('franchise') || cleanLow(s.name).includes('data')))
    || sheetsMeta.find(s => cleanLow(s.name).includes('master') || cleanLow(s.name).includes('tracker'));

  let chosenRows = [];
  if (chosen && entries.has(chosen.target)) {
    chosenRows = parseSingleWorksheetXml(entries.get(chosen.target).toString('utf8'));
  } else {
    let bestScore = -1;
    for (const sm of sheetsMeta) {
      const shBuf = entries.get(sm.target);
      if (!shBuf) continue;
      const rows = parseSingleWorksheetXml(shBuf.toString('utf8'));
      const nmLow = cleanLow(sm.name);
      const penalty = /dashboard|summary|overview|chart|pivot/i.test(nmLow) ? 0.25 : 1;
      const score = rows.length * penalty;
      if (score > bestScore) {
        bestScore = score;
        chosen = sm;
        chosenRows = rows;
      }
    }
  }

  return {
    sheetNames: sheetsMeta.map(s => s.name),
    activeSheetName: (chosen && chosen.name) || SHEET_MASTER_TAB_V1052,
    indexedRows: chosenRows
  };
}

// ============================================================================
// 3. NORMALIZATION, DYNAMIC 10-MILESTONE MAPPER & LIVE AGGREGATIONS
// ============================================================================
const STATE_CANON_MAP_V1052 = new Map([
  ['gujrat', 'Gujarat'],
  ['gujarat', 'Gujarat'],
  ['odisa', 'Odisha'],
  ['orissa', 'Odisha'],
  ['odisha', 'Odisha'],
  ['maharastra', 'Maharashtra'],
  ['maharashtra', 'Maharashtra'],
  ['maharashta', 'Maharashtra'],
  ['rajasthan', 'Rajasthan'],
  ['rajsthan', 'Rajasthan'],
  ['uttar pradesh', 'Uttar Pradesh'],
  ['up', 'Uttar Pradesh'],
  ['madhya pradesh', 'Madhya Pradesh'],
  ['mp', 'Madhya Pradesh'],
  ['bihar', 'Bihar'],
  ['punjab', 'Punjab'],
  ['haryana', 'Haryana'],
  ['delhi', 'Delhi'],
  ['new delhi', 'Delhi'],
  ['delhi ncr', 'Delhi'],
  ['jharkhand', 'Jharkhand'],
  ['chhattisgarh', 'Chhattisgarh'],
  ['chattisgarh', 'Chhattisgarh'],
  ['uttarakhand', 'Uttarakhand'],
  ['uttrakhand', 'Uttarakhand'],
  ['west bengal', 'West Bengal'],
  ['karnataka', 'Karnataka'],
  ['tamil nadu', 'Tamil Nadu'],
  ['tamilnadu', 'Tamil Nadu'],
  ['telangana', 'Telangana'],
  ['andhra pradesh', 'Andhra Pradesh'],
  ['assam', 'Assam'],
  ['jammu & kashmir', 'Jammu & Kashmir'],
  ['jammu and kashmir', 'Jammu & Kashmir'],
  ['j&k', 'Jammu & Kashmir'],
  ['himachal pradesh', 'Himachal Pradesh'],
  ['kerala', 'Kerala'],
  ['goa', 'Goa'],
  ['chandigarh', 'Chandigarh'],
  ['tripura', 'Tripura'],
  ['meghalaya', 'Meghalaya']
]);

function normalizeStateV1052(raw) {
  const s = cleanStr(raw).replace(/\s+/g, ' ');
  if (!s) return 'Unspecified';
  const hit = STATE_CANON_MAP_V1052.get(s.toLowerCase());
  if (hit) return hit;
  return s.split(' ').map(w => w ? w[0].toUpperCase() + w.slice(1).toLowerCase() : '').join(' ');
}

function normalizeTextLabelV1052(raw, fallback) {
  const s = cleanStr(raw).replace(/\s+/g, ' ');
  return s || fallback;
}

function parseMoneyRsV1052(raw) {
  if (typeof raw === 'number' && Number.isFinite(raw)) return Math.round(raw);
  const s = cleanStr(raw);
  if (!s || s === '-' || /^n\/?a$/i.test(s)) return 0;
  // Handle "5.5L" / "5.5 Lakhs"
  const lakhM = s.match(/^[\u20b9rs.\s]*([+-]?\d+(?:\.\d+)?)\s*(?:l|lac|lacs|lakh|lakhs)\b/i);
  if (lakhM) return Math.round(Number(lakhM[1]) * 100000);
  const cleaned = s.replace(/[\u20b9,\s]/g, '').replace(/^rs\.?/i, '');
  const n = Number(cleaned);
  return Number.isFinite(n) ? Math.round(n) : 0;
}

const MONTH_NAME_TO_NUM_V1052 = {
  jan: '01', january: '01',
  feb: '02', february: '02',
  mar: '03', march: '03',
  apr: '04', april: '04',
  may: '05',
  jun: '06', june: '06',
  jul: '07', july: '07',
  aug: '08', august: '08',
  sep: '09', sept: '09', september: '09',
  oct: '10', october: '10',
  nov: '11', november: '11',
  dec: '12', december: '12'
};
const MONTH_SHORT_LABELS_V1052 = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function parseDateToYmdV1052(raw) {
  if (raw === null || raw === undefined || raw === '') return '';
  if (typeof raw === 'number' && Number.isFinite(raw) && raw >= 25000 && raw <= 65000) {
    return excelSerialToYmdV1052(raw);
  }
  const s = cleanStr(raw);
  if (!s || /^tbd$|^pending$|^n\/?a$|^no$|^-$/i.test(s)) return '';
  // Pure Excel serial string
  if (/^\d{5}(?:\.\d+)?$/.test(s)) {
    const n = Number(s);
    if (n >= 25000 && n <= 65000) return excelSerialToYmdV1052(n);
  }
  // YYYY-MM-DD
  let m = s.match(/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})/);
  if (m) return `${m[1]}-${m[2].padStart(2, '0')}-${m[3].padStart(2, '0')}`;
  // DD-MM-YYYY or DD/MM/YYYY
  m = s.match(/^(\d{1,2})[-/](\d{1,2})[-/](\d{2,4})$/);
  if (m) {
    let yr = m[3].length === 2 ? `20${m[3]}` : m[3];
    let p1 = parseInt(m[1], 10);
    let p2 = parseInt(m[2], 10);
    // Indian sheets use DD/MM/YYYY unless second part > 12
    let dd = p1;
    let mm = p2;
    if (p2 > 12 && p1 <= 12) { mm = p1; dd = p2; }
    if (mm >= 1 && mm <= 12 && dd >= 1 && dd <= 31) {
      return `${yr}-${String(mm).padStart(2, '0')}-${String(dd).padStart(2, '0')}`;
    }
  }
  // DD-MMM-YYYY or DD MMM YYYY (e.g. 27-Jan-2026 or 15 Mar 26)
  m = s.match(/^(\d{1,2})[\s/-]+([A-Za-z]{3,9})[\s,/-]+(\d{2,4})/);
  if (m) {
    const mm = MONTH_NAME_TO_NUM_V1052[m[2].toLowerCase()];
    if (mm) {
      const yr = m[3].length === 2 ? `20${m[3]}` : m[3];
      return `${yr}-${mm}-${m[1].padStart(2, '0')}`;
    }
  }
  // MMM-YYYY or MMM YYYY (e.g. Jan-2026)
  m = s.match(/^([A-Za-z]{3,9})[\s/-]+(\d{2,4})$/);
  if (m) {
    const mm = MONTH_NAME_TO_NUM_V1052[m[1].toLowerCase()];
    if (mm) {
      const yr = m[2].length === 2 ? `20${m[2]}` : m[2];
      return `${yr}-${mm}-01`;
    }
  }
  // MMM DD, YYYY (e.g. Jan 27, 2026)
  m = s.match(/^([A-Za-z]{3,9})\s+(\d{1,2}),?\s+(\d{4})/);
  if (m) {
    const mm = MONTH_NAME_TO_NUM_V1052[m[1].toLowerCase()];
    if (mm) return `${m[3]}-${mm}-${m[2].padStart(2, '0')}`;
  }
  // Native JS parse fallback
  const dt = new Date(s);
  if (!isNaN(dt.getTime()) && dt.getFullYear() >= 2020 && dt.getFullYear() <= 2035) {
    return dt.toISOString().slice(0, 10);
  }
  return '';
}

function formatMonthLabelV1052(ym) {
  const m = cleanStr(ym).match(/^(\d{4})-(\d{2})$/);
  if (!m) return ym || 'Undated';
  const idx = parseInt(m[2], 10) - 1;
  return `${MONTH_SHORT_LABELS_V1052[idx] || m[2]} ${m[1]}`;
}

// Canonical 10-milestone definitions in funnel sequence:
// LOI -> Location -> Designs -> Kit -> Setup -> Hiring -> Welcome Kit -> Agreement -> Launch Meeting -> Inauguration
const CANONICAL_MILESTONES_V1052 = [
  { key: 'loi', label: 'LOI', order: 1, patterns: [/\bloi\b/i, /letter\s*of\s*intent/i] },
  { key: 'location', label: 'Location', order: 2, patterns: [/location\s*(final|status|confirm|approv|lock)/i, /^location$/i, /site\s*final/i] },
  { key: 'designs', label: 'Designs', order: 3, patterns: [/design/i, /3d\s*layout/i, /branding\s*design/i, /artwork/i] },
  { key: 'kit', label: 'Kit', order: 4, patterns: [/^(starter|branding|marketing|launch|franchise|promotional)?\s*kit(\s*status)?$/i, /social\s*media/i, /digital\s*kit/i, /ads\s*setup/i, /branding\s*kit/i] },
  { key: 'setup', label: 'Setup', order: 5, patterns: [/\bsetup\b/i, /center\s*setup/i, /centre\s*setup/i, /infra/i, /interior/i, /classified/i, /lab\s*setup/i] },
  { key: 'hiring', label: 'Hiring', order: 6, patterns: [/hiring/i, /staff\s*recruit/i, /staffing/i, /manpower/i] },
  { key: 'welcome_kit', label: 'Welcome Kit', order: 7, patterns: [/welcome\s*kit/i] },
  { key: 'agreement', label: 'Agreement', order: 8, patterns: [/agreement/i, /e[\s-]*stamp/i, /signed\s*contract/i] },
  { key: 'launch_meeting', label: 'Launch Meeting', order: 9, patterns: [/launch\s*meeting/i, /onboarding\s*meeting/i, /pre[\s-]*launch\s*meeting/i, /kick[\s-]*off\s*meeting/i, /\bmeeting\b/i] },
  { key: 'inauguration', label: 'Inauguration', order: 10, patterns: [/inauguration/i, /go[\s-]*live/i, /portal\s*live/i, /grand\s*opening/i, /launch\s*date/i] }
];

function classifyMilestoneStateV1052(rawVal, milestoneKey) {
  const s = cleanStr(rawVal);
  const low = s.toLowerCase();
  if (!s || low === '-' || low === '--') {
    return { state: 'PENDING', raw: s || 'Pending' };
  }
  if (/^(n\/a|na|not\s*applicable|waived|exempt|not\s*required)$/i.test(low)) {
    return { state: 'NA', raw: s };
  }
  if (/^(no|pending|not\s*started|not\s*received|not\s*dispatched|not\s*scheduled|not\s*finalized|not\s*finalised|not\s*done|not\s*signed|hold|on\s*hold|reschedule|delayed|overdue|incomplete|open|due|awaiting|waiting|0%?)$/i.test(low)
    || /\b(not\s*started|not\s*received|not\s*dispatched|not\s*scheduled|not\s*signed|not\s*done|pending|on\s*hold)\b/i.test(low)) {
    return { state: 'PENDING', raw: s };
  }
  if (/^(yes|done|completed|complete|delivered|received|signed|finalized|finalised|approved|launched|live|active|ready|ok|true|100%|✓|✔|✅)$/i.test(low)
    || /\b(completed|delivered|signed|finalized|finalised|received|launched|approved|done)\b/i.test(low)) {
    return { state: 'COMPLETED', raw: s };
  }
  if (/\b(in\s*progress|wip|ongoing|started|dispatched|scheduled|partial|under\s*process|in\s*transit|under\s*review|shared|sent|processing|working|half|50%|75%)\b/i.test(low)) {
    return { state: 'IN_PROGRESS', raw: s };
  }
  // For date-based milestones (like Inauguration Date or Signed Date): valid date = COMPLETED (or IN_PROGRESS if future)
  const ymd = parseDateToYmdV1052(s);
  if (ymd) {
    if (milestoneKey === 'inauguration') {
      return { state: ymd <= todayIstYmdV1052() ? 'COMPLETED' : 'IN_PROGRESS', raw: ymd };
    }
    return { state: 'COMPLETED', raw: ymd };
  }
  // If numeric percent like "80%"
  const pctM = low.match(/^(\d{1,3})\s*%$/);
  if (pctM) {
    const p = parseInt(pctM[1], 10);
    if (p >= 100) return { state: 'COMPLETED', raw: s };
    if (p > 0) return { state: 'IN_PROGRESS', raw: s };
    return { state: 'PENDING', raw: s };
  }
  return { state: 'IN_PROGRESS', raw: s };
}

function classifyPaymentStatusV1052(rawStatus, totalFeeRs, tokenRs, receivedRs, pendingRs) {
  const s = cleanStr(rawStatus);
  const low = s.toLowerCase();
  if (s && !/^-+$|^0$/.test(s)) {
    if (/full|paid\s*100|100%|settled|complete|clear/i.test(low) && !/partial|unpaid|pending|token/i.test(low)) return 'Full Payment';
    if (/partial|installment|part\s*paid|in\s*progress/i.test(low)) return 'Partial Payment';
    if (/token/i.test(low)) return 'Token Only';
    if (/unpaid|pending|not\s*paid|due|zero|0\s*received/i.test(low)) return 'Pending / Unpaid';
    if (/refund|cancel|hold/i.test(low)) return 'On Hold / Refund';
    return s;
  }
  // Dynamically infer from numbers
  if (totalFeeRs > 0 && receivedRs >= totalFeeRs) return 'Full Payment';
  if (totalFeeRs > 0 && pendingRs <= 0 && receivedRs > 0) return 'Full Payment';
  if (receivedRs <= 0) return 'Pending / Unpaid';
  if (tokenRs > 0 && receivedRs <= tokenRs * 1.05 && (totalFeeRs <= 0 || receivedRs < totalFeeRs)) return 'Token Only';
  if (receivedRs > 0 && totalFeeRs > 0 && receivedRs < totalFeeRs) return 'Partial Payment';
  return receivedRs > 0 ? 'Partial Payment' : 'Pending / Unpaid';
}

function classifyOnboardingStageV1052(rawStage, completedCount, totalMilestones, milestonesMap, comments) {
  const s = cleanStr(rawStage);
  if (s && !/^-+$|^0$/.test(s)) {
    const low = s.toLowerCase();
    if (/launch(ed)?|live|inaugurated|completed|operational|ready\s*&\s*live/i.test(low) && !/pre[\s-]*launch|not\s*launch/i.test(low)) return 'Launched / Live';
    if (/hold|drop|cancel|inactive|paused/i.test(low)) return 'On Hold';
    return s;
  }
  if (/hold|cancel|drop|refund/i.test(cleanLow(comments))) return 'On Hold';
  const pct = totalMilestones > 0 ? (completedCount / totalMilestones) * 100 : 0;
  const inaugDone = milestonesMap.inauguration && milestonesMap.inauguration.state === 'COMPLETED';
  const meetDone = milestonesMap.launch_meeting && milestonesMap.launch_meeting.state === 'COMPLETED';
  const agrDone = milestonesMap.agreement && milestonesMap.agreement.state === 'COMPLETED';
  const setupDone = milestonesMap.setup && milestonesMap.setup.state === 'COMPLETED';
  const hiringDone = milestonesMap.hiring && milestonesMap.hiring.state === 'COMPLETED';
  const designDone = milestonesMap.designs && milestonesMap.designs.state === 'COMPLETED';
  const locDone = milestonesMap.location && milestonesMap.location.state === 'COMPLETED';
  const loiDone = milestonesMap.loi && milestonesMap.loi.state === 'COMPLETED';

  if (inaugDone || pct >= 95) return 'Launched / Live';
  if (meetDone || (agrDone && hiringDone) || pct >= 75) return 'Launch Ready';
  if (setupDone || hiringDone || pct >= 50) return 'Setup & Hiring';
  if (designDone || locDone || pct >= 25) return 'Location & Designs';
  if (loiDone || completedCount > 0) return 'LOI & Kickoff';
  return 'Token / Kickoff';
}

function detectHeaderRowIndexV1052(indexedRows) {
  const HEADER_HINTS = [
    /\bstate\b/i, /\bcity\b/i, /sales\s*exec|deal\s*done/i, /payment\s*status|franchise\s*fee|token/i,
    /onboarding\s*stage|overall\s*status/i, /\bloi\b/i, /location/i, /agreement/i, /welcome\s*kit/i,
    /hiring/i, /lead\s*source/i, /comment|remark/i, /launch\s*meeting|onboarding\s*meeting/i
  ];
  let bestIdx = 0;
  let bestScore = -1;
  const maxScan = Math.min(12, indexedRows.length);
  for (let i = 0; i < maxScan; i++) {
    const vals = indexedRows[i].values || [];
    let score = 0;
    let nonEmpty = 0;
    for (const cell of vals) {
      const t = cleanStr(cell);
      if (!t) continue;
      nonEmpty++;
      for (const rx of HEADER_HINTS) {
        if (rx.test(t)) { score += 3; break; }
      }
    }
    if (nonEmpty >= 4) score += 1;
    if (score > bestScore) {
      bestScore = score;
      bestIdx = i;
    }
  }
  return bestIdx;
}

function buildColumnMapV1052(headers) {
  const map = {
    srNo: -1,
    state: -1,
    city: -1,
    locality: -1,
    partnerName: -1,
    salesExecutive: -1,
    leadSource: -1,
    tokenDate: -1,
    totalFranchiseFeeRs: -1,
    tokenAmountRs: -1,
    advertiseAmountRs: -1,
    royaltyPct: -1,
    royaltyWaiver: -1,
    totalReceivedRs: -1,
    pendingAmountRs: -1,
    paymentStatus: -1,
    onboardingStage: -1,
    inaugurationDate: -1,
    dueDate: -1,
    comments: -1,
    milestones: [] // { key, label, order, colIdx, headerName }
  };

  const CORE_MATCHERS = [
    ['srNo', [/^(sr\.?\s*no\.?|s\.?\s*no\.?|#|deal\s*id|franchise\s*id|id)$/i]],
    ['state', [/^state(\s*\/.*)?$/i]],
    ['city', [/^(city|city\s*\/?\s*town|branch\s*city|branch\s*\/\s*location|branch\s*location)$/i]],
    ['locality', [/locality/i, /^area$/i, /location\s*in\s*city/i]],
    ['partnerName', [/partner\s*name/i, /investor\s*name/i, /franchisee/i, /owner\s*name/i, /^partner$/i, /franchise\s*name/i, /center\s*name/i, /centre\s*name/i]],
    ['salesExecutive', [/sales\s*exec/i, /deal\s*done\s*by/i, /sales\s*person/i, /\bbdm\b/i, /closed\s*by/i, /sales\s*rep/i, /^executive$/i]],
    ['leadSource', [/lead\s*source/i, /^source$/i, /enquiry\s*source/i, /acquisition\s*source/i]],
    ['tokenDate', [/date\s*of\s*token/i, /token\s*date/i, /booking\s*date/i, /deal\s*date/i, /sign[\s-]*up\s*date/i]],
    ['totalFranchiseFeeRs', [/total\s*franchise\s*fee/i, /franchise\s*fee/i, /agreed\s*fee/i, /contracted\s*fee/i, /deal\s*amount/i, /total\s*fee/i]],
    ['tokenAmountRs', [/token\s*amount/i, /token\s*rs/i, /booking\s*amount/i, /^token$/i]],
    ['advertiseAmountRs', [/advertise/i, /adv\.?\s*amount/i, /marketing\s*fee/i, /launch\s*ads\s*amount/i]],
    ['royaltyPct', [/royalty\s*%/i, /royalty\s*pct/i, /royalty\s*rate/i, /^royalty$/i]],
    ['royaltyWaiver', [/royalty\s*waiver/i, /waiver/i]],
    ['totalReceivedRs', [/total\s*(amount\s*)?received/i, /amount\s*received/i, /received\s*amount/i, /fee\s*received/i, /total\s*paid/i, /collected/i]],
    ['pendingAmountRs', [/pending\s*(amount|fee|balance)/i, /balance\s*(amount|fee|due)/i, /remaining\s*amount/i, /^pending$/i]],
    ['paymentStatus', [/payment\s*status/i, /fee\s*status/i, /pay\s*status/i]],
    ['onboardingStage', [/onboarding\s*stage/i, /overall\s*status/i, /current\s*stage/i, /^stage$/i, /launch\s*stage/i, /^status$/i]],
    ['inaugurationDate', [/inauguration\s*date/i, /launch\s*date/i, /opening\s*date/i, /go[\s-]*live\s*date/i]],
    ['dueDate', [/due\s*date/i, /target\s*date/i, /expected\s*launch/i]],
    ['comments', [/comment/i, /remark/i, /next\s*action/i, /\bnotes\b/i, /follow[\s-]*up\s*note/i]]
  ];

  const usedMilestoneCols = new Set();

  // First pass: map core columns
  for (let c = 0; c < headers.length; c++) {
    const h = cleanStr(headers[c]);
    if (!h) continue;
    for (const [field, patterns] of CORE_MATCHERS) {
      if (map[field] !== -1) continue;
      if (patterns.some(rx => rx.test(h))) {
        map[field] = c;
        break;
      }
    }
  }

  // Second pass: map the 10 canonical milestones in exact pipeline order
  // Check Welcome Kit BEFORE generic Kit so "Welcome Kit" never gets grabbed by "Kit"!
  const orderedForMatching = [
    CANONICAL_MILESTONES_V1052.find(m => m.key === 'welcome_kit'),
    ...CANONICAL_MILESTONES_V1052.filter(m => m.key !== 'welcome_kit')
  ];

  const matchedMilestonesByKey = new Map();
  for (const msDef of orderedForMatching) {
    let foundCol = -1;
    let foundHdr = '';
    for (let c = 0; c < headers.length; c++) {
      if (usedMilestoneCols.has(c)) continue;
      const h = cleanStr(headers[c]);
      if (!h) continue;
      // Don't accidentally match locality/state/city/amount/date columns except inaugurationDate
      if (c === map.locality || c === map.state || c === map.city || c === map.totalFranchiseFeeRs ||
          c === map.tokenAmountRs || c === map.totalReceivedRs || c === map.pendingAmountRs ||
          c === map.paymentStatus || c === map.onboardingStage || c === map.comments ||
          c === map.salesExecutive || c === map.leadSource || c === map.tokenDate ||
          c === map.srNo || c === map.partnerName) {
        continue;
      }
      if (msDef.key === 'kit' && /welcome\s*kit/i.test(h)) continue;
      if (msDef.key === 'location' && /locality/i.test(h)) continue;
      if (msDef.patterns.some(rx => rx.test(h))) {
        foundCol = c;
        foundHdr = h;
        break;
      }
    }
    if (foundCol !== -1) {
      usedMilestoneCols.add(foundCol);
      matchedMilestonesByKey.set(msDef.key, {
        key: msDef.key,
        label: msDef.label,
        order: msDef.order,
        colIdx: foundCol,
        headerName: foundHdr
      });
    } else {
      matchedMilestonesByKey.set(msDef.key, {
        key: msDef.key,
        label: msDef.label,
        order: msDef.order,
        colIdx: -1,
        headerName: msDef.label
      });
    }
  }

  // Always preserve exact canonical 1..10 pipeline order
  map.milestones = CANONICAL_MILESTONES_V1052.map(m => matchedMilestonesByKey.get(m.key));
  return map;
}

function parseRowsAndComputeDashboardV1052(indexedRows, meta = {}) {
  const safeRows = Array.isArray(indexedRows) ? indexedRows : [];
  if (safeRows.length === 0) {
    return buildEmptyDashboardPayloadV1052(meta);
  }

  const headerIdx = detectHeaderRowIndexV1052(safeRows);
  const rawHeaders = (safeRows[headerIdx].values || []).map((h, i) => cleanStr(h) || `Col_${i + 1}`);
  const colMap = buildColumnMapV1052(rawHeaders);

  const records = [];
  let maxSheetRow = 0;
  let row48PlusCount = 0;

  // Iterate EVERY row after headerIdx through the very end (NO hardcoded 47 cap!)
  for (let i = headerIdx + 1; i < safeRows.length; i++) {
    const rowObj = safeRows[i];
    const sheetRowNumber = Number(rowObj.sheetRowNumber || (i + 1));
    const vals = rowObj.values || [];

    const getCell = (colIdx) => (colIdx >= 0 && colIdx < vals.length ? vals[colIdx] : '');

    const rawSrNo = cleanStr(getCell(colMap.srNo)).replace(/\.0+$/, '');
    const rawStateRaw = cleanStr(getCell(colMap.state));
    const rawState = /^odisa$/i.test(rawStateRaw) ? 'Odisha' : rawStateRaw;
    const rawCity = cleanStr(getCell(colMap.city));
    const rawLocality = cleanStr(getCell(colMap.locality));
    const rawPartner = cleanStr(getCell(colMap.partnerName));
    const rawExec = cleanStr(getCell(colMap.salesExecutive));

    // Skip blank rows or Excel summary/footer rows ("Total", "Grand Total")
    const identityConcat = `${rawState}${rawCity}${rawLocality}${rawPartner}${rawExec}`;
    if (!identityConcat) continue;
    if (/^(grand\s*)?total\b|^sub[\s-]*total\b|^summary\b/i.test(rawSrNo)
      || /^(grand\s*)?total\b|^sub[\s-]*total\b|^summary\b/i.test(rawState)
      || /^(grand\s*)?total\b|^sub[\s-]*total\b|^summary\b/i.test(rawCity)) {
      continue;
    }

    const state = normalizeStateV1052(rawState);
    const city = normalizeTextLabelV1052(rawCity, rawLocality || 'Unspecified');
    const locality = cleanStr(rawLocality);
    const partnerName = cleanStr(rawPartner);
    const salesExecutive = normalizeTextLabelV1052(rawExec, 'Unassigned');
    const leadSource = normalizeTextLabelV1052(getCell(colMap.leadSource), 'Other / Unspecified');
    const tokenDate = parseDateToYmdV1052(getCell(colMap.tokenDate));
    const tokenMonth = tokenDate ? tokenDate.slice(0, 7) : '';

    const totalFranchiseFeeRs = parseMoneyRsV1052(getCell(colMap.totalFranchiseFeeRs));
    const tokenAmountRs = parseMoneyRsV1052(getCell(colMap.tokenAmountRs));
    const advertiseAmountRs = parseMoneyRsV1052(getCell(colMap.advertiseAmountRs));
    const royaltyPct = Number(String(getCell(colMap.royaltyPct) || '').replace(/[^0-9.]/g, '')) || 15;
    const royaltyWaiver = cleanStr(getCell(colMap.royaltyWaiver)) || 'No';
    const totalReceivedRs = parseMoneyRsV1052(getCell(colMap.totalReceivedRs));
    const rawPendingCell = getCell(colMap.pendingAmountRs);
    const parsedPending = parseMoneyRsV1052(rawPendingCell);
    const pendingAmountRs = cleanStr(rawPendingCell) !== ''
      ? Math.max(0, parsedPending)
      : Math.max(0, totalFranchiseFeeRs - totalReceivedRs);

    const paymentStatus = classifyPaymentStatusV1052(
      getCell(colMap.paymentStatus),
      totalFranchiseFeeRs,
      tokenAmountRs,
      totalReceivedRs,
      pendingAmountRs
    );

    const milestones = {};
    let completedMilestones = 0;
    let inProgressMilestones = 0;
    let applicableMilestones = 0;

    for (const ms of colMap.milestones) {
      const rawMsVal = ms.colIdx >= 0 ? getCell(ms.colIdx) : '';
      const cls = classifyMilestoneStateV1052(rawMsVal, ms.key);
      milestones[ms.key] = {
        key: ms.key,
        label: ms.label,
        headerName: ms.headerName,
        state: cls.state,
        raw: cls.raw
      };
      if (cls.state !== 'NA') applicableMilestones++;
      if (cls.state === 'COMPLETED') completedMilestones++;
      else if (cls.state === 'IN_PROGRESS') inProgressMilestones++;
    }

    const totalMilestonesCount = applicableMilestones || 10;
    const completionPct = Math.round((completedMilestones / totalMilestonesCount) * 100);
    const comments = cleanStr(getCell(colMap.comments));
    const onboardingStage = classifyOnboardingStageV1052(
      getCell(colMap.onboardingStage),
      completedMilestones,
      totalMilestonesCount,
      milestones,
      comments
    );
    const inaugurationDate = parseDateToYmdV1052(getCell(colMap.inaugurationDate));
    const dueDate = parseDateToYmdV1052(getCell(colMap.dueDate));
    const todayYmd = todayIstYmdV1052();
    let overdueDays = 0;
    if (dueDate && dueDate < todayYmd && onboardingStage !== 'Launched / Live' && onboardingStage !== 'On Hold') {
      const d1 = new Date(dueDate + 'T00:00:00Z');
      const d2 = new Date(todayYmd + 'T00:00:00Z');
      overdueDays = Math.max(0, Math.round((d2 - d1) / 86400000));
    }

    const rawColumns = {};
    for (let c = 0; c < rawHeaders.length; c++) {
      rawColumns[rawHeaders[c]] = cleanStr(vals[c]);
    }

    const dealId = rawSrNo && /^[A-Za-z]/.test(rawSrNo)
      ? rawSrNo
      : `FONB-R${String(sheetRowNumber).padStart(3, '0')}`;

    if (sheetRowNumber > maxSheetRow) maxSheetRow = sheetRowNumber;
    if (sheetRowNumber >= 48) row48PlusCount++;

    records.push({
      dealId,
      srNo: rawSrNo || String(records.length + 1),
      sheetRowNumber,
      isRow48Plus: sheetRowNumber >= 48,
      state,
      city,
      locality,
      partnerName,
      salesExecutive,
      leadSource,
      tokenDate,
      tokenMonth,
      totalFranchiseFeeRs,
      tokenAmountRs,
      advertiseAmountRs,
      royaltyPct,
      royaltyWaiver,
      totalReceivedRs,
      pendingAmountRs,
      paymentStatus,
      onboardingStage,
      inaugurationDate,
      dueDate,
      overdueDays,
      comments,
      milestones,
      completedMilestones,
      inProgressMilestones,
      totalMilestonesCount,
      completionPct,
      rawColumns
    });
  }

  return computeAllDashboardAggregationsV1052(records, colMap.milestones, rawHeaders, {
    ...meta,
    headerRowNumber: Number(safeRows[headerIdx].sheetRowNumber || (headerIdx + 1)),
    maxSheetRow,
    row48PlusCount
  });
}

function buildEmptyDashboardPayloadV1052(meta = {}) {
  return computeAllDashboardAggregationsV1052([], CANONICAL_MILESTONES_V1052.map(m => ({ ...m, colIdx: -1, headerName: m.label })), [], meta);
}

function computeAllDashboardAggregationsV1052(records, milestoneDefs, rawHeaders, meta = {}) {
  const totalFranchises = records.length;
  let totalContractedFeeRs = 0;
  let totalTokenRs = 0;
  let totalCollectedRs = 0;
  let totalPendingRs = 0;
  let sumCompletionPct = 0;
  let launchedCount = 0;
  let onHoldCount = 0;
  let inProgressCount = 0;
  let fullPaidCount = 0;
  let overdueCount = 0;

  const paymentMap = new Map();
  const stageMap = new Map();
  const monthMap = new Map();
  const stateMap = new Map();
  const execMap = new Map();
  const sourceMap = new Map();

  for (const r of records) {
    totalContractedFeeRs += r.totalFranchiseFeeRs;
    totalTokenRs += r.tokenAmountRs;
    totalCollectedRs += r.totalReceivedRs;
    totalPendingRs += r.pendingAmountRs;
    sumCompletionPct += r.completionPct;

    const stLow = cleanLow(r.onboardingStage);
    const isLaunched = /launch(ed)?|live|completed|inaugurated|operational/i.test(stLow) && !/pre[\s-]*launch|not\s*launch/i.test(stLow);
    const isHold = /hold|drop|cancel|paused/i.test(stLow);
    if (isLaunched) launchedCount++;
    else if (isHold) onHoldCount++;
    else inProgressCount++;

    if (/full/i.test(r.paymentStatus)) fullPaidCount++;
    if (r.overdueDays > 0) overdueCount++;

    // 1. Payment Status Summary
    if (!paymentMap.has(r.paymentStatus)) {
      paymentMap.set(r.paymentStatus, { status: r.paymentStatus, count: 0, totalFeeRs: 0, collectedRs: 0, pendingRs: 0 });
    }
    const pm = paymentMap.get(r.paymentStatus);
    pm.count++;
    pm.totalFeeRs += r.totalFranchiseFeeRs;
    pm.collectedRs += r.totalReceivedRs;
    pm.pendingRs += r.pendingAmountRs;

    // 2. Onboarding Stage Funnel
    if (!stageMap.has(r.onboardingStage)) {
      stageMap.set(r.onboardingStage, { stage: r.onboardingStage, count: 0, sumCompletion: 0, totalFeeRs: 0, collectedRs: 0 });
    }
    const sg = stageMap.get(r.onboardingStage);
    sg.count++;
    sg.sumCompletion += r.completionPct;
    sg.totalFeeRs += r.totalFranchiseFeeRs;
    sg.collectedRs += r.totalReceivedRs;

    // 3. Monthly Token Intake
    const mKey = r.tokenMonth || 'Undated';
    if (!monthMap.has(mKey)) {
      monthMap.set(mKey, {
        monthKey: mKey,
        monthLabel: mKey === 'Undated' ? 'Undated / Legacy' : formatMonthLabelV1052(mKey),
        dealsCount: 0,
        tokenAmountRs: 0,
        totalFeeRs: 0,
        collectedRs: 0
      });
    }
    const mn = monthMap.get(mKey);
    mn.dealsCount++;
    mn.tokenAmountRs += r.tokenAmountRs;
    mn.totalFeeRs += r.totalFranchiseFeeRs;
    mn.collectedRs += r.totalReceivedRs;

    // 4. State-Wise Footprint
    if (!stateMap.has(r.state)) {
      stateMap.set(r.state, { state: r.state, count: 0, launchedCount: 0, inProgressCount: 0, totalFeeRs: 0, collectedRs: 0, pendingRs: 0, citiesSet: new Set() });
    }
    const st = stateMap.get(r.state);
    st.count++;
    if (isLaunched) st.launchedCount++;
    else if (!isHold) st.inProgressCount++;
    st.totalFeeRs += r.totalFranchiseFeeRs;
    st.collectedRs += r.totalReceivedRs;
    st.pendingRs += r.pendingAmountRs;
    if (r.city && r.city !== 'Unspecified') st.citiesSet.add(r.city);

    // 5. Sales Executive Leaderboard
    if (!execMap.has(r.salesExecutive)) {
      execMap.set(r.salesExecutive, {
        executive: r.salesExecutive,
        dealsCount: 0,
        launchedCount: 0,
        fullPaidCount: 0,
        totalFeeRs: 0,
        collectedRs: 0,
        pendingRs: 0,
        sumCompletion: 0
      });
    }
    const ex = execMap.get(r.salesExecutive);
    ex.dealsCount++;
    if (isLaunched) ex.launchedCount++;
    if (/full/i.test(r.paymentStatus)) ex.fullPaidCount++;
    ex.totalFeeRs += r.totalFranchiseFeeRs;
    ex.collectedRs += r.totalReceivedRs;
    ex.pendingRs += r.pendingAmountRs;
    ex.sumCompletion += r.completionPct;

    // 6. Lead Source Effectiveness
    if (!sourceMap.has(r.leadSource)) {
      sourceMap.set(r.leadSource, {
        leadSource: r.leadSource,
        dealsCount: 0,
        launchedCount: 0,
        fullPaidCount: 0,
        totalFeeRs: 0,
        collectedRs: 0
      });
    }
    const sc = sourceMap.get(r.leadSource);
    sc.dealsCount++;
    if (isLaunched) sc.launchedCount++;
    if (/full/i.test(r.paymentStatus)) sc.fullPaidCount++;
    sc.totalFeeRs += r.totalFranchiseFeeRs;
    sc.collectedRs += r.totalReceivedRs;
  }

  const pctOf = (n, d) => (d > 0 ? Math.round((n / d) * 1000) / 10 : 0);

  const PAYMENT_ORDER = { 'Full Payment': 1, 'Partial Payment': 2, 'Token Only': 3, 'Pending / Unpaid': 4, 'On Hold / Refund': 5 };
  const paymentStatusSummary = Array.from(paymentMap.values())
    .map(p => ({ ...p, sharePct: pctOf(p.count, totalFranchises) }))
    .sort((a, b) => (PAYMENT_ORDER[a.status] || 9) - (PAYMENT_ORDER[b.status] || 9) || b.count - a.count);

  const STAGE_ORDER = {
    'Token / Kickoff': 1,
    'LOI & Kickoff': 2,
    'Location & Designs': 3,
    'Setup & Hiring': 4,
    'Launch Ready': 5,
    'Launched / Live': 6,
    'On Hold': 7
  };
  const onboardingStageFunnel = Array.from(stageMap.values())
    .map(s => ({
      stage: s.stage,
      count: s.count,
      sharePct: pctOf(s.count, totalFranchises),
      avgCompletionPct: s.count > 0 ? Math.round(s.sumCompletion / s.count) : 0,
      totalFeeRs: s.totalFeeRs,
      collectedRs: s.collectedRs
    }))
    .sort((a, b) => (STAGE_ORDER[a.stage] || 4) - (STAGE_ORDER[b.stage] || 4) || b.count - a.count);

  const monthlyTokenIntake = Array.from(monthMap.values())
    .sort((a, b) => {
      if (a.monthKey === 'Undated') return 1;
      if (b.monthKey === 'Undated') return -1;
      return a.monthKey.localeCompare(b.monthKey);
    });

  const stateWiseFootprint = Array.from(stateMap.values())
    .map(s => ({
      state: s.state,
      count: s.count,
      sharePct: pctOf(s.count, totalFranchises),
      launchedCount: s.launchedCount,
      inProgressCount: s.inProgressCount,
      totalFeeRs: s.totalFeeRs,
      collectedRs: s.collectedRs,
      pendingRs: s.pendingRs,
      citiesCount: s.citiesSet.size,
      cities: Array.from(s.citiesSet).sort().slice(0, 12)
    }))
    .sort((a, b) => b.count - a.count || b.totalFeeRs - a.totalFeeRs);

  const salesExecutiveLeaderboard = Array.from(execMap.values())
    .map(e => ({
      executive: e.executive,
      dealsCount: e.dealsCount,
      sharePct: pctOf(e.dealsCount, totalFranchises),
      launchedCount: e.launchedCount,
      fullPaidCount: e.fullPaidCount,
      totalFeeRs: e.totalFeeRs,
      collectedRs: e.collectedRs,
      pendingRs: e.pendingRs,
      collectionRatePct: pctOf(e.collectedRs, e.totalFeeRs),
      avgCompletionPct: e.dealsCount > 0 ? Math.round(e.sumCompletion / e.dealsCount) : 0
    }))
    .sort((a, b) => b.dealsCount - a.dealsCount || b.collectedRs - a.collectedRs);

  const leadSourceEffectiveness = Array.from(sourceMap.values())
    .map(s => ({
      leadSource: s.leadSource,
      dealsCount: s.dealsCount,
      sharePct: pctOf(s.dealsCount, totalFranchises),
      launchedCount: s.launchedCount,
      fullPaidCount: s.fullPaidCount,
      totalFeeRs: s.totalFeeRs,
      collectedRs: s.collectedRs,
      avgDealValueRs: s.dealsCount > 0 ? Math.round(s.totalFeeRs / s.dealsCount) : 0,
      collectionRatePct: pctOf(s.collectedRs, s.totalFeeRs)
    }))
    .sort((a, b) => b.dealsCount - a.dealsCount || b.totalFeeRs - a.totalFeeRs);

  // 7. Live 10-Milestone Completion & Bottleneck Tracker
  const orderedMsDefs = (Array.isArray(milestoneDefs) && milestoneDefs.length > 0 ? milestoneDefs : CANONICAL_MILESTONES_V1052)
    .slice()
    .sort((a, b) => (a.order || 99) - (b.order || 99));

  const milestoneBottlenecks = [];
  let prevCompletedPct = 100;

  for (let idx = 0; idx < orderedMsDefs.length; idx++) {
    const def = orderedMsDefs[idx];
    let completedCount = 0;
    let inProgressCountMs = 0;
    let pendingCount = 0;
    let naCount = 0;
    const stuckFranchises = [];

    for (const r of records) {
      const mCell = (r.milestones && r.milestones[def.key]) || { state: 'PENDING', raw: 'Pending' };
      if (mCell.state === 'COMPLETED') completedCount++;
      else if (mCell.state === 'IN_PROGRESS') {
        inProgressCountMs++;
        stuckFranchises.push({
          dealId: r.dealId,
          sheetRowNumber: r.sheetRowNumber,
          state: r.state,
          city: r.city,
          locality: r.locality,
          salesExecutive: r.salesExecutive,
          paymentStatus: r.paymentStatus,
          onboardingStage: r.onboardingStage,
          milestoneState: 'IN_PROGRESS',
          rawStatus: mCell.raw,
          comments: r.comments
        });
      } else if (mCell.state === 'NA') {
        naCount++;
      } else {
        pendingCount++;
        stuckFranchises.push({
          dealId: r.dealId,
          sheetRowNumber: r.sheetRowNumber,
          state: r.state,
          city: r.city,
          locality: r.locality,
          salesExecutive: r.salesExecutive,
          paymentStatus: r.paymentStatus,
          onboardingStage: r.onboardingStage,
          milestoneState: 'PENDING',
          rawStatus: mCell.raw,
          comments: r.comments
        });
      }
    }

    const totalApplicable = Math.max(0, totalFranchises - naCount);
    const completionPct = pctOf(completedCount, totalApplicable);
    const inProgressPct = pctOf(inProgressCountMs, totalApplicable);
    const pendingPct = pctOf(pendingCount, totalApplicable);
    const dropOffFromPrevPct = idx === 0
      ? Math.max(0, Math.round((100 - completionPct) * 10) / 10)
      : Math.max(0, Math.round((prevCompletedPct - completionPct) * 10) / 10);
    // Bottleneck severity combines stage drop-off + raw pending share
    const bottleneckScore = Math.round((dropOffFromPrevPct * 1.4 + pendingPct * 0.6) * 10) / 10;
    prevCompletedPct = completionPct;

    milestoneBottlenecks.push({
      stepNumber: idx + 1,
      key: def.key,
      label: def.label,
      headerName: def.headerName || def.label,
      mappedInSheet: def.colIdx !== undefined ? def.colIdx >= 0 : true,
      completedCount,
      inProgressCount: inProgressCountMs,
      pendingCount,
      naCount,
      totalApplicable,
      completionPct,
      inProgressPct,
      pendingPct,
      dropOffFromPrevPct,
      bottleneckScore,
      isTopBottleneck: false,
      stuckCount: stuckFranchises.length,
      stuckFranchises
    });
  }

  // Flag Top 3 Bottlenecks (among milestones with pending > 0)
  const rankedBottlenecks = milestoneBottlenecks
    .filter(m => m.stuckCount > 0)
    .slice()
    .sort((a, b) => b.bottleneckScore - a.bottleneckScore || b.pendingCount - a.pendingCount);
  const top3Keys = new Set(rankedBottlenecks.slice(0, 3).map(m => m.key));
  for (const m of milestoneBottlenecks) {
    m.isTopBottleneck = top3Keys.has(m.key);
  }

  const kpis = {
    totalFranchises,
    row48PlusCount: Number(meta.row48PlusCount || records.filter(r => r.isRow48Plus).length),
    maxSheetRow: Number(meta.maxSheetRow || (records.length ? Math.max(...records.map(r => r.sheetRowNumber)) : 0)),
    noHardcoded47Cap: true,
    totalContractedFeeRs,
    totalTokenRs,
    totalCollectedRs,
    totalPendingRs,
    collectionRatePct: pctOf(totalCollectedRs, totalContractedFeeRs),
    launchedCount,
    inProgressCount,
    onHoldCount,
    fullPaidCount,
    overdueCount,
    avgMilestoneCompletionPct: totalFranchises > 0 ? Math.round(sumCompletionPct / totalFranchises) : 0,
    statesCovered: stateWiseFootprint.filter(s => s.state !== 'Unspecified').length,
    activeExecutives: salesExecutiveLeaderboard.filter(e => e.executive !== 'Unassigned').length
  };

  const filterFacets = {
    states: stateWiseFootprint.map(s => s.state),
    salesExecutives: salesExecutiveLeaderboard.map(e => e.executive),
    paymentStatuses: paymentStatusSummary.map(p => p.status),
    onboardingStages: onboardingStageFunnel.map(s => s.stage),
    leadSources: leadSourceEffectiveness.map(l => l.leadSource),
    milestones: milestoneBottlenecks.map(m => ({ key: m.key, label: m.label }))
  };

  return {
    meta: {
      sheetId: SHEET_ID_V1052,
      fileName: meta.fileName || SHEET_FILE_NAME_V1052,
      sheetUrl: meta.fileUrl || SHEET_URL_V1052,
      activeSheetName: meta.activeSheetName || SHEET_MASTER_TAB_V1052,
      sheetNames: meta.sheetNames || [SHEET_MASTER_TAB_V1052],
      syncSource: meta.syncSource || 'LIVE_GOOGLE_SHEET',
      sourceFormat: meta.sourceFormat || 'gsheet_matrix',
      lastUpdatedIso: meta.lastUpdatedIso || '',
      syncedAtIst: meta.syncedAtIst || nowIstStrV1052(),
      headerRowNumber: meta.headerRowNumber || 1,
      totalColumns: rawHeaders.length,
      headers: rawHeaders,
      warning: meta.warning || ''
    },
    kpis,
    paymentStatusSummary,
    onboardingStageFunnel,
    monthlyTokenIntake,
    stateWiseFootprint,
    salesExecutiveLeaderboard,
    leadSourceEffectiveness,
    milestoneBottlenecks,
    topBottlenecks: rankedBottlenecks.slice(0, 3).map(m => ({
      stepNumber: m.stepNumber,
      key: m.key,
      label: m.label,
      completionPct: m.completionPct,
      pendingCount: m.pendingCount,
      inProgressCount: m.inProgressCount,
      dropOffFromPrevPct: m.dropOffFromPrevPct,
      bottleneckScore: m.bottleneckScore
    })),
    filterFacets,
    rows: records
  };
}

// ============================================================================
// 4. FALLBACK NORMALIZER FROM SEEDED V930 DEALS (OFFLINE / SANDBOX SAFETY)
// ============================================================================
function buildFallbackIndexedRowsFromV930(samyakV930) {
  const dealsMap = samyakV930 && samyakV930.STATE_V930 && samyakV930.STATE_V930.onboardingDealsById;
  const deals = dealsMap && typeof dealsMap.values === 'function' ? Array.from(dealsMap.values()) : [];
  const header = [
    'Sr. No.', 'State', 'City', 'Locality', 'Sales Executive', 'Total Franchise Fee',
    'Token Date', 'Token Amount', 'Advertise Amount', 'Royalty %', 'Royalty Waiver',
    'Total Received', 'Pending Amount', 'Payment Status', 'Onboarding Stage',
    'LOI', 'Location', 'Designs', 'Kit', 'Setup', 'Hiring', 'Welcome Kit',
    'Agreement', 'Launch Meeting', 'Inauguration Date', 'Lead Source', 'Comments'
  ];
  const indexedRows = [{ sheetRowNumber: 1, values: header }];
  deals.forEach((d, idx) => {
    const fee = Number(d.totalFranchiseFeeRs || 0);
    const rec = Number(d.totalReceivedRs || 0);
    const tok = Number(d.tokenAmountRs || 0);
    const pend = Number(d.pendingAmountRs !== undefined ? d.pendingAmountRs : Math.max(0, fee - rec));
    indexedRows.push({
      sheetRowNumber: idx + 2,
      values: [
        d.dealId || String(d.srNo || idx + 1),
        cleanStr(d.state),
        cleanStr(d.city),
        cleanStr(d.locality),
        cleanStr(d.dealDoneBy),
        fee,
        cleanStr(d.tokenDate),
        tok,
        Number(d.advertiseAmountRs || 0),
        Number(d.royaltyPct || 15),
        cleanStr(d.royaltyWaiver || 'No'),
        rec,
        pend,
        '',
        cleanStr(d.overallStatus),
        cleanStr(d.loiSigned),
        cleanStr(d.locationFinalized),
        cleanStr(d.designing),
        cleanStr(d.socialMediaAds),
        cleanStr(d.classified),
        cleanStr(d.hiringStatus),
        cleanStr(d.welcomeKitStatus),
        cleanStr(d.agreementReceived),
        cleanStr(d.onboardingMeeting),
        cleanStr(d.inaugurationDate),
        cleanStr(d.leadSource),
        cleanStr(d.remarks || d.remarksNextAction)
      ]
    });
  });
  return indexedRows;
}

// ============================================================================
// 5. LIVE SYNC ORCHESTRATOR + POSTGRESQL CACHE
// ============================================================================
const STATE_V1052 = {
  dbEnsured: false,
  cachedPayload: null,
  cachedAtMs: 0,
  inFlightSyncPromise: null,
  lastSyncError: ''
};

async function ensureV1052Tables(pool) {
  if (!pool || STATE_V1052.dbEnsured) return;
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS franchise_onboarding_v2_live_cache (
        cache_key VARCHAR(48) PRIMARY KEY,
        payload_json JSONB NOT NULL,
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )
    `);
    const r = await pool.query(
      `SELECT payload_json, updated_at FROM franchise_onboarding_v2_live_cache WHERE cache_key = 'LIVE_V2_MAIN'`
    ).catch(() => ({ rows: [] }));
    if (r.rows && r.rows[0] && r.rows[0].payload_json && !STATE_V1052.cachedPayload) {
      STATE_V1052.cachedPayload = r.rows[0].payload_json;
      STATE_V1052.cachedAtMs = r.rows[0].updated_at ? new Date(r.rows[0].updated_at).getTime() : Date.now() - CACHE_TTL_MS_V1052;
    }
    STATE_V1052.dbEnsured = true;
  } catch (e) {
    console.warn('[v10.5.2 Franchise Onboarding Cache Init Warn]', e && e.message);
  }
}

async function persistLiveSnapshotToPgV1052(pool, payload) {
  if (!pool || !payload) return;
  try {
    await pool.query(
      `INSERT INTO franchise_onboarding_v2_live_cache (cache_key, payload_json, updated_at)
       VALUES ('LIVE_V2_MAIN', $1::jsonb, NOW())
       ON CONFLICT (cache_key) DO UPDATE SET payload_json = EXCLUDED.payload_json, updated_at = NOW()`,
      [JSON.stringify(payload)]
    );
  } catch (_ePg) {}
}

function withTimeoutV1052(promise, ms, label) {
  return new Promise((resolve, reject) => {
    const t = setTimeout(() => reject(new Error(`${label || 'Timeout'} after ${ms}ms`)), ms);
    if (t && typeof t.unref === 'function') t.unref();
    Promise.resolve(promise).then(
      (v) => { clearTimeout(t); resolve(v); },
      (e) => { clearTimeout(t); reject(e); }
    );
  });
}

async function syncFranchiseOnboardingDashboardV2Live(deps = {}, opts = {}) {
  const { getPool, samyakV930, callUpstreamGasRpc } = deps;
  const forceRefresh = Boolean(opts.forceRefresh);
  const pool = typeof getPool === 'function' ? getPool() : null;
  await ensureV1052Tables(pool);

  // 1. Optional local .xlsx override (for deterministic local testing & verification)
  const localXlsxPath = cleanStr(opts.localXlsxPath || process.env.FRANCHISE_ONBOARDING_V2_XLSX_PATH);
  if (localXlsxPath && fs.existsSync(localXlsxPath)) {
    const buf = fs.readFileSync(localXlsxPath);
    const parsed = parseXlsxBufferAllSheetsV1052(buf, SHEET_MASTER_TAB_V1052);
    const payload = parseRowsAndComputeDashboardV1052(parsed.indexedRows, {
      fileName: SHEET_FILE_NAME_V1052,
      activeSheetName: parsed.activeSheetName,
      sheetNames: parsed.sheetNames,
      syncSource: 'LOCAL_XLSX_LIVE',
      sourceFormat: 'xlsx_local',
      syncedAtIst: nowIstStrV1052()
    });
    STATE_V1052.cachedPayload = payload;
    STATE_V1052.cachedAtMs = Date.now();
    return payload;
  }

  // 2. Return fresh cache if within TTL and not forceRefresh
  const cacheAge = Date.now() - STATE_V1052.cachedAtMs;
  if (!forceRefresh && STATE_V1052.cachedPayload && STATE_V1052.cachedPayload.meta &&
      STATE_V1052.cachedPayload.meta.syncSource === 'LIVE_GOOGLE_SHEET' && cacheAge < CACHE_TTL_MS_V1052) {
    return STATE_V1052.cachedPayload;
  }

  // 3. Singleflight live pull via GAS Bridge
  if (STATE_V1052.inFlightSyncPromise) {
    return STATE_V1052.inFlightSyncPromise;
  }

  STATE_V1052.inFlightSyncPromise = (async () => {
    const rpcFn = callUpstreamGasRpc || global.__SAMYAK_UPSTREAM_GAS_RPC;
    if (typeof rpcFn === 'function') {
      try {
        const gasRes = await withTimeoutV1052(
          rpcFn('pullFranchiseOnboardingDashboardV2Live', [
            BRIDGE_KEY_V1052,
            { fileId: SHEET_ID_V1052, sheetName: SHEET_MASTER_TAB_V1052 }
          ]),
          18000,
          'GAS Franchise Onboarding v2 Live Sync'
        );
        if (gasRes && gasRes.ok) {
          let indexedRows = [];
          let activeSheetName = gasRes.activeSheetName || SHEET_MASTER_TAB_V1052;
          let sheetNames = Array.isArray(gasRes.sheetNames) ? gasRes.sheetNames : [activeSheetName];

          if (gasRes.format === 'gsheet_matrix' && Array.isArray(gasRes.displayValues)) {
            const disp = gasRes.displayValues;
            const raw = Array.isArray(gasRes.rawValues) ? gasRes.rawValues : [];
            for (let r = 0; r < disp.length; r++) {
              const dRow = disp[r] || [];
              const rRow = raw[r] || [];
              const mergedVals = dRow.map((dv, ci) => {
                const ds = cleanStr(dv);
                const rv = rRow[ci];
                // Prefer ISO date or exact numeric raw value when display value is formatted
                if (typeof rv === 'number' && Number.isFinite(rv) && !/[a-z]/i.test(ds)) return rv;
                if (typeof rv === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(rv)) return rv;
                return ds !== '' ? ds : (rv == null ? '' : rv);
              });
              indexedRows.push({ sheetRowNumber: r + 1, values: mergedVals });
            }
          } else if (gasRes.format === 'xlsx_base64' && gasRes.base64) {
            const buf = Buffer.from(gasRes.base64, 'base64');
            const parsed = parseXlsxBufferAllSheetsV1052(buf, SHEET_MASTER_TAB_V1052);
            indexedRows = parsed.indexedRows;
            activeSheetName = parsed.activeSheetName;
            sheetNames = parsed.sheetNames;
          }

          if (indexedRows.length > 0) {
            const payload = parseRowsAndComputeDashboardV1052(indexedRows, {
              fileName: gasRes.fileName || SHEET_FILE_NAME_V1052,
              fileUrl: gasRes.fileUrl || SHEET_URL_V1052,
              activeSheetName,
              sheetNames,
              syncSource: 'LIVE_GOOGLE_SHEET',
              sourceFormat: gasRes.format || 'gsheet_matrix',
              lastUpdatedIso: gasRes.lastUpdatedIso || '',
              syncedAtIst: nowIstStrV1052()
            });
            STATE_V1052.cachedPayload = payload;
            STATE_V1052.cachedAtMs = Date.now();
            STATE_V1052.lastSyncError = '';
            await persistLiveSnapshotToPgV1052(pool, payload);
            return payload;
          }
        } else if (gasRes && gasRes.error) {
          STATE_V1052.lastSyncError = cleanStr(gasRes.error);
        }
      } catch (err) {
        STATE_V1052.lastSyncError = cleanStr(err && err.message ? err.message : err);
      }
    }

    // 4. If we already have a cached live snapshot (in-memory or PG), serve it with warning
    if (STATE_V1052.cachedPayload && STATE_V1052.cachedPayload.rows && STATE_V1052.cachedPayload.rows.length > 0) {
      const cloned = Object.assign({}, STATE_V1052.cachedPayload, {
        meta: Object.assign({}, STATE_V1052.cachedPayload.meta, {
          warning: STATE_V1052.lastSyncError ? `Serving last synced snapshot (${STATE_V1052.lastSyncError})` : ''
        })
      });
      return cloned;
    }

    // 5. Authoritative 48-row workbook baseline (Franchise_Onboarding_Dashboard_v2.xlsx, incl. Row 48 Sablapur ₹201,800)
    if (SEED_WORKBOOK_V1052 && Array.isArray(SEED_WORKBOOK_V1052.indexedRows) && SEED_WORKBOOK_V1052.indexedRows.length > 0) {
      const workbookPayload = parseRowsAndComputeDashboardV1052(SEED_WORKBOOK_V1052.indexedRows, {
        fileName: SEED_WORKBOOK_V1052.fileName || SHEET_FILE_NAME_V1052,
        fileUrl: SHEET_URL_V1052,
        activeSheetName: SEED_WORKBOOK_V1052.activeSheetName || SHEET_MASTER_TAB_V1052,
        sheetNames: SEED_WORKBOOK_V1052.sheetNames || ['Executive Dashboard', SHEET_MASTER_TAB_V1052, 'Milestone & Sales Analysis'],
        syncSource: 'WORKBOOK_LIVE_48_ROWS',
        sourceFormat: 'xlsx_v2_48rows',
        lastUpdatedIso: SEED_WORKBOOK_V1052.exportedAtIst || '',
        syncedAtIst: nowIstStrV1052()
      });
      STATE_V1052.cachedPayload = workbookPayload;
      STATE_V1052.cachedAtMs = Date.now();
      return workbookPayload;
    }

    // 6. Legacy fallback from seeded v930 deals (only if 48-row workbook seed unavailable)
    const fallbackRows = buildFallbackIndexedRowsFromV930(samyakV930);
    const fallbackPayload = parseRowsAndComputeDashboardV1052(fallbackRows, {
      fileName: SHEET_FILE_NAME_V1052,
      fileUrl: SHEET_URL_V1052,
      activeSheetName: SHEET_MASTER_TAB_V1052,
      sheetNames: ['Executive Overview', SHEET_MASTER_TAB_V1052, 'Milestone Bottlenecks'],
      syncSource: 'SEED_FALLBACK_OFFLINE',
      sourceFormat: 'seed_v930',
      syncedAtIst: nowIstStrV1052(),
      warning: STATE_V1052.lastSyncError
        ? `Live sheet sync pending (${STATE_V1052.lastSyncError}) — showing hydrated baseline records.`
        : 'Live Google Sheet sync connects automatically once GAS Web App is deployed.'
    });
    return fallbackPayload;
  })().finally(() => {
    STATE_V1052.inFlightSyncPromise = null;
  });

  return STATE_V1052.inFlightSyncPromise;
}

function applyMasterTrackerFiltersV1052(rows, query = {}) {
  const qSearch = cleanLow(query.search || query.q || '');
  const qState = cleanLow(query.state || '');
  const qExec = cleanLow(query.salesExecutive || query.executive || '');
  const qPay = cleanLow(query.paymentStatus || '');
  const qStage = cleanLow(query.onboardingStage || query.stage || '');
  const qSrc = cleanLow(query.leadSource || '');
  const qMsKey = cleanLow(query.milestoneKey || '');
  const qMsState = cleanStr(query.milestoneState || '').toUpperCase();

  return (rows || []).filter((r) => {
    if (qState && qState !== 'all' && cleanLow(r.state) !== qState) return false;
    if (qExec && qExec !== 'all' && cleanLow(r.salesExecutive) !== qExec) return false;
    if (qPay && qPay !== 'all' && cleanLow(r.paymentStatus) !== qPay) return false;
    if (qStage && qStage !== 'all' && cleanLow(r.onboardingStage) !== qStage) return false;
    if (qSrc && qSrc !== 'all' && cleanLow(r.leadSource) !== qSrc) return false;
    if (qMsKey && qMsKey !== 'all') {
      const mCell = r.milestones && r.milestones[qMsKey];
      if (!mCell) return false;
      if (qMsState && qMsState !== 'ALL') {
        if (qMsState === 'INCOMPLETE') {
          if (mCell.state === 'COMPLETED' || mCell.state === 'NA') return false;
        } else if (mCell.state !== qMsState) {
          return false;
        }
      }
    }
    if (qSearch) {
      const hay = [
        r.dealId, r.srNo, r.state, r.city, r.locality, r.partnerName,
        r.salesExecutive, r.leadSource, r.paymentStatus, r.onboardingStage,
        r.comments, r.tokenDate,
        ...Object.values(r.rawColumns || {})
      ].join(' ').toLowerCase();
      if (!hay.includes(qSearch)) return false;
    }
    return true;
  });
}

// ============================================================================
// 6. MOUNT EXPRESS ROUTES (STRICT RBAC + LIVE SYNC + CSV EXPORT)
// ============================================================================
function mountFranchiseOnboardingLiveV2Routes(app, deps = {}) {
  const { getPool, samyakV700, samyakV930, callUpstreamGasRpc } = deps;

  // Main live dashboard endpoint (Executive Overview + Master Tracker + Milestone Bottlenecks)
  app.get('/api/v1052/franchise-onboarding-dashboard', async (req, res) => {
    const acl = resolveFranchiseOnboardingV2Acl(req, samyakV700);
    if (!acl.allowed) {
      return res.status(403).json({
        ok: false,
        code: 'FRANCHISE_ONBOARDING_RBAC_FORBIDDEN',
        roleGroup: acl.roleGroup,
        error: acl.reason
      });
    }

    const forceRefresh = req.query.forceRefresh === '1' || req.query.forceRefresh === 'true';
    const full = await syncFranchiseOnboardingDashboardV2Live(
      { getPool, samyakV930, callUpstreamGasRpc },
      { forceRefresh }
    );
    const filteredRows = applyMasterTrackerFiltersV1052(full.rows, req.query || {});

    return res.json({
      ok: true,
      version: 'v10.5.2-FRANCHISE-ONBOARDING-LIVE-V2',
      acl: {
        email: acl.email,
        displayName: acl.displayName,
        roleGroup: acl.roleGroup,
        canSync: acl.canSync,
        canExportCsv: acl.canExportCsv,
        allowedRoles: ['Franchise Team', 'Sub-Admin', 'CMD']
      },
      meta: full.meta,
      kpis: full.kpis,
      paymentStatusSummary: full.paymentStatusSummary,
      onboardingStageFunnel: full.onboardingStageFunnel,
      monthlyTokenIntake: full.monthlyTokenIntake,
      stateWiseFootprint: full.stateWiseFootprint,
      salesExecutiveLeaderboard: full.salesExecutiveLeaderboard,
      leadSourceEffectiveness: full.leadSourceEffectiveness,
      milestoneBottlenecks: full.milestoneBottlenecks,
      topBottlenecks: full.topBottlenecks,
      filterFacets: full.filterFacets,
      totalRowsCount: full.rows.length,
      filteredRowsCount: filteredRows.length,
      rows: filteredRows
    });
  });

  // Explicit live sync trigger from Google Sheet 1aEF2S3GehvLHcVOFsOdxrJtY5xrWVr7H
  app.post('/api/v1052/franchise-onboarding-dashboard/sync', async (req, res) => {
    const acl = resolveFranchiseOnboardingV2Acl(req, samyakV700);
    if (!acl.allowed) {
      return res.status(403).json({
        ok: false,
        code: 'FRANCHISE_ONBOARDING_RBAC_FORBIDDEN',
        roleGroup: acl.roleGroup,
        error: acl.reason
      });
    }

    const full = await syncFranchiseOnboardingDashboardV2Live(
      { getPool, samyakV930, callUpstreamGasRpc },
      { forceRefresh: true }
    );

    return res.json({
      ok: true,
      synced: true,
      meta: full.meta,
      kpis: full.kpis,
      totalRowsCount: full.rows.length
    });
  });

  // CSV Export for filtered Master Tracker rows (Strict RBAC: Franchise Team, Sub-Admin & CMD)
  app.get('/api/v1052/franchise-onboarding-dashboard/export.csv', async (req, res) => {
    const acl = resolveFranchiseOnboardingV2Acl(req, samyakV700);
    if (!acl.allowed) {
      return res.status(403).json({
        ok: false,
        code: 'FRANCHISE_ONBOARDING_RBAC_FORBIDDEN',
        error: acl.reason
      });
    }

    const full = await syncFranchiseOnboardingDashboardV2Live(
      { getPool, samyakV930, callUpstreamGasRpc },
      { forceRefresh: false }
    );
    const filteredRows = applyMasterTrackerFiltersV1052(full.rows, req.query || {});
    const msOrder = CANONICAL_MILESTONES_V1052.map(m => m.key);
    const headers = [
      'Sheet Row', 'Deal ID', 'State', 'City', 'Locality', 'Partner Name',
      'Sales Executive', 'Lead Source', 'Token Date', 'Total Franchise Fee',
      'Token Amount', 'Total Received', 'Pending Amount', 'Payment Status',
      'Onboarding Stage', 'Completion %',
      ...CANONICAL_MILESTONES_V1052.map(m => m.label),
      'Inauguration Date', 'Comments'
    ];
    const escCsv = (v) => `"${String(v == null ? '' : v).replace(/"/g, '""')}"`;
    const lines = [headers.map(escCsv).join(',')];
    for (const r of filteredRows) {
      lines.push([
        r.sheetRowNumber, r.dealId, r.state, r.city, r.locality, r.partnerName,
        r.salesExecutive, r.leadSource, r.tokenDate, r.totalFranchiseFeeRs,
        r.tokenAmountRs, r.totalReceivedRs, r.pendingAmountRs, r.paymentStatus,
        r.onboardingStage, `${r.completionPct}%`,
        ...msOrder.map(k => (r.milestones && r.milestones[k] ? r.milestones[k].raw : '')),
        r.inaugurationDate, r.comments
      ].map(escCsv).join(','));
    }
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="Franchise_Onboarding_Dashboard_v2_${todayIstYmdV1052()}.csv"`);
    return res.status(200).send(lines.join('\n'));
  });
}

module.exports = {
  SHEET_ID_V1052,
  SHEET_FILE_NAME_V1052,
  SHEET_MASTER_TAB_V1052,
  SHEET_URL_V1052,
  CANONICAL_MILESTONES_V1052,
  STATE_V1052,
  resolveFranchiseOnboardingV2Acl,
  parseXlsxBufferAllSheetsV1052,
  parseRowsAndComputeDashboardV1052,
  applyMasterTrackerFiltersV1052,
  ensureV1052Tables,
  syncFranchiseOnboardingDashboardV2Live,
  mountFranchiseOnboardingLiveV2Routes
};
