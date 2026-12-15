#!/usr/bin/env node
'use strict';
/**
 * v12.1.52 (Gate 170) — build the served Apple-OS client from its modules.
 *
 * Source of truth for editing: portal/client-src/v700-apple-os/NN-<module>.js (13 self-contained IIFE
 * modules, in load order). The browser still receives ONE file,
 * portal/public/portal-cdn/v260/samyak-v700-apple-os.js, produced by plain concatenation in file-name
 * order — same bytes, same script tag, same execution order, so there is zero UI or behaviour change.
 *
 *   node scripts/build_v700_apple_os.js           # rebuild the served file from the modules
 *   node scripts/build_v700_apple_os.js --check   # exit 1 if the served file differs from the modules
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const SRC_DIR = path.join(ROOT, 'client-src', 'v700-apple-os');
const OUT = path.join(ROOT, 'public', 'portal-cdn', 'v260', 'samyak-v700-apple-os.js');

function listModulesV12152() {
  return fs.readdirSync(SRC_DIR).filter((f) => /^\d{2}-[a-z0-9-]+\.js$/.test(f)).sort();
}

function buildV700AppleOsV12152() {
  const mods = listModulesV12152();
  const buf = Buffer.concat(mods.map((f) => fs.readFileSync(path.join(SRC_DIR, f))));
  return { mods, buf };
}

module.exports = { SRC_DIR, OUT, listModulesV12152, buildV700AppleOsV12152 };

if (require.main === module) {
  const { mods, buf } = buildV700AppleOsV12152();
  if (process.argv.includes('--check')) {
    const cur = fs.readFileSync(OUT);
    if (Buffer.compare(cur, buf) !== 0) {
      console.error(`[v700 build] OUT OF DATE: ${path.relative(ROOT, OUT)} differs from ${mods.length} modules — run node scripts/build_v700_apple_os.js`);
      process.exit(1);
    }
    console.log(`[v700 build] OK: ${mods.length} modules == served file (${buf.length} bytes)`);
  } else {
    fs.writeFileSync(OUT, buf);
    console.log(`[v700 build] wrote ${path.relative(ROOT, OUT)} from ${mods.length} modules (${buf.length} bytes)`);
  }
}
