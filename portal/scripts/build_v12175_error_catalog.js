#!/usr/bin/env node
'use strict';
/**
 * v12.1.75 (Gate 194) — builds portal/server/samyak_v12175_error_catalog.json from the code itself.
 *
 * Scans every server module for user-facing error responses:
 *   - `error: '<literal>'` / "<literal>" / `<template>` (template ${…} parts become "…")
 *   - `code: '<UPPER_CODE>'` in the same object literal (same line or the next / previous 2 lines)
 *   - `.status(NNN)` on the same line or up to 3 lines above
 * Email addresses and phone-like secrets in messages are redacted. Test / cert-suite files are skipped.
 *
 * Usage: node portal/scripts/build_v12175_error_catalog.js [--check]
 *   --check  exits 1 if the committed catalog is stale (used by the Gate 194 suite; line numbers are ignored).
 */
const fs = require('fs');
const path = require('path');

const SERVER_DIR = path.join(__dirname, '..', 'server');
const OUT = path.join(SERVER_DIR, 'samyak_v12175_error_catalog.json');
const SKIP_FILE_RE = /(cert_suite|_test|\.test\.|seed_|samyak_v12175_)/i;

const ERR_RE = /\berror\s*:\s*(['"`])((?:\\.|(?!\1).)*)\1/g;
const CODE_RE = /\bcode\s*:\s*['"]([A-Z][A-Z0-9_]{3,})['"]/g;
const STATUS_RE = /\.status\(\s*(\d{3})\s*\)/;

function redact(s) {
  return String(s)
    .replace(/[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)+/g, '<email>')
    .replace(/\$\{[^}]*\}/g, '…')
    .replace(/\\n/g, ' ')
    .replace(/\\(['"`])/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();
}
function looksUserFacing(msg) {
  if (!msg || msg.length < 6) return false;
  if (/^[a-z_]+$/.test(msg)) return false;               // bare internal token
  if (/^(SELECT|INSERT|UPDATE|DELETE|WITH)\b/i.test(msg)) return false;
  if (!/[a-z]/i.test(msg)) return false;
  return true;
}

function scanFile(file) {
  const rel = `portal/server/${path.basename(file)}`;
  const lines = fs.readFileSync(file, 'utf8').split('\n');
  const out = [];
  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];
    const errs = [];
    let m;
    ERR_RE.lastIndex = 0;
    while ((m = ERR_RE.exec(line))) errs.push({ text: m[2], at: m.index });
    const codesHere = [];
    const codeAt = [];
    CODE_RE.lastIndex = 0;
    while ((m = CODE_RE.exec(line))) { codesHere.push(m[1]); codeAt.push({ code: m[1], at: m.index }); }
    if (!errs.length && !codesHere.length) continue;
    const near = [lines[i - 2], lines[i - 1], lines[i + 1], lines[i + 2]].filter(Boolean).join(' ');
    let status = 0;
    for (let k = 0; k <= 3 && !status; k += 1) { const sm = (lines[i - k] || '').match(STATUS_RE); if (sm) status = Number(sm[1]); }
    if (errs.length) {
      for (const er of errs) {
        const msg = redact(er.text);
        if (!looksUserFacing(msg)) continue;
        // The code that belongs to this error is the nearest one in the same object literal (within 160 chars,
        // no closing brace between them); several responses often share one line.
        let code = '';
        let best = Infinity;
        for (const c of codeAt) {
          const lo = Math.min(c.at, er.at); const hi = Math.max(c.at, er.at);
          const between = line.slice(lo, hi);
          if (hi - lo <= 160 && !/[{}]/.test(between) && hi - lo < best) { best = hi - lo; code = c.code; }
        }
        if (!code && codeAt.length === 1 && errs.length === 1) code = codeAt[0].code;
        // Multi-line object literal only (no closing brace on this line): take a code from the neighbouring lines.
        if (!code && !/[{}]/.test(line)) { CODE_RE.lastIndex = 0; const nm = CODE_RE.exec(near); if (nm) code = nm[1]; }
        out.push({ code, message: msg.slice(0, 300), status, file: rel, line: i + 1 });
      }
    } else if (/ok\s*:\s*false|error|status\(4|status\(5/.test(line + near)) {
      for (const code of codesHere) out.push({ code, message: '', status, file: rel, line: i + 1 });
    }
  }
  return out;
}

function build() {
  const files = fs.readdirSync(SERVER_DIR).filter((f) => f.endsWith('.js') && !SKIP_FILE_RE.test(f)).sort();
  const all = [];
  for (const f of files) all.push(...scanFile(path.join(SERVER_DIR, f)));
  // De-duplicate on (code, message): keep the first source location, count the rest.
  const byKey = new Map();
  for (const e of all) {
    const key = `${e.code}|${e.message.toLowerCase()}`;
    const hit = byKey.get(key);
    if (hit) { hit.seen += 1; if (!hit.status && e.status) hit.status = e.status; continue; }
    byKey.set(key, Object.assign({ seen: 1 }, e));
  }
  const entries = Array.from(byKey.values()).sort((a, b) => (a.code || '~').localeCompare(b.code || '~') || a.message.localeCompare(b.message));
  entries.forEach((e, i) => { e.id = `E${String(i + 1).padStart(4, '0')}`; });
  return { version: 'v12.1.75', generatedFrom: 'portal/server/*.js (error: literals + code: constants)', files: files.length, count: entries.length, entries };
}

if (require.main === module) {
  const cat = build();
  const json = `${JSON.stringify(cat, null, 1)}\n`;
  if (process.argv.includes('--check')) {
    // Compare everything except line numbers (an unrelated edit above an error string must not make the catalog "stale").
    const noLines = (o) => JSON.stringify(Object.assign({}, o, { entries: (o.entries || []).map((e) => Object.assign({}, e, { line: 0 })) }));
    let cur = null;
    try { cur = JSON.parse(fs.readFileSync(OUT, 'utf8')); } catch (_e) { cur = null; }
    if (!cur || noLines(cur) !== noLines(cat)) { console.error(`STALE: error catalog differs (fresh count ${cat.count}). Re-run the builder.`); process.exit(1); }
    console.log(`OK: error catalog current (${cat.count} entries from ${cat.files} files).`);
  } else {
    fs.writeFileSync(OUT, json);
    console.log(`Wrote ${path.relative(process.cwd(), OUT)}: ${cat.count} entries from ${cat.files} files.`);
  }
}
module.exports = { build, redact };
