'use strict';
/**
 * v12.1.54 (Gate 173) — per-user layout preference: "pro" (dark-navy left sidebar) or "classic" (top bar; the
 * default since v12.1.55 / Gate 174).
 *   GET /api/v12154/ui-layout  → { ok, mode, saved }
 *   PUT /api/v12154/ui-layout  { mode: 'pro' | 'classic' } → { ok, mode }
 * Keyed on the verified cookie identity (req.samyakVerifiedEmail) — never on View-As headers, so a View-As session
 * never changes the viewed person's layout. Any signed-in role may read/save its own row; nothing else is exposed.
 * The browser keeps the same value in localStorage (read pre-paint, so a reload never flashes the other layout);
 * this table carries the choice to the user's other devices.
 */

const TABLE = 'samyak_v12154_user_layout_pref';
const MODES = new Set(['pro', 'classic']);
let tableReady = false;

const cleanLow = (v) => String(v == null ? '' : v).trim().toLowerCase();

async function ensureTableV12154(pool) {
  if (tableReady) return;
  await pool.query(`CREATE TABLE IF NOT EXISTS ${TABLE} (
    user_email VARCHAR(160) PRIMARY KEY,
    layout_mode VARCHAR(16) NOT NULL DEFAULT 'pro' CHECK (layout_mode IN ('pro', 'classic')),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )`);
  tableReady = true;
}

function verifiedEmail(req) {
  const e = cleanLow(req && req.samyakVerifiedEmail);
  return e && e.includes('@') ? e : '';
}

function mountV12154LayoutPrefRoutes(app, deps = {}) {
  const getPool = deps.getPool || (() => null);
  const wrap = (handler) => async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const email = verifiedEmail(req);
    if (!email) return res.status(401).json({ ok: false, error: 'Sign in required.' });
    const pool = getPool();
    if (!pool) return res.status(503).json({ ok: false, error: 'Database unavailable.' });
    try {
      return await handler(req, res, email, pool);
    } catch (e) {
      return res.status(500).json({ ok: false, error: 'Layout preference unavailable.' });
    }
  };

  app.get('/api/v12154/ui-layout', wrap(async (req, res, email, pool) => {
    // Reads never create the table: before the first save anywhere, every user is on the default ("classic" since v12.1.55).
    let r = null;
    try { r = await pool.query(`SELECT layout_mode FROM ${TABLE} WHERE user_email = $1`, [email]); } catch (e) {
      if (e && e.code === '42P01') return res.json({ ok: true, mode: 'classic', saved: false });
      throw e;
    }
    const row = r && r.rows && r.rows[0];
    return res.json({ ok: true, mode: row && MODES.has(row.layout_mode) ? row.layout_mode : 'classic', saved: Boolean(row) });
  }));

  app.put('/api/v12154/ui-layout', wrap(async (req, res, email, pool) => {
    const mode = cleanLow(req.body && req.body.mode);
    if (!MODES.has(mode)) return res.status(400).json({ ok: false, error: "mode must be 'pro' or 'classic'." });
    await ensureTableV12154(pool);
    await pool.query(
      `INSERT INTO ${TABLE} (user_email, layout_mode, updated_at) VALUES ($1, $2, NOW())
       ON CONFLICT (user_email) DO UPDATE SET layout_mode = EXCLUDED.layout_mode, updated_at = NOW()`,
      [email, mode]
    );
    return res.json({ ok: true, mode });
  }));
}

module.exports = { mountV12154LayoutPrefRoutes, TABLE_V12154: TABLE, MODES_V12154: MODES };
