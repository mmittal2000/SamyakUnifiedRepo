'use strict';
/**
 * v12.1.54 (Gate 173) — single source of truth for the portal's first-load assets.
 *
 * The SSR in mumbai_v34_hybrid_engine.js keeps the CLASSIC tags verbatim (fallback: `?assets=classic`,
 * env SAMYAK_V12154_BUNDLES=0, or a missing manifest). In BUNDLE mode it serves instead:
 *   - 1 CSS bundle  (the 19 stylesheets, in order, minified)
 *   - hygiene boot  (inlined, minified — it was a render-blocking sync <script> in <head>)
 *   - 1 boot bundle (the 27 deferred scripts, in document order, minified; LAZY modules removed and stubbed)
 *   - 1 core bundle (the 7 stage-2 "core" bundles v860 injects at boot, in order; preloaded from <head>)
 * Gate 173 asserts these lists match the classic tags in the SSR exactly, and that the committed bundles are fresh
 * (`node scripts/build_boot_bundles_v12154.js --check`).
 */

const CSS = [
  '/portal-cdn/v260/samyak-v700-apple-os.css',
  '/portal-cdn/v260/samyak-v854-franchise-meritto-b2b.css',
  '/portal-cdn/v260/samyak-v860-accounting-nav-emi.css',
  '/portal-cdn/v260/samyak-v880-unified-care-videos-sims.css',
  '/portal-cdn/v260/samyak-v890-complete-ux-actions-analytics-videos.css',
  '/portal-cdn/v260/samyak-v910-clean-topbar-10rows-muse-voice-gbp.css',
  '/portal-cdn/v260/samyak-v970-muse3d-clean-ui-roles.css',
  '/portal-cdn/v260/samyak-v970-mm-command-assets.css',
  '/portal-cdn/v260/samyak-v990-quality-forensics-ux.css',
  '/portal-cdn/v260/samyak-v982-buddy-dropdowns-declutter.css',
  '/portal-cdn/v260/samyak-v997-unified-growth-engine.css',
  '/portal-cdn/v260/samyak-v1010-night-build-unified.css',
  '/portal-cdn/v260/samyak-v1047-locked-hisab-rbac-ux.css',
  '/portal-cdn/v260/samyak-v1048-unified-master.css',
  '/portal-cdn/v260/samyak-v1049-automation-and-unified-help.css',
  '/portal-cdn/v260/samyak-v1130-zen-focus.css',
  '/portal-cdn/v260/samyak-shell-v2.css',
  '/portal-cdn/v260/samyak-tokens.css',
  '/portal-cdn/v260/samyak-v12153-ui-clean.css',
  '/portal-cdn/v260/samyak-v12156-inline-rows.css',
  '/portal-cdn/v260/samyak-v12160-ux.css',
  '/portal-cdn/v260/samyak-v12161-ux.css',
  '/portal-cdn/v260/samyak-v12162-ux.css',
  '/portal-cdn/v260/samyak-v12163-truth-ops.css',
  '/portal-cdn/v260/samyak-v12169-release.css',
  '/portal-cdn/v260/samyak-v12173-release.css',
  '/portal-cdn/v260/samyak-v12174-ui-fix.css'
];

// Render-blocking synchronous script in <head> (inlined in bundle mode).
const HEAD_SYNC = '/portal-cdn/v260/samyak-v1099-hygiene-boot.js';

// Deferred scripts in document order (2 in <head>, 26 in <body>; v12.1.56 adds the universal inline-rows engine).
const DEFER = [
  '/portal-cdn/v260/samyak-v1137-instant-nav-perf.js',
  '/portal-cdn/v260/samyak-v1135-subtab-declutter-audit.js',
  '/portal-cdn/v260/samyak-v1136-pictorial-charts.js',
  '/portal-cdn/v260/samyak-v700-apple-os.js',
  '/portal-cdn/v260/samyak-v860-accounting-nav-emi.js',
  '/portal-cdn/v260/samyak-shell-v2.js',
  '/portal-cdn/v260/samyak_muse_companion_v1080.js',
  '/portal-cdn/v260/samyak-v1110-samyak-brain-ui.js',
  '/portal-cdn/v260/samyak-v12137-platform.js',
  '/portal-cdn/v260/samyak-v1200-joyful-os-cmdk-audit.js',
  '/portal-cdn/v260/samyak-v1211-cmd-personal-hub.js',
  '/portal-cdn/v260/samyak-v1210-risk-shield-telemetry.min.js',
  '/portal-cdn/v260/samyak-v1213-reliability-kits-tasks-bento.min.js',
  '/portal-cdn/v260/samyak-v1219-helpdesk-tickets.js',
  '/portal-cdn/v260/samyak-v12111-subtab-isolation-polish.js',
  '/portal-cdn/v260/samyak-v12143-admin-pending.js',
  '/portal-cdn/v260/samyak-v12144-mega-release.js',
  '/portal-cdn/v260/samyak-v12144b-tasks-hub.js',
  '/portal-cdn/v260/samyak-v12145-pulse-cockpit.js',
  '/portal-cdn/v260/samyak-v12146-sales-cockpit.js',
  '/portal-cdn/v260/samyak-v12147-partner-hiring.js',
  '/portal-cdn/v260/samyak-v12148-desk-intel.js',
  '/portal-cdn/v260/samyak-v12149-bolna-desks.js',
  '/portal-cdn/v260/samyak-v12150-pro-ui.js',
  '/portal-cdn/v260/samyak-v12153-ui-clean.js',
  '/portal-cdn/v260/samyak-v12156-inline-rows.js',
  '/portal-cdn/v260/samyak-v12157-approvals.js',
  '/portal-cdn/v260/samyak-v12158-ux.js',
  '/portal-cdn/v260/samyak-v12159-ux.js',
  '/portal-cdn/v260/samyak-v12160-ux.js',
  '/portal-cdn/v260/samyak-v12161-ux.js',
  '/portal-cdn/v260/samyak-v12162-ux.js',
  '/portal-cdn/v260/samyak-v12163-truth-ops.js',
  '/portal-cdn/v260/samyak-v12164-release.js',
  '/portal-cdn/v260/samyak-v12165-release.js',
  '/portal-cdn/v260/samyak-v12166-release.js',
  '/portal-cdn/v260/samyak-v12167-release.js',
  '/portal-cdn/v260/samyak-v12168-release.js',
  '/portal-cdn/v260/samyak-v12169-release.js',
  '/portal-cdn/v260/samyak-v12173-release.js',
  '/portal-cdn/v260/samyak-v12175-smart-kanha.js',
  '/portal-cdn/v260/samyak-v12176-verify.js',
  '/portal-cdn/v260/samyak-v12180-batches.js',
  '/portal-cdn/v260/samyak-v1214-mobile-app-camera-attendance.min.js',
  '/portal-cdn/v260/samyak-v1215-cert-forms-settlement-hisab.min.js',
  '/portal-cdn/v260/samyak-v12174-ui-fix.js'
];

// The 7 stage-2 "core" bundles v860 (CORE_BOOT_BUNDLES_V1064) injects at boot, in that order: [meta name, url].
const CORE = [
  ['samyak-v900-world-class-bundle', '/portal-cdn/v260/samyak-v900-buddy-academy-onboarding-pulse.js'],
  ['samyak-v910-master-bundle', '/portal-cdn/v260/samyak-v910-clean-topbar-10rows-muse-voice-gbp.js'],
  ['samyak-v970-unified-bundle', '/portal-cdn/v260/samyak-v970-muse3d-clean-ui-roles.js'],
  ['samyak-v982-polish-bundle', '/portal-cdn/v260/samyak-v982-buddy-dropdowns-declutter.js'],
  ['samyak-v1047-locked-hisab-rbac-ux-bundle', '/portal-cdn/v260/samyak-v1047-locked-hisab-rbac-ux.js'],
  ['samyak-v1048-unified-master-bundle', '/portal-cdn/v260/samyak-v1048-unified-master.js'],
  ['samyak-v1049-automation-help-bundle', '/portal-cdn/v260/samyak-v1049-automation-and-unified-help.js']
];

// Heavy on-demand modules removed from the boot bundle in bundle mode; samyak-v12154-lazy-boot.js stubs their entry
// points and loads them on first use (or on idle after the portal is interactive). Only modules with NO boot-time side
// effects qualify — see Bible §2.27 for the audit (Partner fetch guard, MM DOM lock, Bolna row decorations and the
// 10777 / Help header mounts stay eager).
const LAZY = {
  'pulse-cockpit': '/portal-cdn/v260/samyak-v12145-pulse-cockpit.js',
  'helpdesk': '/portal-cdn/v260/samyak-v1219-helpdesk-tickets.js'
};

// Prepended to the boot bundle in bundle mode (defines the lazy stubs before any module runs).
const BOOT_PREFIX = '/portal-cdn/v260/samyak-v12154-lazy-boot.js';

const fileOf = (url) => String(url).split('?')[0].replace(/^\/portal-cdn\/v260\//, '');

// ---------------------------------------------------------------------------------------------------------------
// SSR: classic tags → bundles. Matching is by file name (query strings ignored), and EVERY expected tag must be found
// exactly once — otherwise the page is served with the classic tags untouched (mode "classic-drift"), so a drifted
// template can never lose a script.
// ---------------------------------------------------------------------------------------------------------------
const fs = require('fs');
const path = require('path');
const V260_DIR = path.join(__dirname, '..', 'public', 'portal-cdn', 'v260');
const reEsc = (t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const cdn = (file) => '/portal-cdn/v260/' + file;

let cache = null;
function loadBundles() {
  if (cache) return cache;
  cache = { ok: false };
  try {
    const m = JSON.parse(fs.readFileSync(path.join(V260_DIR, 'samyak-bundles-v12154.json'), 'utf8'));
    const hygiene = fs.readFileSync(path.join(V260_DIR, m.hygiene.file), 'utf8');
    const present = ['css', 'boot', 'core'].every((k) => m[k] && m[k].file && fs.existsSync(path.join(V260_DIR, m[k].file)));
    if (present && hygiene) cache = { ok: true, m, hygiene };
  } catch (_e) { cache = { ok: false }; }
  return cache;
}

function wantClassic(req) {
  if (process.env.SAMYAK_V12154_BUNDLES === '0') return true;
  const q = (req && req.query) || {};
  return q.assets === 'classic' || q.nobundle === '1';
}

const tagRe = {
  css: (f) => new RegExp('[ \\t]*<link rel="stylesheet" href="/portal-cdn/v260/' + reEsc(f) + '(?:\\?[^"]*)?">\\n?', 'g'),
  sync: (f) => new RegExp('<script src="/portal-cdn/v260/' + reEsc(f) + '(?:\\?[^"]*)?"></script>', 'g'),
  defer: (f) => new RegExp('[ \\t]*<script defer src="(/portal-cdn/v260/' + reEsc(f) + '(?:\\?[^"]*)?)"></script>\\n?', 'g'),
  meta: (name) => new RegExp('(<meta name="' + reEsc(name) + '" content=")[^"]*(")', 'g')
};

/**
 * @returns {{ html: string, mode: 'bundle-v12154' | 'classic' | 'classic-drift' | 'classic-missing', drift?: string[] }}
 */
function renderAssetsV12154(html, req) {
  if (wantClassic(req)) return { html, mode: 'classic' };
  const b = loadBundles();
  if (!b.ok) return { html, mode: 'classic-missing' };
  const drift = [];
  let out = String(html);
  const one = (re, label) => { const n = (out.match(re) || []).length; if (n !== 1) drift.push(`${label}×${n}`); return n === 1; };

  // 1) 19 stylesheets → 1 (at the position of the first one).
  const cssMark = '<!--smyk12154-css-->';
  CSS.forEach((u, i) => { const re = tagRe.css(fileOf(u)); if (one(re, fileOf(u))) out = out.replace(re, i === 0 ? cssMark : ''); });
  // 2) render-blocking hygiene boot → inline.
  const syncRe = tagRe.sync(fileOf(HEAD_SYNC));
  if (one(syncRe, fileOf(HEAD_SYNC))) out = out.replace(syncRe, () => `<script id="smyk1099HygieneBootV12154">${b.hygiene}</script>`);
  // 3) 27 deferred scripts → 1 boot bundle (at the position of the first); lazy modules become lazy metas.
  const bootMark = '<!--smyk12154-boot-->';
  const lazyByFile = {};
  Object.keys(LAZY).forEach((k) => { lazyByFile[fileOf(LAZY[k])] = k; });
  const lazyMetas = [];
  DEFER.forEach((u, i) => {
    const f = fileOf(u);
    const re = tagRe.defer(f);
    if (!one(re, f)) return;
    out = out.replace(re, (_m, src) => {
      if (lazyByFile[f]) lazyMetas.push(`<meta name="samyak-lazy-module" data-module="${lazyByFile[f]}" content="${src}" />`);
      return i === 0 ? bootMark : '';
    });
  });
  // 4) the 7 stage-2 core metas → the single core bundle (v860 loads each distinct URL once).
  const coreUrl = cdn(b.m.core.file) + '?v=' + b.m.core.hash;
  CORE.forEach(([name]) => { const re = tagRe.meta(name); if (one(re, name)) out = out.replace(re, (_m, a, z) => a + coreUrl + z); });
  if (!out.includes('</body>')) drift.push('</body>×0');
  if (drift.length) return { html, mode: 'classic-drift', drift };

  const cssUrl = cdn(b.m.css.file) + '?v=' + b.m.css.hash;
  const bootUrl = cdn(b.m.boot.file) + '?v=' + b.m.boot.hash;
  out = out
    .replace(cssMark, `<link rel="stylesheet" href="${cssUrl}" data-smyk12154-bundle="css">\n<link rel="preload" as="script" href="${coreUrl}" data-smyk12154-bundle="core">\n<meta name="samyak-asset-mode" content="bundle-v12154">\n`)
    .replace(bootMark, `<script defer src="${bootUrl}" data-smyk12154-bundle="boot"></script>\n`)
    .replace('</body>', lazyMetas.join('\n') + (lazyMetas.length ? '\n' : '') + '</body>');
  return { html: out, mode: 'bundle-v12154' };
}

module.exports = { CSS, HEAD_SYNC, DEFER, CORE, LAZY, BOOT_PREFIX, fileOf, renderAssetsV12154, _resetCacheV12154: () => { cache = null; } };
