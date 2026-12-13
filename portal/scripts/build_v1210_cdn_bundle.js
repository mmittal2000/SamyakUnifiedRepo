#!/usr/bin/env node
'use strict';
/**
 * ============================================================================
 * SAMYAK ONE PORTAL v12.1.0 — ESBUILD FRONTEND CDN BUNDLE & MINIFIER
 * ============================================================================
 * Produces verified minified CDN assets while preserving Day / Night / Eye-Care
 * CSS custom properties and zero runtime breakage:
 *  - portal/public/portal-cdn/v260/samyak-v1210-risk-shield-telemetry.min.js
 *  - portal/public/portal-cdn/v260/samyak-v1210-core.min.js
 *  - portal/public/portal-cdn/v260/samyak-v1130-zen-focus.min.css
 * ============================================================================
 */
const path = require('path');
const fs = require('fs');
const zlib = require('zlib');

let esbuild;
try {
  esbuild = require('esbuild');
} catch (_e) {
  try {
    esbuild = require(path.resolve(__dirname, '..', 'node_modules', 'esbuild'));
  } catch (err2) {
    console.error('[esbuild] Not installed. Run `npm install --save-dev esbuild` inside portal/.', err2.message);
    process.exit(1);
  }
}

const CDN_DIR = path.resolve(__dirname, '..', 'public', 'portal-cdn', 'v260');

async function buildAll() {
  const results = [];

  // 1. Minify Risk Shield & Telemetry module (standalone production asset)
  const riskIn = path.join(CDN_DIR, 'samyak-v1210-risk-shield-telemetry.js');
  const riskOut = path.join(CDN_DIR, 'samyak-v1210-risk-shield-telemetry.min.js');
  await esbuild.build({
    entryPoints: [riskIn],
    outfile: riskOut,
    bundle: false,
    minify: true,
    target: ['es2020'],
    charset: 'utf8',
    legalComments: 'none'
  });
  results.push({ name: 'samyak-v1210-risk-shield-telemetry.min.js', raw: fs.statSync(riskIn).size, min: fs.statSync(riskOut).size, gz: zlib.gzipSync(fs.readFileSync(riskOut)).length });

  // 1b. Minify v12.1.3 Reliability, Location Kits, 2-in-1 Tasks & Guide Me module
  const v1213In = path.join(CDN_DIR, 'samyak-v1213-reliability-kits-tasks-bento.js');
  const v1213Out = path.join(CDN_DIR, 'samyak-v1213-reliability-kits-tasks-bento.min.js');
  if (fs.existsSync(v1213In)) {
    await esbuild.build({
      entryPoints: [v1213In],
      outfile: v1213Out,
      bundle: false,
      minify: true,
      target: ['es2020'],
      charset: 'utf8',
      legalComments: 'none'
    });
    results.push({ name: 'samyak-v1213-reliability-kits-tasks-bento.min.js', raw: fs.statSync(v1213In).size, min: fs.statSync(v1213Out).size, gz: zlib.gzipSync(fs.readFileSync(v1213Out)).length });
  }

  // 1c. Minify v12.1.4 Role-Wise Mobile App Mode, Direct Camera Capture & 1-Tap Attendance
  const v1214In = path.join(CDN_DIR, 'samyak-v1214-mobile-app-camera-attendance.js');
  const v1214Out = path.join(CDN_DIR, 'samyak-v1214-mobile-app-camera-attendance.min.js');
  if (fs.existsSync(v1214In)) {
    await esbuild.build({
      entryPoints: [v1214In],
      outfile: v1214Out,
      bundle: false,
      minify: true,
      target: ['es2020'],
      charset: 'utf8',
      legalComments: 'none'
    });
    results.push({ name: 'samyak-v1214-mobile-app-camera-attendance.min.js', raw: fs.statSync(v1214In).size, min: fs.statSync(v1214Out).size, gz: zlib.gzipSync(fs.readFileSync(v1214Out)).length });
  }

  // 1d. Minify v12.1.5 Canonical Cert, Admission/Due, Student 360 & Closed-Loop Hisab-Kitab
  const v1215In = path.join(CDN_DIR, 'samyak-v1215-cert-forms-settlement-hisab.js');
  const v1215Out = path.join(CDN_DIR, 'samyak-v1215-cert-forms-settlement-hisab.min.js');
  if (fs.existsSync(v1215In)) {
    await esbuild.build({
      entryPoints: [v1215In],
      outfile: v1215Out,
      bundle: false,
      minify: true,
      target: ['es2020'],
      charset: 'utf8',
      legalComments: 'none'
    });
    results.push({ name: 'samyak-v1215-cert-forms-settlement-hisab.min.js', raw: fs.statSync(v1215In).size, min: fs.statSync(v1215Out).size, gz: zlib.gzipSync(fs.readFileSync(v1215Out)).length });
  }

  // 2. Combined v12.1.0 Core Minified Bundle (Personal Hub + Risk Shield + Pictorial Charts)
  const bundleEntry = [
    `import './samyak-v1136-pictorial-charts.js';`,
    `import './samyak-v1211-cmd-personal-hub.js';`,
    `import './samyak-v1210-risk-shield-telemetry.js';`
  ].join('\n');
  const coreOut = path.join(CDN_DIR, 'samyak-v1210-core.min.js');
  await esbuild.build({
    stdin: { contents: bundleEntry, resolveDir: CDN_DIR, sourcefile: 'samyak-v1210-core-entry.js' },
    outfile: coreOut,
    bundle: true,
    minify: true,
    target: ['es2020'],
    charset: 'utf8',
    legalComments: 'none'
  });
  results.push({ name: 'samyak-v1210-core.min.js', raw: fs.statSync(path.join(CDN_DIR, 'samyak-v1136-pictorial-charts.js')).size + fs.statSync(path.join(CDN_DIR, 'samyak-v1211-cmd-personal-hub.js')).size + fs.statSync(riskIn).size, min: fs.statSync(coreOut).size, gz: zlib.gzipSync(fs.readFileSync(coreOut)).length });

  // 3. Minify Zen Focus CSS preserving Day / Night / Eye-Care CSS tokens
  const cssIn = path.join(CDN_DIR, 'samyak-v1130-zen-focus.css');
  const cssOut = path.join(CDN_DIR, 'samyak-v1130-zen-focus.min.css');
  await esbuild.build({
    entryPoints: [cssIn],
    outfile: cssOut,
    bundle: false,
    minify: true,
    charset: 'utf8',
    legalComments: 'none'
  });
  const minCss = fs.readFileSync(cssOut, 'utf8');
  if (!minCss.includes('--bg-canvas') || !minCss.includes('eyecare') || !minCss.includes('night')) {
    throw new Error('CSS minification verification failed: missing Day/Night/Eye-Care tokens!');
  }
  results.push({ name: 'samyak-v1130-zen-focus.min.css', raw: fs.statSync(cssIn).size, min: fs.statSync(cssOut).size, gz: zlib.gzipSync(fs.readFileSync(cssOut)).length });

  console.log('[esbuild v12.1.0] CDN Bundle & Minification Complete:');
  for (const r of results) {
    const pct = Math.round((1 - r.min / r.raw) * 100);
    console.log(`  - ${r.name}: ${(r.raw / 1024).toFixed(1)}KB -> ${(r.min / 1024).toFixed(1)}KB (-${pct}%, ${(r.gz / 1024).toFixed(1)}KB gzip)`);
  }
}

buildAll().catch((err) => {
  console.error('[esbuild v12.1.0] Build failed:', err);
  process.exit(1);
});
