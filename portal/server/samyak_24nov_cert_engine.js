'use strict';
/**
 * SAMYAK 24-NOV EXACT CERTIFICATE & ISO/IEC 18004 SCANNABLE QR ENGINE (v8.5.6)
 * - Eliminates the deprecated v7.3.5 HTML overlay (.meta-top-right, .cert-subpill, .qr-verify-card)
 * - Matches 24-Nov-2026-4.pdf pixel-for-pixel across both:
 *     1. GET /api/v735/certificates/render/:id (A4 Landscape / Portrait print-exact preview)
 *     2. GET /api/v735/certificates/pdf/:id    (Binary application/pdf via pdf-lib + @pdf-lib/fontkit)
 * - Zero-dependency pure-JS ISO/IEC 18004 Reed-Solomon Level-M QR encoder (SVG + PNG via node:zlib)
 */
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

// ============================================================================
// 1. PURE-JS ISO/IEC 18004 REED-SOLOMON QR ENCODER (BYTE MODE, LEVEL M, V1..20)
// ============================================================================
const EXP_TABLE = new Array(256);
const LOG_TABLE = new Array(256);
for (let i = 0; i < 8; i++) EXP_TABLE[i] = 1 << i;
for (let i = 8; i < 256; i++) {
  EXP_TABLE[i] = EXP_TABLE[i - 4] ^ EXP_TABLE[i - 5] ^ EXP_TABLE[i - 6] ^ EXP_TABLE[i - 8];
}
for (let i = 0; i < 255; i++) LOG_TABLE[EXP_TABLE[i]] = i;

function glog(n) {
  if (n < 1) throw new Error('glog(' + n + ')');
  return LOG_TABLE[n];
}
function gexp(n) {
  while (n < 0) n += 255;
  while (n >= 256) n -= 255;
  return EXP_TABLE[n];
}

class QRPoly {
  constructor(num, shift) {
    let offset = 0;
    while (offset < num.length && num[offset] === 0) offset++;
    this.num = new Array(num.length - offset + shift);
    for (let i = 0; i < num.length - offset; i++) this.num[i] = num[i + offset];
    for (let i = num.length - offset; i < this.num.length; i++) this.num[i] = 0;
  }
  get(idx) { return this.num[idx]; }
  getLength() { return this.num.length; }
  multiply(e) {
    const num = new Array(this.getLength() + e.getLength() - 1).fill(0);
    for (let i = 0; i < this.getLength(); i++) {
      for (let j = 0; j < e.getLength(); j++) {
        if (this.get(i) !== 0 && e.get(j) !== 0) {
          num[i + j] ^= gexp(glog(this.get(i)) + glog(e.get(j)));
        }
      }
    }
    return new QRPoly(num, 0);
  }
  mod(e) {
    if (this.getLength() - e.getLength() < 0) return this;
    const ratio = glog(this.get(0)) - glog(e.get(0));
    const num = this.num.slice();
    for (let i = 0; i < e.getLength(); i++) {
      if (e.get(i) !== 0) num[i] ^= gexp(glog(e.get(i)) + ratio);
    }
    return new QRPoly(num, 0).mod(e);
  }
}

// Level M RS Block Table for Versions 1..16: flat array [count1, total1, data1, count2, total2, data2...]
const RS_BLOCKS_M = [
  null,
  [1, 26, 16],
  [1, 44, 28],
  [1, 70, 44],
  [2, 50, 32],
  [2, 67, 43],
  [4, 43, 27],
  [4, 49, 31],
  [2, 60, 38, 2, 61, 39],
  [3, 58, 36, 2, 59, 37],
  [4, 69, 43, 1, 70, 44],
  [1, 80, 50, 4, 81, 51],
  [6, 58, 36, 2, 59, 37],
  [8, 59, 37, 1, 60, 38],
  [4, 64, 40, 5, 65, 41],
  [5, 65, 41, 5, 66, 42],
  [7, 73, 45, 3, 74, 46]
];

const PATTERN_POS = [
  [],
  [6, 18], [6, 22], [6, 26], [6, 30], [6, 34],
  [6, 22, 38], [6, 24, 42], [6, 26, 46], [6, 28, 50], [6, 30, 54],
  [6, 32, 58], [6, 34, 62], [6, 26, 46, 66], [6, 26, 48, 70], [6, 26, 50, 74]
];

function getBCHDigit(d) {
  let digit = 0;
  while (d !== 0) { digit++; d >>>= 1; }
  return digit;
}
function getBCHTypeInfo(data) {
  const G15 = (1 << 10) | (1 << 8) | (1 << 5) | (1 << 4) | (1 << 2) | (1 << 1) | 1;
  const G15_MASK = (1 << 14) | (1 << 12) | (1 << 10) | (1 << 4) | (1 << 1);
  let d = data << 10;
  while (getBCHDigit(d) - getBCHDigit(G15) >= 0) {
    d ^= (G15 << (getBCHDigit(d) - getBCHDigit(G15)));
  }
  return ((data << 10) | d) ^ G15_MASK;
}
function getBCHTypeNumber(data) {
  const G18 = (1 << 12) | (1 << 11) | (1 << 10) | (1 << 9) | (1 << 8) | (1 << 5) | (1 << 2) | 1;
  let d = data << 12;
  while (getBCHDigit(d) - getBCHDigit(G18) >= 0) {
    d ^= (G18 << (getBCHDigit(d) - getBCHDigit(G18)));
  }
  return (data << 12) | d;
}
function getRSBlocksM(ver) {
  const rs = RS_BLOCKS_M[ver];
  const list = [];
  for (let i = 0; i < rs.length; i += 3) {
    const count = rs[i], totalCount = rs[i + 1], dataCount = rs[i + 2];
    for (let j = 0; j < count; j++) list.push({ totalCount, dataCount });
  }
  return list;
}
function getMaskFn(p) {
  switch (p) {
    case 0: return (i, j) => (i + j) % 2 === 0;
    case 1: return (i, j) => i % 2 === 0;
    case 2: return (i, j) => j % 3 === 0;
    case 3: return (i, j) => (i + j) % 3 === 0;
    case 4: return (i, j) => (Math.floor(i / 2) + Math.floor(j / 3)) % 2 === 0;
    case 5: return (i, j) => ((i * j) % 2 + (i * j) % 3) === 0;
    case 6: return (i, j) => (((i * j) % 2 + (i * j) % 3) % 2) === 0;
    case 7: return (i, j) => (((i * j) % 3 + (i + j) % 2) % 2) === 0;
    default: return () => false;
  }
}

function encodeQrMatrixLevelM(text) {
  const utf8 = Buffer.from(String(text || ''), 'utf8');
  let version = 1;
  for (let v = 1; v <= 16; v++) {
    const blocks = getRSBlocksM(v);
    const totalData = blocks.reduce((s, b) => s + b.dataCount, 0);
    const lenBits = v < 10 ? 8 : 16;
    if (4 + lenBits + utf8.length * 8 <= totalData * 8) {
      version = v;
      break;
    }
  }
  const rsBlocks = getRSBlocksM(version);
  const totalDataCount = rsBlocks.reduce((s, b) => s + b.dataCount, 0);
  const bitBuf = [];
  const putBits = (num, len) => {
    for (let i = 0; i < len; i++) bitBuf.push(((num >>> (len - i - 1)) & 1) === 1);
  };
  putBits(0x4, 4);
  putBits(utf8.length, version < 10 ? 8 : 16);
  for (let i = 0; i < utf8.length; i++) putBits(utf8[i], 8);
  if (bitBuf.length + 4 <= totalDataCount * 8) putBits(0, 4);
  while (bitBuf.length % 8 !== 0) bitBuf.push(false);
  while (bitBuf.length < totalDataCount * 8) {
    putBits(0xEC, 8);
    if (bitBuf.length >= totalDataCount * 8) break;
    putBits(0x11, 8);
  }
  const dataBytes = new Array(totalDataCount).fill(0);
  for (let i = 0; i < bitBuf.length; i++) {
    if (bitBuf[i]) dataBytes[i >>> 3] |= (0x80 >>> (i % 8));
  }

  let offset = 0, maxDc = 0, maxEc = 0;
  const dcdata = [], ecdata = [];
  for (const blk of rsBlocks) {
    const dcCount = blk.dataCount;
    const ecCount = blk.totalCount - dcCount;
    maxDc = Math.max(maxDc, dcCount);
    maxEc = Math.max(maxEc, ecCount);
    const dc = dataBytes.slice(offset, offset + dcCount);
    offset += dcCount;
    dcdata.push(dc);

    let rsPoly = new QRPoly([1], 0);
    for (let i = 0; i < ecCount; i++) rsPoly = rsPoly.multiply(new QRPoly([1, gexp(i)], 0));
    const modPoly = new QRPoly(dc, rsPoly.getLength() - 1).mod(rsPoly);
    const ec = new Array(ecCount).fill(0);
    for (let i = 0; i < ecCount; i++) {
      const modIdx = i + modPoly.getLength() - ecCount;
      ec[i] = modIdx >= 0 ? modPoly.get(modIdx) : 0;
    }
    ecdata.push(ec);
  }

  const codewords = [];
  for (let i = 0; i < maxDc; i++) {
    for (let r = 0; r < rsBlocks.length; r++) if (i < dcdata[r].length) codewords.push(dcdata[r][i]);
  }
  for (let i = 0; i < maxEc; i++) {
    for (let r = 0; r < rsBlocks.length; r++) if (i < ecdata[r].length) codewords.push(ecdata[r][i]);
  }

  const moduleCount = version * 4 + 17;
  const buildForMask = (test, maskPattern) => {
    const modules = Array.from({ length: moduleCount }, () => new Array(moduleCount).fill(null));
    const setupProbe = (row, col) => {
      for (let r = -1; r <= 7; r++) {
        if (row + r <= -1 || moduleCount <= row + r) continue;
        for (let c = -1; c <= 7; c++) {
          if (col + c <= -1 || moduleCount <= col + c) continue;
          if ((0 <= r && r <= 6 && (c === 0 || c === 6)) ||
              (0 <= c && c <= 6 && (r === 0 || r === 6)) ||
              (2 <= r && r <= 4 && 2 <= c && c <= 4)) {
            modules[row + r][col + c] = true;
          } else {
            modules[row + r][col + c] = false;
          }
        }
      }
    };
    setupProbe(0, 0);
    setupProbe(moduleCount - 7, 0);
    setupProbe(0, moduleCount - 7);

    const pos = PATTERN_POS[version - 1] || [];
    for (let i = 0; i < pos.length; i++) {
      for (let j = 0; j < pos.length; j++) {
        const row = pos[i], col = pos[j];
        if (modules[row][col] !== null) continue;
        for (let r = -2; r <= 2; r++) {
          for (let c = -2; c <= 2; c++) {
            modules[row + r][col + c] = (r === -2 || r === 2 || c === -2 || c === 2 || (r === 0 && c === 0));
          }
        }
      }
    }

    for (let r = 8; r < moduleCount - 8; r++) {
      if (modules[r][6] === null) modules[r][6] = (r % 2 === 0);
    }
    for (let c = 8; c < moduleCount - 8; c++) {
      if (modules[6][c] === null) modules[6][c] = (c % 2 === 0);
    }

    // Type Info (ErrorCorrectLevel M = 0)
    const typeData = (0 << 3) | maskPattern;
    const bits = getBCHTypeInfo(typeData);
    for (let i = 0; i < 15; i++) {
      const mod = (!test && ((bits >> i) & 1) === 1);
      if (i < 6) modules[i][8] = mod;
      else if (i < 8) modules[i + 1][8] = mod;
      else modules[moduleCount - 15 + i][8] = mod;
    }
    for (let i = 0; i < 15; i++) {
      const mod = (!test && ((bits >> i) & 1) === 1);
      if (i < 8) modules[8][moduleCount - i - 1] = mod;
      else if (i < 9) modules[8][15 - i] = mod;
      else modules[8][15 - i - 1] = mod;
    }
    modules[moduleCount - 8][8] = !test;

    if (version >= 7) {
      const vbits = getBCHTypeNumber(version);
      for (let i = 0; i < 18; i++) {
        const mod = (!test && ((vbits >> i) & 1) === 1);
        modules[Math.floor(i / 3)][(i % 3) + moduleCount - 11] = mod;
        modules[(i % 3) + moduleCount - 11][Math.floor(i / 3)] = mod;
      }
    }

    let inc = -1;
    let row = moduleCount - 1;
    let bitIndex = 7;
    let byteIndex = 0;
    const maskFn = getMaskFn(maskPattern);

    for (let col = moduleCount - 1; col > 0; col -= 2) {
      if (col === 6) col--;
      while (true) {
        for (let c = 0; c < 2; c++) {
          if (modules[row][col - c] === null) {
            let dark = false;
            if (byteIndex < codewords.length) {
              dark = (((codewords[byteIndex] >>> bitIndex) & 1) === 1);
            }
            if (maskFn(row, col - c)) dark = !dark;
            modules[row][col - c] = dark;
            bitIndex--;
            if (bitIndex === -1) {
              byteIndex++;
              bitIndex = 7;
            }
          }
        }
        row += inc;
        if (row < 0 || moduleCount <= row) {
          row -= inc;
          inc = -inc;
          break;
        }
      }
    }
    return modules;
  };

  const scoreLostPoint = (m) => {
    let lost = 0;
    for (let r = 0; r < moduleCount; r++) {
      for (let c = 0; c < moduleCount; c++) {
        let sameCount = 0;
        const dark = m[r][c];
        for (let dr = -1; dr <= 1; dr++) {
          if (r + dr < 0 || moduleCount <= r + dr) continue;
          for (let dc = -1; dc <= 1; dc++) {
            if (c + dc < 0 || moduleCount <= c + dc || (dr === 0 && dc === 0)) continue;
            if (dark === m[r + dr][c + dc]) sameCount++;
          }
        }
        if (sameCount > 5) lost += (3 + sameCount - 5);
      }
    }
    for (let r = 0; r < moduleCount - 1; r++) {
      for (let c = 0; c < moduleCount - 1; c++) {
        const cnt = (m[r][c] ? 1 : 0) + (m[r + 1][c] ? 1 : 0) + (m[r][c + 1] ? 1 : 0) + (m[r + 1][c + 1] ? 1 : 0);
        if (cnt === 0 || cnt === 4) lost += 3;
      }
    }
    return lost;
  };

  let bestMask = 0, minLost = 1e9;
  for (let i = 0; i < 8; i++) {
    const testMat = buildForMask(true, i);
    const lp = scoreLostPoint(testMat);
    if (lp < minLost) { minLost = lp; bestMask = i; }
  }
  return buildForMask(false, bestMask);
}

function generateScannableQrSvgV856(url, marginModules = 2) {
  const mat = encodeQrMatrixLevelM(url);
  const n = mat.length;
  const total = n + marginModules * 2;
  let d = '';
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      if (mat[r][c]) {
        d += `M${c + marginModules},${r + marginModules}h1v1h-1z`;
      }
    }
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${total} ${total}" width="100%" height="100%" shape-rendering="crispEdges" aria-label="Official Samyak QR Verification"><rect width="${total}" height="${total}" fill="#ffffff"/><path d="${d}" fill="#000000"/></svg>`;
}

// Pure-Node PNG encoder using built-in zlib (zero native dependencies!)
const CRC32_TAB = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1);
    t[n] = c >>> 0;
  }
  return t;
})();

function crc32Buf(buf) {
  let c = 0xFFFFFFFF;
  for (let i = 0; i < buf.length; i++) c = CRC32_TAB[(c ^ buf[i]) & 0xFF] ^ (c >>> 8);
  return (c ^ 0xFFFFFFFF) >>> 0;
}

function pngChunk(typeStr, dataBuf) {
  const typeBuf = Buffer.from(typeStr, 'ascii');
  const lenBuf = Buffer.alloc(4);
  lenBuf.writeUInt32BE(dataBuf.length, 0);
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32Buf(Buffer.concat([typeBuf, dataBuf])), 0);
  return Buffer.concat([lenBuf, typeBuf, dataBuf, crcBuf]);
}

function generateScannableQrPngBufferV856(url, scale = 6, marginModules = 2) {
  const mat = encodeQrMatrixLevelM(url);
  const n = mat.length;
  const total = n + marginModules * 2;
  const px = total * scale;
  // Grayscale 8-bit PNG (colorType = 0)
  const stride = 1 + px;
  const raw = Buffer.alloc(stride * px, 255);
  for (let y = 0; y < px; y++) {
    raw[y * stride] = 0; // filter byte = None
    const mr = Math.floor(y / scale) - marginModules;
    if (mr >= 0 && mr < n) {
      for (let x = 0; x < px; x++) {
        const mc = Math.floor(x / scale) - marginModules;
        if (mc >= 0 && mc < n && mat[mr][mc]) {
          raw[y * stride + 1 + x] = 0;
        }
      }
    }
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(px, 0);
  ihdr.writeUInt32BE(px, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 0; // grayscale
  ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0;
  const idat = zlib.deflateSync(raw, { level: 9 });
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    pngChunk('IHDR', ihdr),
    pngChunk('IDAT', idat),
    pngChunk('IEND', Buffer.alloc(0))
  ]);
}

// ============================================================================
// 2. DATE FORMATTER & EXACT 24-NOV-2026-4.PDF HTML + PDF-LIB RENDERERS
// ============================================================================
const MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function formatDate24NovV856(val) {
  const s = String(val == null ? '' : val).trim();
  if (!s) return '';
  if (/^\d{1,2}-[A-Za-z]{3}-\d{4}$/.test(s)) {
    const parts = s.split('-');
    return `${parseInt(parts[0], 10)}-${parts[1].charAt(0).toUpperCase() + parts[1].slice(1, 3).toLowerCase()}-${parts[2]}`;
  }
  const iso = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
  if (iso) {
    const y = parseInt(iso[1], 10);
    const m = Math.max(1, Math.min(12, parseInt(iso[2], 10))) - 1;
    const d = parseInt(iso[3], 10);
    return `${d}-${MONTHS_SHORT[m]}-${y}`;
  }
  const dmy = s.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})/);
  if (dmy) {
    const d = parseInt(dmy[1], 10);
    const m = Math.max(1, Math.min(12, parseInt(dmy[2], 10))) - 1;
    const y = parseInt(dmy[3], 10);
    return `${d}-${MONTHS_SHORT[m]}-${y}`;
  }
  const dt = new Date(s);
  if (!isNaN(dt.getTime())) {
    return `${dt.getDate()}-${MONTHS_SHORT[dt.getMonth()]}-${dt.getFullYear()}`;
  }
  return s;
}

function computeTotalDaysV856(startRaw, endRaw, fallbackDays) {
  if (fallbackDays && !isNaN(Number(fallbackDays)) && Number(fallbackDays) > 0) {
    return String(Math.round(Number(fallbackDays)));
  }
  const d1 = new Date(startRaw);
  const d2 = new Date(endRaw);
  if (!isNaN(d1.getTime()) && !isNaN(d2.getTime()) && d2 >= d1) {
    return String(Math.max(1, Math.round((d2.getTime() - d1.getTime()) / 86400000)));
  }
  return '60';
}

function escHtml(s) {
  return String(s == null ? '' : s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function renderExact24NovCertificateHtmlV856(cert, opts = {}) {
  const isIntern = false; // CMD Ruling A2 (v9.5.0): Issue ONLY Standard Course Completion Certificate
  const enrolId = String(cert.enrolmentId || '').trim();
  const studentName = String(cert.studentName || '').trim();
  const courseTitle = String(opts.officialCourseTitle || cert.officialCertCourse || cert.course || '').trim();
  const startFmt = formatDate24NovV856(cert.startDate || '2026-09-07');
  const endFmt = formatDate24NovV856(cert.endDate || '2026-12-07');
  const issueFmt = formatDate24NovV856(cert.issueDate || cert.submittedDate || '2026-12-07');
  const totalDays = computeTotalDaysV856(cert.startDate, cert.endDate, cert.totalDays);
  const refNo = String(cert.referenceName || `SMYK/INT/2026/${enrolId}`).trim();

  const verifyUrl = isIntern
    ? `https://samyakinfotech.com/verify-internship-certificate-with-id?student-id=${encodeURIComponent(enrolId)}`
    : (cert.verifyUrl || `https://samyakinfotech.com/verify-certificate-with-id?student-id=${encodeURIComponent(enrolId)}`);
  const pdfDownloadUrl = `/api/v735/certificates/pdf/${encodeURIComponent(cert.certUid || enrolId)}`;
  const qrSvg = generateScannableQrSvgV856(verifyUrl, 2);
  const isPreview = cert.stage !== 'ISSUED';
  const artworkBgPath = isIntern
    ? '/portal-cdn/v260/samyak-cert-internship-bg-official.jpg'
    : '/portal-cdn/v260/samyak-cert-course-bg-official.jpg';

  if (isIntern) {
    return `<!DOCTYPE html>
<html lang="en" data-theme="light">
<head>
<meta charset="utf-8"/>
<title>Samyak Internationally Valid Certificate — ${escHtml(studentName)} (${escHtml(enrolId)})</title>
<style>
  @page { size: A4 portrait; margin: 0; }
  * { box-sizing: border-box; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
  body { margin: 0; background: #eef2f6; font-family: 'Liberation Sans', Arial, sans-serif; color: #000000; }
  .toolbar { display: flex; justify-content: space-between; align-items: center; max-width: 794px; margin: 12px auto; padding: 10px 16px; background: #ffffff; border: 1px solid #cbd5e1; border-radius: 12px; box-shadow: 0 4px 14px rgba(15,23,42,0.06); gap: 10px; flex-wrap: wrap; }
  .btn { background: #0f766e; color: #fff; border: none; border-radius: 8px; padding: 9px 14px; font-weight: 700; cursor: pointer; text-decoration: none; font-size: 12.5px; display: inline-flex; align-items: center; gap: 6px; }
  .sheet {
    position: relative;
    width: 794px;
    height: 1123px;
    margin: 0 auto 24px;
    background-color: #ffffff;
    background-image: url('${artworkBgPath}');
    background-size: 100% 100%;
    background-repeat: no-repeat;
    box-shadow: 0 18px 44px rgba(15,23,42,0.16);
    overflow: hidden;
  }
  .watermark { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; font-size: 54px; font-weight: 900; color: rgba(217, 119, 6, 0.045); transform: rotate(-28deg); pointer-events: none; z-index: 4; }
  .intern-body { position: absolute; left: 77px; right: 77px; top: 196px; font-size: 14.6px; line-height: 1.48; text-align: justify; color: #000000; z-index: 2; }
  .ref-bar { display: flex; justify-content: space-between; font-weight: 700; margin-bottom: 18px; }
  .qr-intern { position: absolute; right: 105px; bottom: 202px; width: 115px; height: 115px; background: #ffffff; z-index: 3; }
  .id-intern { position: absolute; right: 85px; bottom: 182px; width: 155px; text-align: center; font-family: 'DejaVu Sans', Arial, sans-serif; font-size: 14px; color: #000000; z-index: 3; }
  @media print {
    body { background: #fff; }
    .toolbar { display: none !important; }
    .sheet { box-shadow: none; margin: 0; width: 210mm; height: 297mm; }
  }
</style>
</head>
<body>
  <div class="toolbar">
    <div>
      <strong>🏅 Samyak Internationally Valid Certificate</strong>
      <span style="margin-left:8px;font-size:12px;color:#475569;">Enrolment ID: <strong>${escHtml(enrolId)}</strong> · Status: <strong>${escHtml(cert.stage)}</strong></span>
    </div>
    <div style="display:flex;gap:8px;flex-wrap:wrap;">
      <a class="btn" style="background:#1d4ed8;" href="${escHtml(verifyUrl)}" target="_blank" rel="noopener">🌐 Public Employer Verification</a>
      <a class="btn" style="background:#059669;" href="${escHtml(pdfDownloadUrl)}">⬇️ Download Official PDF</a>
      <button class="btn" style="background:#334155;" onclick="window.print()">🖨️ Print A4</button>
    </div>
  </div>
  <div class="sheet">
    ${isPreview ? `<div class="watermark">SPECIMEN — PENDING 5-GATE ISSUE</div>` : ''}
    <div class="intern-body">
      <div class="ref-bar"><span>Reference No- ${escHtml(refNo)}</span><span>Date- ${escHtml(issueFmt)}</span></div>
      <div style="font-weight:700;margin-bottom:18px;text-align:left;">Subject- Internship Completion Letter</div>
      <div style="font-weight:700;margin-bottom:14px;text-align:left;">Dear ${escHtml(studentName)},</div>
      <p style="margin:0 0 14px;">Congratulations on completing your Internship of <strong>${escHtml(courseTitle)}</strong> in Samyak Computer Classes. Your dedication and hard work have been commendable. Throughout your internship, you consistently demonstrated exceptional skills, Professionalism and a strong work ethic. Your contribution to our organization have been invaluable.</p>
      <div style="font-weight:700;margin:0 0 14px;text-align:left;">
        <div>Internship details</div>
        <div>Start Date &ndash; ${escHtml(startFmt)}</div>
        <div>End Date &ndash; ${escHtml(endFmt)}</div>
        <div>Time - 10.00 am to 5.30 pm.</div>
        <div>Duration &ndash; ${escHtml(totalDays)} Days.</div>
      </div>
      <p style="margin:0 0 12px;">We appreciate your efforts in successfully completing assigned projects and tasks. Your attention to detail and high quality work have been impressive. Thank you for the positive attitude and collaboration with the team. Your ability to work with others and contribute to our success has been greatly appreciated.</p>
      <p style="margin:0 0 12px;">We are confident that you have a bright future ahead. On behalf of Samyak Computer Classes we wish you very success in future endeavors.</p>
      <p style="margin:0 0 16px;">Please feel free to reach out if you need any further assistance or if you need any documentation from our organization.</p>
      <div style="text-align:left;">Best regards,<br/><strong>HR Manager</strong></div>
    </div>
    <div class="qr-intern">${qrSvg}</div>
    <div class="id-intern">${escHtml(enrolId)}</div>
  </div>
</body>
</html>`;
  }

  return `<!DOCTYPE html>
<html lang="en" data-theme="light">
<head>
<meta charset="utf-8"/>
<title>Samyak Internationally Valid Certificate — ${escHtml(studentName)} (${escHtml(enrolId)})</title>
<style>
  @font-face {
    font-family: 'Monotype Corsiva';
    src: url('/portal-cdn/v260/Monotype-Corsiva-Bold-Italic.ttf') format('truetype');
    font-weight: bold;
    font-style: italic;
  }
  @page { size: A4 landscape; margin: 0; }
  * { box-sizing: border-box; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
  body { margin: 0; background: #eef2f6; color: #000000; }
  .toolbar { display: flex; justify-content: space-between; align-items: center; max-width: 1122px; margin: 12px auto; padding: 10px 18px; background: #ffffff; border: 1px solid #cbd5e1; border-radius: 12px; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; box-shadow: 0 4px 14px rgba(15,23,42,0.06); gap: 10px; flex-wrap: wrap; }
  .btn { background: #0f766e; color: #fff; border: none; border-radius: 8px; padding: 9px 15px; font-weight: 700; cursor: pointer; text-decoration: none; font-size: 12.5px; display: inline-flex; align-items: center; gap: 6px; }
  .sheet {
    position: relative;
    width: 1122.5px;
    height: 793.7px;
    margin: 0 auto 24px;
    background-color: #ffffff;
    background-image: url('${artworkBgPath}');
    background-size: 100% 100%;
    background-position: center;
    background-repeat: no-repeat;
    box-shadow: 0 18px 44px rgba(15,23,42,0.16);
    overflow: hidden;
  }
  .watermark { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; font-size: 64px; font-weight: 900; color: rgba(217, 119, 6, 0.045); transform: rotate(-18deg); pointer-events: none; font-family: sans-serif; letter-spacing: 5px; z-index: 4; }
  .award-24nov {
    position: absolute;
    left: 0;
    right: 0;
    top: 38.78%;
    text-align: center;
    font-family: 'Liberation Sans', Arial, Helvetica, sans-serif;
    font-size: 21pt;
    font-weight: 400;
    color: #000000;
    line-height: 1;
    z-index: 2;
  }
  .name-24nov {
    position: absolute;
    left: 7%;
    right: 7%;
    top: 44.75%;
    text-align: center;
    font-family: 'Monotype Corsiva', 'Corsiva', 'Georgia', serif;
    font-size: 26pt;
    font-weight: bold;
    font-style: italic;
    color: #000000;
    line-height: 1.05;
    z-index: 2;
  }
  .body-24nov {
    position: absolute;
    left: 9.85%;
    width: 81.23%;
    top: 50.28%;
    text-align: justify;
    font-family: 'Liberation Serif', 'Times New Roman', Times, serif;
    font-size: 18pt;
    font-weight: 400;
    line-height: 1.322;
    color: #000000;
    z-index: 2;
  }
  .qr-24nov {
    position: absolute;
    left: 14.71%;
    top: 62.66%;
    width: 10.245%;
    height: 14.488%;
    background: #ffffff;
    z-index: 3;
  }
  .id-24nov {
    position: absolute;
    left: 11.83%;
    width: 16.0%;
    top: 77.65%;
    text-align: center;
    font-family: 'DejaVu Sans', Arial, sans-serif;
    font-size: 14pt;
    font-weight: 400;
    color: #000000;
    line-height: 1;
    z-index: 3;
  }
  @media print {
    body { background: #fff; }
    .toolbar { display: none !important; }
    .sheet { box-shadow: none; margin: 0; width: 297mm; height: 210mm; }
  }
</style>
</head>
<body>
  <div class="toolbar">
    <div>
      <strong>🏅 Samyak Internationally Valid Certificate</strong>
      <span style="margin-left:10px;font-size:12.5px;color:#475569;">Official 24-Nov Design · Enrolment ID: <strong>${escHtml(enrolId)}</strong> · Status: <strong>${escHtml(cert.stage)}</strong></span>
    </div>
    <div style="display:flex;gap:8px;flex-wrap:wrap;">
      <a class="btn" style="background:#1d4ed8;" href="${escHtml(verifyUrl)}" target="_blank" rel="noopener">🌐 Public Employer Verification</a>
      <a class="btn" style="background:#059669;" href="${escHtml(pdfDownloadUrl)}">⬇️ Download Official A4 PDF</a>
      <button class="btn" style="background:#334155;" onclick="window.print()">🖨️ Print A4</button>
    </div>
  </div>
  <div class="sheet">
    ${isPreview ? `<div class="watermark">SPECIMEN — PENDING 5-GATE ISSUE</div>` : ''}
    <div class="award-24nov">is hereby awarded to</div>
    <div class="name-24nov">${escHtml(studentName)}</div>
    <div class="body-24nov">on the successful completion of Live Project Based Internship cum Training in &nbsp;<strong>${escHtml(courseTitle)}</strong>&nbsp; organised by Samyak IT Solutions Pvt Ltd from ${escHtml(startFmt)} &nbsp;to ${escHtml(endFmt)} with Grade A+.</div>
    <div class="qr-24nov">${qrSvg}</div>
    <div class="id-24nov">${escHtml(enrolId)}</div>
  </div>
</body>
</html>`;
}

// Lazy-loaded font & artwork cache for binary PDF generation
let _pdfAssetsCache = null;
function loadPdfAssets() {
  if (_pdfAssetsCache) return _pdfAssetsCache;
  const assetsDir = path.join(__dirname, 'assets');
  const pubDir = path.join(__dirname, '..', 'public', 'portal-cdn', 'v260');
  const readFirst = (cands) => {
    for (const p of cands) {
      if (fs.existsSync(p)) return fs.readFileSync(p);
    }
    return null;
  };
  _pdfAssetsCache = {
    corsiva: readFirst([path.join(assetsDir, 'Monotype-Corsiva-Bold-Italic.ttf'), path.join(pubDir, 'Monotype-Corsiva-Bold-Italic.ttf')]),
    sansReg: readFirst([path.join(assetsDir, 'LiberationSans-Regular.ttf')]),
    sansBold: readFirst([path.join(assetsDir, 'LiberationSans-Bold.ttf')]),
    serifReg: readFirst([path.join(assetsDir, 'LiberationSerif-Regular.ttf')]),
    serifBold: readFirst([path.join(assetsDir, 'LiberationSerif-Bold.ttf')]),
    dejavu: readFirst([path.join(assetsDir, 'DejaVuSans.ttf')]),
    courseBgJpg: readFirst([path.join(pubDir, 'samyak-cert-course-bg-official.jpg')]),
    internBgJpg: readFirst([path.join(pubDir, 'samyak-cert-course-bg-official.jpg')])
  };
  return _pdfAssetsCache;
}

// Word-level justified multi-run layout engine for pdf-lib (matches 24-Nov-2026-4.pdf line breaks & bold course span!)
function drawJustifiedRunsPdfLib(page, tokens, xLeft, yFirstBaseline, maxWidth, lineHeight, fontSize, rgbBlack) {
  const lines = [];
  let curLine = [];
  let curWordsW = 0;
  const spaceW = tokens[0].font.widthOfTextAtSize(' ', fontSize);

  for (const tok of tokens) {
    const w = tok.font.widthOfTextAtSize(tok.text, fontSize);
    const gaps = curLine.length > 0 ? curLine.length * spaceW : 0;
    if (curLine.length > 0 && (curWordsW + gaps + w) > maxWidth) {
      lines.push({ items: curLine, wordsW: curWordsW });
      curLine = [{ ...tok, width: w }];
      curWordsW = w;
    } else {
      curLine.push({ ...tok, width: w });
      curWordsW += w;
    }
  }
  if (curLine.length > 0) lines.push({ items: curLine, wordsW: curWordsW });

  for (let li = 0; li < lines.length; li++) {
    const ln = lines[li];
    const isLast = (li === lines.length - 1);
    const gapCount = Math.max(1, ln.items.length - 1);
    const gapW = (!isLast && ln.items.length > 1)
      ? Math.min(spaceW * 3.2, (maxWidth - ln.wordsW) / gapCount)
      : spaceW;
    let x = xLeft;
    const y = yFirstBaseline - li * lineHeight;
    for (let wi = 0; wi < ln.items.length; wi++) {
      const it = ln.items[wi];
      page.drawText(it.text, { x, y, size: fontSize, font: it.font, color: rgbBlack });
      x += it.width + gapW;
    }
  }
  return lines.length;
}

async function renderExact24NovCertificatePdfBufferV856(cert, opts = {}) {
  const { PDFDocument, StandardFonts, rgb } = require('pdf-lib');
  let fontkit = null;
  try { fontkit = require('@pdf-lib/fontkit'); } catch (_eFk) {}

  const assets = loadPdfAssets();
  const isIntern = false; // CMD Ruling A2 (v9.5.0): Issue ONLY Standard Course Completion Certificate
  const enrolId = String(cert.enrolmentId || '').trim();
  const studentName = String(cert.studentName || '').trim();
  const courseTitle = String(opts.officialCourseTitle || cert.officialCertCourse || cert.course || '').trim();
  const startFmt = formatDate24NovV856(cert.startDate || '2026-09-07');
  const endFmt = formatDate24NovV856(cert.endDate || '2026-12-07');
  const issueFmt = formatDate24NovV856(cert.issueDate || cert.submittedDate || '2026-12-07');
  const totalDays = computeTotalDaysV856(cert.startDate, cert.endDate, cert.totalDays);
  const refNo = String(cert.referenceName || `SMYK/INT/2026/${enrolId}`).trim();
  const verifyUrl = isIntern
    ? `https://samyakinfotech.com/verify-internship-certificate-with-id?student-id=${encodeURIComponent(enrolId)}`
    : (cert.verifyUrl || `https://samyakinfotech.com/verify-certificate-with-id?student-id=${encodeURIComponent(enrolId)}`);

  const pdfDoc = await PDFDocument.create();
  if (fontkit) pdfDoc.registerFontkit(fontkit);

  const fSans = (fontkit && assets.sansReg) ? await pdfDoc.embedFont(assets.sansReg) : await pdfDoc.embedFont(StandardFonts.Helvetica);
  const fSansBold = (fontkit && assets.sansBold) ? await pdfDoc.embedFont(assets.sansBold) : await pdfDoc.embedFont(StandardFonts.HelveticaBold);
  const fCorsiva = (fontkit && assets.corsiva) ? await pdfDoc.embedFont(assets.corsiva) : await pdfDoc.embedFont(StandardFonts.TimesRomanBoldItalic);
  const fSerif = (fontkit && assets.serifReg) ? await pdfDoc.embedFont(assets.serifReg) : await pdfDoc.embedFont(StandardFonts.TimesRoman);
  const fSerifBold = (fontkit && assets.serifBold) ? await pdfDoc.embedFont(assets.serifBold) : await pdfDoc.embedFont(StandardFonts.TimesRomanBold);
  const fDejaVu = (fontkit && assets.dejavu) ? await pdfDoc.embedFont(assets.dejavu) : fSans;

  const qrPngBuf = generateScannableQrPngBufferV856(verifyUrl, 6, 2);
  const qrImg = await pdfDoc.embedPng(qrPngBuf);
  const black = rgb(0, 0, 0);

  if (isIntern) {
    const W = 595.3039, H = 841.8898;
    const page = pdfDoc.addPage([W, H]);
    if (assets.internBgJpg) {
      const bgImg = await pdfDoc.embedJpg(assets.internBgJpg);
      page.drawImage(bgImg, { x: 0, y: 0, width: W, height: H });
    }
    const leftX = 58.0, rightX = W - 58.0, boxW = rightX - leftX;
    let y = H - 155.0;
    page.drawText(`Reference No- ${refNo}`, { x: leftX, y, size: 11, font: fSansBold, color: black });
    const dtTxt = `Date- ${issueFmt}`;
    page.drawText(dtTxt, { x: rightX - fSansBold.widthOfTextAtSize(dtTxt, 11), y, size: 11, font: fSansBold, color: black });
    y -= 26.0;
    page.drawText('Subject- Internship Completion Letter', { x: leftX, y, size: 11, font: fSansBold, color: black });
    y -= 26.0;
    page.drawText(`Dear ${studentName},`, { x: leftX, y, size: 11, font: fSansBold, color: black });
    y -= 24.0;

    const p1Tokens = [
      ...'Congratulations on completing your Internship of'.split(/\s+/).map(t => ({ text: t, font: fSans })),
      ...courseTitle.split(/\s+/).filter(Boolean).map(t => ({ text: t, font: fSansBold })),
      ...'in Samyak Computer Classes. Your dedication and hard work have been commendable. Throughout your internship, you consistently demonstrated exceptional skills, Professionalism and a strong work ethic. Your contribution to our organization have been invaluable.'.split(/\s+/).map(t => ({ text: t, font: fSans }))
    ];
    const l1 = drawJustifiedRunsPdfLib(page, p1Tokens, leftX, y, boxW, 16.2, 11.0, black);
    y -= l1 * 16.2 + 12.0;

    for (const dLine of [
      'Internship details',
      `Start Date - ${startFmt}`,
      `End Date - ${endFmt}`,
      'Time - 10.00 am to 5.30 pm.',
      `Duration - ${totalDays} Days.`
    ]) {
      page.drawText(dLine, { x: leftX, y, size: 11, font: fSansBold, color: black });
      y -= 16.2;
    }
    y -= 10.0;

    for (const paraStr of [
      'We appreciate your efforts in successfully completing assigned projects and tasks. Your attention to detail and high quality work have been impressive. Thank you for the positive attitude and collaboration with the team. Your ability to work with others and contribute to our success has been greatly appreciated.',
      'We are confident that you have a bright future ahead. On behalf of Samyak Computer Classes we wish you very success in future endeavors.',
      'Please feel free to reach out if you need any further assistance or if you need any documentation from our organization.'
    ]) {
      const toks = paraStr.split(/\s+/).map(t => ({ text: t, font: fSans }));
      const lc = drawJustifiedRunsPdfLib(page, toks, leftX, y, boxW, 16.2, 11.0, black);
      y -= lc * 16.2 + 10.0;
    }
    y -= 4.0;
    page.drawText('Best regards,', { x: leftX, y, size: 11, font: fSans, color: black });
    y -= 18.0;
    page.drawText('HR Manager', { x: leftX, y, size: 11, font: fSansBold, color: black });

    const qrX = W - 165.0, qrY = 152.0;
    page.drawImage(qrImg, { x: qrX, y: qrY, width: 86.25, height: 86.25 });
    const idW = fDejaVu.widthOfTextAtSize(enrolId, 10.5);
    page.drawText(enrolId, { x: qrX + 43.125 - idW / 2, y: qrY - 13.5, size: 10.5, font: fDejaVu, color: black });
  } else {
    const W = 841.8898, H = 595.3039;
    const page = pdfDoc.addPage([W, H]);
    if (assets.courseBgJpg) {
      const bgImg = await pdfDoc.embedJpg(assets.courseBgJpg);
      page.drawImage(bgImg, { x: 0, y: 0, width: W, height: H });
    }

    const awardTxt = 'is hereby awarded to';
    const awardW = fSans.widthOfTextAtSize(awardTxt, 21.0);
    page.drawText(awardTxt, { x: 424.87 - awardW / 2, y: H - 247.55, size: 21.0, font: fSans, color: black });

    let nameSize = 26.0;
    while (nameSize > 19.0 && fCorsiva.widthOfTextAtSize(studentName, nameSize) > 660.0) nameSize -= 1.0;
    const nameW = fCorsiva.widthOfTextAtSize(studentName, nameSize);
    page.drawText(studentName, { x: 424.81 - nameW / 2, y: H - 286.85, size: nameSize, font: fCorsiva, color: black });

    const bodyTokens = [
      ...'on the successful completion of Live Project Based Internship cum Training in'.split(/\s+/).map(t => ({ text: t, font: fSerif })),
      ...courseTitle.split(/\s+/).filter(Boolean).map(t => ({ text: t, font: fSerifBold })),
      ...`organised by Samyak IT Solutions Pvt Ltd from ${startFmt} to ${endFmt} with Grade A+.`.split(/\s+/).map(t => ({ text: t, font: fSerif }))
    ];
    drawJustifiedRunsPdfLib(page, bodyTokens, 82.95, H - 313.2, 683.84, 23.80, 18.0, black);

    page.drawImage(qrImg, { x: 123.85, y: 136.053, width: 86.25, height: 86.25 });
    const idW = fDejaVu.widthOfTextAtSize(enrolId, 14.0);
    page.drawText(enrolId, { x: 166.97 - idW / 2, y: H - 473.30, size: 14.0, font: fDejaVu, color: black });
  }

  const pdfBytes = await pdfDoc.save();
  return Buffer.from(pdfBytes);
}

// Native dual-sync target: Website Certification (1gBBrYmWpsawh0LR7oChn9q3XebEZfOy7lSXrLvbRBak)
const WEBSITE_CERT_SHEET_ID_24NOV = '1gBBrYmWpsawh0LR7oChn9q3XebEZfOy7lSXrLvbRBak';
module.exports = {
  WEBSITE_CERT_SHEET_ID_24NOV,
  encodeQrMatrixLevelM,
  generateScannableQrSvgV856,
  generateScannableQrPngBufferV856,
  formatDate24NovV856,
  renderExact24NovCertificateHtmlV856,
  renderExact24NovCertificatePdfBufferV856
};
