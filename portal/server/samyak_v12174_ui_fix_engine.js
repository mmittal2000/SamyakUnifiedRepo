'use strict';
/**
 * v12.1.74 (Gate 192) — UI fix release: display-only switches.
 *   GET /api/v12174/ui-flags  → { ok, flags: { mobileShell: bool }, canEdit }     (any signed-in user)
 *   PUT /api/v12174/ui-flags  { mobileShell: bool } → { ok, flags }                 (CMD only, verified cookie identity)
 * The phone layout switch ("one mobile shell + one bottom bar") lives in the existing portal_settings key/value table
 * (key ui_mobile_shell_v12174). No row → ON (the release default). The release itself writes nothing; the only write is
 * the CMD's own tap on the switch. Reads never create tables: if portal_settings is missing the default applies.
 */

const KEY_MOBILE_SHELL = 'ui_mobile_shell_v12174';
const cleanLow = (v) => String(v == null ? '' : v).trim().toLowerCase();

function cmdEmail() {
  try { return cleanLow(require('./samyak_v12163_branch_master').cmdEmailV12163()); } catch (_e) { return ''; }
}
function verifiedEmail(req) {
  const e = cleanLow(req && req.samyakVerifiedEmail);
  return e && e.includes('@') ? e : '';
}
const asBool = (v, dflt) => {
  const s = cleanLow(v);
  if (['1', 'true', 'on', 'yes'].includes(s)) return true;
  if (['0', 'false', 'off', 'no'].includes(s)) return false;
  return dflt;
};

// 30 s in-process cache so every page load does not hit the DB.
let cache = { at: 0, flags: null };
async function readFlagsV12174(pool) {
  if (cache.flags && Date.now() - cache.at < 30000) return cache.flags;
  const flags = { mobileShell: true };
  if (pool && typeof pool.query === 'function') {
    try {
      const r = await pool.query('SELECT setting_value FROM portal_settings WHERE setting_key = $1', [KEY_MOBILE_SHELL]);
      if (r && r.rows && r.rows[0]) flags.mobileShell = asBool(r.rows[0].setting_value, true);
    } catch (_e) { /* table missing or DB slow: the default applies */ }
  }
  cache = { at: Date.now(), flags };
  return flags;
}

function mountV12174UiFixRoutes(app, deps = {}) {
  const getPool = deps.getPool || (() => null);

  app.get('/api/v12174/ui-flags', async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const email = verifiedEmail(req);
    if (!email) return res.status(401).json({ ok: false, error: 'Sign in required.' });
    const flags = await readFlagsV12174(getPool());
    return res.json({ ok: true, flags, canEdit: Boolean(email && email === cmdEmail()) });
  });

  app.put('/api/v12174/ui-flags', async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const email = verifiedEmail(req);
    if (!email) return res.status(401).json({ ok: false, error: 'Sign in required.' });
    if (email !== cmdEmail()) return res.status(403).json({ ok: false, code: 'CMD_ONLY', error: 'Only the CMD can change this setting.' });
    const b = req.body || {};
    if (typeof b.mobileShell !== 'boolean') return res.status(400).json({ ok: false, error: 'mobileShell must be true or false.' });
    const pool = getPool();
    if (!pool) return res.status(503).json({ ok: false, error: 'Database unavailable — try again in a minute.' });
    try {
      await pool.query(
        `INSERT INTO portal_settings (setting_key, setting_value, updated_by, updated_at)
         VALUES ($1, $2, $3, NOW())
         ON CONFLICT (setting_key) DO UPDATE SET setting_value = EXCLUDED.setting_value, updated_by = EXCLUDED.updated_by, updated_at = NOW()`,
        [KEY_MOBILE_SHELL, b.mobileShell ? 'on' : 'off', email]
      );
      cache = { at: 0, flags: null };
      return res.json({ ok: true, flags: await readFlagsV12174(pool) });
    } catch (_e) {
      return res.status(500).json({ ok: false, error: 'Could not save the setting — try again.' });
    }
  });
}

module.exports = { mountV12174UiFixRoutes, readFlagsV12174, KEY_MOBILE_SHELL, _resetCacheV12174: () => { cache = { at: 0, flags: null }; } };
