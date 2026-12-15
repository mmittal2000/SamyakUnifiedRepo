'use strict';
/**
 * v12.1.45 Samyak Pulse — document helper (no new dependencies).
 *  • Minimal ZIP writer (STORE) / reader (STORE + DEFLATE via zlib) → .xlsx export / import
 *  • CSV with spreadsheet formula-injection protection
 *  • Printable PDF tables, salary slip PDF and the 1-page Rakesh role guide PDF (pdf-lib)
 */
const zlib = require('zlib');

// ---------------------------------------------------------------------------
// CRC32 + ZIP
// ---------------------------------------------------------------------------
const CRC_TABLE = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1);
    t[n] = c >>> 0;
  }
  return t;
})();
function crc32(buf) {
  let c = 0xFFFFFFFF;
  for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 0xFF] ^ (c >>> 8);
  return (c ^ 0xFFFFFFFF) >>> 0;
}

function zipStore(entries) {
  const locals = [];
  const centrals = [];
  let offset = 0;
  for (const e of entries) {
    const name = Buffer.from(e.name, 'utf8');
    const data = Buffer.isBuffer(e.data) ? e.data : Buffer.from(String(e.data), 'utf8');
    const crc = crc32(data);
    const lh = Buffer.alloc(30);
    lh.writeUInt32LE(0x04034b50, 0); lh.writeUInt16LE(20, 4); lh.writeUInt16LE(0x0800, 6); lh.writeUInt16LE(0, 8);
    lh.writeUInt16LE(0, 10); lh.writeUInt16LE(0x21, 12); lh.writeUInt32LE(crc, 14);
    lh.writeUInt32LE(data.length, 18); lh.writeUInt32LE(data.length, 22); lh.writeUInt16LE(name.length, 26); lh.writeUInt16LE(0, 28);
    locals.push(lh, name, data);
    const ch = Buffer.alloc(46);
    ch.writeUInt32LE(0x02014b50, 0); ch.writeUInt16LE(20, 4); ch.writeUInt16LE(20, 6); ch.writeUInt16LE(0x0800, 8);
    ch.writeUInt16LE(0, 10); ch.writeUInt16LE(0, 12); ch.writeUInt16LE(0x21, 14); ch.writeUInt32LE(crc, 16);
    ch.writeUInt32LE(data.length, 20); ch.writeUInt32LE(data.length, 24); ch.writeUInt16LE(name.length, 28);
    ch.writeUInt16LE(0, 30); ch.writeUInt16LE(0, 32); ch.writeUInt16LE(0, 34); ch.writeUInt16LE(0, 36); ch.writeUInt32LE(0, 38);
    ch.writeUInt32LE(offset, 42);
    centrals.push(ch, name);
    offset += 30 + name.length + data.length;
  }
  const cd = Buffer.concat(centrals);
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0); end.writeUInt16LE(0, 4); end.writeUInt16LE(0, 6);
  end.writeUInt16LE(entries.length, 8); end.writeUInt16LE(entries.length, 10);
  end.writeUInt32LE(cd.length, 12); end.writeUInt32LE(offset, 16); end.writeUInt16LE(0, 20);
  return Buffer.concat([...locals, cd, end]);
}

function unzip(buf, maxTotal = 40 * 1024 * 1024) {
  const out = new Map();
  let eocd = -1;
  for (let i = buf.length - 22; i >= Math.max(0, buf.length - 65557); i--) {
    if (buf.readUInt32LE(i) === 0x06054b50) { eocd = i; break; }
  }
  if (eocd < 0) throw new Error('NOT_A_ZIP');
  const count = buf.readUInt16LE(eocd + 10);
  let p = buf.readUInt32LE(eocd + 16);
  let total = 0;
  for (let n = 0; n < count; n++) {
    if (buf.readUInt32LE(p) !== 0x02014b50) throw new Error('BAD_ZIP_DIRECTORY');
    const method = buf.readUInt16LE(p + 10);
    const csize = buf.readUInt32LE(p + 20);
    const usize = buf.readUInt32LE(p + 24);
    const nlen = buf.readUInt16LE(p + 28);
    const xlen = buf.readUInt16LE(p + 30);
    const clen = buf.readUInt16LE(p + 32);
    const lho = buf.readUInt32LE(p + 42);
    const name = buf.slice(p + 46, p + 46 + nlen).toString('utf8');
    p += 46 + nlen + xlen + clen;
    if (buf.readUInt32LE(lho) !== 0x04034b50) throw new Error('BAD_ZIP_ENTRY');
    const start = lho + 30 + buf.readUInt16LE(lho + 26) + buf.readUInt16LE(lho + 28);
    const raw = buf.slice(start, start + csize);
    total += usize;
    if (total > maxTotal) throw new Error('ZIP_TOO_LARGE');
    if (method === 0) out.set(name, raw);
    else if (method === 8) out.set(name, zlib.inflateRawSync(raw, { maxOutputLength: maxTotal }));
  }
  return out;
}

// ---------------------------------------------------------------------------
// XLSX
// ---------------------------------------------------------------------------
function xmlEsc(v) {
  return String(v == null ? '' : v).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]))
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '');
}
function xmlUnesc(v) {
  return String(v || '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'")
    .replace(/&#(\d+);/g, (_m, d) => String.fromCharCode(Number(d))).replace(/&amp;/g, '&');
}
function colName(i) {
  let s = '';
  let n = i + 1;
  while (n > 0) { const m = (n - 1) % 26; s = String.fromCharCode(65 + m) + s; n = Math.floor((n - 1) / 26); }
  return s;
}
function colIndex(ref) {
  const letters = String(ref).replace(/[0-9]/g, '');
  let n = 0;
  for (const ch of letters) n = n * 26 + (ch.charCodeAt(0) - 64);
  return n - 1;
}

/** columns: [{key,label}], rows: [{...}] → .xlsx Buffer (first row bold, frozen). */
function buildXlsx(sheetName, columns, rows) {
  const name = String(sheetName || 'Report').replace(/[\\/?*[\]:]/g, ' ').slice(0, 31) || 'Report';
  const cell = (r, c, v, style) => {
    const ref = `${colName(c)}${r}`;
    const s = style ? ' s="1"' : '';
    if (typeof v === 'number' && Number.isFinite(v)) return `<c r="${ref}"${s}><v>${v}</v></c>`;
    if (typeof v === 'boolean') return `<c r="${ref}" t="b"${s}><v>${v ? 1 : 0}</v></c>`;
    return `<c r="${ref}" t="inlineStr"${s}><is><t xml:space="preserve">${xmlEsc(v)}</t></is></c>`;
  };
  const lines = [`<row r="1">${columns.map((c, i) => cell(1, i, c.label || c.key, true)).join('')}</row>`];
  rows.forEach((row, ri) => {
    lines.push(`<row r="${ri + 2}">${columns.map((c, i) => cell(ri + 2, i, row[c.key] == null ? '' : row[c.key], false)).join('')}</row>`);
  });
  const widths = columns.map((c, i) => {
    const longest = Math.max(String(c.label || c.key).length, ...rows.slice(0, 500).map((r) => String(r[c.key] == null ? '' : r[c.key]).length));
    return `<col min="${i + 1}" max="${i + 1}" width="${Math.min(60, Math.max(8, longest + 2))}" customWidth="1"/>`;
  }).join('');
  const sheet = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><cols>${widths}</cols><sheetData>${lines.join('')}</sheetData></worksheet>`;
  return zipStore([
    { name: '[Content_Types].xml', data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>' },
    { name: '_rels/.rels', data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>' },
    { name: 'xl/workbook.xml', data: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="${xmlEsc(name)}" sheetId="1" r:id="rId1"/></sheets></workbook>` },
    { name: 'xl/_rels/workbook.xml.rels', data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>' },
    { name: 'xl/styles.xml', data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font></fonts><fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills><borders count="1"><border/></borders><cellStyleXfs count="1"><xf/></cellStyleXfs><cellXfs count="2"><xf fontId="0"/><xf fontId="1" applyFont="1"/></cellXfs></styleSheet>' },
    { name: 'xl/worksheets/sheet1.xml', data: sheet }
  ]);
}

/** .xlsx Buffer → array of rows (array of cell strings/numbers) from the first sheet. */
function readXlsxRows(buf, maxRows = 5000) {
  const files = unzip(buf);
  const shared = [];
  const ss = files.get('xl/sharedStrings.xml');
  if (ss) {
    const xml = ss.toString('utf8');
    for (const m of xml.matchAll(/<si>([\s\S]*?)<\/si>/g)) {
      shared.push(Array.from(m[1].matchAll(/<t[^>]*>([\s\S]*?)<\/t>/g)).map((t) => xmlUnesc(t[1])).join(''));
    }
  }
  let sheetPath = 'xl/worksheets/sheet1.xml';
  const wb = files.get('xl/workbook.xml');
  const rels = files.get('xl/_rels/workbook.xml.rels');
  if (wb && rels) {
    const rid = (wb.toString('utf8').match(/<sheet [^>]*r:id="([^"]+)"/) || [])[1];
    const target = rid && (rels.toString('utf8').match(new RegExp(`Id="${rid}"[^>]*Target="([^"]+)"`)) ||
      rels.toString('utf8').match(new RegExp(`Target="([^"]+)"[^>]*Id="${rid}"`)) || [])[1];
    if (target) sheetPath = target.startsWith('/') ? target.slice(1) : `xl/${target.replace(/^\.\//, '')}`;
  }
  const sheet = files.get(sheetPath);
  if (!sheet) throw new Error('NO_SHEET');
  const xml = sheet.toString('utf8');
  const rows = [];
  for (const rm of xml.matchAll(/<row\b[^>]*>([\s\S]*?)<\/row>/g)) {
    if (rows.length >= maxRows) break;
    const row = [];
    for (const cm of rm[1].matchAll(/<c\b([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g)) {
      const attrs = cm[1];
      const ref = (attrs.match(/r="([A-Z]+)\d+"/) || [])[1];
      const t = (attrs.match(/t="([^"]+)"/) || [])[1] || 'n';
      const inner = cm[2] || '';
      let v = '';
      if (t === 's') v = shared[Number((inner.match(/<v>([\s\S]*?)<\/v>/) || [])[1])] || '';
      else if (t === 'inlineStr') v = Array.from(inner.matchAll(/<t[^>]*>([\s\S]*?)<\/t>/g)).map((x) => xmlUnesc(x[1])).join('');
      else {
        const raw = xmlUnesc((inner.match(/<v>([\s\S]*?)<\/v>/) || [])[1] || '');
        v = t === 'n' && raw !== '' && Number.isFinite(Number(raw)) ? Number(raw) : raw;
      }
      const idx = ref ? colIndex(ref) : row.length;
      while (row.length < idx) row.push('');
      row[idx] = v;
    }
    rows.push(row);
  }
  return rows;
}

// ---------------------------------------------------------------------------
// CSV
// ---------------------------------------------------------------------------
function csvSafe(v) {
  let s = v == null ? '' : String(v);
  if (/^[=+\-@\t\r]/.test(s) && !/^-?\d+(\.\d+)?$/.test(s)) s = `'${s}`; // spreadsheet formula injection guard
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}
function buildCsv(columns, rows) {
  return '﻿' + [columns.map((c) => csvSafe(c.label || c.key)).join(','), ...rows.map((r) => columns.map((c) => csvSafe(r[c.key])).join(','))].join('\r\n');
}
function parseCsvRows(text, maxRows = 5000) {
  const rows = [];
  let row = []; let cur = ''; let q = false;
  const s = String(text || '').replace(/^﻿/, '');
  for (let i = 0; i < s.length; i++) {
    const ch = s[i];
    if (q) {
      if (ch === '"' && s[i + 1] === '"') { cur += '"'; i++; } else if (ch === '"') q = false; else cur += ch;
    } else if (ch === '"') q = true;
    else if (ch === ',') { row.push(cur); cur = ''; } else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && s[i + 1] === '\n') i++;
      row.push(cur); rows.push(row); row = []; cur = '';
      if (rows.length >= maxRows) return rows;
    } else cur += ch;
  }
  if (cur !== '' || row.length) { row.push(cur); rows.push(row); }
  return rows;
}

// ---------------------------------------------------------------------------
// PDF (pdf-lib, standard fonts → WinAnsi-safe text)
// ---------------------------------------------------------------------------
function pdfText(v) {
  return String(v == null ? '' : v).replace(/₹/g, 'Rs ').replace(/[–—]/g, '-').replace(/[“”]/g, '"').replace(/[‘’]/g, "'")
    .replace(/[^\x20-\x7E\xA0-\xFF]/g, '?');
}
function fitText(font, size, text, maxW) {
  let t = pdfText(text);
  if (font.widthOfTextAtSize(t, size) <= maxW) return t;
  while (t.length > 1 && font.widthOfTextAtSize(`${t}…`.replace('…', '..'), size) > maxW) t = t.slice(0, -1);
  return `${t}..`;
}

async function buildTablePdf({ title, subtitle, columns, rows, generatedAtIst, footerNote }) {
  const { PDFDocument, StandardFonts, rgb } = require('pdf-lib');
  const doc = await PDFDocument.create();
  doc.setTitle(pdfText(title));
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const bold = await doc.embedFont(StandardFonts.HelveticaBold);
  const W = 842; const H = 595; const M = 28; const size = 7.5; const rowH = 12;
  const usable = W - 2 * M;
  const weights = columns.map((c) => c.width || Math.min(30, Math.max(6, String(c.label || c.key).length + 2)));
  const totalW = weights.reduce((a, b) => a + b, 0);
  const widths = weights.map((w) => (w / totalW) * usable);
  let page = null; let y = 0; let pageNo = 0;
  const newPage = () => {
    page = doc.addPage([W, H]); pageNo += 1; y = H - M;
    page.drawText(pdfText(title), { x: M, y: y - 12, size: 13, font: bold, color: rgb(0.06, 0.09, 0.16) });
    if (subtitle) page.drawText(fitText(font, 8.5, subtitle, usable), { x: M, y: y - 25, size: 8.5, font, color: rgb(0.28, 0.33, 0.41) });
    y -= 38;
    let x = M;
    page.drawRectangle({ x: M, y: y - 3, width: usable, height: rowH, color: rgb(0.89, 0.91, 0.94) });
    columns.forEach((c, i) => { page.drawText(fitText(bold, size, c.label || c.key, widths[i] - 3), { x: x + 1.5, y, size, font: bold }); x += widths[i]; });
    y -= rowH;
    page.drawText(pdfText(`Page ${pageNo} · Generated ${generatedAtIst || ''}${footerNote ? ' · ' + footerNote : ''}`), { x: M, y: 14, size: 7, font, color: rgb(0.45, 0.5, 0.58) });
  };
  newPage();
  if (!rows.length) page.drawText('No rows for the selected filters.', { x: M, y, size: 9, font });
  rows.forEach((r, ri) => {
    if (y < M + 20) newPage();
    if (ri % 2 === 1) page.drawRectangle({ x: M, y: y - 3, width: usable, height: rowH, color: rgb(0.97, 0.98, 0.99) });
    let x = M;
    columns.forEach((c, i) => { page.drawText(fitText(font, size, r[c.key], widths[i] - 3), { x: x + 1.5, y, size, font }); x += widths[i]; });
    y -= rowH;
  });
  return Buffer.from(await doc.save());
}

async function buildSalarySlipPdf(slip, emp, opts = {}) {
  const { PDFDocument, StandardFonts, rgb } = require('pdf-lib');
  const doc = await PDFDocument.create();
  doc.setTitle(`Salary Slip ${slip.yearMonth} ${emp.employeeCode}`);
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const bold = await doc.embedFont(StandardFonts.HelveticaBold);
  const page = doc.addPage([595, 842]);
  const rs = (n) => `Rs ${Number(n || 0).toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;
  let y = 790;
  const line = (label, value, isBold) => {
    page.drawText(pdfText(label), { x: 60, y, size: 10.5, font: isBold ? bold : font });
    page.drawText(pdfText(value), { x: 330, y, size: 10.5, font: isBold ? bold : font });
    y -= 18;
  };
  page.drawText('SAMYAK - SALARY SLIP', { x: 60, y, size: 18, font: bold, color: rgb(0.06, 0.09, 0.16) }); y -= 22;
  page.drawText(pdfText(`Month: ${slip.yearMonth}   ·   Status: ${slip.status}${slip.publishedAtIst ? '   ·   Published ' + slip.publishedAtIst : ''}`), { x: 60, y, size: 10, font }); y -= 26;
  page.drawLine({ start: { x: 60, y: y + 8 }, end: { x: 535, y: y + 8 }, thickness: 0.8 });
  line('Employee', `${emp.fullName} (${emp.employeeCode})`);
  line('Branch', emp.branch || '-');
  line('Role / Department', `${emp.role || '-'} / ${emp.department || '-'}`);
  y -= 6;
  page.drawText('ATTENDANCE', { x: 60, y, size: 11, font: bold }); y -= 18;
  line('Days in month', String(slip.monthDays));
  line('Present days', String(slip.presentDays));
  line('Paid leave + holidays', `${slip.paidLeaveDays} + ${slip.holidayDays}`);
  line('Paid weekly offs', String(slip.paidOffs));
  line('Lates (5 lates = 1 day)', `${slip.latesCount}  (−${slip.latePenaltyDays} day)`);
  line('Payable days', String(slip.payableDays), true);
  y -= 6;
  page.drawText('EARNINGS & DEDUCTIONS', { x: 60, y, size: 11, font: bold }); y -= 18;
  line('Monthly base salary', rs(slip.baseSalaryRs));
  line('Earned base (base × payable / month days)', rs(slip.earnedBaseRs));
  line('Petrol allowance', rs(slip.petrolAllowanceRs));
  line('Incentive', rs(slip.incentiveRs));
  line('Advance deduction', `− ${rs(slip.advanceDedRs)}`);
  line('PF / ESI deduction', `− ${rs(slip.pfEsiDedRs)}`);
  y -= 4;
  page.drawLine({ start: { x: 60, y: y + 10 }, end: { x: 535, y: y + 10 }, thickness: 0.8 });
  line('NET PAYABLE', rs(slip.netPayableRs), true);
  page.drawText(pdfText(opts.footer || 'System-generated slip from Samyak Pulse HRMS. Questions: raise an HR Help Desk ticket.'), { x: 60, y: 60, size: 8, font, color: rgb(0.4, 0.45, 0.52) });
  return Buffer.from(await doc.save());
}

async function buildRoleGuidePdf({ title, sections, generatedAtIst }) {
  const { PDFDocument, StandardFonts, rgb } = require('pdf-lib');
  const doc = await PDFDocument.create();
  doc.setTitle(pdfText(title));
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const bold = await doc.embedFont(StandardFonts.HelveticaBold);
  const page = doc.addPage([595, 842]);
  let y = 800;
  page.drawText(pdfText(title), { x: 40, y, size: 15, font: bold, color: rgb(0.06, 0.09, 0.16) }); y -= 16;
  page.drawText(pdfText(`1-page role guide · ${generatedAtIst || ''}`), { x: 40, y, size: 8.5, font, color: rgb(0.4, 0.45, 0.52) }); y -= 18;
  const wrap = (text, f, size, maxW) => {
    const words = pdfText(text).split(/\s+/); const out = []; let cur = '';
    for (const w of words) { const t = cur ? `${cur} ${w}` : w; if (f.widthOfTextAtSize(t, size) > maxW && cur) { out.push(cur); cur = w; } else cur = t; }
    if (cur) out.push(cur);
    return out;
  };
  for (const s of sections) {
    if (y < 60) break;
    page.drawText(pdfText(s.heading), { x: 40, y, size: 10.5, font: bold, color: rgb(0.15, 0.2, 0.55) }); y -= 13;
    for (const b of s.bullets) {
      const lines = wrap(b, font, 8.6, 500);
      lines.forEach((ln, i) => { if (y >= 40) page.drawText(`${i === 0 ? '• ' : '  '}${ln}`, { x: 46, y, size: 8.6, font }); y -= 10.5; });
    }
    y -= 4;
  }
  return Buffer.from(await doc.save());
}

module.exports = { crc32, zipStore, unzip, buildXlsx, readXlsxRows, buildCsv, parseCsvRows, csvSafe, pdfText, buildTablePdf, buildSalarySlipPdf, buildRoleGuidePdf };
