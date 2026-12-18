#!/usr/bin/env node
'use strict';
/**
 * v12.1.73p — attendance selfie "look good" touch-up (display only). No browser, no database.
 *   P1 natural: brightness lift small, colours stay close, warm not orange
 *   P2 no geometry: edges stay on the same pixel columns / rows (face shape never changes)
 *   P3 skin smoothing reduces skin noise; sharpening keeps non-skin edges at least as crisp
 *   P4 the original never changes: punch / enroll requests carry no image; face engine reads [data-v] only
 *   P5 display copy stays on the device (localStorage only), preview look is CSS on the preview
 */
const fs = require('fs');
const path = require('path');
const V260 = path.join(__dirname, '..', 'public', 'portal-cdn', 'v260');
const js = fs.readFileSync(path.join(V260, 'samyak-v12173-release.js'), 'utf8');
const css = fs.readFileSync(path.join(V260, 'samyak-v12173-release.css'), 'utf8');

let pass = 0; let fail = 0; const failures = [];
function check(name, cond, detail) { if (cond) { pass += 1; console.log(`  ✅ ${name}`); } else { fail += 1; failures.push(name); console.log(`  ❌ ${name}${detail ? ' — ' + detail : ''}`); } }

const m = js.match(/function lookTouchUpPixels\(img\) \{[\s\S]*?\n    return img;\n  \}/);
// eslint-disable-next-line no-new-func
const touch = m ? new Function(m[0] + '\nreturn lookTouchUpPixels;')() : null;

function makeImg(w, h, fn) { const d = new Uint8ClampedArray(w * h * 4); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const [r, g, b] = fn(x, y); const p = (y * w + x) * 4; d[p] = r; d[p + 1] = g; d[p + 2] = b; d[p + 3] = 255; } return { width: w, height: h, data: d }; }
function luma(img) { let s = 0; const n = img.width * img.height; for (let i = 0; i < n; i++) s += 0.299 * img.data[i * 4] + 0.587 * img.data[i * 4 + 1] + 0.114 * img.data[i * 4 + 2]; return s / n; }
function rnd(seed) { let x = seed; return () => { x = (x * 1103515245 + 12345) % 2147483648; return x / 2147483648; }; }

console.log('Gate v12.1.73p — attendance photo look-good (display only)');
check('P0 touch-up function found', typeof touch === 'function');
if (touch) {
  // Dim skin-tone face patch with noise on a grey wall, plus a dark "eye" block.
  const r1 = rnd(7);
  const face = () => makeImg(64, 64, (x, y) => {
    if (x >= 20 && x < 28 && y >= 24 && y < 30) return [30, 25, 25];
    if (x >= 12 && x < 52 && y >= 10 && y < 58) { const nz = (r1() - 0.5) * 24; return [150 + nz, 105 + nz, 85 + nz]; }
    return [90, 92, 96];
  });
  const before = face(); const after = touch(face());
  const lb = luma(before); const la = luma(after);
  check('P1a gentle brightness lift on a dim selfie (+1 … +25 luma)', la - lb > 1 && la - lb < 25, `${lb.toFixed(1)} → ${la.toFixed(1)}`);
  let maxDiff = 0; for (let i = 0; i < before.data.length; i += 4) for (let c = 0; c < 3; c++) maxDiff = Math.max(maxDiff, Math.abs(after.data[i + c] - before.data[i + c]));
  check('P1b natural: no channel moves more than 60 levels', maxDiff <= 60, `max ${maxDiff}`);
  const wall = (img) => { let r = 0, b = 0, n = 0; for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { const p = (y * 64 + x) * 4; r += img.data[p]; b += img.data[p + 2]; n++; } return { r: r / n, b: b / n }; };
  const wb = wall(before); const wa = wall(after);
  check('P1c slight warmth (red ≥ blue shift, ≤ 10 levels apart)', (wa.r - wb.r) >= (wa.b - wb.b) && (wa.r - wa.b) - (wb.r - wb.b) <= 10, JSON.stringify({ wb, wa }));
  // Geometry: the dark eye block must stay exactly where it was.
  const dark = (img) => { const xs = []; for (let x = 0; x < 64; x++) { const p = (27 * 64 + x) * 4; if (img.data[p] < 70) xs.push(x); } return xs.join(','); };
  check('P2 no geometry change: dark block stays on the same columns', dark(before) === dark(after), `${dark(before)} vs ${dark(after)}`);
  check('P2b same size', after.width === 64 && after.height === 64 && after.data.length === 64 * 64 * 4);
  const vari = (img) => { const v = []; for (let y = 40; y < 56; y++) for (let x = 30; x < 50; x++) v.push(img.data[(y * 64 + x) * 4 + 1]); const mu = v.reduce((a, b) => a + b, 0) / v.length; return v.reduce((a, b) => a + (b - mu) * (b - mu), 0) / v.length; };
  check('P3a skin smoothing: skin noise drops ≥ 30 %', vari(after) <= vari(before) * 0.7, `${vari(before).toFixed(1)} → ${vari(after).toFixed(1)}`);
  const edge = makeImg(32, 8, (x) => (x < 16 ? [40, 60, 200] : [200, 210, 230]));
  const step = (img) => Math.abs(img.data[(4 * 32 + 16) * 4 + 2] - img.data[(4 * 32 + 15) * 4 + 2]);
  const e0 = step(edge); const e1 = step(touch(makeImg(32, 8, (x) => (x < 16 ? [40, 60, 200] : [200, 210, 230]))));
  check('P3b non-skin edges stay crisp (mild sharpening)', e1 >= e0 * 0.95, `${e0} → ${e1}`);
}
// The original / proof path is untouched.
const punchBody = (js.match(/var body = \{ type: next[\s\S]*?\};/) || [''])[0];
check('P4a punch request carries no image / selfie / look field', punchBody && !/img|image|selfie|look|photo|dataurl/i.test(punchBody), punchBody.slice(0, 120));
check('P4b enroll request carries descriptors only (no image)', /api\('POST', '\/api\/v12173\/pulse\/enroll', \{ challengeToken[^\n]*descriptors: x\.live\.descriptors/.test(js) && !/pulse\/enroll'[^\n]*look/.test(js));
check('P4c face engine + liveness read the raw [data-v] video, never the soft twin or the snapshot',
  /runLiveness\(fa, video, ch\.challenge/.test(js) && /var video = m\.querySelector\('\[data-v\]'\)/.test(js) && !/runLiveness\([^)]*soft/.test(js) && !/detectSingleFace\([^)]*look/i.test(js));
check('P4d snapshot is taken only after the server accepted the punch', /goBtn\.textContent = 'Done ✓';[^\n]*\n\s*var look = lookSnapshot\(video\);/.test(js));
check('P4e no touched-up copy is ever sent (lookSnapshot / s173LookV1 never reach api())', !/api\([^)]*look/i.test(js) && !/sendPunch\([^)]*look/i.test(js));
check('P5a display copy kept on this device only (localStorage s173LookV1, last 8)', /var LOOK_KEY = 's173LookV1';/.test(js) && /slice\(-8\)/.test(js));
check('P5b live preview look is CSS on the preview only', /\.s173-look video\[data-v\] \{ filter: brightness\(1\.06\)/.test(css) && /\.s173-look \.s173-look-soft \{[^}]*blur\(1\.6px\)/.test(css));
check('P5c no filter buttons for staff', !/data-look-(pick|filter|choose)/.test(js));

console.log(`\nGate v12.1.73p: ${pass}/${pass + fail} passed`);
if (fail) { console.log('FAILED: ' + failures.join(' | ')); process.exit(1); }
process.exit(0);
