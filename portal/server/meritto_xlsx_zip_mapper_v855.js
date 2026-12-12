'use strict';

/**
 * ============================================================================
 * SAMYAK ONE PORTAL v8.5.5 — PURE-NODE MERITTO .XLSX / .ZIP / .CSV / .TSV PARSER
 * & 1-TO-1 COLUMN / OWNER / SOURCE / STAGE / MULTI-FILE TIMELINE MAPPER
 * ============================================================================
 * Zero external npm dependencies (uses Node built-in `zlib`).
 * Parses:
 *  1. Native Microsoft Excel `.xlsx` workbooks exported from Meritto
 *  2. Meritto emailed `.zip` archives containing `.csv`, `.tsv`, or `.xlsx`
 *  3. Standard `.csv` / `.tsv` / Excel clipboard paste
 * ============================================================================
 */

const zlib = require('zlib');

function cleanStr(v) {
  return String(v == null ? '' : v).trim();
}

function decodeXmlEntities(s) {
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

// ----------------------------------------------------------------------------
// 1. PURE-NODE PKZIP EXTRACTOR (Handles both .xlsx internals and .zip exports)
// ----------------------------------------------------------------------------
function extractZipEntriesFromBuffer(buf) {
  const entries = new Map();
  if (!Buffer.isBuffer(buf) || buf.length < 22) return entries;
  if (buf.readUInt32LE(0) !== 0x04034b50) return entries;

  // Locate End of Central Directory (EOCD: 0x06054b50)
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
      if (method === 0) {
        entries.set(entryName, rawSlice);
      } else if (method === 8) {
        entries.set(entryName, zlib.inflateRawSync(rawSlice));
      }
    } catch (_e) {
      // skip corrupt member
    }
  }
  return entries;
}

// ----------------------------------------------------------------------------
// 2. PURE-NODE .XLSX WORKBOOK PARSER (Multi-Tab + SharedStrings + Excel Dates)
// ----------------------------------------------------------------------------
function colLettersToIndex(letters) {
  let n = 0;
  for (let i = 0; i < letters.length; i++) {
    n = n * 26 + (letters.charCodeAt(i) - 64);
  }
  return n - 1;
}

function excelSerialToIsoStr(serial) {
  const num = Number(serial);
  if (!Number.isFinite(num) || num < 25000 || num > 65000) return String(serial);
  // Excel 1900 epoch (25569 = 1970-01-01)
  const utcMs = Math.round((num - 25569) * 86400 * 1000);
  const d = new Date(utcMs);
  const iso = d.toISOString();
  const hasTime = Math.abs(num - Math.floor(num)) > 0.0005;
  return hasTime ? iso.slice(0, 16).replace('T', ' ') : iso.slice(0, 10);
}

function parseXlsxEntries(entries, requestedSheetName = '') {
  // 1. Shared Strings
  const sharedStrings = [];
  const ssBuf = entries.get('xl/sharedStrings.xml');
  if (ssBuf) {
    const ssXml = ssBuf.toString('utf8');
    const siRegex = /<si\b[^>]*>([\s\S]*?)<\/si>/g;
    let m;
    while ((m = siRegex.exec(ssXml)) !== null) {
      const inner = m[1];
      const tParts = [];
      const tRegex = /<t\b[^>]*>([\s\S]*?)<\/t>/g;
      let tm;
      while ((tm = tRegex.exec(inner)) !== null) {
        tParts.push(decodeXmlEntities(tm[1]));
      }
      sharedStrings.push(tParts.join(''));
    }
  }

  // 2. Detect Date Style Indices from xl/styles.xml
  const dateStyleIndices = new Set();
  const stBuf = entries.get('xl/styles.xml');
  if (stBuf) {
    const stXml = stBuf.toString('utf8');
    const customDateFmts = new Set();
    const nfRegex = /<numFmt\b[^>]*numFmtId="(\d+)"[^>]*formatCode="([^"]*)"/g;
    let nfm;
    while ((nfm = nfRegex.exec(stXml)) !== null) {
      const id = parseInt(nfm[1], 10);
      const code = decodeXmlEntities(nfm[2]).toLowerCase().replace(/\[[^\]]*\]/g, '');
      if (/[ymd]/.test(code) && !/[#0]\.[#0]/.test(code)) customDateFmts.add(id);
    }
    const cxfMatch = stXml.match(/<cellXfs\b[^>]*>([\s\S]*?)<\/cellXfs>/);
    if (cxfMatch) {
      const xfRegex = /<xf\b([^/>]*)(?:\/>|>)/g;
      let xfm;
      let xfIdx = 0;
      while ((xfm = xfRegex.exec(cxfMatch[1])) !== null) {
        const attrs = xfm[1];
        const idM = attrs.match(/numFmtId="(\d+)"/);
        if (idM) {
          const fmtId = parseInt(idM[1], 10);
          if ((fmtId >= 14 && fmtId <= 22) || (fmtId >= 45 && fmtId <= 47) || customDateFmts.has(fmtId)) {
            dateStyleIndices.add(xfIdx);
          }
        }
        xfIdx++;
      }
    }
  }

  // 3. Workbook Sheet Names -> Targets
  const sheetList = [];
  const wbBuf = entries.get('xl/workbook.xml');
  const relBuf = entries.get('xl/_rels/workbook.xml.rels');
  const ridMap = new Map();
  if (relBuf) {
    const relXml = relBuf.toString('utf8');
    const rRegex = /<Relationship\b[^>]*>/g;
    let rm;
    while ((rm = rRegex.exec(relXml)) !== null) {
      const tag = rm[0];
      const idM = tag.match(/\bId="([^"]+)"/);
      const tgM = tag.match(/\bTarget="([^"]+)"/);
      if (idM && tgM) {
        let tgt = tgM[1].replace(/^\/+/, '');
        if (!tgt.startsWith('xl/')) tgt = 'xl/' + tgt;
        ridMap.set(idM[1], tgt);
      }
    }
  }
  if (wbBuf) {
    const wbXml = wbBuf.toString('utf8');
    const shRegex = /<sheet\b[^>]*>/g;
    let sm;
    let fallbackIdx = 1;
    while ((sm = shRegex.exec(wbXml)) !== null) {
      const tag = sm[0];
      const nmM = tag.match(/\bname="([^"]+)"/);
      const ridM = tag.match(/\br:id="([^"]+)"/);
      const sName = nmM ? decodeXmlEntities(nmM[1]) : `Sheet${fallbackIdx}`;
      const pathKey = (ridM && ridMap.get(ridM[1])) || `xl/worksheets/sheet${fallbackIdx}.xml`;
      if (entries.has(pathKey)) {
        sheetList.push({ name: sName, pathKey });
      }
      fallbackIdx++;
    }
  }
  if (sheetList.length === 0) {
    for (const k of entries.keys()) {
      if (/^xl\/worksheets\/sheet\d+\.xml$/i.test(k)) {
        sheetList.push({ name: k.replace('xl/worksheets/', '').replace('.xml', ''), pathKey: k });
      }
    }
  }
  if (sheetList.length === 0) return { sheets: [], activeSheet: '', headers: [], rows: [] };

  const chosen = (requestedSheetName && sheetList.find(s => s.name === requestedSheetName)) || sheetList[0];
  const wsXml = entries.get(chosen.pathKey).toString('utf8');

  const rawRows = [];
  const rowRegex = /<row\b[^>]*>([\s\S]*?)<\/row>/g;
  let rm;
  while ((rm = rowRegex.exec(wsXml)) !== null) {
    const rInner = rm[1];
    const rowArr = [];
    const cRegex = /<c\b([^/>]*)(?:\/>|>([\s\S]*?)<\/c>)/g;
    let cm;
    let nextCol = 0;
    while ((cm = cRegex.exec(rInner)) !== null) {
      const attrs = cm[1] || '';
      const cInner = cm[2] || '';
      const refM = attrs.match(/\br="([A-Z]+)\d+"/);
      const colIdx = refM ? colLettersToIndex(refM[1]) : nextCol;
      nextCol = colIdx + 1;
      const tM = attrs.match(/\bt="([^"]+)"/);
      const sM = attrs.match(/\bs="(\d+)"/);
      const cType = tM ? tM[1] : '';
      const styleIdx = sM ? parseInt(sM[1], 10) : -1;

      let val = '';
      if (cType === 'inlineStr') {
        const tParts = [];
        const tr = /<t\b[^>]*>([\s\S]*?)<\/t>/g;
        let tm;
        while ((tm = tr.exec(cInner)) !== null) tParts.push(decodeXmlEntities(tm[1]));
        val = tParts.join('');
      } else {
        const vM = cInner.match(/<v\b[^>]*>([\s\S]*?)<\/v>/);
        const rawV = vM ? decodeXmlEntities(vM[1]) : '';
        if (cType === 's') {
          const sIdx = parseInt(rawV, 10);
          val = Number.isFinite(sIdx) && sharedStrings[sIdx] !== undefined ? sharedStrings[sIdx] : rawV;
        } else if (cType === 'b') {
          val = rawV === '1' ? 'TRUE' : 'FALSE';
        } else if (cType === 'e') {
          val = '';
        } else if (rawV !== '' && styleIdx >= 0 && dateStyleIndices.has(styleIdx) && /^[+-]?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?$/.test(rawV)) {
          val = excelSerialToIsoStr(Number(rawV));
        } else if (/^[+-]?\d+(?:\.\d+)?[eE][+-]?\d+$/.test(rawV)) {
          const numV = Number(rawV);
          val = Number.isFinite(numV) ? String(Math.round(numV)) : rawV;
        } else if (/^\d+\.0+$/.test(rawV)) {
          val = rawV.replace(/\.0+$/, '');
        } else {
          val = rawV;
        }
      }
      rowArr[colIdx] = cleanStr(val);
    }
    if (rowArr.some(x => x && x !== '')) {
      rawRows.push(rowArr);
    }
    if (rawRows.length >= 25005) break;
  }

  return buildHeadersAndObjectsFromGrid(
    sheetList.map(s => s.name),
    chosen.name,
    rawRows
  );
}

// ----------------------------------------------------------------------------
// 3. CSV / TSV PARSER -> NORMALIZED { sheets, activeSheet, headers, rows }
// ----------------------------------------------------------------------------
function parseCsvOrTsvToGrid(text, sheetLabel = 'CSV_Export') {
  const raw = String(text || '').replace(/^\uFEFF/, '').trim();
  if (!raw) return { sheets: [sheetLabel], activeSheet: sheetLabel, headers: [], rows: [] };
  const firstLine = raw.split(/\r?\n/)[0] || '';
  const tabCnt = firstLine.split('\t').length;
  const commaCnt = firstLine.split(',').length;
  const semiCnt = firstLine.split(';').length;
  const delim = tabCnt > commaCnt && tabCnt > semiCnt ? '\t' : (semiCnt > commaCnt ? ';' : ',');

  const grid = [];
  let cur = '';
  let row = [];
  let inQuotes = false;
  for (let i = 0; i < raw.length; i++) {
    const ch = raw[i];
    if (inQuotes) {
      if (ch === '"') {
        if (raw[i + 1] === '"') { cur += '"'; i++; }
        else inQuotes = false;
      } else {
        cur += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === delim) {
      row.push(cleanStr(cur));
      cur = '';
    } else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && raw[i + 1] === '\n') i++;
      row.push(cleanStr(cur));
      if (row.some(c => c !== '')) grid.push(row);
      row = [];
      cur = '';
      if (grid.length >= 25005) break;
    } else {
      cur += ch;
    }
  }
  row.push(cleanStr(cur));
  if (row.some(c => c !== '')) grid.push(row);

  return buildHeadersAndObjectsFromGrid([sheetLabel], sheetLabel, grid);
}

function buildHeadersAndObjectsFromGrid(sheets, activeSheet, grid) {
  if (!grid || grid.length === 0) {
    return { sheets, activeSheet, headers: [], rows: [] };
  }
  // Pick the first row within top 5 rows that has >= 2 non-empty string headers
  let hdrRowIdx = 0;
  for (let i = 0; i < Math.min(5, grid.length); i++) {
    const nonEmp = (grid[i] || []).filter(c => cleanStr(c) !== '').length;
    if (nonEmp >= 3) {
      hdrRowIdx = i;
      break;
    }
  }
  const rawHdr = grid[hdrRowIdx] || [];
  const maxCols = Math.max(
    rawHdr.length,
    ...grid.slice(hdrRowIdx + 1, hdrRowIdx + 30).map(r => (r ? r.length : 0))
  );
  const headers = [];
  const seen = new Map();
  for (let c = 0; c < maxCols; c++) {
    let h = cleanStr(rawHdr[c]);
    if (!h) h = `Column_${c + 1}`;
    const cnt = seen.get(h.toLowerCase()) || 0;
    seen.set(h.toLowerCase(), cnt + 1);
    if (cnt > 0) h = `${h} (${cnt + 1})`;
    headers.push(h);
  }

  const rows = [];
  for (let r = hdrRowIdx + 1; r < grid.length; r++) {
    const arr = grid[r] || [];
    const obj = {};
    let hasVal = false;
    for (let c = 0; c < headers.length; c++) {
      const v = cleanStr(arr[c]);
      if (v !== '') {
        obj[headers[c]] = v;
        hasVal = true;
      }
    }
    if (hasVal) rows.push(obj);
  }
  return { sheets, activeSheet, headers, rows };
}

function parseMerittoUploadPayloadV855({ fileName = '', base64Data = '', csvText = '', sheetName = '' } = {}) {
  if (cleanStr(csvText)) {
    return parseCsvOrTsvToGrid(csvText, cleanStr(fileName) || 'Pasted_Data');
  }
  if (!base64Data) {
    return { sheets: [], activeSheet: '', headers: [], rows: [] };
  }
  const cleanB64 = String(base64Data).replace(/^data:[^;]+;base64,/, '').trim();
  const buf = Buffer.from(cleanB64, 'base64');

  // Check PKZIP magic (0x04034b50 -> either .xlsx OR .zip containing .csv/.xlsx!)
  if (buf.length >= 4 && buf.readUInt32LE(0) === 0x04034b50) {
    const entries = extractZipEntriesFromBuffer(buf);
    if (entries.has('xl/workbook.xml') || Array.from(entries.keys()).some(k => k.startsWith('xl/worksheets/'))) {
      return parseXlsxEntries(entries, sheetName);
    }
    // Otherwise it's a Meritto .zip export bundle containing .csv / .tsv / .xlsx files!
    const innerFiles = Array.from(entries.keys()).filter(k => /\.(csv|tsv|txt|xlsx)$/i.test(k) && !k.startsWith('__MACOSX'));
    if (innerFiles.length > 0) {
      const chosenFile = (sheetName && innerFiles.find(f => f === sheetName)) || innerFiles[0];
      const innerBuf = entries.get(chosenFile);
      if (/\.xlsx$/i.test(chosenFile)) {
        const innerEntries = extractZipEntriesFromBuffer(innerBuf);
        const parsed = parseXlsxEntries(innerEntries, '');
        return {
          sheets: innerFiles,
          activeSheet: chosenFile,
          headers: parsed.headers,
          rows: parsed.rows
        };
      }
      const parsedCsv = parseCsvOrTsvToGrid(innerBuf.toString('utf8'), chosenFile);
      return {
        sheets: innerFiles,
        activeSheet: chosenFile,
        headers: parsedCsv.headers,
        rows: parsedCsv.rows
      };
    }
  }

  // Fallback: treat buffer as UTF-8 CSV/TSV text
  return parseCsvOrTsvToGrid(buf.toString('utf8'), cleanStr(fileName) || 'Uploaded_CSV');
}

// ----------------------------------------------------------------------------
// 4. MERITTO 1-TO-1 CANONICAL FIELD CATALOG & AUTO-DETECTOR
// ----------------------------------------------------------------------------
const MERITTO_LEADS_TARGET_FIELDS_V855 = [
  { key: 'merittoLeadId', label: '🆔 Meritto Lead ID / Application No' },
  { key: 'investorName', label: '👤 Investor Full Name (or Registered Name)' },
  { key: 'firstName', label: '👤 First Name (combines with Last Name)' },
  { key: 'lastName', label: '👤 Last Name' },
  { key: 'mobile10', label: '📞 Primary Registered Mobile (10-Digit Dedup Key)' },
  { key: 'altMobile', label: '📱 Alternate / Secondary / WhatsApp Mobile' },
  { key: 'email', label: '✉️ Registered Email Address' },
  { key: 'ownerName', label: '👨‍💼 Assigned To / Lead Owner (Maps to Portal Staff)' },
  { key: 'counselledBy', label: '🎯 Lead Counselled By / Jisne Samjhaya' },
  { key: 'createdBy', label: '✍️ Lead Created By / Jo Laya' },
  { key: 'source', label: '📡 Primary Lead Source (Traffic Source — Verbatim)' },
  { key: 'secondarySource', label: '📡 Secondary Traffic Source' },
  { key: 'tertiarySource', label: '📡 Tertiary Traffic Source' },
  { key: 'medium', label: '📣 Lead Medium / Registration Medium' },
  { key: 'campaign', label: '🎯 Campaign Name / Form Name / UTM Campaign' },
  { key: 'stage', label: '🏷️ Meritto Lead Stage' },
  { key: 'subStage', label: '🔖 Meritto Lead Sub-Stage' },
  { key: 'merittoScore', label: '⭐ Meritto Lead Score / Lead Strength' },
  { key: 'verificationStatus', label: '✅ Verification Status (Verified / Unverified)' },
  { key: 'city', label: '📍 City / Target Location' },
  { key: 'state', label: '🗺️ State' },
  { key: 'locality', label: '🏘️ Locality / Area' },
  { key: 'pinCode', label: '📮 Pin Code' },
  { key: 'budgetSlab', label: '💰 Investment Budget Slab' },
  { key: 'spaceReady', label: '🏢 Premises / Space (sq.ft.) Readiness' },
  { key: 'occupation', label: '💼 Current Occupation / Business Background' },
  { key: 'howSoon', label: '⏳ How Soon / Launch Timeline' },
  { key: 'targetBranch', label: '🏫 Interested Samyak Branch / Model' },
  { key: 'leadDate', label: '📅 Registration / Lead Created Date (Timeline Start)' },
  { key: 'lastActivityDate', label: '🕒 Last Activity / Last Called Date' },
  { key: 'nextFollowUp', label: '⏰ Next Follow-Up Date' },
  { key: 'followUpStatus', label: '📌 Follow-Up Status' },
  { key: 'outboundCalls', label: '📞 Outbound Call Count' },
  { key: 'inboundCalls', label: '📲 Inbound Call Count' },
  { key: 'timelineNote', label: '📜 Counselor Note / Follow-Up Remark (Adds to 360° Timeline)' },
  { key: 'CUSTOM_MERITTO_FIELD', label: '🗂️ Keep in Meritto Custom Fields (100% Preserved in 360°)' },
  { key: 'IGNORE_COLUMN', label: '🚫 Ignore Column' }
];

const MERITTO_TIMELINE_TARGET_FIELDS_V855 = [
  { key: 'merittoLeadId', label: '🆔 Meritto Lead ID (Matches Lead)' },
  { key: 'mobile10', label: '📞 Registered Mobile (Matches Lead)' },
  { key: 'investorName', label: '👤 Investor Name (for stub if mobile is new)' },
  { key: 'eventTimestamp', label: '🕒 Activity / Call / Follow-Up Date & Time' },
  { key: 'eventType', label: '🏷️ Activity / Communication / Call Type' },
  { key: 'actorName', label: '👨‍💼 Done By / Counselor / Executive / Agent' },
  { key: 'stageAtEvent', label: '🔖 Stage / Call Status / Disposition' },
  { key: 'nextFollowUp', label: '⏰ Next Follow-Up Scheduled Date' },
  { key: 'callDuration', label: '⏱️ Talktime / Call Duration (sec)' },
  { key: 'recordingUrl', label: '🎧 Call Recording Audio URL (.mp3)' },
  { key: 'eventNote', label: '📜 Note / Follow-Up Comment / Stage Transition Detail' },
  { key: 'CUSTOM_MERITTO_FIELD', label: '🗂️ Append to Event Metadata' },
  { key: 'IGNORE_COLUMN', label: '🚫 Ignore Column' }
];

const LOW_VALUE_MERITTO_NOISE_NORM_V856 = new Set([
  'fbleadid', 'fbclid', 'gclid',
  'utmadgroupid', 'utmcampaignid', 'utmcreativeid', 'utmdevice',
  'utmkeyword', 'utmmatchtype', 'utmnetwork', 'utmplacement',
  'npfurl', 'currenturl', 'widgetname',
  'registrationdevice', 'registrationchannel', 'agentcode', 'userid',
  'forminitiatedcourse', 'applicationsubmittedcourse', 'paymentapprovedcourse',
  'registeredcountry', 'accountstatus', 'mergedlead',
  'registrationattempts', 'registrationattemptdate', 'conversionstatus',
  'emailverificationstatus'
]);

function isLowValueMerittoNoiseHeaderV856(headerRaw) {
  const n = cleanStr(headerRaw).toLowerCase().replace(/[^a-z0-9]+/g, '');
  if (!n || /^column\d+$/.test(n) || n === 'sno' || n === 'srno') return true;
  return LOW_VALUE_MERITTO_NOISE_NORM_V856.has(n);
}

function autoSuggestLeadColumnV855(headerRaw) {
  const h = cleanStr(headerRaw).toLowerCase();
  const n = h.replace(/[^a-z0-9]+/g, '');
  if (!n || /^column\d+$/.test(n) || n === 'sno' || n === 'srno') return 'IGNORE_COLUMN';
  if (LOW_VALUE_MERITTO_NOISE_NORM_V856.has(n)) return 'IGNORE_COLUMN';

  // Exact Meritto 99-Column B2B Export Priority Matches (v8.5.6)
  if (['leadid', 'npfid', 'applicationno', 'prospectid', 'merittoid'].includes(n)) return 'merittoLeadId';
  if (['firstname', 'fname'].includes(n)) return 'firstName';
  if (['lastname', 'lname'].includes(n)) return 'lastName';
  if (['registeredname', 'investorname', 'fullname', 'name', 'applicantname', 'clientname', 'nameofclient'].includes(n)) return 'investorName';
  if (['registeredmobile', 'mobilenumber', 'mobile1', 'moblie1', 'mobile', 'phonenumber', 'phone', 'primarymobile', 'number', 'without91'].includes(n)) return 'mobile10';
  if (n.includes('altmobile') || n.includes('alternatemobile') || n.includes('additionalmobile') || n.includes('mobile2') || n.includes('moblie2') || n.includes('whatsappnumber') || n.includes('secondarymobile')) return 'altMobile';
  if (['registeredemail', 'email', 'emailid', 'emailaddress'].includes(n)) return 'email';

  // Assigned To / Owner (Keep First/Previous Lead Owner in CUSTOM_MERITTO_FIELD for timeline reconstruction!)
  if (['leadowner', 'ownername', 'assignedto', 'assignedcounselor', 'counsellor', 'counselor', 'counselorname', 'leadassignedto', 'user', 'official', 'whocalled'].includes(n)) return 'ownerName';
  if (n === 'firstcounsellingwith' || n.includes('counselledby') || n.includes('jisnesamj') || n.includes('followupby') || n.includes('expertcall')) return 'counselledBy';
  if (['createdby', 'jolaya', 'by', 'calledby'].includes(n)) return 'createdBy';

  // Traffic Sources, Origin & Campaigns
  if (['primarytrafficchannel', 'primarytrafficsource', 'leadsource', 'source', 'trafficchannel', 'channel'].includes(n)) return 'source';
  if (['secondarytrafficchannel', 'secondarysource', 'secondarytrafficsource'].includes(n)) return 'secondarySource';
  if (['tertiarytrafficchannel', 'tertiarysource', 'tertiarytrafficsource'].includes(n)) return 'tertiarySource';
  if (['leadoriginprimary', 'leadmedium', 'registrationmedium', 'medium', 'utmmedium', 'via'].includes(n)) return 'medium';
  if (['primaryregistrationcampaign', 'campaign', 'campaignname', 'utmcampaign', 'formname'].includes(n)) return 'campaign';

  // Stage, Sub-Stage, Score & Verification (Keep First/Previous Lead Stage in CUSTOM_MERITTO_FIELD for timeline!)
  if (['leadstage', 'stage', 'response', 'quality', 'newresponse'].includes(n)) return 'stage';
  if (['leadsubstage', 'substage', 'leadsubstatus'].includes(n)) return 'subStage';
  if (['leadscore', 'leadstrength', 'leadstrengthpercentile', 'score'].includes(n)) return 'merittoScore';
  if (['mobileverificationstatus', 'verificationstatus', 'verified'].includes(n)) return 'verificationStatus';

  // Location & Franchise Qualification Fields
  if (['city', 'areacity', 'location', 'district'].includes(n)) return 'city';
  if (['state', 'stateorut'].includes(n)) return 'state';
  if (['locality', 'localityinthecity', 'area'].includes(n)) return 'locality';
  if (['pincode', 'pin', 'zipcode', 'postalcode'].includes(n)) return 'pinCode';
  if (n.includes('wheredoyouwanttoopen') || n.includes('interestedforbranch') || n.includes('targetbranch') || n.includes('nearestsamyakbranch')) return 'targetBranch';
  if (n.includes('budget') || n.includes('investment')) return 'budgetSlab';
  if (n.includes('space') || n.includes('sqft') || n.includes('premises')) return 'spaceReady';
  if (n.includes('occupation') || n.includes('profession') || n.includes('industry') || n.includes('background')) return 'occupation';
  if (n.includes('howsoon') || n.includes('timelinetostart')) return 'howSoon';

  // Dates (Keep Old Sheet Lead Date, First/Last Meeting Date, Re-assigned On in CUSTOM_MERITTO_FIELD for timeline!)
  if (['userregistrationdate', 'registrationdate', 'importedleaddate', 'leaddate', 'createdon', 'createdat', 'date', 'submittimeutc', 'registeredon'].includes(n)) return 'leadDate';
  if (['lastleadactivitydate', 'lastuseractivitydate', 'lastactivitydate', 'lastcalledon', 'lastcalled', 'followupdonedate', 'todaysdate', 'lastmodifieddate'].includes(n)) return 'lastActivityDate';
  if (['leadfollowupdate', 'followupdate', 'nextfollowup', 'nextcallingdate', 'nextdate'].includes(n)) return 'nextFollowUp';
  if (n.includes('followupstatus')) return 'followUpStatus';

  // Call Totals (Keep Outbound/Inbound Success/Missed & Campaign counts in CUSTOM_MERITTO_FIELD for telephony timeline!)
  if (['totaloutbound', 'outboundcalls', 'outboundcallcount'].includes(n)) return 'outboundCalls';
  if (['totalinbound', 'inboundcalls', 'inboundcallcount'].includes(n)) return 'inboundCalls';

  // All Remark / Comment / Description columns -> 360° Timeline! (Do NOT match 'notescount' or 'followupcount'!)
  if (['leadremark', 'previouscomments', 'eventremark', 'eventdescription', 'followupdescription', 'followupremark', 'leadfollowupremark', 'notedescription', 'notedesc', 'activityremark', 'callremark', 'communicationsummary'].includes(n)) return 'timelineNote';
  if ((n.includes('comment') || n.includes('remark') || n.includes('note') || n.includes('points') || /^followup\d/.test(n)) && !n.includes('count') && !n.includes('date')) {
    return 'timelineNote';
  }
  return 'CUSTOM_MERITTO_FIELD';
}

function autoSuggestTimelineColumnV855(headerRaw) {
  const h = cleanStr(headerRaw).toLowerCase();
  const n = h.replace(/[^a-z0-9]+/g, '');
  if (!n || /^column\d+$/.test(n) || n === 'sno') return 'IGNORE_COLUMN';
  if (['leadid', 'npfid', 'applicationno', 'prospectid'].includes(n)) return 'merittoLeadId';
  if (n.includes('mobile') || n.includes('phone') || n.includes('customer') || n.includes('clientnumber') || n === 'number') return 'mobile10';
  if (['registeredname', 'name', 'fullname', 'investorname', 'leadname'].includes(n)) return 'investorName';
  if (n.includes('createdon') || n.includes('activitydate') || n.includes('calldate') || n.includes('starttime') || n.includes('timestamp') || n === 'date' || n === 'datetime') return 'eventTimestamp';
  if (n.includes('activitytype') || n.includes('calltype') || n.includes('eventtype') || n.includes('communicationtype') || n === 'type' || n === 'action') return 'eventType';
  if (n.includes('doneby') || n.includes('addedby') || n.includes('createdby') || n.includes('agent') || n.includes('executive') || n.includes('counsellor') || n.includes('counselor') || n.includes('owner') || n === 'user') return 'actorName';
  if (n.includes('duration') || n.includes('talktime')) return 'callDuration';
  if (n.includes('recording') || n.includes('audiourl') || n.includes('resourceurl') || n.includes('mp3')) return 'recordingUrl';
  if (n.includes('nextfollowup') || n.includes('followupdate')) return 'nextFollowUp';
  if (n.includes('stage') || n.includes('status') || n.includes('disposition')) return 'stageAtEvent';
  if (n === 'scoredelta' || n === 'leadscoredelta' || n === 'pointsadded' || n === 'scorechange') return 'scoreDelta';
  if (n.includes('note') || n.includes('comment') || n.includes('remark') || n.includes('description') || n.includes('message') || n.includes('detail') || n.includes('activity') || n.includes('communication') || n.includes('subject')) return 'eventNote';
  return 'CUSTOM_MERITTO_FIELD';
}

module.exports = {
  extractZipEntriesFromBuffer,
  parseXlsxEntries,
  parseCsvOrTsvToGrid,
  parseMerittoUploadPayloadV855,
  MERITTO_LEADS_TARGET_FIELDS_V855,
  MERITTO_TIMELINE_TARGET_FIELDS_V855,
  LOW_VALUE_MERITTO_NOISE_NORM_V856,
  isLowValueMerittoNoiseHeaderV856,
  autoSuggestLeadColumnV855,
  autoSuggestTimelineColumnV855
};
