'use strict';
/**
 * ============================================================================
 * SAMYAK ONE PORTAL v12.1.63 (Gate 182) — Canonical Branch Master (Law 1)
 * ============================================================================
 * PostgreSQL `branches` is the ONLY place that says which centre is Brand-Owned.
 *
 *   branches.ownership_type  BRAND_OWNED | FOCO | JV_ARPITA | FRANCHISE | HO   (NULL = unclassified → flagged)
 *       v12.1.77 (CMD 18-Dec-2026: "Mamta's is not JV, pure franchise" — "Yes, everywhere"): a stored legacy
 *       JV_MAMTA is read as FRANCHISE. Mamta's centres keep their own owner-group wall (mamtaGroupSetLow: stored
 *       JV_MAMTA or ownership_group 'Mamta Owned'), so her login keeps exactly her 5 centres and nobody else gains them.
 *   branches.status          ACTIVE | HOLD | CLOSED
 *   branches.canonical_branch  the canonical centre name an alias row (GPL, PN, KT-Tlwndi …) belongs to
 *
 *   Brand-Owned scope (every KPI, revenue, dues, P&L, benchmark, HR / expense gate, Bolna / WA firewall):
 *       ownership_type IN ('BRAND_OWNED','FOCO') AND status = 'ACTIVE'   — on the canonical row.
 *   Arpita's 4 JV centres and every Franchise (incl. Mamta's 5 franchise centres) are always outside it.
 *
 * Every legacy constant that used to hold a hand-typed list now points at one of the LIVE collections below. They are
 * refreshed IN PLACE (same Array / Set / Map objects) from PostgreSQL, so every existing reference follows the table
 * without touching its call sites. Before the v12163/001 migration adds the columns, the same classification is
 * derived read-only from samyak_center_class_v12140 + samyak_brand_owned_hubs_v12140 (DERIVE_SQL_V12163 below — the
 * migration uses the identical CASE).
 *
 * Routes: GET /api/v12163/branches/master (signed-in staff, Partners 403) ·
 *         PATCH /api/v12163/branches/master/:canonical (CMD only, real identity) — updates the canonical row and all
 *         its aliases in one transaction, mirrors the hub table, writes an audit row; every instance re-reads ≤ 30 s,
 *         the writing instance immediately.
 * ============================================================================
 */

const VER_V12163_BM = 'v12.1.63-branch-master';
const OWNERSHIP_TYPES_V12163 = Object.freeze(['BRAND_OWNED', 'FOCO', 'JV_ARPITA', 'FRANCHISE', 'HO']);
/** v12.1.77: stored legacy values read as a current type (Mamta's centres are pure franchise, not JV — CMD 18-Dec-2026). */
const LEGACY_OWNERSHIP_TYPES_V12177 = Object.freeze({ JV_MAMTA: 'FRANCHISE' });
/** v12.1.77: franchise-owner groups with their own branch wall (never JV, never a money split). */
const MAMTA_OWNERSHIP_GROUP_V12177 = 'Mamta Owned';
function ownershipTypeOfV12177(raw) {
  const t = cleanStr(raw).toUpperCase();
  const m = LEGACY_OWNERSHIP_TYPES_V12177[t] || t;
  return OWNERSHIP_TYPES_V12163.includes(m) ? m : null;
}
function ownerGroupOfV12177(rawType, rawGroup) {
  if (cleanStr(rawType).toUpperCase() === 'JV_MAMTA' || cleanStr(rawGroup).toLowerCase() === MAMTA_OWNERSHIP_GROUP_V12177.toLowerCase()) return 'MAMTA';
  if (cleanStr(rawType).toUpperCase() === 'JV_ARPITA') return 'ARPITA';
  return '';
}
const BRANCH_STATUSES_V12163 = Object.freeze(['ACTIVE', 'HOLD', 'CLOSED', 'ALIAS_MERGED']); // v12.1.66: ALIAS_MERGED = duplicate code folded into its main centre
const BRAND_OWNED_TYPES_V12163 = Object.freeze(['BRAND_OWNED', 'FOCO']);
const REFRESH_MS_V12163 = 30 * 1000;
/** Per-branch cost floors (numbers only) from seed_perf_benchmark_v51.json — never decides membership. */
const COST_FLOORS_V12163 = (() => {
  try { return (JSON.parse(require('fs').readFileSync(require('path').join(__dirname, 'seed_perf_benchmark_v51.json'), 'utf8')).hubCostFloorsByBranch) || {}; } catch (_e) { return {}; }
})();

function cleanStr(v) { return v == null ? '' : String(v).replace(/\u0000/g, '').trim(); }
function cleanLow(v) { return cleanStr(v).toLowerCase(); }
function num(v) { const n = Number(v); return Number.isFinite(n) ? n : 0; }
function cmdEmail() { return ['mmittal', '2000', '@', 'gmail.com'].join(''); }

/** Lower-case key used for every lookup: trims, folds "Muhana Mandi" → "Muhana", drops a trailing "(…)". */
function keyOf(name) {
  return cleanLow(name).replace(/muhana\s+mandi/g, 'muhana').replace(/\s*\([^)]*\)\s*$/g, '').replace(/\s+/g, ' ').trim();
}
/** Alphanumeric-only key ("RJ - Jaipur - Gopalpura" → "rjjaipurgopalpura"). */
function normKey(name) { return keyOf(name).replace(/[^a-z0-9]+/g, ''); }
/** Every lower-case form a legacy caller may test with .has(): the normalized key and the raw lower-case name. */
function lowForms(name) { const a = keyOf(name); const b = cleanLow(name).replace(/\s+/g, ' '); return a === b ? [a] : [a, b]; }
function normForms(name) { const a = normKey(name); const b = cleanLow(name).replace(/[^a-z0-9]+/g, ''); return a === b ? [a] : [a, b]; }
/** "RJ - Jaipur - Gopalpura" → "gopalpura" (the keyword legacy matchers used). */
function keywordOf(name) {
  const parts = cleanStr(name).split(/\s+-\s+/);
  return keyOf(parts[parts.length - 1] || name);
}

// ---------------------------------------------------------------------------
// LIVE collections (identity is stable for the life of the process — refreshed in place)
// ---------------------------------------------------------------------------
const LIVE_V12163 = {
  /** Active Brand-Owned + FOCO canonical hubs: { branch, code, model, isFoco, monthlyBenchmarkRs, ownershipType, status } */
  hubs: [],
  /** canonical + alias names / codes (lower-case key) → hub object (Brand-Owned + FOCO ACTIVE only) */
  hubMapLow: new Map(),
  /** canonical Brand-Owned + FOCO ACTIVE names (display case) */
  boNames: [],
  /** canonical + alias names and codes of Brand-Owned + FOCO ACTIVE (lower-case key) */
  boSetLow: new Set(),
  /** same, display case (legacy Sets compared raw names) */
  boSetRaw: new Set(),
  /** same keys with every non-alphanumeric removed ("rjjaipurgopalpura") — legacy loose matchers */
  boNormSet: new Set(),
  /** Brand-Owned + FOCO ACTIVE + HO, alphanumeric-only keys */
  boPlusHoNormSet: new Set(),
  /** last name segment ("gopalpura") of every Brand-Owned + FOCO ACTIVE canonical name */
  boKeywordsLow: new Set(),
  /** FOCO (Active) canonical + aliases (lower-case) */
  focoSetLow: new Set(),
  /** Head Office / Corporate Office canonical + aliases (lower-case) */
  hoSetLow: new Set(),
  /** Brand-Owned + FOCO ACTIVE + HO names (display case) — "transfer-eligible" lists */
  boPlusHoNames: [],
  /** Brand-Owned + FOCO + HO (lower-case key, incl. aliases) */
  boPlusHoSetLow: new Set(),
  /** every Brand-Owned / FOCO centre (any status) + HO (lower-case key) */
  boAllSetLow: new Set(),
  /** Brand-Owned / FOCO canonical centres on HOLD or CLOSED (display case) */
  boInactiveNames: [],
  /** Brand-Owned / FOCO centres on HOLD or CLOSED + Head Office (lower-case key) — old records keep their Brand-Owned tag */
  boHistoricOrHoSetLow: new Set(),
  /** JV (Arpita) + Franchise (incl. Mamta's) canonical + aliases (lower-case key) */
  nonBoSetLow: new Set(),
  /** display-case version of nonBoSetLow */
  nonBoSetRaw: new Set(),
  jvArpitaSetLow: new Set(),
  /** v12.1.77: Mamta's franchise-owner group (a FRANCHISE subset with its own wall) — lower-case key, incl. aliases */
  mamtaGroupSetLow: new Set(),
  /** Arpita JV only (lower-case key, incl. aliases) and canonical display names — v12.1.77: Mamta is franchise, not JV */
  jvSetLow: new Set(),
  jvNames: [],
  /** v12.1.77: the two named partner groups with their own wall (Arpita JV + Mamta franchise group) — same membership
   *  the old jvSetLow had, so every Brand-Owned / comms firewall that used it keeps blocking exactly the same centres. */
  partnerGroupWallSetLow: new Set(),
  partnerGroupWallNames: [],
  franchiseSetLow: new Set(),
  /** every branches row with its classification */
  rows: [],
  /** canonical rows only (one per centre) */
  canonicalRows: [],
  unclassified: [],
  loadedAt: 0,
  loadedAtIso: '',
  source: 'EMPTY',
  columnsPresent: false,
  lastError: ''
};

function replaceArray(arr, items) { arr.length = 0; for (const x of items) arr.push(x); }
function replaceSet(set, items) { set.clear(); for (const x of items) set.add(x); }
function replaceMap(map, entries) { map.clear(); for (const [k, v] of entries) map.set(k, v); }

// ---------------------------------------------------------------------------
// Classification SQL (identical CASE in portal/migrations/v12163/001_truth_ops_core.sql)
// ---------------------------------------------------------------------------
const DERIVE_SQL_V12163 = `
  SELECT b.branch_code, b.branch_name, b.is_active,
         COALESCE(NULLIF(TRIM(c.canonical_branch), ''), b.branch_name) AS canonical_branch,
         CASE
           WHEN c.center_class = 'ARPITA_JV' OR b.ownership_group = 'Arpita Owned' THEN 'JV_ARPITA'
           WHEN c.center_class = 'MAMTA_JV' OR b.ownership_group = 'Mamta Owned' THEN 'FRANCHISE' -- v12.1.77: Mamta = franchise
           WHEN c.center_class = 'FRANCHISE' OR b.ownership_group = 'Partner' THEN 'FRANCHISE'
           WHEN c.center_class = 'BRAND_OWNED' AND COALESCE(NULLIF(TRIM(c.canonical_branch), ''), b.branch_name) ~* '(head office|corporate office|^hq\\y)' THEN 'HO'
           WHEN c.center_class = 'BRAND_OWNED' AND h.model ~* 'FOCO' THEN 'FOCO'
           WHEN c.center_class = 'BRAND_OWNED' THEN 'BRAND_OWNED'
           ELSE NULL
         END AS ownership_type,
         CASE
           WHEN c.center_class = 'BRAND_OWNED' AND COALESCE(NULLIF(TRIM(c.canonical_branch), ''), b.branch_name) ~* '(head office|corporate office|^hq\\y)' THEN 'ACTIVE'
           WHEN c.center_class = 'BRAND_OWNED' AND h.branch_name IS NULL THEN 'HOLD'
           WHEN c.center_class = 'BRAND_OWNED' AND h.is_active IS FALSE THEN 'CLOSED'
           WHEN b.is_active IS FALSE THEN 'CLOSED'
           ELSE 'ACTIVE'
         END AS status,
         h.model, h.monthly_benchmark_rs, h.hub_seq, b.ownership_group
    FROM branches b
    LEFT JOIN samyak_center_class_v12140 c ON c.branch_code = b.branch_code
    LEFT JOIN samyak_brand_owned_hubs_v12140 h
           ON LOWER(h.branch_name) = LOWER(COALESCE(NULLIF(TRIM(c.canonical_branch), ''), b.branch_name))`;

const LIVE_SQL_V12163 = `
  SELECT b.branch_code, b.branch_name, b.is_active,
         COALESCE(NULLIF(TRIM(b.canonical_branch), ''), b.branch_name) AS canonical_branch,
         b.ownership_type, b.status, h.model, h.monthly_benchmark_rs, h.hub_seq, b.ownership_group
    FROM branches b
    LEFT JOIN samyak_brand_owned_hubs_v12140 h
           ON LOWER(h.branch_name) = LOWER(COALESCE(NULLIF(TRIM(b.canonical_branch), ''), b.branch_name))`;

/** Pure: build every LIVE view from classified rows. Exported for Gate 182. */
function buildViewsV12163(rawRows) {
  const rows = (rawRows || []).map((r) => ({
    code: cleanStr(r.branch_code),
    name: cleanStr(r.branch_name),
    canonical: cleanStr(r.canonical_branch) || cleanStr(r.branch_name),
    ownershipType: ownershipTypeOfV12177(r.ownership_type),
    ownerGroup: ownerGroupOfV12177(r.ownership_type, r.ownership_group),
    status: BRANCH_STATUSES_V12163.includes(cleanStr(r.status).toUpperCase()) ? cleanStr(r.status).toUpperCase() : null,
    model: cleanStr(r.model),
    monthlyBenchmarkRs: num(r.monthly_benchmark_rs),
    hubSeq: r.hub_seq == null ? null : num(r.hub_seq)
  }));
  // The canonical row decides for the whole centre; an alias whose canonical row is missing stands for itself.
  const byCanon = new Map();
  for (const r of rows) {
    const k = keyOf(r.canonical);
    if (!byCanon.has(k)) byCanon.set(k, { canonical: r.canonical, canonRow: null, members: [] });
    const g = byCanon.get(k);
    g.members.push(r);
    if (keyOf(r.name) === k) g.canonRow = r;
  }
  const canonicalRows = [];
  const unclassified = [];
  for (const g of byCanon.values()) {
    const head = g.canonRow || g.members[0];
    const centre = {
      canonical: g.canonical, code: head.code, ownershipType: head.ownershipType, ownerGroup: head.ownerGroup || '', status: head.status,
      model: head.model, monthlyBenchmarkRs: head.monthlyBenchmarkRs, hubSeq: head.hubSeq,
      aliases: g.members.filter((m) => m !== head).map((m) => ({ code: m.code, name: m.name }))
    };
    canonicalRows.push(centre);
    // v12.1.66: a Closed / alias-merged row keeps its historical (empty) type on purpose — it is classified, not missing.
    if (!centre.status || (!centre.ownershipType && !['CLOSED', 'ALIAS_MERGED'].includes(centre.status))) unclassified.push(centre);
  }
  canonicalRows.sort((a, b) => (a.hubSeq == null ? 999 : a.hubSeq) - (b.hubSeq == null ? 999 : b.hubSeq) || a.canonical.localeCompare(b.canonical));

  const keysFor = (c) => [c.canonical, c.code].concat(c.aliases.map((a) => a.name), c.aliases.map((a) => a.code)).filter(Boolean);
  const v = {
    rows, canonicalRows, unclassified,
    hubs: [], hubMapLow: [], boNames: [], boSetLow: [], boSetRaw: [], boNormSet: [], boPlusHoNormSet: [], boKeywordsLow: [], focoSetLow: [], hoSetLow: [], boPlusHoNames: [], boPlusHoSetLow: [], boHistoricOrHoSetLow: [], boInactiveNames: [], boAllSetLow: [],
    nonBoSetLow: [], nonBoSetRaw: [], jvArpitaSetLow: [], mamtaGroupSetLow: [], jvSetLow: [], jvNames: [], partnerGroupWallSetLow: [], partnerGroupWallNames: [], franchiseSetLow: []
  };
  for (const c of canonicalRows) {
    const active = c.status === 'ACTIVE';
    const isBo = active && BRAND_OWNED_TYPES_V12163.includes(c.ownershipType);
    const isHo = c.ownershipType === 'HO';
    const keys = keysFor(c);
    if (isBo) {
      const hub = {
        branch: c.canonical, code: c.code, model: c.model || (c.ownershipType === 'FOCO' ? 'FOCO-Managed' : 'COCO'),
        isFoco: c.ownershipType === 'FOCO', monthlyBenchmarkRs: c.monthlyBenchmarkRs, ownershipType: c.ownershipType, status: c.status,
        expensesRs: num((COST_FLOORS_V12163[c.canonical] || {}).expensesRs), addonsRs: num((COST_FLOORS_V12163[c.canonical] || {}).addonsRs),
        totalFloorRs: num((COST_FLOORS_V12163[c.canonical] || {}).totalFloorRs)
      };
      v.hubs.push(hub);
      v.boNames.push(c.canonical);
      v.boKeywordsLow.push(keywordOf(c.canonical));
      for (const k of keys) {
        for (const lk of lowForms(k)) { v.hubMapLow.push([lk, hub]); v.boSetLow.push(lk); }
        for (const nk of normForms(k)) v.boNormSet.push(nk);
        v.boSetRaw.push(cleanStr(k));
        if (c.ownershipType === 'FOCO') for (const lk of lowForms(k)) v.focoSetLow.push(lk);
      }
    }
    if (isHo) for (const k of keys) for (const lk of lowForms(k)) v.hoSetLow.push(lk);
    if (isBo || isHo) { v.boPlusHoNames.push(c.canonical); for (const k of keys) { for (const lk of lowForms(k)) v.boPlusHoSetLow.push(lk); for (const nk of normForms(k)) v.boPlusHoNormSet.push(nk); } }
    if (!active && BRAND_OWNED_TYPES_V12163.includes(c.ownershipType)) v.boInactiveNames.push(c.canonical);
    if (isHo || BRAND_OWNED_TYPES_V12163.includes(c.ownershipType)) for (const k of keys) for (const lk of lowForms(k)) v.boAllSetLow.push(lk);
    if (isHo || (!active && BRAND_OWNED_TYPES_V12163.includes(c.ownershipType))) for (const k of keys) for (const lk of lowForms(k)) v.boHistoricOrHoSetLow.push(lk);
    if (['JV_ARPITA', 'FRANCHISE'].includes(c.ownershipType)) {
      for (const k of keys) { for (const lk of lowForms(k)) v.nonBoSetLow.push(lk); v.nonBoSetRaw.push(cleanStr(k)); }
      const target = c.ownershipType === 'JV_ARPITA' ? v.jvArpitaSetLow : v.franchiseSetLow;
      for (const k of keys) for (const lk of lowForms(k)) target.push(lk);
      if (c.ownershipType === 'JV_ARPITA') { v.jvNames.push(c.canonical); for (const k of keys) for (const lk of lowForms(k)) v.jvSetLow.push(lk); }
      // v12.1.77: Mamta's centres are FRANCHISE (above) and keep their own owner-group wall here.
      const mamta = c.ownershipType === 'FRANCHISE' && c.ownerGroup === 'MAMTA';
      if (mamta) for (const k of keys) for (const lk of lowForms(k)) v.mamtaGroupSetLow.push(lk);
      if (c.ownershipType === 'JV_ARPITA' || mamta) { v.partnerGroupWallNames.push(c.canonical); for (const k of keys) for (const lk of lowForms(k)) v.partnerGroupWallSetLow.push(lk); }
    }
  }
  return v;
}

function applyViewsV12163(v, source) {
  replaceArray(LIVE_V12163.hubs, v.hubs);
  replaceMap(LIVE_V12163.hubMapLow, v.hubMapLow);
  replaceArray(LIVE_V12163.boNames, v.boNames);
  replaceSet(LIVE_V12163.boSetLow, v.boSetLow);
  replaceSet(LIVE_V12163.boSetRaw, v.boSetRaw);
  replaceSet(LIVE_V12163.boNormSet, v.boNormSet);
  replaceSet(LIVE_V12163.boPlusHoNormSet, v.boPlusHoNormSet);
  replaceSet(LIVE_V12163.boKeywordsLow, v.boKeywordsLow);
  replaceSet(LIVE_V12163.hoSetLow, v.hoSetLow);
  replaceSet(LIVE_V12163.focoSetLow, v.focoSetLow);
  replaceArray(LIVE_V12163.boPlusHoNames, v.boPlusHoNames);
  replaceSet(LIVE_V12163.boPlusHoSetLow, v.boPlusHoSetLow);
  replaceSet(LIVE_V12163.boHistoricOrHoSetLow, v.boHistoricOrHoSetLow);
  replaceArray(LIVE_V12163.boInactiveNames, v.boInactiveNames);
  replaceSet(LIVE_V12163.boAllSetLow, v.boAllSetLow);
  replaceSet(LIVE_V12163.nonBoSetLow, v.nonBoSetLow);
  replaceSet(LIVE_V12163.nonBoSetRaw, v.nonBoSetRaw);
  replaceSet(LIVE_V12163.jvArpitaSetLow, v.jvArpitaSetLow);
  replaceSet(LIVE_V12163.mamtaGroupSetLow, v.mamtaGroupSetLow);
  replaceSet(LIVE_V12163.jvSetLow, v.jvSetLow);
  replaceArray(LIVE_V12163.jvNames, v.jvNames);
  replaceSet(LIVE_V12163.partnerGroupWallSetLow, v.partnerGroupWallSetLow);
  replaceArray(LIVE_V12163.partnerGroupWallNames, v.partnerGroupWallNames);
  replaceSet(LIVE_V12163.franchiseSetLow, v.franchiseSetLow);
  replaceArray(LIVE_V12163.rows, v.rows);
  replaceArray(LIVE_V12163.canonicalRows, v.canonicalRows);
  replaceArray(LIVE_V12163.unclassified, v.unclassified);
  LIVE_V12163.source = source;
  if (source === 'SNAPSHOT') {
    // Cold-start only: loadedAt stays 0, so whenLoaded / the /api wait still wait for the live master.
    LIVE_V12163.snapshotAt = Date.now();
  } else {
    LIVE_V12163.loadedAt = Date.now();
    LIVE_V12163.loadedAtIso = new Date().toISOString();
    LIVE_V12163.lastError = '';
  }
  for (const cb of LOAD_LISTENERS_V12163) { try { cb(LIVE_V12163); } catch (_e) { /* a listener never breaks the master */ } }
}

const LOAD_LISTENERS_V12163 = [];
/** cb(LIVE) after every successful load (and immediately if already loaded) — for modules that build derived rows. */
function onBranchMasterLoadV12163(cb) {
  if (typeof cb !== 'function') return;
  LOAD_LISTENERS_V12163.push(cb);
  if (LIVE_V12163.loadedAt || LIVE_V12163.snapshotAt) { try { cb(LIVE_V12163); } catch (_e) { /* ignore */ } }
}

/**
 * Cold-start snapshot: server/branch_master_snapshot_v12163.json is GENERATED from the live master
 * (scripts/snapshot_branch_master_v12163.js), never hand-edited. It only fills the views until the first live load,
 * so a Brand-Owned centre is never treated as a Partner centre (or the reverse) in the first seconds after a start
 * or while PostgreSQL is unreachable. The live master replaces it on the first successful load.
 */
const SNAPSHOT_FILE_V12163 = require('path').join(__dirname, 'branch_master_snapshot_v12163.json');
function applySnapshotV12163(file) {
  try {
    const snap = JSON.parse(require('fs').readFileSync(file || SNAPSHOT_FILE_V12163, 'utf8'));
    if (!snap || !Array.isArray(snap.rows) || !snap.rows.length) return false;
    if (LIVE_V12163.loadedAt) return false;
    applyViewsV12163(buildViewsV12163(snap.rows), 'SNAPSHOT');
    LIVE_V12163.snapshotGeneratedAt = cleanStr(snap.generatedAt);
    return true;
  } catch (_e) { return false; }
}

let poolRefV12163 = null;
let loadingV12163 = null;
let timerV12163 = null;

async function columnsPresentV12163(pool) {
  const r = await pool.query(`/*q:v12163-bm-cols*/ SELECT COUNT(*)::int AS n FROM information_schema.columns
     WHERE table_schema = ANY (current_schemas(false)) AND table_name = 'branches' AND column_name IN ('ownership_type','status','canonical_branch')`);
  return num(r.rows && r.rows[0] && r.rows[0].n) === 3;
}

let cashLimitColV12164 = false;
async function cashLimitColumnV12164(pool) {
  if (cashLimitColV12164) return true;
  const r = await pool.query(`SELECT 1 FROM information_schema.columns WHERE table_name = 'branches' AND column_name = 'cash_limit_inr'`).catch(() => ({ rows: [] }));
  cashLimitColV12164 = r.rows.length > 0;
  return cashLimitColV12164;
}

/** Load (or reload) the master from PostgreSQL. Never throws; keeps the last good views on error. */
async function loadBranchMasterV12163(pool) {
  const p = pool || poolRefV12163;
  if (!p || typeof p.query !== 'function') return LIVE_V12163;
  if (pool) poolRefV12163 = pool;
  if (loadingV12163) return loadingV12163;
  loadingV12163 = (async () => {
    try {
      const present = await columnsPresentV12163(p);
      LIVE_V12163.columnsPresent = present;
      const res = await p.query(`/*q:v12163-bm-load*/ ${present ? LIVE_SQL_V12163 : DERIVE_SQL_V12163}`);
      applyViewsV12163(buildViewsV12163(res.rows || []), present ? 'BRANCHES_TABLE' : 'DERIVED_FROM_CENTER_CLASS');
    } catch (e) {
      LIVE_V12163.lastError = cleanStr(e && e.message).slice(0, 200);
    }
    return LIVE_V12163;
  })().finally(() => { loadingV12163 = null; });
  return loadingV12163;
}

function startBranchMasterRefreshV12163(pool) {
  if (pool) poolRefV12163 = pool;
  if (timerV12163) return;
  loadBranchMasterV12163(pool);
  timerV12163 = setInterval(() => { loadBranchMasterV12163(); }, REFRESH_MS_V12163);
  if (timerV12163.unref) timerV12163.unref();
}

/** Resolves once the first load finished (or after timeoutMs). */
function whenLoadedV12163(timeoutMs = 4000) {
  if (LIVE_V12163.loadedAt) return Promise.resolve(LIVE_V12163);
  const p = loadBranchMasterV12163();
  return Promise.race([p, new Promise((r) => setTimeout(() => r(LIVE_V12163), timeoutMs))]);
}

// ---------------------------------------------------------------------------
// Predicates (sync — read the LIVE views)
// ---------------------------------------------------------------------------
function isBrandOwnedV12163(nameOrCode) { const k = keyOf(nameOrCode); return Boolean(k) && LIVE_V12163.boSetLow.has(k); }
function isHeadOfficeV12163(nameOrCode) { const k = keyOf(nameOrCode); return Boolean(k) && LIVE_V12163.hoSetLow.has(k); }
function isBrandOwnedOrHoV12163(nameOrCode) { const k = keyOf(nameOrCode); return Boolean(k) && LIVE_V12163.boPlusHoSetLow.has(k); }
function isNonBrandOwnedV12163(nameOrCode) { const k = keyOf(nameOrCode); return Boolean(k) && LIVE_V12163.nonBoSetLow.has(k); }
function isArpitaJvV12163(nameOrCode) { return LIVE_V12163.jvArpitaSetLow.has(keyOf(nameOrCode)); }
/** v12.1.77: one of Mamta's franchise centres (her owner-group wall). Classification = FRANCHISE, never JV. */
function isMamtaGroupV12177(nameOrCode) { return LIVE_V12163.mamtaGroupSetLow.has(keyOf(nameOrCode)); }
/** Deprecated name kept for callers on other branches (v12.1.76 maps it to FRANCHISE). Same as isMamtaGroupV12177. */
function isMamtaJvV12163(nameOrCode) { return isMamtaGroupV12177(nameOrCode); }
/** v12.1.77: FRANCHISE | JV_ARPITA | BRAND_OWNED | FOCO | HO | '' (unknown) — Mamta's centres answer FRANCHISE. */
function ownershipTypeForV12177(nameOrCode) {
  const k = keyOf(nameOrCode);
  if (!k) return '';
  if (LIVE_V12163.hoSetLow.has(k)) return 'HO';
  if (LIVE_V12163.focoSetLow.has(k)) return 'FOCO';
  if (LIVE_V12163.boSetLow.has(k)) return 'BRAND_OWNED';
  if (LIVE_V12163.jvArpitaSetLow.has(k)) return 'JV_ARPITA';
  if (LIVE_V12163.franchiseSetLow.has(k)) return 'FRANCHISE';
  return '';
}
function hubForV12163(nameOrCode) { return LIVE_V12163.hubMapLow.get(keyOf(nameOrCode)) || null; }
function canonicalOfV12163(nameOrCode) {
  const k = keyOf(nameOrCode);
  for (const r of LIVE_V12163.rows) if (keyOf(r.name) === k || keyOf(r.code) === k) return r.canonical;
  return cleanStr(nameOrCode);
}
function brandOwnedCountV12163() { return LIVE_V12163.boNames.length; }
/** "🏢 Brand-Owned (N)" — the only way a UI label may show the count. */
function brandOwnedLabelV12163(prefix = '🏢 Brand-Owned') { return `${prefix} (${brandOwnedCountV12163()})`; }

/** SQL fragment: a branch label / code column is Brand-Owned + FOCO ACTIVE (bind $n = text[] of keys). */
function brandOwnedKeysArrayV12163() { return Array.from(LIVE_V12163.boSetLow); }

function snapshotV12163(opts = {}) {
  const out = {
    ok: true, version: VER_V12163_BM, source: LIVE_V12163.source, loadedAtIso: LIVE_V12163.loadedAtIso,
    editable: LIVE_V12163.columnsPresent,
    rule: "Brand-Owned = ownership type Brand-Owned or FOCO, status Active (Arpita's JV centres and all Franchises, incl. Mamta's, are outside)",
    brandOwnedCount: LIVE_V12163.boNames.length,
    brandOwned: LIVE_V12163.hubs.map((h) => ({ branch: h.branch, type: h.ownershipType, model: h.model, monthlyBenchmarkRs: h.monthlyBenchmarkRs })),
    counts: LIVE_V12163.canonicalRows.reduce((m, c) => { const k = `${c.ownershipType || 'UNCLASSIFIED'}:${c.status || '—'}`; m[k] = (m[k] || 0) + 1; return m; }, {}),
    unclassifiedCount: LIVE_V12163.unclassified.length
  };
  if (opts.full) out.centres = LIVE_V12163.canonicalRows;
  return out;
}

// ---------------------------------------------------------------------------
// Routes
// ---------------------------------------------------------------------------
function identityV12163(req, samyakV700) {
  const real = cleanLow(req && req.samyakVerifiedEmail);
  if (!real || !real.includes('@')) return null;
  const eff = cleanLow((req && req.samyakActorEmail) || real) || real;
  let raw = {};
  try { raw = (samyakV700 && typeof samyakV700.classifyViewerAccessV700 === 'function' && samyakV700.classifyViewerAccessV700(eff, '', real)) || {}; } catch (_e) { raw = {}; }
  const sameIdentity = eff === real;
  return {
    email: eff, realEmail: real, sameIdentity,
    isCmd: real === cmdEmail() && sameIdentity,
    isSubAdmin: Boolean(sameIdentity && (raw.isSubAdmin || raw.isRealAuthSubAdmin)),
    isPartner: Boolean(raw.isPartner || raw.isArpita || raw.isMamta || raw.isFranchisePartnerScoped),
    isAccounts: Boolean(raw.isAccounts), isHr: Boolean(raw.isHr), isAdmin: Boolean(raw.isAdmin),
    isFranchiseTeam: Boolean(raw.isFranchiseTeam || raw.isFranchiseTeamMember),
    role: cleanStr(raw.role),
    name: cleanStr(raw.displayName) || eff.split('@')[0]
  };
}

function mountV12163BranchMasterRoutes(app, deps = {}) {
  const getPool = typeof deps.getPool === 'function' ? deps.getPool : () => null;
  const samyakV700 = deps.samyakV700;

  // First requests after a cold start wait (≤ 4 s) for the master, so no KPI is ever computed on an empty list.
  app.use((req, res, next) => {
    if (LIVE_V12163.loadedAt || !/^\/api\//.test(req.path || '')) return next();
    whenLoadedV12163(4000).then(() => next(), () => next());
  });

  app.get('/api/v12163/branches/master', async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const id = identityV12163(req, samyakV700);
    if (!id) return res.status(401).json({ ok: false, code: 'AUTH_REQUIRED_V12163', error: 'Sign in required.' });
    if (id.isPartner) return res.status(403).json({ ok: false, code: 'PARTNER_FORBIDDEN_V12163', error: 'Not available for partner accounts.' });
    await whenLoadedV12163(4000);
    const full = id.isCmd || id.isSubAdmin;
    return res.json(Object.assign(snapshotV12163({ full }), { canEdit: Boolean(id.isCmd && LIVE_V12163.columnsPresent) }));
  });

  app.patch('/api/v12163/branches/master/:canonical', async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    const id = identityV12163(req, samyakV700);
    if (!id) return res.status(401).json({ ok: false, code: 'AUTH_REQUIRED_V12163', error: 'Sign in required.' });
    if (!id.isCmd) return res.status(403).json({ ok: false, code: 'BRANCH_MASTER_CMD_ONLY_V12163', error: 'Only CMD can change a branch type or status.' });
    const pool = getPool();
    if (!pool || typeof pool.connect !== 'function') return res.status(503).json({ ok: false, error: 'Database unavailable.' });
    if (!LIVE_V12163.columnsPresent) await loadBranchMasterV12163(pool);
    if (!LIVE_V12163.columnsPresent) return res.status(409).json({ ok: false, code: 'BRANCH_MASTER_NOT_ENABLED_V12163', error: 'Branch Master editing turns on after the release data step is applied.' });
    const canonical = cleanStr(req.params.canonical).slice(0, 200);
    const b = req.body || {};
    const type = cleanStr(b.ownershipType).toUpperCase();
    const status = cleanStr(b.status).toUpperCase();
    if (type && !OWNERSHIP_TYPES_V12163.includes(type)) return res.status(400).json({ ok: false, error: `Type must be one of ${OWNERSHIP_TYPES_V12163.join(', ')}.` });
    if (status && !BRANCH_STATUSES_V12163.includes(status)) return res.status(400).json({ ok: false, error: 'Status must be Active, Hold, Closed or Merged.' });
    // v12.1.64: per-branch cash-in-hand limit (₹1,000 – ₹1,00,00,000; default ₹25,000). Column added by the v12164 release.
    const hasLimit = b.cashLimitInr != null && cleanStr(b.cashLimitInr) !== '';
    const limit = hasLimit ? Math.round(Number(String(b.cashLimitInr).replace(/[₹,\s]/g, ''))) : null;
    if (hasLimit && !(Number.isFinite(limit) && limit >= 1000 && limit <= 10000000)) return res.status(400).json({ ok: false, error: 'Cash limit must be between ₹1,000 and ₹1,00,00,000.' });
    if (hasLimit && !(await cashLimitColumnV12164(pool))) return res.status(409).json({ ok: false, error: 'Cash limits turn on after this release is applied.' });
    if (!type && !status && !hasLimit) return res.status(400).json({ ok: false, error: 'Nothing to change.' });
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      await client.query(`SET LOCAL lock_timeout = '3s'`);
      const before = (await client.query(`SELECT branch_code, branch_name, ownership_type, status${hasLimit ? ', cash_limit_inr' : ''} FROM branches
          WHERE LOWER(COALESCE(NULLIF(TRIM(canonical_branch), ''), branch_name)) = LOWER($1) FOR UPDATE`, [canonical])).rows;
      if (!before.length) { await client.query('ROLLBACK'); return res.status(404).json({ ok: false, error: 'Branch not found.' }); }
      const upd = await client.query(`UPDATE branches
            SET ownership_type = COALESCE(NULLIF($2, ''), ownership_type),
                status = COALESCE(NULLIF($3, ''), status),${hasLimit ? '\n                cash_limit_inr = $5,' : ''}
                master_updated_by = $4, master_updated_at = NOW()
          WHERE LOWER(COALESCE(NULLIF(TRIM(canonical_branch), ''), branch_name)) = LOWER($1)
          RETURNING branch_code, ownership_type, status${hasLimit ? ', cash_limit_inr' : ''}`, hasLimit ? [canonical, type, status, id.email, limit] : [canonical, type, status, id.email]);
      const after = upd.rows[0] || {};
      const isBo = BRAND_OWNED_TYPES_V12163.includes(cleanStr(after.ownership_type)) && cleanStr(after.status) === 'ACTIVE';
      // Keep the legacy hub table (benchmarks, dues headline) in step with the master.
      if (isBo) {
        await client.query(`INSERT INTO samyak_brand_owned_hubs_v12140 (branch_name, hub_seq, model, monthly_benchmark_rs, is_active, updated_at)
            VALUES ($1, (SELECT COALESCE(MAX(hub_seq), 0) + 1 FROM samyak_brand_owned_hubs_v12140), $2, 0, TRUE, NOW())
            ON CONFLICT (branch_name) DO UPDATE SET is_active = TRUE, model = EXCLUDED.model, updated_at = NOW()`,
        [canonical, after.ownership_type === 'FOCO' ? 'FOCO-Managed' : 'COCO']);
      } else {
        await client.query(`UPDATE samyak_brand_owned_hubs_v12140 SET is_active = FALSE, updated_at = NOW() WHERE LOWER(branch_name) = LOWER($1)`, [canonical]);
      }
      await client.query(`INSERT INTO samyak_v12163_branch_master_audit (canonical_branch, before_json, after_json, changed_by)
          VALUES ($1, $2::jsonb, $3::jsonb, $4)`, [canonical, JSON.stringify(before), JSON.stringify({ ownership_type: after.ownership_type, status: after.status, cash_limit_inr: after.cash_limit_inr, rows: upd.rowCount }), id.email]);
      await client.query('COMMIT');
    } catch (e) {
      await client.query('ROLLBACK').catch(() => {});
      return res.status(500).json({ ok: false, error: 'Could not save; nothing was changed.' });
    } finally { client.release(); }
    await loadBranchMasterV12163(pool);
    return res.json(Object.assign(snapshotV12163({ full: true }), { saved: canonical }));
  });
}

applySnapshotV12163();

module.exports = {
  applySnapshotV12163,
  LIVE_SQL_V12163,
  columnsPresentV12163,
  SNAPSHOT_FILE_V12163,
  VER_V12163_BM,
  OWNERSHIP_TYPES_V12163,
  LEGACY_OWNERSHIP_TYPES_V12177,
  MAMTA_OWNERSHIP_GROUP_V12177,
  ownershipTypeOfV12177,
  ownerGroupOfV12177,
  BRANCH_STATUSES_V12163,
  BRAND_OWNED_TYPES_V12163,
  DERIVE_SQL_V12163,
  LIVE_V12163,
  keyOfV12163: keyOf,
  keywordOfV12163: keywordOf,
  normKeyV12163: normKey,
  buildViewsV12163,
  applyViewsV12163,
  loadBranchMasterV12163,
  onBranchMasterLoadV12163,
  startBranchMasterRefreshV12163,
  whenLoadedV12163,
  isBrandOwnedV12163,
  isHeadOfficeV12163,
  isBrandOwnedOrHoV12163,
  isNonBrandOwnedV12163,
  isArpitaJvV12163,
  isMamtaJvV12163,
  isMamtaGroupV12177,
  ownershipTypeForV12177,
  hubForV12163,
  canonicalOfV12163,
  brandOwnedCountV12163,
  brandOwnedLabelV12163,
  brandOwnedKeysArrayV12163,
  snapshotV12163,
  identityV12163,
  cmdEmailV12163: cmdEmail,
  mountV12163BranchMasterRoutes
};
